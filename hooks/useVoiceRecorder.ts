'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

export type RecordingState = 'idle' | 'recording' | 'processing'

interface UseVoiceRecorderReturn {
  recordingState: RecordingState
  startRecording: () => Promise<void>
  stopRecording: () => Promise<File | null>
  cancelRecording: () => void
  recordingDuration: number
  error: string | null
  mediaStream: MediaStream | null
}

/**
 * Convert AudioBuffer to WAV file format
 * This ensures compatibility with backend that only accepts WAV/MP3
 */
function audioBufferToWav(audioBuffer: AudioBuffer): Blob {
  const numberOfChannels = audioBuffer.numberOfChannels
  const sampleRate = audioBuffer.sampleRate
  const format = 1 // PCM
  const bitDepth = 16

  const bytesPerSample = bitDepth / 8
  const blockAlign = numberOfChannels * bytesPerSample

  const data = new Float32Array(audioBuffer.length * numberOfChannels)
  for (let i = 0; i < audioBuffer.numberOfChannels; i++) {
    const channelData = audioBuffer.getChannelData(i)
    for (let j = 0; j < channelData.length; j++) {
      data[j * numberOfChannels + i] = channelData[j]
    }
  }

  const dataLength = data.length * bytesPerSample
  const buffer = new ArrayBuffer(44 + dataLength)
  const view = new DataView(buffer)

  // Write WAV header
  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i))
    }
  }

  writeString(0, 'RIFF')
  view.setUint32(4, 36 + dataLength, true)
  writeString(8, 'WAVE')
  writeString(12, 'fmt ')
  view.setUint32(16, 16, true) // fmt chunk size
  view.setUint16(20, format, true)
  view.setUint16(22, numberOfChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * blockAlign, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, bitDepth, true)
  writeString(36, 'data')
  view.setUint32(40, dataLength, true)

  // Write audio data
  let offset = 44
  for (let i = 0; i < data.length; i++) {
    const sample = Math.max(-1, Math.min(1, data[i]))
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true)
    offset += 2
  }

  return new Blob([buffer], { type: 'audio/wav' })
}

/**
 * Custom hook for handling voice recording
 * Records audio and converts to WAV format for backend compatibility
 * Works on both desktop and mobile devices
 */
export const useVoiceRecorder = (): UseVoiceRecorderReturn => {
  const [recordingState, setRecordingState] = useState<RecordingState>('idle')
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(0)

  const cleanupResources = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }

    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.ondataavailable = null
      mediaRecorderRef.current.onstop = null
      if (mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop()
        } catch {
          // Ignore stop errors during teardown.
        }
      }
      mediaRecorderRef.current = null
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }

    if (audioContextRef.current) {
      void audioContextRef.current.close().catch(() => {})
      audioContextRef.current = null
    }

    chunksRef.current = []
  }, [])

  /**
   * Start recording audio from the user's microphone
   */
  const startRecording = useCallback(async () => {
    try {
      setError(null)

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        },
      })

      streamRef.current = stream
      setMediaStream(stream)
      chunksRef.current = []

      // Use browser's native format (will be converted to WAV when stopping)
      let mimeType = 'audio/webm'
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mimeType = 'audio/webm;codecs=opus'
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4'
      } else if (MediaRecorder.isTypeSupported('audio/webm')) {
        mimeType = 'audio/webm'
      }

      const mediaRecorder = new MediaRecorder(stream, { mimeType })
      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = event => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.start()
      setRecordingState('recording')

      // Start duration timer
      startTimeRef.current = Date.now()
      timerRef.current = setInterval(() => {
        setRecordingDuration(Math.floor((Date.now() - startTimeRef.current) / 1000))
      }, 1000)
    } catch (err) {
      console.error('Failed to start recording:', err)
      setError(err instanceof Error ? err.message : 'Failed to access microphone')
      setRecordingState('idle')
    }
  }, [])

  /**
   * Stop recording and return the audio file converted to WAV format
   */
  const stopRecording = useCallback((): Promise<File | null> => {
    return new Promise(resolve => {
      const mediaRecorder = mediaRecorderRef.current

      if (!mediaRecorder || mediaRecorder.state === 'inactive') {
        resolve(null)
        return
      }

      setRecordingState('processing')

      mediaRecorder.onstop = async () => {
        // Clear timer
        if (timerRef.current) {
          clearInterval(timerRef.current)
          timerRef.current = null
        }

        // Stop all tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop())
          streamRef.current = null
          setMediaStream(null)
        }

        try {
          // Create blob from recorded chunks
          const mimeType = mediaRecorder.mimeType || 'audio/webm'
          const recordedBlob = new Blob(chunksRef.current, { type: mimeType })

          // Convert to ArrayBuffer
          const arrayBuffer = await recordedBlob.arrayBuffer()

          // Create AudioContext and decode audio
          if (!audioContextRef.current) {
            const audioWindow = window as Window & {
              AudioContext?: typeof AudioContext
              webkitAudioContext?: typeof AudioContext
            }
            const AudioContextClass = audioWindow.AudioContext ?? audioWindow.webkitAudioContext
            if (!AudioContextClass) {
              throw new Error('AudioContext is not supported in this browser')
            }
            audioContextRef.current = new AudioContextClass()
          }
          const audioContext = audioContextRef.current
          if (!audioContext) {
            throw new Error('Failed to initialize audio context')
          }
          const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)

          // Convert AudioBuffer to WAV
          const wavBlob = audioBufferToWav(audioBuffer)

          // Check file size (25MB limit)
          const maxSize = 25 * 1024 * 1024
          if (wavBlob.size > maxSize) {
            setError('Recording is too large (max 25MB)')
            setRecordingState('idle')
            setRecordingDuration(0)
            chunksRef.current = []
            resolve(null)
            return
          }

          // Create WAV file
          const wavFile = new File([wavBlob], `voice-message-${Date.now()}.wav`, {
            type: 'audio/wav',
          })

          setRecordingState('idle')
          setRecordingDuration(0)
          chunksRef.current = []
          mediaRecorderRef.current = null

          resolve(wavFile)
        } catch (err) {
          console.error('Failed to convert audio to WAV:', err)
          setError('Failed to process audio recording')
          setRecordingState('idle')
          setRecordingDuration(0)
          chunksRef.current = []
          mediaRecorderRef.current = null
          resolve(null)
        } finally {
          if (audioContextRef.current) {
            await audioContextRef.current.close().catch(() => {})
            audioContextRef.current = null
          }
        }
      }

      mediaRecorder.stop()
    })
  }, [])

  /**
   * Cancel recording without saving
   */
  const cancelRecording = useCallback(() => {
    cleanupResources()
    setMediaStream(null)
    setRecordingState('idle')
    setRecordingDuration(0)
    setError(null)
  }, [cleanupResources])

  useEffect(() => {
    return () => {
      cleanupResources()
    }
  }, [cleanupResources])

  return {
    recordingState,
    startRecording,
    stopRecording,
    cancelRecording,
    recordingDuration,
    error,
    mediaStream,
  }
}
