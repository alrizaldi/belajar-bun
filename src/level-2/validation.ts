import { Elysia, t } from "elysia";

// Create a new Elysia instance
const app = new Elysia();

// Define a user schema for validation
const UserSchema = t.Object({
  name: t.String(),
  email: t.String({ 
    pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$" // Email pattern validation
  }),
  age: t.Number({ minimum: 0, maximum: 120 }),
  isActive: t.Boolean(),
  role: t.Enum(["admin", "user", "moderator"]) // Enum validation
});

// POST endpoint with request body validation
app.post("/users", ({ body }) => ({
  message: "User created successfully",
  user: {
    id: Date.now(),
    ...body
  }
}), {
  body: UserSchema
});

// PUT endpoint with both parameter and body validation
app.put("/users/:id", ({ params, body }) => ({
  message: `User ${params.id} updated`,
  user: {
    id: Number(params.id),
    ...body
  }
}), {
  params: t.Object({
    id: t.String({ pattern: "\\d+" }) // Ensure id is numeric string
  }),
  body: UserSchema
});

// Query parameter validation
app.get("/users/search", ({ query }) => ({
  message: "Search results",
  criteria: query
}), {
  query: t.Object({
    q: t.Optional(t.String()),
    limit: t.Optional(t.Number({ minimum: 1, maximum: 100 })),
    offset: t.Optional(t.Number({ minimum: 0 }))
  })
});

// Response validation
app.get("/users/:id", ({ params }) => ({
  id: Number(params.id),
  name: "Sample User",
  email: "sample@example.com",
  age: 30,
  isActive: true,
  role: "user"
}), {
  params: t.Object({
    id: t.String({ pattern: "\\d+" })
  }),
  response: UserSchema
});

// Custom validation with transform
app.post("/products", ({ body }) => ({
  message: "Product created",
  product: {
    id: Date.now(),
    ...body,
    price: Number(body.price.toFixed(2)), // Ensure price has 2 decimal places
    createdAt: new Date().toISOString()
  }
}), {
  body: t.Object({
    name: t.String({ minLength: 1, maxLength: 100 }),
    description: t.Optional(t.String({ maxLength: 500 })),
    price: t.Transform(t.String()).to(value => {
      const num = parseFloat(value);
      if (isNaN(num) || num <= 0) {
        throw new Error("Price must be a positive number");
      }
      return num;
    }),
    inStock: t.Boolean()
  })
});

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3004, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Validation Example is running at http://localhost:${server.port}`);
console.log("Try these endpoints with proper validation:");
console.log(`- POST http://localhost:${server.port}/users`);
console.log(`  Body: {"name": "John Doe", "email": "john@example.com", "age": 30, "isActive": true, "role": "user"}`);
console.log(`- GET http://localhost:${server.port}/users/search?q=john&limit=10`);
console.log(`- POST http://localhost:${server.port}/products`);
console.log(`  Body: {"name": "Laptop", "price": "999.99", "inStock": true}`);

// Export the app for testing purposes
export default app;