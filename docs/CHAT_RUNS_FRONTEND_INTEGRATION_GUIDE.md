# Chat Runs Frontend Integration Guide

This guide documents the run-based streaming contract used by the backend chat APIs.

## 1. High-level model

A streamed assistant response is a **run**.

- One chat can have at most one active run at a time.
- Each run has a `runId`.
- Cancellation is run-scoped (`POST /api/chat-runs/:runId/cancel`).
- Resume continues from the last `INCOMPLETE` assistant message.
- Stream transport is **SSE over `POST`** (so use `fetch` streaming, not `EventSource`).

## 2. Auth and guest behavior

All chat routes use cookie/session auth conventions:

- Authenticated users: backend attaches `userId` from `auth_token` cookie.
- Guest users: backend uses Express session.
- Guest chats are persisted in PostgreSQL and return a normal DB chat UUID.
- Guest access is still scoped by the `connect.sid` session cookie, and guest chats expire after 7 days by default.

## 2.1 Shared request headers

Send the browser timezone on every API request from the shared frontend API
client. The chat model and hotel tools use it to interpret relative dates like
`today`, `tomorrow`, and `next Friday`.

```ts
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone

fetch(url, {
  ...options,
  headers: {
    ...options.headers,
    'X-Xvago-Time-Zone': timeZone,
  },
})
```

The backend uses this header first, then falls back to Cloudflare `CF-Timezone`
if that managed transform is enabled.

## 3. Endpoint reference

## 3.1 Create chat

`POST /api/chats`

Response:

```json
{
  "id": "chat-uuid",
  "startedAt": "2026-03-01T10:00:00.000Z",
  "finishedAt": null,
  "lastActivityAt": "2026-03-01T10:00:00.000Z",
  "expiresAt": "2026-03-08T10:00:00.000Z"
}
```

`expiresAt` is only present for guest chats.

## 3.2 Start text stream

`POST /api/chats/:chatId/messages/stream`

Body:

```json
{
  "mode": "new",
  "content": "Find me a hotel in Berlin under 200 EUR"
}
```

Resume:

```json
{
  "mode": "resume",
  "resumeFromMessageId": "optional-assistant-message-id"
}
```

Notes:

- `content` is required for `mode=new`.
- `resumeFromMessageId` is optional for `mode=resume`; backend defaults to last `INCOMPLETE` assistant message.
- If another run is active for the same chat, backend returns `409`.

## 3.3 Start voice stream

`POST /api/chats/:chatId/messages/voice/stream`

Request: `multipart/form-data`

Fields:

- `mode`: `new | resume`
- `audio`: required for `mode=new`, ignored for `mode=resume`
- `resumeFromMessageId`: optional for `mode=resume`

## 3.4 Cancel run

`POST /api/chat-runs/:runId/cancel`

Response (`202`):

```json
{
  "runId": "uuid",
  "status": "CANCEL_REQUESTED"
}
```

The active local runner normally emits `run.cancelled` when cancellation finalizes. If the run is executing on another server instance or the process disappeared, the API may remain in `CANCEL_REQUESTED` until the stale-run sweeper finalizes it.

## 3.5 Poll run status

`GET /api/chat-runs/:runId`

Response:

```json
{
  "runId": "uuid",
  "chatId": "uuid-or-session-id",
  "status": "RUNNING",
  "assistantMessageId": "uuid",
  "resumable": false,
  "startedAt": "2026-03-01T10:01:00.000Z",
  "completedAt": null
}
```

## 3.6 Existing non-stream endpoints

- `GET /api/chats/:chatId/history`
- `GET /api/chats/:chatId/messages?offset=0&limit=20`
- `GET /api/users/chats`

`GET /api/users/chats` includes:

- `lastActivityAt`: denormalized recency timestamp for list sorting.
- `finishedAt`: semantic end-state timestamp (typically `null` unless explicitly used).

