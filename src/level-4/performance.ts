import { Elysia } from "elysia";

// Performance monitoring utilities
class PerformanceMonitor {
  private metrics: Map<string, { count: number; totalTime: number; min: number; max: number }> = new Map();
  
  record(endpoint: string, duration: number) {
    if (!this.metrics.has(endpoint)) {
      this.metrics.set(endpoint, { count: 0, totalTime: 0, min: Infinity, max: 0 });
    }
    
    const metric = this.metrics.get(endpoint)!;
    metric.count++;
    metric.totalTime += duration;
    metric.min = Math.min(metric.min, duration);
    metric.max = Math.max(metric.max, duration);
  }
  
  getStats() {
    const stats: Record<string, any> = {};
    
    for (const [endpoint, metric] of this.metrics) {
      stats[endpoint] = {
        count: metric.count,
        avg: metric.totalTime / metric.count,
        min: metric.min,
        max: metric.max,
        total: metric.totalTime
      };
    }
    
    return stats;
  }
  
  reset() {
    this.metrics.clear();
  }
}

const perfMonitor = new PerformanceMonitor();

// Create Elysia app with performance monitoring
const app = new Elysia()
  // Performance monitoring middleware
  .use(async (context, next) => {
    const start = performance.now();
    const result = await next();
    const end = performance.now();
    
    const duration = end - start;
    perfMonitor.record(context.path, duration);
    
    // Add performance header to response
    if (result instanceof Response) {
      result.headers.append("X-Response-Time", `${duration.toFixed(2)}ms`);
    }
    
    return result;
  })
  // Cache implementation
  .state('cache', new Map<string, { value: any; expires: number }>())
  // Memory usage monitoring
  .get("/health", ({ store: { cache } }) => {
    const memoryUsage = process.memoryUsage();
    const uptime = process.uptime();
    
    return {
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: `${Math.floor(uptime / 60)}m ${Math.floor(uptime % 60)}s`,
      memory: {
        rss: `${(memoryUsage.rss / 1024 / 1024).toFixed(2)} MB`,
        heapTotal: `${(memoryUsage.heapTotal / 1024 / 1024).toFixed(2)} MB`,
        heapUsed: `${(memoryUsage.heapUsed / 1024 / 1024).toFixed(2)} MB`,
        external: `${(memoryUsage.external / 1024 / 1024).toFixed(2)} MB`,
      },
      cacheSize: cache.size
    };
  })
  // Performance metrics endpoint
  .get("/metrics", () => ({
    timestamp: new Date().toISOString(),
    ...perfMonitor.getStats()
  }))
  // Reset metrics endpoint
  .post("/metrics/reset", () => {
    perfMonitor.reset();
    return { message: "Metrics reset" };
  })
  // CPU-intensive operation example
  .get("/cpu-intensive", () => {
    // Simulate CPU-intensive work
    let result = 0;
    for (let i = 0; i < 1000000; i++) {
      result += Math.sqrt(i) * Math.sin(i);
    }
    
    return {
      message: "CPU-intensive task completed",
      result: result.toFixed(2),
      timestamp: new Date().toISOString()
    };
  })
  // Caching example
  .get("/cached-data/:id", ({ params, store: { cache } }) => {
    const cacheKey = `data-${params.id}`;
    const cached = cache.get(cacheKey);
    
    if (cached && Date.now() < cached.expires) {
      return {
        ...cached.value,
        fromCache: true
      };
    }
    
    // Simulate expensive operation
    const data = {
      id: params.id,
      name: `Item ${params.id}`,
      value: Math.random(),
      timestamp: new Date().toISOString(),
      calculatedField: Array.from({ length: 100 }, (_, i) => i * 2).reduce((a, b) => a + b, 0)
    };
    
    // Cache for 30 seconds
    cache.set(cacheKey, {
      value: data,
      expires: Date.now() + 30000
    });
    
    return {
      ...data,
      fromCache: false
    };
  })
  // Memory-efficient large dataset processing
  .get("/large-dataset", () => {
    // Instead of creating a huge array in memory, we'll simulate with pagination
    const size = 10000; // Simulate large dataset
    const pageSize = 100;
    
    return {
      message: "Large dataset info",
      totalItems: size,
      pageSize,
      totalPages: Math.ceil(size / pageSize),
      estimatedSizeMB: ((size * 50) / 1024 / 1024).toFixed(2) // Rough estimate
    };
  })
  // Stream response example
  .get("/stream", async () => {
    const stream = new ReadableStream({
      async start(controller) {
        controller.enqueue("Starting stream...\n");
        await new Promise(resolve => setTimeout(resolve, 100));
        
        for (let i = 1; i <= 5; i++) {
          controller.enqueue(`Chunk ${i}\n`);
          await new Promise(resolve => setTimeout(resolve, 200));
        }
        
        controller.enqueue("Stream ended.\n");
        controller.close();
      }
    });
    
    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain",
        "Transfer-Encoding": "chunked"
      }
    });
  })
  // Optimized endpoint with compression considerations
  .get("/compressed-data", () => {
    // Generate larger response to demonstrate compression benefits
    const largeArray = Array.from({ length: 1000 }, (_, i) => ({
      id: i,
      name: `Item ${i}`,
      value: Math.random(),
      description: `This is a description for item number ${i}`
    }));
    
    return {
      message: "Large dataset",
      count: largeArray.length,
      data: largeArray,
      timestamp: new Date().toISOString()
    };
  })
  // Basic endpoint for comparison
  .get("/", () => ({
    message: "Performance Testing Example",
    timestamp: new Date().toISOString(),
    endpoints: [
      "GET /health - Health check with memory usage",
      "GET /metrics - Performance metrics",
      "POST /metrics/reset - Reset metrics",
      "GET /cpu-intensive - CPU-intensive task",
      "GET /cached-data/:id - Caching example",
      "GET /large-dataset - Large dataset info",
      "GET /stream - Streaming response",
      "GET /compressed-data - Large response"
    ]
  }));

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3014, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Performance Example is running at http://localhost:${server.port}`);
console.log("Try these performance testing endpoints:");
console.log(`- GET http://localhost:${server.port}/health`);
console.log(`- GET http://localhost:${server.port}/metrics`);
console.log(`- GET http://localhost:${server.port}/cached-data/123`);
console.log(`- GET http://localhost:${server.port}/cpu-intensive`);
console.log(`- GET http://localhost:${server.port}/stream`);

// Export the app for testing purposes
export default app;