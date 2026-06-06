export interface RunReplayRecoveryOptions<Event, Status> {
  initialLastEventId: string | null
  signal: AbortSignal
  stream: (
    lastEventId: string | null,
    onEvent: (event: Event, eventId?: string) => Promise<void>,
    signal: AbortSignal
  ) => Promise<void>
  applyEvent: (event: Event) => Promise<boolean>
  refreshHistory: (reason: 'replay-unavailable' | 'replay-ended-without-terminal') => Promise<void>
  getStatus: () => Promise<Status>
  applyStatus: (status: Status) => Promise<void>
  isStatusActive: (status: Status) => boolean
  getCheckpointEventId: (status: Status) => string | null
  isReplayUnavailable: (error: unknown) => boolean
  onCursor: (eventId: string) => void
  onTerminal: () => void
  log?: (message: string, error?: unknown) => void
  wait?: (delayMs: number) => Promise<void>
}

export async function recoverRunReplay<Event, Status>(
  options: RunReplayRecoveryOptions<Event, Status>
): Promise<void> {
  let lastEventId = options.initialLastEventId
  let terminalEventSeen = false
  let backoffMs = 500
  const wait =
    options.wait ?? ((delayMs: number) => new Promise(resolve => setTimeout(resolve, delayMs)))

  while (!options.signal.aborted && !terminalEventSeen) {
    let durableHistoryRefreshed = false
    try {
      await options.stream(
        lastEventId,
        async (event, eventId) => {
          terminalEventSeen = await options.applyEvent(event)
          if (eventId) {
            lastEventId = eventId
            options.onCursor(eventId)
          }
        },
        options.signal
      )
      if (terminalEventSeen || options.signal.aborted) return
      await options.refreshHistory('replay-ended-without-terminal')
      durableHistoryRefreshed = true
    } catch (error) {
      if (options.signal.aborted) return
      if (options.isReplayUnavailable(error)) {
        try {
          await options.refreshHistory('replay-unavailable')
          durableHistoryRefreshed = true
        } catch (refreshError) {
          options.log?.('Replay fallback history refresh failed', refreshError)
        }
      } else {
        options.log?.('Replay connection interrupted', error)
      }
    }

    try {
      const status = await options.getStatus()
      await options.applyStatus(status)
      if (!options.isStatusActive(status)) {
        if (!durableHistoryRefreshed) {
          try {
            await options.refreshHistory('replay-ended-without-terminal')
          } catch (error) {
            options.log?.('Terminal history reconciliation failed', error)
          }
        }
        options.onTerminal()
        return
      }
      if (!lastEventId) {
        const checkpoint = options.getCheckpointEventId(status)
        if (checkpoint) {
          lastEventId = checkpoint
          options.onCursor(checkpoint)
        }
      }
    } catch (error) {
      options.log?.('Replay status reconciliation failed', error)
    }

    await wait(backoffMs)
    backoffMs = Math.min(5_000, backoffMs * 2)
  }
}
