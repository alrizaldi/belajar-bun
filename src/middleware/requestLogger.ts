import { Elysia } from "elysia";

// Global request counter
let requestCount = 0;

// Request logging middleware using hooks
export const requestLogger = (app: Elysia) => {
  return app
    .onBeforeHandle((context) => {
      requestCount++;
      console.log(`Request #${requestCount}: ${context.request.method} ${new URL(context.request.url).pathname}`);
    })
    .onAfterHandle((context) => {
      if (context.response && typeof context.response === 'object' && 'headers' in context.response) {
        (context.response as Response).headers.append("X-Request-Count", requestCount.toString());
      }
    });
};