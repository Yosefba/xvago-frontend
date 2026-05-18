# Chat Controller Refactor - Architecture Documentation

> Legacy note: this architecture note predates run-based streaming. For the current public API and SSE contract, use `CHAT_RUNS_FRONTEND_INTEGRATION_GUIDE.md`.

## Overview

This document explains the refactored chat controller architecture, following best practices and SOLID principles.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      HTTP Request                            │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                   ChatController                             │
│  • Handles HTTP request/response                             │
│  • Validates input                                           │
│  • Delegates to services                                     │
│  • Thin layer - no business logic                           │
└─────────────────────┬───────────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
┌─────────────┐ ┌──────────────┐ ┌────────────────────────┐
│ChatService  │ │Streaming     │ │ConversationOrchestrator│
│             │ │Service       │ │                        │
│• CRUD ops   │ │              │ │• LLM interaction       │
│• Data layer │ │• SSE setup   │ │• Tool execution        │
│• Validation │ │• Event send  │ │• Flow coordination     │
│             │ │• Cleanup     │ │• Error recovery        │
└─────────────┘ └──────────────┘ └────────────────────────┘
       │                                   │
       │                                   │
       ▼                                   ▼
┌─────────────────────┐         ┌──────────────────┐
│   TypeORM Repos     │         │  LLM Services    │
│  • User             │         │  • OpenRouter    │
│  • Chat             │         │  • DeepInfra     │
│  • Message          │         │  • Tool Service  │
└─────────────────────┘         └──────────────────┘
```

## Key Components

### 1. ChatController (Controller Layer)
**File**: `src/controllers/ChatController.new.ts`

**Responsibilities**:
- HTTP request/response handling
- Input validation (using DTOs)
- Delegating to appropriate services
- Error handling (using try/catch and error middleware)

**Best Practices**:
- Thin controller - no business logic
- Dependency injection ready
- Consistent error handling pattern
- Async/await with proper error propagation
- Clear method signatures with types

**Example**:
```typescript
async postMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // 1. Validate input
    const { chatId } = req.params;
    await this.chatService.getChatById(chatId);

    // 2. Setup streaming
    this.streamingService.initializeSSE(res);

    // 3. Delegate to orchestrator
    await this.conversationOrchestrator.processConversationFlow(chatId, res);

    // 4. Cleanup
    this.streamingService.sendDone(res);
  } catch (error) {
    // 5. Error handling
    next(error);
  } finally {
    // 6. Always cleanup resources
    this.streamingService.closeConnection(res);
  }
}
```

### 2. ChatService (Data Layer)
**File**: `src/services/chat.service.ts`

**Responsibilities**:
- CRUD operations for Chat and Message entities
- Database transactions
- Data validation
- Query optimization

**Best Practices**:
- Single responsibility - only data operations
- Custom error classes for better error handling
- Validation methods
- TypeORM best practices (proper relations, transactions)

**Key Methods**:
- `createChat(userId: string): Promise<Chat>`
- `addMessage(chatId: string, msg: ModelMessage): Promise<Message>`
- `getChatById(chatId: string): Promise<Chat>`
- `getUserChats(params): Promise<PaginatedResult>`

### 3. StreamingService (Streaming Layer)
**File**: `src/services/streaming.service.ts`

**Responsibilities**:
- SSE connection management
- Event formatting and sending
- Heartbeat/keep-alive
- Connection cleanup

**Best Practices**:
- Encapsulates all SSE logic
- Proper resource cleanup
- Heartbeat to prevent timeouts
- Error handling for connection issues

**Key Methods**:
- `initializeSSE(res: Response): void`
- `startHeartbeat(res: Response): void`
- `sendToken(res: Response, token: string): void`
- `sendError(res: Response, error: Error): void`
- `closeConnection(res: Response): void`

### 4. ConversationOrchestrator (Business Logic Layer)
**File**: `src/services/conversation-orchestrator.service.ts`

**Responsibilities**:
- Orchestrating conversation flow
- LLM interaction coordination
- Tool execution and retry logic
- Self-correction flow

**Best Practices**:
- Separation of concerns - each method has one job
- Error recovery with retry logic (one level deep)
- Clear state management
- Logging for debugging

**Flow**:
1. Stream LLM response
2. Handle tool calls (if any)
3. Execute tools
4. Handle errors with self-correction
5. Get LLM explanation of results

### 5. Error Handling
**File**: `src/errors/ChatErrors.ts`

**Custom Error Classes**:
- `ChatError` - Base error class
- `ChatNotFoundError` - 404 errors
- `InvalidChatIdError` - 400 validation errors
- `StreamingError` - Streaming issues
- `ToolExecutionError` - Tool failures

**Error Middleware**:
```typescript
// src/middleware/errorHandler.ts
export const errorHandler = (error, req, res, next) => {
  if (error instanceof ChatError) {
    res.status(error.statusCode).json({ error: error.message });
  } else {
    res.status(500).json({ error: 'Internal server error' });
  }
};
```

## Benefits of This Architecture

### 1. Separation of Concerns
Each component has a single, well-defined responsibility:
- Controller: HTTP handling
- ChatService: Data persistence
- StreamingService: SSE streaming
- ConversationOrchestrator: Business logic

### 2. Testability
Easy to unit test each component in isolation:
```typescript
// Mock dependencies
const mockChatService = { getChatById: jest.fn() };
const mockStreamingService = { initializeSSE: jest.fn() };
const controller = new ChatController(mockChatService, mockStreamingService);
```

### 3. Maintainability
- Clear file structure
- Self-documenting code with JSDoc comments
- Consistent patterns across the codebase
- Easy to locate and fix bugs

### 4. Scalability
- Easy to add new features (new services)
- Can swap implementations (e.g., different LLM providers)
- Can add caching, queuing, etc. without changing controller

### 5. Error Handling
- Consistent error responses
- Proper HTTP status codes
- Stack traces preserved for debugging
- Operational vs. programming errors separated

## Migration Guide

### Step 1: Install new files
All new files are in place:
- `src/controllers/ChatController.new.ts`
- `src/services/streaming.service.ts`
- `src/services/conversation-orchestrator.service.ts`
- `src/errors/ChatErrors.ts`
- `src/middleware/errorHandler.ts`

### Step 2: Update ChatService
The existing ChatService has been updated with:
- Validation methods
- Better error handling
- Improved type safety

### Step 3: Switch to new controller
1. Backup old controller: `mv ChatController.ts ChatController.old.ts`
2. Rename new controller: `mv ChatController.new.ts ChatController.ts`
3. Test all endpoints

### Step 4: Add error middleware
In your Express app:
```typescript
import { errorHandler } from './middleware/errorHandler';

