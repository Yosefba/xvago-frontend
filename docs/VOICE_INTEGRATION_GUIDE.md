# Voice Message Integration - Quick Start

## Endpoint

```
POST /chats/:chatId/message/voice/stream
```

## Request

```javascript
const formData = new FormData()
formData.append('audio', audioBlob, 'recording.mp3')

fetch(`/chats/${chatId}/message/voice/stream`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: formData,
})
```

## Response Events (SSE)

| Event           | Data                       | When                            |
| --------------- | -------------------------- | ------------------------------- |
| `transcription` | `{ text, messageId, seq }` | User's audio as text            |
| `data`          | `{ token }`                | AI response (streamed)          |
| `title`         | `{ title }`                | Chat title (first message only) |
| `done`          | `{}`                       | Stream complete                 |
| `error`         | `{ message }`              | Error occurred                  |

## Frontend Code

```javascript
const eventSource = new EventSource(`/chats/${chatId}/message/voice/stream`)

// User's transcribed message
eventSource.addEventListener('transcription', e => {
  const { text } = JSON.parse(e.data)
  displayUserMessage(text)
})

// AI response tokens
eventSource.addEventListener('message', e => {
  const { token } = JSON.parse(e.data)
  appendToAIResponse(token)
})

// Completion
eventSource.addEventListener('done', () => {
  eventSource.close()
})
```

## React Hook

```typescript
function useVoiceMessage(chatId: string, audioBlob: Blob) {
  const [transcription, setTranscription] = useState('')
  const [response, setResponse] = useState('')

  useEffect(() => {
    const es = new EventSource(`/chats/${chatId}/message/voice/stream`)

    es.addEventListener('transcription', e => setTranscription(JSON.parse(e.data).text))

    es.addEventListener('message', e => setResponse(prev => prev + JSON.parse(e.data).token))

    es.addEventListener('done', () => es.close())

    return () => es.close()
  }, [chatId, audioBlob])

  return { transcription, response }
}
```

## Key Points

- **Audio formats:** WAV or MP3, max 25MB
- **First event:** `transcription` - the user's message
- **Then:** `data` tokens - the AI's response (same as text endpoint)
- **Same streaming:** Uses your existing text model with all features (tools, etc.)
- **Event parsing:** Named events use `event:`, tokens use default `data:`
