import { Elysia } from "elysia";

// Controller for Level 1 (Beginner) endpoints
export const level1Controller = (app: Elysia) => {
  // Basic server endpoints
  app.get("/level-1", () => "Hello Elysia with Bun!");
  app.get("/level-1/about", () => ({
    message: "This is a basic Elysia server running on Bun!",
    runtime: "Bun",
    framework: "Elysia",
  }));

  // Route examples
  app.get("/level-1/users", () => ({
    message: "List of users",
    users: [
      { id: 1, name: "John Doe" },
      { id: 2, name: "Jane Smith" },
    ],
  }));
  app.post("/level-1/users", ({ body }) => ({
    message: "User created successfully",
    user: { id: Date.now(), ...body },
  }));
  app.put("/level-1/users/:id", ({ params, body }) => ({
    message: `User ${params.id} updated`,
    user: { id: Number(params.id), ...body },
  }));
  app.delete("/level-1/users/:id", ({ params }) => ({
    message: `User ${params.id} deleted`,
  }));

  // Parameter examples
  app.get("/level-1/users/:id", ({ params }) => ({
    message: `User profile for ID: ${params.id}`,
    id: params.id,
  }));
  app.get("/level-1/users/:id/posts/:postId", ({ params }) => ({
    message: `Post ${params.postId} for user ${params.id}`,
    userId: params.id,
    postId: params.postId,
  }));
  app.get("/level-1/search", ({ query }) => ({
    message: "Search results",
    searchTerm: query.q || "",
    limit: query.limit || 10,
    offset: query.offset || 0,
  }));
  app.get("/level-1/users/:id/settings", ({ params, query }) => ({
    message: `Settings for user ${params.id}`,
    userId: params.id,
    theme: query.theme || "light",
    language: query.lang || "en",
  }));

  // Body handling examples
  app.post("/level-1/users-create", ({ body }) => ({
    message: "User created successfully",
    userData: body,
    timestamp: new Date().toISOString(),
  }));
  app.put("/level-1/users-update/:id", ({ params, body }) => ({
    message: `User ${params.id} updated`,
    userId: params.id,
    updatedData: body,
    timestamp: new Date().toISOString(),
  }));
  app.post("/level-1/contact", ({ body }) => ({
    message: "Contact form received",
    formData: body,
    receivedAt: new Date().toISOString(),
  }));
  app.post("/level-1/profile", ({ body }) => {
    // Validate that required fields exist
    if (!body.name || !body.email) {
      return {
        error: "Name and email are required",
        receivedData: body,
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
        createdAt: new Date().toISOString(),
      },
    };
  });

  return app;
};
