import { Elysia } from "elysia";

// Create a new Elysia instance
const app = new Elysia();

// Path parameters example
app.get("/users/:id", ({ params }) => ({
  message: `User profile for ID: ${params.id}`,
  id: params.id
}));

app.get("/users/:id/posts/:postId", ({ params }) => ({
  message: `Post ${params.postId} for user ${params.id}`,
  userId: params.id,
  postId: params.postId
}));

// Query parameters example
app.get("/search", ({ query }) => ({
  message: "Search results",
  searchTerm: query.q || "",
  limit: query.limit || 10,
  offset: query.offset || 0
}));

// Mixed path and query parameters
app.get("/users/:id/settings", ({ params, query }) => ({
  message: `Settings for user ${params.id}`,
  userId: params.id,
  theme: query.theme || "light",
  language: query.lang || "en"
}));

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3002, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Parameters Example is running at http://localhost:${server.port}`);
console.log("Try these endpoints:");
console.log(`- GET http://localhost:${server.port}/users/123`);
console.log(`- GET http://localhost:${server.port}/users/123/posts/456`);
console.log(`- GET http://localhost:${server.port}/search?q=javascript&limit=20`);
console.log(`- GET http://localhost:${server.port}/users/123/settings?theme=dark&lang=es`);

// Export the app for testing purposes
export default app;