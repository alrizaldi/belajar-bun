import { Elysia } from "elysia";

// Define a simple API with different endpoints for testing
const app = new Elysia()
  .get("/", () => ({
    message: "Welcome to the Testing Example",
    timestamp: new Date().toISOString()
  }))
  .get("/hello/:name", ({ params }) => ({
    message: `Hello, ${params.name}!`,
    name: params.name
  }))
  .post("/echo", ({ body }) => ({
    message: "Echo service",
    received: body
  }))
  .get("/user/:id", ({ params }) => {
    const id = parseInt(params.id);
    
    if (isNaN(id) || id <= 0) {
      return new Response(JSON.stringify({ error: "Invalid user ID" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    
    return {
      id,
      name: `User ${id}`,
      email: `user${id}@example.com`
    };
  })
  .get("/delayed", async () => {
    // Simulate a delayed response
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return {
      message: "Delayed response",
      timestamp: new Date().toISOString()
    };
  })
  .get("/random", () => ({
    randomValue: Math.random(),
    timestamp: new Date().toISOString()
  }))
  .post("/validate", ({ body }) => {
    // Simple validation
    if (!body.name || typeof body.name !== "string" || body.name.length < 2) {
      return new Response(JSON.stringify({ error: "Name is required and must be at least 2 characters" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    
    if (!body.email || typeof body.email !== "string" || !body.email.includes("@")) {
      return new Response(JSON.stringify({ error: "Valid email is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    
    return {
      message: "Validation passed",
      user: {
        id: Date.now(),
        name: body.name,
        email: body.email
      }
    };
  });

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3013, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Testing Example is running at http://localhost:${server.port}`);
console.log("This example is designed for testing. Here are some test examples you can run:");
console.log("");
console.log("# Test with curl or any HTTP client:");
console.log(`curl http://localhost:${server.port}/`);
console.log(`curl http://localhost:${server.port}/hello/World`);
console.log(`curl -X POST -H "Content-Type: application/json" -d '{"test":"data"}' http://localhost:${server.port}/echo`);
console.log("");
console.log("# Example test file (save as testing.test.ts):");
console.log(`
import { describe, expect, it } from "bun:test";
import { app } from "./testing";

describe("Testing Example API", () => {
  it("should return welcome message", async () => {
    const response = await app.handle(new Request("http://localhost/"));
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.message).toBe("Welcome to the Testing Example");
  });

  it("should greet with provided name", async () => {
    const response = await app.handle(new Request("http://localhost/hello/TestUser"));
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.message).toBe("Hello, TestUser!");
    expect(data.name).toBe("TestUser");
  });

  it("should echo posted data", async () => {
    const requestBody = { test: "data", number: 42 };
    const request = new Request("http://localhost/echo", {
      method: "POST",
      body: JSON.stringify(requestBody),
      headers: { "Content-Type": "application/json" }
    });
    
    const response = await app.handle(request);
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.received).toEqual(requestBody);
  });

  it("should validate user ID", async () => {
    // Valid ID
    let response = await app.handle(new Request("http://localhost/user/123"));
    let data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.id).toBe(123);
    
    // Invalid ID
    response = await app.handle(new Request("http://localhost/user/invalid"));
    expect(response.status).toBe(400);
  });

  it("should validate input data", async () => {
    // Valid data
    const validData = { name: "Valid Name", email: "test@example.com" };
    let response = await app.handle(new Request("http://localhost/validate", {
      method: "POST",
      body: JSON.stringify(validData),
      headers: { "Content-Type": "application/json" }
    }));
    
    expect(response.status).toBe(200);
    
    // Invalid data
    const invalidData = { name: "A", email: "invalid-email" };
    response = await app.handle(new Request("http://localhost/validate", {
      method: "POST",
      body: JSON.stringify(invalidData),
      headers: { "Content-Type": "application/json" }
    }));
    
    expect(response.status).toBe(400);
  });
});
`);

// Export the app for testing purposes
export default app;