# Voice Message API Documentation

Voice streaming now uses the same run-based contract as text streaming.
Use `CHAT_RUNS_FRONTEND_INTEGRATION_GUIDE.md` as the source of truth.

## Endpoint

`POST /api/chats/:chatId/messages/voice/stream`

Request type: `multipart/form-data`

Fields:

- `mode`: `new | resume`
- `audio`: required for `mode=new`
- `resumeFromMessageId`: optional assistant message id for `mode=resume`

## Events

Voice streams emit the normal run events:

- `status`
- `input.transcribed`
- `run.started` or `run.resumed`
- `message.assistant.delta`
- `message.tool.result`
- `message.assistant.checkpoint`
- `run.completed`
- `run.cancelled`
- `run.failed`

Cancellation is run-scoped:

`POST /api/chat-runs/:runId/cancel`

Resume by starting another voice stream with `mode=resume`; no audio file is required.
