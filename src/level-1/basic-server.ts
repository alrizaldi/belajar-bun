import { Elysia } from "elysia";

// Create a new Elysia instance
const app = new Elysia();

// Define a basic GET route
app.get("/", () => "Hello Elysia with Bun!");

// Define another route to demonstrate routing
app.get("/about", () => ({
  message: "This is a basic Elysia server running on Bun!",
  runtime: "Bun",
  framework: "Elysia"
}));

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3000,
  fetch: app.fetch,
});

console.log(`🦊 Elysia Basic Server is running at http://localhost:${server.port}`);
console.log("Try visiting:");
console.log(`- http://localhost:${server.port}/`);
console.log(`- http://localhost:${server.port}/about`);

// Export the app for testing purposes
export default app;