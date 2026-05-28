import { Elysia } from "elysia";

// Define a plugin for logging requests
const loggerPlugin = (app: Elysia) => {
  return app
    .use(async (context, next) => {
      const startTime = Date.now();
      
      console.log(`[${new Date().toISOString()}] -> ${context.request.method} ${context.request.url}`);
      
      const response = await next();
      
      const duration = Date.now() - startTime;
      console.log(`[${new Date().toISOString()}] <- ${response.status} ${context.request.method} ${context.request.url} (${duration}ms)`);
      
      return response;
    })
    .derive(() => ({
      requestId: Math.random().toString(36).substring(2, 15)
    }));
};

// Define a plugin for authentication
const authPlugin = (app: Elysia, options: { secret: string } = { secret: "default-secret" }) => {
  return app
    .derive(({ headers, set }) => {
      // Check for authentication
      const authHeader = headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return { isAuthenticated: false, user: null };
      }
      
      const token = authHeader.substring(7); // Remove "Bearer " prefix
      
      // Simple token validation (in real apps, use JWT or similar)
      if (token === options.secret) {
        return {
          isAuthenticated: true,
          user: { id: 1, name: "Authenticated User", role: "user" }
        };
      }
      
      set.status = 401;
      return { isAuthenticated: false, user: null };
    });
};

// Define a plugin for database connection
interface DBConnection {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  query<T>(sql: string, params?: any[]): Promise<T[]>;
}

class MockDB implements DBConnection {
  async connect(): Promise<void> {
    console.log("Mock database connected");
  }
  
  async disconnect(): Promise<void> {
    console.log("Mock database disconnected");
  }
  
  async query<T>(sql: string, params: any[] = []): Promise<T[]> {
    console.log(`Executing query: ${sql} with params:`, params);
    
    // Mock data based on query
    if (sql.includes("SELECT * FROM users")) {
      return [
        { id: 1, name: "John Doe", email: "john@example.com" },
        { id: 2, name: "Jane Smith", email: "jane@example.com" }
      ] as T[];
    }
    
    if (sql.includes("SELECT * FROM products")) {
      return [
        { id: 1, name: "Laptop", price: 999.99 },
        { id: 2, name: "Mouse", price: 29.99 }
      ] as T[];
    }
    
    return [] as T[];
  }
}

const dbPlugin = (app: Elysia) => {
  const db = new MockDB();
  
  return app
    .state('db', db)
    .onStart(async ({ store: { db } }) => {
      await db.connect();
    })
    .onStop(async ({ store: { db } }) => {
      await db.disconnect();
    });
};

// Define a plugin for caching
interface CacheItem {
  value: any;
  expiry: number;
}

class SimpleCache {
  private cache: Map<string, CacheItem> = new Map();
  
  set(key: string, value: any, ttl: number = 300000) { // 5 minutes default
    this.cache.set(key, {
      value,
      expiry: Date.now() + ttl
    });
  }
  
  get(key: string) {
    const item = this.cache.get(key);
    if (!item) return undefined;
    
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return undefined;
    }
    
    return item.value;
  }
  
  delete(key: string) {
    return this.cache.delete(key);
  }
  
  clear() {
    this.cache.clear();
  }
}

const cachePlugin = (app: Elysia) => {
  const cache = new SimpleCache();
  
  return app
    .state('cache', cache)
    .derive(({ store: { cache }, path, request }) => {
      // Create cache helpers
      return {
        getFromCache: (key: string) => cache.get(key),
        setToCache: (key: string, value: any, ttl?: number) => cache.set(key, value, ttl)
      };
    });
};

// Create main app and apply plugins
const app = new Elysia()
  .use(loggerPlugin)
  .use(authPlugin({ secret: "my-super-secret-token" }))
  .use(dbPlugin)
  .use(cachePlugin)
  .get("/", ({ requestId }) => ({
    message: "Welcome to the Plugins Example!",
    requestId,
    timestamp: new Date().toISOString()
  }))
  .get("/protected", ({ isAuthenticated, user }) => {
    if (!isAuthenticated) {
      return { error: "Access denied" };
    }
    
    return {
      message: "This is a protected route",
      user,
      timestamp: new Date().toISOString()
    };
  })
  .get("/data/db", async ({ store: { db } }) => {
    const users = await db.query("SELECT * FROM users");
    return {
      message: "Data from mock database",
      users,
      timestamp: new Date().toISOString()
    };
  })
  .get("/data/cached", async ({ getFromCache, setToCache }) => {
    const cacheKey = "expensive-operation-result";
    
    // Try to get from cache first
    let result = getFromCache(cacheKey);
    
    if (!result) {
      // Simulate expensive operation
      await new Promise(resolve => setTimeout(resolve, 100));
      
      result = {
        message: "Result of expensive operation",
        data: Array.from({ length: 10 }, (_, i) => ({ id: i, value: `Item ${i}` })),
        timestamp: new Date().toISOString()
      };
      
      // Store in cache for 1 minute
      setToCache(cacheKey, result, 60000);
    }
    
    return {
      ...result,
      fromCache: !!getFromCache(cacheKey)
    };
  })
  .post("/clear-cache", ({ store: { cache } }) => {
    cache.clear();
    return { message: "Cache cleared" };
  });

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3009, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Plugins Example is running at http://localhost:${server.port}`);
console.log("Try these endpoints:");
console.log(`- GET http://localhost:${server.port}/`);
console.log(`- GET http://localhost:${server.port}/protected (add header: Authorization: Bearer my-super-secret-token)`);
console.log(`- GET http://localhost:${server.port}/data/db`);
console.log(`- GET http://localhost:${server.port}/data/cached`);

// Export the app for testing purposes
export default app;