# Belajar Bun + Elysia Framework

This project is designed to help you learn Bun and the Elysia framework systematically, organized by skill levels from beginner to expert.

## Prerequisites

- **Bun runtime** installed on your system (required!)
  - Download from [official Bun website](https://bun.sh/)
  - Verify installation with `bun --version` command
  - **Important**: This project uses Bun's native capabilities and will not work with Node.js-only environments

## Getting Started

1. Clone this repository
2. Install dependencies: `bun install`
3. Run the unified server: `bun run src/index.ts`
4. Visit `http://localhost:3000` to see the dashboard with all examples

## Project Structure

This project follows a systematic learning path organized by levels and follows modern best practices:

```
src/
├── index.ts              # Main entry point
├── controllers/          # Route handlers organized by level
│   ├── level1Controller.ts
│   ├── level2Controller.ts
│   ├── level3Controller.ts
│   └── level4Controller.ts
├── routes/               # Route definitions
│   └── mainRouter.ts
├── utils/                # Shared utilities and schemas
│   └── schemas.ts
├── middleware/           # Reusable middleware
├── plugins/              # Elysia plugins
└── level-[1-4]/          # Legacy files (for reference)
```

### Level 1: Beginner
- Basic server setup
- HTTP routes (GET, POST, PUT, DELETE)
- Path and query parameters
- Request body handling

### Level 2: Intermediate
- Input validation and type safety
- Middleware implementation
- Hooks system
- Static file serving
- Error handling

### Level 3: Advanced
- Plugin system
- Database integration
- Authentication
- WebSocket support
- Testing strategies

### Level 4: Expert
- Performance optimization
- Security best practices
- Monitoring and metrics

## Running the Project

Instead of running each example separately, all examples are now available in a single unified server:

```bash
# Run the entire project once
bun run src/index.ts
```

After starting the server, visit `http://localhost:3000` to see the dashboard with all examples from all levels. You can then explore different concepts by navigating to the respective endpoints.

## Features

- ✅ Uses Bun native capabilities (`Bun.serve`) instead of Node.js compatibility methods
- ✅ Single server approach - no need to restart when changing examples
- ✅ Modular architecture with organized controllers
- ✅ Reusable schemas and utilities
- ✅ Comprehensive examples covering all major Elysia features
- ✅ Organized by difficulty level for systematic learning
- ✅ Includes Bruno collection for API testing

## Usage Tips

1. Start with Level 1 examples and progress systematically
2. Use the dashboard at `http://localhost:3000` to navigate between examples
3. Check the `/api/examples` endpoint for a programmatic list of all available examples
4. Each endpoint demonstrates a specific concept with practical implementation
5. Review the controller files to see how different concepts are implemented

## Best Practices Implemented

- **Modular Architecture**: Controllers separated by level for better organization
- **Reusable Components**: Shared schemas and utilities in the `utils/` directory
- **Clean Code**: Well-documented code with consistent patterns
- **Type Safety**: Full TypeScript support with Elysia's type system
- **Separation of Concerns**: Clear separation between routes, controllers, and utilities

## Troubleshooting

If you encounter a "command not found" error for `bun`:
1. Verify Bun is installed by visiting https://bun.sh/
2. Check that Bun is in your PATH environment variable
3. Restart your terminal after installing Bun

## Note

This project is specifically designed to leverage Bun's native capabilities. It does not use Node.js compatibility methods or adapters. Make sure Bun is installed before running the examples.