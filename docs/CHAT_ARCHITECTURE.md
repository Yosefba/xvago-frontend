# Chat Frontend Architecture

## Data flow

1. `ChatRunContext` exposes the stable command and status API consumed by chat UI.
2. Admission creates or adopts a durable run and reconciles optimistic messages.
3. Replay or streaming events are decoded once and applied to ordered run items.
4. Text deltas are accumulated in memory and committed on animation frames.
5. Recovery cursors are retained in memory, throttled to session storage, and flushed at lifecycle boundaries.
6. Durable history replaces local state after replay gaps, refreshes, and terminal reconciliation.

## Boundaries

- `lib/api`: transport and response normalization only.
- `lib/chat`: pure timeline, admission, replay recovery, and recovery-storage behavior.
- `contexts`: React composition and application state integration.
- `components/ChatInterface/travel-artifact`: hotel artifact model and presentation modules.

Library modules must not import application contexts or visual components. The public
`useChatRun` interface and existing API barrel remain compatibility boundaries.

## Performance invariants

- Never issue a React state update for each provider token.
- Never write every replay cursor to browser storage.
- Never reorder run items outside their server sequence.
- Refresh durable history when replay cannot prove continuity.
- Keep hotel payload transformations outside render paths where practical.

Run `npm run architecture` after changing production TypeScript. Existing oversized files are
ratcheted and cannot grow; new production files must stay below the changed-file hard limit.