## 4. SSE event protocol

All payloads are sent as **named SSE events**.

## 4.1 Event list

- `run.started`
- `run.resumed`
- `status`
- `run.progress`
- `input.transcribed` (voice only)
- `message.assistant.delta`
- `message.tool.result`
- `message.assistant.checkpoint`
- `run.completed`
- `chat.title.updated` (first `mode=new` turn only, best-effort)
- `run.cancelled`
- `run.failed`

## 4.2 Event payloads

`run.started`

```json
{
  "runId": "uuid",
  "chatId": "chatId",
  "mode": "new",
  "inputKind": "text",
  "assistantMessageId": "uuid"
}
```

`run.resumed`

```json
{
  "runId": "uuid",
  "chatId": "chatId",
  "resumedFromMessageId": "uuid",
  "assistantMessageId": "uuid"
}
```

`status`

```json
{
  "status": "thinking",
  "message": "Thinking..."
}
```

`run.progress`

```json
{
  "runId": "uuid",
  "seq": 1,
  "phase": "checking_availability",
  "message": "Checking availability in Paris, France",
  "status": "started",
  "items": [
    {
      "kind": "hotel",
      "id": "hotel-id",
      "label": "Hotel Example",
      "hotelId": "hotel-id",
      "artifactId": "search-id",
      "supplierCode": "liteapi",
      "supplierHotelId": "supplier-hotel-id",
      "availabilityStatus": "available",
      "minRate": { "amount": 120, "currency": "USD" },
      "mainImageUrl": "https://example.com/hotel.jpg"
    }
  ],
  "metrics": {
    "candidateCount": 12,
    "consideredCount": 12,
    "totalCandidateCount": 12,
    "availableQuoteCount": 8,
    "noRateCount": 4
  }
}
```

Progress events are user-safe summaries of backend work; they are not model
chain-of-thought. Render them as an optional expandable run timeline, ordered by
`seq`. `status` is the older coarse compatibility event; `run.progress` powers
the richer timeline. Clients should expect progress on ordinary model turns even
when no tool card is produced. Supported progress statuses are `started`,
`updated`, `completed`, and `failed`. Hotel progress `items` provide compact
references for candidate/result rows and may include `artifactId` once a search
artifact has been created.

Semantic progress checkpoints are persisted. Live SSE may include transient
`updated` progress events, but refresh/reopen restores only durable checkpoints
such as phase starts, completions, failures, and final result summaries. On chat
refresh, `GET /api/chats/:chatId/history` returns persisted progress under
assistant messages:

```json
{
  "id": "assistant-message-id",
  "role": "assistant",
  "content": "Assistant text",
  "status": "COMPLETED",
  "runId": "uuid",
  "progress": [
    {
      "runId": "uuid",
      "seq": 1,
      "phase": "thinking",
      "message": "Reading your request",
      "status": "started",
      "createdAt": "2026-06-01T10:00:01.000Z"
    }
  ]
}
```

`input.transcribed`

```json
{
  "text": "transcribed speech",
  "messageId": "uuid",
  "seq": 1
}
```

`message.assistant.delta`

```json
{
  "runId": "uuid",
  "messageId": "uuid",
  "delta": "next token/chunk"
}
```

`message.tool.result`

```json
{
  "runId": "uuid",
  "message": {
    "...": "tool metadata/data"
  }
}
```

Hotel search tool results now use the generic travel artifact contract:

