import { Elysia } from "elysia";

// Create a new Elysia instance
const app = new Elysia();

// Example data store
const users = [
  { id: 1, name: "John Doe", email: "john@example.com", active: true },
  { id: 2, name: "Jane Smith", email: "jane@example.com", active: true }
];

// onBeforeHandle hook - runs before route handler
app.onBeforeHandle(({ request, set }) => {
  console.log(`Before handling: ${request.method} ${request.url}`);
  
  // Set CORS headers
  set.headers['Access-Control-Allow-Origin'] = '*';
  set.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
  set.headers['Access-Control-Allow-Headers'] = 'Content-Type, X-API-Key';
  
  // Handle preflight requests
  if (request.method === 'OPTIONS') {
    set.status = 204;
    return '';
  }
});

// onAfterHandle hook - runs after route handler
app.onAfterHandle(({ set }) => {
  console.log('After handling request');
  // Add server timing header
  set.headers['Server-Timing'] = 'db;dur=2.5';
});

// onError hook - handles errors in route handlers
app.onError(({ code, error }) => {
  console.error(`Error occurred: ${code}`, error);
  
  return new Response(JSON.stringify({
    error: 'Internal Server Error',
    message: error.message,
    code
  }), {
    status: 500,
    headers: {
      'Content-Type': 'application/json'
    }
  });
});

// Get all users
app.get("/users", () => {
  console.log("Fetching all users");
  return {
    message: "Users fetched successfully",
    data: users,
    count: users.length
  };
});

// Get user by ID
app.get("/users/:id", ({ params }) => {
  const id = parseInt(params.id);
  const user = users.find(u => u.id === id);
  
  if (!user) {
    throw new Error(`User with ID ${id} not found`);
  }
  
  return {
    message: "User fetched successfully",
    data: user
  };
});

// Create new user
app.post("/users", ({ body }) => {
  console.log("Creating new user:", body);
  
  // Simulate validation error
  if (!body.name || !body.email) {
    throw new Error("Name and email are required");
  }
  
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

// Update user
app.put("/users/:id", ({ params, body }) => {
  const id = parseInt(params.id);
  const userIndex = users.findIndex(u => u.id === id);
  
  if (userIndex === -1) {
    throw new Error(`User with ID ${id} not found`);
  }
  
  users[userIndex] = { ...users[userIndex], ...body };
  
  return {
    message: "User updated successfully",
    data: users[userIndex]
  };
});

// Delete user
app.delete("/users/:id", ({ params }) => {
  const id = parseInt(params.id);
  const userIndex = users.findIndex(u => u.id === id);
  
  if (userIndex === -1) {
    throw new Error(`User with ID ${id} not found`);
  }
  
  const deletedUser = users.splice(userIndex, 1)[0];
  
  return {
    message: "User deleted successfully",
    data: deletedUser
  };
});

// Hook that runs after all responses
app.on("afterResponse", (ctx) => {
  console.log(`Response sent for ${ctx.request.method} ${ctx.request.url}, status: ${ctx.set.status || 200}`);
});

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3006, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Hooks Example is running at http://localhost:${server.port}`);
console.log("Try these endpoints:");
console.log(`- GET http://localhost:${server.port}/users`);
console.log(`- GET http://localhost:${server.port}/users/1`);
console.log(`- POST http://localhost:${server.port}/users (with JSON body)`);
console.log(`- PUT http://localhost:${server.port}/users/1 (with JSON body)`);
console.log(`- DELETE http://localhost:${server.port}/users/1`);

// Export the app for testing purposes
export default app;