import { Elysia } from "elysia";

// Create a new Elysia instance
const app = new Elysia();

// Example data store
const users = [
  { id: 1, name: "John Doe", email: "john@example.com", active: true },
  { id: 2, name: "Jane Smith", email: "jane@example.com", active: true }
];

// Custom error classes
class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

class NotFoundError extends Error {
  constructor(resource: string, id: number) {
    super(`${resource} with ID ${id} not found`);
    this.name = "NotFoundError";
  }
}

class UnauthorizedError extends Error {
  constructor(message: string = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

// Global error handler
app.onError(({ code, error, set }) => {
  console.error(`Error caught: ${code}`, error);
  
  // Set appropriate status code based on error type
  if (error instanceof ValidationError) {
    set.status = 400;
    return {
      error: "Validation Error",
      message: error.message,
      code: "VALIDATION_ERROR"
    };
  } else if (error instanceof NotFoundError) {
    set.status = 404;
    return {
      error: "Not Found",
      message: error.message,
      code: "NOT_FOUND_ERROR"
    };
  } else if (error instanceof UnauthorizedError) {
    set.status = 401;
    return {
      error: "Unauthorized",
      message: error.message,
      code: "UNAUTHORIZED_ERROR"
    };
  } else {
    // For unexpected errors
    set.status = 500;
    return {
      error: "Internal Server Error",
      message: "Something went wrong",
      code: "INTERNAL_ERROR"
    };
  }
});

// Route that demonstrates different types of errors
app.get("/users/:id", ({ params }) => {
  const id = parseInt(params.id);
  
  // Validation error example
  if (isNaN(id)) {
    throw new ValidationError("User ID must be a number");
  }
  
  // Not found error example
  const user = users.find(u => u.id === id);
  if (!user) {
    throw new NotFoundError("User", id);
  }
  
  return {
    message: "User found",
    data: user
  };
});

// Route that demonstrates business logic error
app.post("/users", ({ body }) => {
  // Validation checks
  if (!body.name) {
    throw new ValidationError("Name is required");
  }
  
  if (!body.email) {
    throw new ValidationError("Email is required");
  }
  
  if (typeof body.name !== "string" || body.name.length < 2) {
    throw new ValidationError("Name must be at least 2 characters long");
  }
  
  // Check if email format is valid
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(body.email)) {
    throw new ValidationError("Invalid email format");
  }
  
  // Check if user already exists
  const existingUser = users.find(u => u.email === body.email);
  if (existingUser) {
    throw new ValidationError("User with this email already exists");
  }
  
  // Create new user
  const newUser = {
    id: users.length + 1,
    ...body,
    active: true
  };
  
  users.push(newUser);
  
  return {
    message: "User created successfully",
    data: newUser
  };
});

// Route that demonstrates authorization error
app.get("/admin/secret", ({ headers }) => {
  const authHeader = headers.authorization;
  
  if (!authHeader || authHeader !== "Bearer secret-token") {
    throw new UnauthorizedError("Admin access token required");
  }
  
  return {
    message: "Secret admin data",
    data: {
      adminOnlyInfo: "This is sensitive information",
      timestamp: new Date().toISOString()
    }
  };
});

// Route that throws an unexpected error (for demonstration)
app.get("/throw-error", () => {
  // Simulate an unexpected error
  throw new Error("This is an unexpected error for testing");
});

// Health check endpoint
app.get("/health", () => ({
  status: "OK",
  timestamp: new Date().toISOString(),
  uptime: process.uptime()
}));

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3008, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Error Handling Example is running at http://localhost:${server.port}`);
console.log("Try these endpoints to see different error types:");
console.log(`- GET http://localhost:${server.port}/users/1 (valid)`);
console.log(`- GET http://localhost:${server.port}/users/abc (validation error)`);
console.log(`- GET http://localhost:${server.port}/users/999 (not found error)`);
console.log(`- POST http://localhost:${server.port}/users (with invalid data)`);
console.log(`- GET http://localhost:${server.port}/admin/secret (unauthorized error)`);
console.log(`- GET http://localhost:${server.port}/throw-error (unexpected error)`);

// Export the app for testing purposes
export default app;