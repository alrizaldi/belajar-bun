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

// Controller for Level 4 (Expert) endpoints
export const level4Controller = (app: Elysia) => {
  // Apply performance monitoring hooks to the app
  app
    .derive(() => ({ startTime: performance.now() }))
    .onAfterHandle(({ path, startTime, response }) => {
      const end = performance.now();
      const duration = end - startTime;
      perfMonitor.record(path, duration);
      
      // Add performance header to response
      if (response && typeof response === 'object' && response.headers instanceof Headers) {
        response.headers.append("X-Response-Time", `${duration.toFixed(2)}ms`);
      }
    });

  // Continue with the rest of the routes
  app
    // Cache implementation
    .state('cache', new Map<string, { value: any; expires: number }>())
    // Health check endpoint
    .get("/level-4/health", ({ store: { cache } }) => {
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
    .get("/level-4/metrics", () => ({
      timestamp: new Date().toISOString(),
      ...perfMonitor.getStats()
    }))
    // Reset metrics endpoint
    .post("/level-4/metrics/reset", () => {
      perfMonitor.reset();
      return { message: "Metrics reset" };
    })
    // CPU-intensive operation example
    .get("/level-4/cpu-intensive", () => {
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
    // Security best practices simulation
    .get("/level-4/security/headers", ({ headers }) => {
      return {
        securityHeadersReceived: {
          'x-forwarded-for': headers['x-forwarded-for'],
          'x-real-ip': headers['x-real-ip'],
          'x-client-ip': headers['x-client-ip'],
          'x-forwarded-host': headers['x-forwarded-host'],
          'x-forwarded-proto': headers['x-forwarded-proto']
        },
        recommendations: [
          "Implement rate limiting",
          "Add CORS policy",
          "Validate input parameters",
          "Sanitize user inputs",
          "Use HTTPS in production"
        ]
      };
    })
    // Rate limiting simulation
    .get("/level-4/rate-limit", ({ headers }) => {
      // In a real app, we would track requests per IP
      return {
        message: "Rate limit check passed",
        allowed: true,
        resetTime: new Date(Date.now() + 60000).toISOString(), // 1 minute from now
        limit: 100,
        remaining: 99
      };
    });

  return app;
};