```json
{
  "runId": "uuid",
  "message": {
    "component": "travel_artifact",
    "text": "Hotels in Paris, France",
    "summary": "Found 12 hotels in Paris, France. 4 nights, 2 guests.",
    "artifact": {
      "kind": "hotel_search",
      "version": 1,
      "id": "search-id",
      "status": "fresh",
      "createdAt": "2026-06-01T10:00:00.000Z",
      "expiresAt": "2026-06-01T10:30:00.000Z",
      "criteria": {
        "destination": {
          "query": "Paris",
          "name": "Paris, France",
          "coordinates": { "latitude": 48.8566, "longitude": 2.3522 }
        },
        "radius": 20000,
        "checkIn": "2026-06-01",
        "checkOut": "2026-06-05",
        "guests": [{ "adults": 2, "children": [] }],
        "currency": "USD",
        "residency": "CZ",
        "locale": "en"
      },
      "results": {
        "total": 12,
        "page": 1,
        "pageSize": 5,
        "totalPages": 3,
        "hotels": []
      },
      "actions": {
        "getPage": {
          "method": "POST",
          "endpoint": "/api/hotels/chat-search/results",
          "body": { "searchId": "search-id", "page": 2, "pageSize": 5 }
        },
        "refetch": {
          "method": "POST",
          "endpoint": "/api/hotels/chat-search",
          "body": {
            "destination": "Paris, France",
            "cityName": "Paris, France",
            "latitude": 48.8566,
            "longitude": 2.3522,
            "radius": 20000,
            "checkIn": "2026-06-01",
            "checkOut": "2026-06-05",
            "guests": [{ "adults": 2, "children": [] }],
            "currency": "USD"
          }
        },
        "updateSearch": {
          "editable": ["destination", "checkIn", "checkOut", "guests", "filters"]
        }
      }
    }
  }
}
```

Render the first five hotels from `artifact.results.hotels`; fetch more pages
through `actions.getPage`. If `artifact.status` is `requires_user_update`, ask
the user to edit dates/guests before refetching.

Chat artifacts are historical snapshots. When reopening an old chat, render the
saved prices exactly as returned and do not refetch automatically. Use
`actions.refetch` only after an explicit user action. Hotel-name searches may
return cards with `availabilityStatus: "no_rates"` and no `minRate`; render
those as matched hotels with no rates for the selected dates. If
`artifact.results.total` is `0`, render a normal empty state. For hotel-name
artifacts, `actions.refetch.body` may also include `hotelName` and
`includeUnavailable: true`.

`message.assistant.checkpoint`

```json
{
  "runId": "uuid",
  "messageId": "uuid",
  "length": 1234
}
```

Checkpoints are emitted periodically while an assistant message is streaming. The backend persists the current assistant content before emitting this event, currently every ~2 seconds or after ~750 new characters, whichever comes first.

`run.completed`

```json
{
  "runId": "uuid",
  "chatId": "chatId",
  "assistantMessageId": "uuid"
}
```

`chat.title.updated`

```json
{
  "runId": "uuid",
  "chatId": "chatId",
  "title": "Hotels in Berlin Under 200 EUR"
}
```

`run.cancelled`

```json
{
  "runId": "uuid",
  "chatId": "chatId",
  "assistantMessageId": "uuid",
  "resumable": true
}
```

`run.failed`

```json
{
  "runId": "uuid",
  "chatId": "chatId",
  "message": "error text"
}
```

## 5. Client state machine

Recommended run state in UI:

- `idle`
- `starting`
- `running`
- `cancel_requested`
- `cancelled`
- `completed`
- `failed`

Transitions:

1. send stream request -> `starting`
2. `run.started` or `run.resumed` -> `running`
3. cancel request sent -> `cancel_requested`
4. `run.cancelled` -> `cancelled`
5. `run.completed` -> `completed`
6. `run.failed` -> `failed`

## 6. Streaming implementation (fetch + SSE parser)

Because streaming is `POST`, use `fetch` + `ReadableStream` parser.

