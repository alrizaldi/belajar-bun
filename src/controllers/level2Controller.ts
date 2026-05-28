import { Elysia, t } from "elysia";
import { UserSchema, ProductSchema, SearchQuerySchema, UserIdParamSchema } from "../utils/schemas";

// Controller for Level 2 (Intermediate) endpoints
export const level2Controller = (app: Elysia) => {
  // Validation examples
  app.post("/level-2/users", ({ body }) => ({
    message: "User created successfully",
    user: {
      id: Date.now(),
      ...body
    }
  }), {
    body: UserSchema
  });

  app.put("/level-2/users/:id", ({ params, body }) => ({
    message: `User ${params.id} updated`,
    user: {
      id: Number(params.id),
      ...body
    }
  }), {
    params: UserIdParamSchema,
    body: UserSchema
  });

  app.get("/level-2/users/search", ({ query }) => ({
    message: "Search results",
    criteria: query
  }), {
    query: SearchQuerySchema
  });

  app.get("/level-2/users/:id", ({ params }) => ({
    id: Number(params.id),
    name: "Sample User",
    email: "sample@example.com",
    age: 30,
    isActive: true,
    role: "user"
  }), {
    params: UserIdParamSchema,
    response: UserSchema
  });

  // Custom validation with transform for products
  app.post("/level-2/products", ({ body }) => ({
    message: "Product created",
    product: {
      id: Date.now(),
      ...body,
      price: Number(body.price.toFixed(2)), // Ensure price has 2 decimal places
      createdAt: new Date().toISOString()
    }
  }), {
    body: ProductSchema
  });

  // Error handling example
  app.get("/level-2/error", () => {
    throw new Error("This is a simulated error for testing error handling");
  });

  // Hooks example
  app.get("/level-2/hooks-demo", ({ headers }) => {
    return {
      message: "Hooks demo endpoint",
      userAgent: headers['user-agent'] || 'Unknown'
    };
  });

  // Static files simulation
  app.get("/level-2/files/:filename", ({ params }) => {
    const files: Record<string, any> = {
      'readme.txt': { content: 'This is a sample readme file', type: 'text/plain' },
      'data.json': { content: JSON.stringify({ message: 'Sample JSON data' }), type: 'application/json' },
      'style.css': { content: 'body { color: blue; }', type: 'text/css' }
    };

    if (files[params.filename]) {
      return new Response(files[params.filename].content, {
        headers: { 'Content-Type': files[params.filename].type }
      });
    } else {
      return new Response('File not found', { status: 404 });
    }
  });

  return app;
};