# Stream Pause And Resume Guide

Pause/resume is now run-based. Use `CHAT_RUNS_FRONTEND_INTEGRATION_GUIDE.md`
as the source of truth for endpoint payloads and SSE events.

## Current Flow

1. Start a stream with `POST /api/chats/:chatId/messages/stream` or `POST /api/chats/:chatId/messages/voice/stream`.
2. Store `runId` and `assistantMessageId` from `run.started` or `run.resumed`.
3. Cancel with `POST /api/chat-runs/:runId/cancel`.
4. Treat the response status `CANCEL_REQUESTED` as an acknowledgement, then wait for `run.cancelled` or poll `GET /api/chat-runs/:runId`.
5. Resume with `mode=resume` and optionally `resumeFromMessageId`.

## Persistence

Assistant checkpoints are persisted while streaming and emitted as
`message.assistant.checkpoint`. If the connection drops, the frontend can poll
the run status and resume from the incomplete assistant message once the run is
cancelled.