```ts
export type ChatSSEEvent = {
  type: string
  data: any
}

function parseSSEChunk(buffer: string): { events: ChatSSEEvent[]; rest: string } {
  const events: ChatSSEEvent[] = []
  const parts = buffer.split('\n\n')
  const rest = parts.pop() ?? ''

  for (const part of parts) {
    const lines = part.split('\n')
    let eventType = 'message'
    let data = ''

    for (const line of lines) {
      if (line.startsWith('event:')) {
        eventType = line.slice(6).trim()
      } else if (line.startsWith('data:')) {
        data += line.slice(5).trim()
      }
    }

    if (!data) continue

    try {
      events.push({ type: eventType, data: JSON.parse(data) })
    } catch {
      // ignore malformed chunk
    }
  }

  return { events, rest }
}

export async function streamTextRun(
  chatId: string,
  body: { mode: 'new' | 'resume'; content?: string; resumeFromMessageId?: string },
  onEvent: (event: ChatSSEEvent) => void
): Promise<void> {
  const response = await fetch(`/api/chats/${chatId}/messages/stream`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok || !response.body) {
    const text = await response.text()
    throw new Error(`Stream start failed: ${response.status} ${text}`)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const { events, rest } = parseSSEChunk(buffer)
    buffer = rest

    for (const event of events) {
      onEvent(event)
    }
  }
}
```

## 7. React integration pattern

Store these values in run state:

- `runId: string | null`
- `assistantMessageId: string | null`
- `status: idle|starting|running|cancel_requested|cancelled|completed|failed`
- `assistantText: string`
- `lastError: string | null`

Event handling rules:

- On `run.started`/`run.resumed`: set `runId`, `assistantMessageId`, `status=running`.
- On `message.assistant.delta`: append `delta` to `assistantText`.
- On `message.assistant.checkpoint`: optionally mark the assistant message as server-saved through `length`.
- On `status`: show progress label.
- On `message.tool.result`: render tool cards in timeline.
- On `run.completed`: mark done and refresh history if needed.
- On `chat.title.updated`: update chat title in sidebar/header immediately.
- On `run.cancelled`: surface Resume button.
- On `run.failed`: show error and allow retry.

Short frontend prompt:

```text
Handle new SSE event "chat.title.updated" with payload { runId, chatId, title }.
When received, patch chat list item and active chat header title in local state without refetch.
```

## 8. Cancel and resume UX

Cancel flow:

1. user clicks cancel
2. call `POST /api/chat-runs/:runId/cancel`
3. set local state `cancel_requested`
4. wait for `run.cancelled` event

Resume flow:

1. user clicks resume
2. call stream endpoint with `mode=resume`
3. optionally send `resumeFromMessageId`
4. append future deltas to existing partial assistant message in UI

## 9. Voice flow specifics

For new voice run:

1. upload audio with `mode=new`
2. wait for `input.transcribed`
3. render user message from transcription
4. process assistant deltas as normal

For resume voice run:

- Use `mode=resume` without `audio`.

## 10. Error and retry matrix

- `400`: invalid payload (missing `content` for `mode=new`, etc)
- `403`: forbidden chat/run access
- `404`: run not found
- `409`: active run already exists for chat
- `422`: invalid resume target
- `500`: backend/provider error

Retry guidance:

- For `409`: either cancel active run or poll `GET /api/chat-runs/:runId`.
- For `run.failed`: show “Try again” with `mode=new` (or `mode=resume` if last assistant is incomplete).
- For network disconnect: poll run status, then resume if run ended as cancelled/incomplete.

## 11. `lastActivityAt` semantics

`GET /api/users/chats` includes `lastActivityAt`:

- equals `updated_at` of the latest message in the chat (by sequence).
- `null` only when chat has no messages yet.

Use `lastActivityAt` for list sorting/recency, and `isResumable` + `hasIncompleteMessage` for run/continue behavior.

## 12. Production hardening checklist

- Guard against duplicate submit while `status=starting|running`.
- Debounce cancel button.
- Persist active `runId` in memory/state store (not localStorage for guests).
- Handle tab close/reopen with status poll endpoint.
- Add telemetry for event ordering anomalies and stream failures.
- Cap max displayed token buffer per message for huge outputs.