// ... routes ...

// Add at the end (after all routes)
app.use(errorHandler);
```

### Step 5: Test thoroughly
- Create chat
- Send messages
- Stream responses
- Tool execution
- Error scenarios
- Pagination
- Finish chat

## API Endpoints

### POST /chats
Create a new chat
```json
Request: { "userId": "uuid" }
Response: { "id": "uuid", "startedAt": "ISO date" }
```

### POST /api/chats/:chatId/messages/stream
Stream AI response (SSE)
```
Request: { "mode": "new", "content": "Hello" }
Response: named Server-Sent Events stream
  event: run.started
  event: message.assistant.delta
  event: run.completed
```

### GET /chats/:chatId/history
Get full chat history
```json
Response: {
  "chatId": "uuid",
  "history": [{ "role": "user", "content": "..." }]
}
```

### GET /chats/:chatId/messages?offset=0&limit=20
Paginated messages

### GET /users/chats?page=1&limit=20
List user's chats

### POST /api/chat-runs/:runId/cancel
Cancel an active run.
Mark chat as finished

## Best Practices Applied

1. **SOLID Principles**
   - Single Responsibility: Each class has one job
   - Open/Closed: Easy to extend without modifying
   - Liskov Substitution: Services are interchangeable
   - Interface Segregation: Focused interfaces
   - Dependency Inversion: Depend on abstractions

2. **Clean Code**
   - Meaningful names
   - Small, focused functions
   - Clear comments
   - Consistent formatting

3. **Error Handling**
   - Custom error classes
   - Proper HTTP status codes
   - Error middleware
   - Try/catch with finally for cleanup

4. **TypeScript**
   - Proper type annotations
   - Interface definitions
   - No `any` types (except where necessary)
   - Null safety

5. **Async/Await**
   - Consistent async patterns
   - Error propagation
   - Resource cleanup in finally blocks

## Performance Considerations

1. **Database**
   - Use indexes (already defined in entities)
   - Avoid N+1 queries
   - Use transactions for multi-step operations
   - Pagination for large datasets

2. **Streaming**
   - Heartbeat to keep connection alive
   - Flush after each write
   - Proper cleanup to prevent memory leaks

3. **Memory**
   - Stream responses (don't buffer large responses)
   - Cleanup intervals with `unref()`
   - Close connections properly

## Security Considerations

1. **Input Validation**
   - DTOs with class-validator
   - Max length limits on user input
   - Sanitization in DTOs

2. **Error Messages**
   - Don't leak sensitive info in errors
   - Different messages for dev/prod
   - Log full errors server-side only

3. **Rate Limiting**
   - Should be added at middleware level
   - Per user, per endpoint

## Future Improvements

1. **Dependency Injection Container**
   - Use InversifyJS or similar
   - Better lifecycle management
   - Easier testing

2. **Caching**
   - Redis for frequently accessed chats
   - Cache chat history
   - Invalidate on updates

3. **Background Jobs**
   - Already partially implemented with BullMQ
   - Can expand for more async operations

4. **Monitoring**
   - Add metrics (response time, error rates)
   - APM integration
   - Health checks

5. **Testing**
   - Unit tests for each service
   - Integration tests for controller
   - E2E tests for complete flows

## Conclusion

This refactored architecture provides a solid foundation for building scalable, maintainable chat functionality. Each component has a clear responsibility, making the code easier to understand, test, and extend.
