import { Elysia } from "elysia";

// Create a new Elysia instance
const app = new Elysia();

// POST with JSON body
app.post("/users", ({ body }) => ({
  message: "User created successfully",
  userData: body,
  timestamp: new Date().toISOString()
}));

// PUT with JSON body
app.put("/users/:id", ({ params, body }) => ({
  message: `User ${params.id} updated`,
  userId: params.id,
  updatedData: body,
  timestamp: new Date().toISOString()
}));

// POST with form data (will be parsed as JSON automatically)
app.post("/contact", ({ body }) => ({
  message: "Contact form received",
  formData: body,
  receivedAt: new Date().toISOString()
}));

// Complex nested object handling
app.post("/profile", ({ body }) => {
  // Validate that required fields exist
  if (!body.name || !body.email) {
    return {
      error: "Name and email are required",
      receivedData: body
    };
  }

  return {
    message: "Profile created successfully",
    profile: {
      id: Math.floor(Math.random() * 10000),
      name: body.name,
      email: body.email,
      bio: body.bio || "",
      preferences: body.preferences || {},
      createdAt: new Date().toISOString()
    }
  };
});

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3003, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Request Body Handling Example is running at http://localhost:${server.port}`);
console.log("Try sending POST requests with JSON bodies to these endpoints:");
console.log(`- POST http://localhost:${server.port}/users`);
console.log(`  Body: {"name": "John Doe", "email": "john@example.com"}`);
console.log(`- POST http://localhost:${server.port}/profile`);
console.log(`  Body: {"name": "Jane Smith", "email": "jane@example.com", "bio": "Software Developer", "preferences": {"theme": "dark"}}`);

// Export the app for testing purposes
export default app;