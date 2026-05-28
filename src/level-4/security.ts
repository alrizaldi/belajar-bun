import { Elysia, t } from "elysia";

// Security utilities
class SecurityUtils {
  // Sanitize input to prevent XSS
  static sanitizeInput(input: string): string {
    return input
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "'");
  }

  // Validate email format
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Rate limiting store
  private static rateLimits = new Map<string, { requests: number; resetTime: number }>();

  static checkRateLimit(identifier: string, maxRequests: number, windowMs: number): { allowed: boolean; retryAfter?: number } {
    const now = Date.now();
    const record = SecurityUtils.rateLimits.get(identifier);

    if (!record) {
      // New user, allow request and set initial values
      SecurityUtils.rateLimits.set(identifier, {
        requests: 1,
        resetTime: now + windowMs
      });
      return { allowed: true };
    }

    if (now > record.resetTime) {
      // Window has passed, reset
      SecurityUtils.rateLimits.set(identifier, {
        requests: 1,
        resetTime: now + windowMs
      });
      return { allowed: true };
    }

    if (record.requests >= maxRequests) {
      // Rate limit exceeded
      return {
        allowed: false,
        retryAfter: Math.ceil((record.resetTime - now) / 1000)
      };
    }

    // Increment request count
    SecurityUtils.rateLimits.set(identifier, {
      requests: record.requests + 1,
      resetTime: record.resetTime
    });

    return { allowed: true };
  }

  // Clean up expired rate limits periodically
  static cleanup() {
    const now = Date.now();
    for (const [key, record] of SecurityUtils.rateLimits.entries()) {
      if (now > record.resetTime) {
        SecurityUtils.rateLimits.delete(key);
      }
    }
  }
}

// Periodic cleanup of expired rate limits
setInterval(() => SecurityUtils.cleanup(), 60000); // Every minute

