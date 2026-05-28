import { Elysia } from "elysia";

// Global request counter
let requestCount = 0;

// Request logging middleware
export const requestLogger = (app: Elysia) => {
  return app.use(async (context, next) => {
    requestCount++;
    console.log(`Request #${requestCount}: ${context.request.method} ${context.request.url}`);
    const response = await next();
    response.headers.append("X-Request-Count", requestCount.toString());
    return response;
  });
};