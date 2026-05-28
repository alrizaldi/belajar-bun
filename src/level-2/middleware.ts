import { Elysia } from "elysia";

// Create a new Elysia instance
const app = new Elysia();

// Global middleware - runs on all routes
app.use(async (context) => {
  const startTime = Date.now();
  
  // Log incoming request
  console.log(`[${new Date().toISOString()}] ${context.request.method} ${context.request.url}`);
  
  // Continue with the request
  const response = await context.next();
  
  // Log response time
  const duration = Date.now() - startTime;
  console.log(`Response time: ${duration}ms`);
  
  // Add custom header to response
  if (response instanceof Response) {
    response.headers.set("X-Response-Time", `${duration}ms`);
    response.headers.set("X-Powered-By", "Elysia with Bun");
  }
  
  return response;
});

// Custom middleware to validate API key
app.use(async (context) => {
  // Skip validation for public routes
  if (context.path === "/public/info") {
    return context.next();
  }
  
  // Check for API key in headers
  const apiKey = context.request.headers.get("X-API-Key");
  
  if (!apiKey || apiKey !== "my-secret-api-key") {
    return new Response("Unauthorized: Invalid API Key", { status: 401 });
  }
  
  // Add user info to context for use in handlers
  context.user = { id: 1, name: "Authenticated User" };
  
  return context.next();
});

// Another middleware to parse JSON body if not already parsed
app.use(async (context) => {
  // If there's a body but it's not parsed yet, parse it
  if (context.request.body && !context.body) {
    try {
      const text = await context.request.text();
      if (text) {
        context.body = JSON.parse(text);
      }
    } catch (e) {
      // If parsing fails, continue without parsing
    }
  }
  
  return context.next();
});

// Public route that bypasses API key check
app.get("/public/info", () => ({
  message: "This is a public endpoint",
  timestamp: new Date().toISOString()
}));

// Protected route that requires API key
app.get("/secure/data", ({ user }) => ({
  message: "This is protected data",
  user: user,
  timestamp: new Date().toISOString()
}));

// Protected POST route
app.post("/secure/users", ({ body, user }) => ({
  message: "User created in secure area",
  user: user,
  data: body
}));

// Custom middleware for rate limiting simulation
const createRateLimitMiddleware = (maxRequests: number, windowMs: number) => {
  const requests: Map<string, number[]> = new Map();
  
  return async (context) => {
    const ip = context.request.headers.get("X-Forwarded-For") || 
               context.request.headers.get("X-Real-IP") || 
               "unknown";
               
    const now = Date.now();
    const requestTimes = requests.get(ip) || [];
    
    // Remove old requests outside the window
    const recentRequests = requestTimes.filter(time => now - time < windowMs);
    
    if (recentRequests.length >= maxRequests) {
      return new Response("Rate limit exceeded", { status: 429 });
    }
    
    // Add current request
    recentRequests.push(now);
    requests.set(ip, recentRequests);
    
    return context.next();
  };
};

// Apply rate limiting to specific route
app.use("/limited", createRateLimitMiddleware(3, 60000)); // 3 requests per minute
app.get("/limited", () => ({
  message: "Rate-limited endpoint",
  timestamp: new Date().toISOString()
}));

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3005, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Middleware Example is running at http://localhost:${server.port}`);
console.log("Try these endpoints (with X-API-Key header except for /public/info):");
console.log(`- GET http://localhost:${server.port}/public/info`);
console.log(`- GET http://localhost:${server.port}/secure/data (add header: X-API-Key: my-secret-api-key)`);
console.log(`- POST http://localhost:${server.port}/secure/users (add header: X-API-Key: my-secret-api-key)`);

// Export the app for testing purposes
export default app;

// Extend the context type to include user property
declare module "elysia" {
  interface Context {
    user?: {
      id: number;
      name: string;
    };
    body?: any;
  }
}