// Create Elysia app with security features
const app = new Elysia()
  // Security headers middleware
  .use(async (context, next) => {
    const response = await next();
    
    if (response instanceof Response) {
      // Add security headers
      response.headers.set("X-Content-Type-Options", "nosniff");
      response.headers.set("X-Frame-Options", "DENY");
      response.headers.set("X-XSS-Protection", "1; mode=block");
      response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
      response.headers.set("Referrer-Policy", "no-referrer-when-downgrade");
      response.headers.set("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
    }
    
    return response;
  })
  // Rate limiting middleware
  .use(async (context, next) => {
    // Skip rate limiting for health checks and certain paths
    if (context.path === "/health" || context.path === "/rate-limit-test") {
      return next();
    }

    // Get client IP (in a real app, consider using X-Forwarded-For if behind proxy)
    const clientIp = context.request.headers.get("X-Forwarded-For") || 
                    context.request.headers.get("X-Real-IP") || 
                    "unknown";

    // Check rate limit (e.g., 100 requests per 15 minutes)
    const rateLimitResult = SecurityUtils.checkRateLimit(clientIp, 100, 15 * 60 * 1000);

    if (!rateLimitResult.allowed) {
      return new Response(JSON.stringify({
        error: "Rate limit exceeded",
        retryAfter: rateLimitResult.retryAfter
      }), {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": rateLimitResult.retryAfter?.toString() || "900"
        }
      });
    }

    return next();
  })
  // Input sanitization helper
  .derive(({ query, params, body }) => {
    return {
      sanitizedQuery: query ? Object.fromEntries(
        Object.entries(query).map(([key, value]) => [key, SecurityUtils.sanitizeInput(String(value))])
      ) : {},
      sanitizedParams: params ? Object.fromEntries(
        Object.entries(params).map(([key, value]) => [key, SecurityUtils.sanitizeInput(String(value))])
      ) : {},
      sanitizedBody: body ? JSON.parse(JSON.stringify(body, (key, value) =>
        typeof value === 'string' ? SecurityUtils.sanitizeInput(value) : value
      )) : {}
    };
  })
  // Health check
  .get("/health", () => ({
    status: "secure",
    timestamp: new Date().toISOString(),
    securityFeatures: [
      "Rate limiting",
      "Input sanitization",
      "Security headers",
      "SQL injection prevention",
      "XSS protection"
    ]
  }))
  // Safe query endpoint
  .get("/search", ({ query, sanitizedQuery }) => {
    // Simulate database query with safe parameters
    const searchTerm = sanitizedQuery.term ? String(sanitizedQuery.term) : "";
    
    // In a real app, use parameterized queries to prevent SQL injection
    // Example: SELECT * FROM items WHERE name LIKE ? (with parameterized queries)
    
    if (searchTerm.length > 100) {
      return { error: "Search term too long" };
    }

    // Sanitize the search term to prevent XSS
    const sanitizedTerm = SecurityUtils.sanitizeInput(searchTerm);

    return {
      message: `Search results for: ${sanitizedTerm}`,
      searchTerm: sanitizedTerm,
      results: [
        { id: 1, name: `Safe result for ${sanitizedTerm}` },
        { id: 2, name: `Another safe result for ${sanitizedTerm}` }
      ]
    };
  })
  // Safe user creation endpoint
  .post("/users", ({ body }) => {
    // Validate and sanitize inputs
    if (!body.email || !SecurityUtils.isValidEmail(String(body.email))) {
      return { error: "Valid email is required" };
    }

    if (!body.name || String(body.name).length < 2 || String(body.name).length > 50) {
      return { error: "Name must be between 2 and 50 characters" };
    }

    // Sanitize inputs
    const sanitizedEmail = SecurityUtils.sanitizeInput(String(body.email)).toLowerCase();
    const sanitizedName = SecurityUtils.sanitizeInput(String(body.name));

    // In a real app, hash passwords
    // const hashedPassword = await bcrypt.hash(body.password, 10);

    return {
      message: "User created successfully",
      user: {
        id: Date.now(),
        name: sanitizedName,
        email: sanitizedEmail
      }
    };
  }, {
    body: t.Object({
      name: t.String(),
      email: t.String(),
      password: t.String() // In real app, ensure strong password requirements
    })
  })
  // Rate limit test endpoint
  .get("/rate-limit-test", ({ request }) => {
    // Get client IP
    const clientIp = request.headers.get("X-Forwarded-For") || 
                    request.headers.get("X-Real-IP") || 
                    "unknown";

    // Check a stricter rate limit for this endpoint (e.g., 5 requests per minute)
    const rateLimitResult = SecurityUtils.checkRateLimit(clientIp, 5, 60000);

    if (!rateLimitResult.allowed) {
      return new Response(JSON.stringify({
        error: "Rate limit exceeded for this endpoint",
        retryAfter: rateLimitResult.retryAfter
      }), {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": rateLimitResult.retryAfter?.toString() || "60"
        }
      });
    }

    return {
      message: "Rate limit test - request processed",
      clientIp,
      timestamp: new Date().toISOString()
    };
  })
  // Safe data filtering
  .post("/filter", ({ body }) => {
    // Prevent prototype pollution
    if (body.__proto__ || body.constructor.prototype) {
      return { error: "Malicious payload detected" };
    }

    // Sanitize and validate the input
    const sanitizedData = JSON.parse(JSON.stringify(body, (key, value) => {
      // Block potentially dangerous keys
      if (key.startsWith("__") && key.endsWith("__")) {
        return undefined;
      }
      
      // Sanitize strings
      if (typeof value === 'string') {
        return SecurityUtils.sanitizeInput(value);
      }

      return value;
    }));

    // Process sanitized data
    return {
      message: "Data filtered safely",
      processedData: sanitizedData,
      originalKeys: Object.keys(body)
    };
  })
  // Security info endpoint
  .get("/", () => `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Elysia Security Features</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .feature { margin: 20px 0; padding: 15px; border-left: 4px solid #4ecdc4; background-color: #f8f9fa; }
            code { background-color: #f1f1f1; padding: 2px 4px; }
        </style>
    </head>
    <body>
        <h1>🦊 Elysia Security Features</h1>
        
        <div class="feature">
            <h3>🛡️ Rate Limiting</h3>
            <p>Protects against abuse and DoS attacks. Each IP is limited to 100 requests per 15 minutes.</p>
            <p>Try: <code>curl -X GET http://localhost:3015/rate-limit-test</code> (hit multiple times quickly)</p>
        </div>
        
        <div class="feature">
            <h3>🧹 Input Sanitization</h3>
            <p>All inputs are sanitized to prevent XSS attacks.</p>
            <p>Try: <code>curl -X GET "http://localhost:3015/search?term=&lt;script&gt;alert('xss')&lt;/script&gt;"</code></p>
        </div>
        
        <div class="feature">
            <h3>🔒 Security Headers</h3>
            <p>Security-enhancing HTTP headers are automatically added to all responses.</p>
        </div>
        
        <div class="feature">
            <h3>🛡️ SQL Injection Prevention</h3>
            <p>Always use parameterized queries in real applications.</p>
        </div>
        
        <div class="feature">
            <h3>🕵️ Prototype Pollution Protection</h3>
            <p>Prevents malicious modification of object prototypes.</p>
        </div>
        
        <h2>API Endpoints:</h2>
        <ul>
            <li>GET /health - Health check</li>
            <li>GET /search?term=value - Safe search with sanitization</li>
            <li>POST /users - Safe user creation</li>
            <li>GET /rate-limit-test - Rate limiting test</li>
            <li>POST /filter - Prototype pollution protection</li>
        </ul>
    </body>
    </html>
  `);

// Error handler for security-related errors
app.onError(({ code, error }) => {
  console.error("Security error:", error);
  
  return new Response(JSON.stringify({ 
    error: "Security violation detected",
    message: "Request blocked due to security policy"
  }), {
    status: 403,
    headers: { 
      "Content-Type": "application/json",
      "X-Security-Violation": "true"
    }
  });
});

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3015, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Security Example is running at http://localhost:${server.port}`);
console.log("Visit the homepage to see security features:");
console.log(`- http://localhost:${server.port}/`);
console.log("Try these security testing endpoints:");
console.log(`- GET http://localhost:${server.port}/health`);
console.log(`- GET http://localhost:${server.port}/search?term=test`);
console.log(`- POST http://localhost:${server.port}/users (with JSON body: {name: "Test User", email: "test@example.com", password: "securepassword"})`);

// Export the app for testing purposes
export default app;