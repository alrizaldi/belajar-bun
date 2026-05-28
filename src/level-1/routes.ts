import { Elysia } from "elysia";

// Create a new Elysia instance
const app = new Elysia();

// GET route
app.get("/", () => "Welcome to the Routes Example!");
app.get("/users", () => ({ 
  message: "List of users", 
  users: [
    { id: 1, name: "John Doe" },
    { id: 2, name: "Jane Smith" }
  ] 
}));

// POST route
app.post("/users", ({ body }) => ({
  message: "User created successfully",
  user: { id: Date.now(), ...body }
}));

// PUT route
app.put("/users/:id", ({ params, body }) => ({
  message: `User ${params.id} updated`,
  user: { id: Number(params.id), ...body }
}));

// DELETE route
app.delete("/users/:id", ({ params }) => ({
  message: `User ${params.id} deleted`
}));

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3001, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Routes Example is running at http://localhost:${server.port}`);
console.log("Try using different HTTP methods:");
console.log(`- GET http://localhost:${server.port}/users`);
console.log(`- POST http://localhost:${server.port}/users (with JSON body)`);
console.log(`- PUT http://localhost:${server.port}/users/1 (with JSON body)`);
console.log(`- DELETE http://localhost:${server.port}/users/1`);

// Export the app for testing purposes
export default app;