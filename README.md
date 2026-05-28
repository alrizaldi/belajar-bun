# Learning Elysia.js with Bun

A comprehensive guide to learning Elysia.js framework with Bun runtime, from beginner to expert level.

## Learning Path

### Level 1: Beginner - Getting Started
1. Basic Server Setup
2. Route Definition (GET, POST, PUT, DELETE)
3. Path Parameters
4. Query Parameters
5. Request Body Handling

### Level 2: Intermediate - Core Concepts
1. Validation & Type Safety
2. Middlewares
3. Hooks
4. Static Files
5. Error Handling

### Level 3: Advanced - Ecosystem Features
1. Plugins System
2. Database Integration
3. Authentication & Authorization
4. WebSocket Support
5. Testing Strategies

### Level 4: Expert - Performance & Production
1. Performance Optimization
2. Deployment Strategies
3. Monitoring & Logging
4. Security Best Practices
5. Microservices Architecture

## Project Structure
```
src/
├── level-1/
│   ├── basic-server.ts
│   ├── routes.ts
│   ├── params.ts
│   └── body-handling.ts
├── level-2/
│   ├── validation.ts
│   ├── middleware.ts
│   ├── hooks.ts
│   ├── static-files.ts
│   └── error-handling.ts
├── level-3/
│   ├── plugins.ts
│   ├── database.ts
│   ├── auth.ts
│   ├── websocket.ts
│   └── testing.ts
├── level-4/
│   ├── performance.ts
│   ├── deployment.ts
│   ├── monitoring.ts
│   └── security.ts
└── index.ts (main entry point)
```

## Running Examples

Each example can be run individually:

```bash
# Run basic server example
bun run src/level-1/basic-server.ts

# Run validation example
bun run src/level-1/validation.ts

# And so on...
```

## Prerequisites

- Bun runtime installed
- Basic TypeScript knowledge
- Understanding of REST APIs