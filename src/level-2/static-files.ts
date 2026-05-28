import { Elysia } from "elysia";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

// Get the current directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create a new Elysia instance
const app = new Elysia();

// Create a public directory if it doesn't exist and add some sample files
const publicDir = join(__dirname, "..", "..", "public");

// Serve static files from the public directory
// Note: Bun doesn't have a built-in static file plugin like Express, so we'll simulate it
app.get("/static/*", async ({ path }) => {
  // Extract the file path after /static/
  const filePath = path.replace("/static/", "");
  const fullPath = join(publicDir, filePath);
  
  try {
    // Attempt to read the file
    const file = Bun.file(fullPath);
    const fileExists = await file.exists();
    
    if (!fileExists) {
      return new Response("File not found", { status: 404 });
    }
    
    const fileBuffer = await file.arrayBuffer();
    const contentType = getContentType(filePath);
    
    return new Response(fileBuffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "max-age=3600" // Cache for 1 hour
      }
    });
  } catch (error) {
    console.error("Error serving file:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
});

// Helper function to determine content type based on file extension
function getContentType(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase();
  
  const mimeTypes: Record<string, string> = {
    'html': 'text/html',
    'css': 'text/css',
    'js': 'application/javascript',
    'json': 'application/json',
    'png': 'image/png',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'gif': 'image/gif',
    'svg': 'image/svg+xml',
    'ico': 'image/x-icon',
    'txt': 'text/plain',
    'xml': 'application/xml',
    'pdf': 'application/pdf'
  };
  
  return mimeTypes[ext!] || 'application/octet-stream';
}

// Create a simple HTML page that references static assets
app.get("/", () => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <title>Elysia Static Files Demo</title>
    <link rel="stylesheet" href="/static/style.css">
  </head>
  <body>
    <h1>🦊 Elysia Static Files Demo</h1>
    <p>This page demonstrates serving static files with Elysia and Bun.</p>
    <img src="/static/logo.png" alt="Logo" style="width: 100px; height: 100px;">
    <p>Check out these static assets:</p>
    <ul>
      <li><a href="/static/style.css">CSS File</a></li>
      <li><a href="/static/script.js">JavaScript File</a></li>
      <li><a href="/static/sample.json">JSON File</a></li>
    </ul>
    <button onclick="loadJson()">Load Sample JSON</button>
    <div id="json-output"></div>
    <script src="/static/script.js"></script>
  </body>
  </html>
  `;
});

// API endpoint to create sample static files
app.get("/setup-static", async () => {
  try {
    // Create the public directory
    await Bun.write(join(publicDir, "style.css"), `body { 
  font-family: Arial, sans-serif; 
  background-color: #f5f5f5; 
  padding: 20px; 
}

h1 { 
  color: #ff6b6b; 
}

img { 
  border: 1px solid #ddd; 
  border-radius: 4px; 
  padding: 2px; 
}`);

    await Bun.write(join(publicDir, "script.js"), `async function loadJson() {
  try {
    const response = await fetch('/static/sample.json');
    const data = await response.json();
    document.getElementById('json-output').innerHTML = '<pre>' + JSON.stringify(data, null, 2) + '</pre>';
  } catch (error) {
    console.error('Error loading JSON:', error);
  }
}`);

    await Bun.write(join(publicDir, "sample.json"), JSON.stringify({
      message: "This is a sample JSON file served as a static asset",
      timestamp: new Date().toISOString(),
      framework: "Elysia",
      runtime: "Bun"
    }, null, 2));

    // Create a placeholder logo file (as a simple SVG)
    await Bun.write(join(publicDir, "logo.png"), `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
  <rect width="100" height="100" fill="#4ecdc4"/>
  <text x="50" y="50" font-size="20" text-anchor="middle" dominant-baseline="middle" fill="white">🦊</text>
</svg>`);

    return {
      message: "Static files created successfully!",
      filesCreated: [
        "public/style.css",
        "public/script.js", 
        "public/sample.json",
        "public/logo.png"
      ],
      nextSteps: [
        "Visit the home page to see the demo",
        "Try accessing the static files directly"
      ]
    };
  } catch (error) {
    console.error("Error creating static files:", error);
    return { error: "Failed to create static files" };
  }
});

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3007, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Static Files Example is running at http://localhost:${server.port}`);
console.log("First, visit this endpoint to create sample static files:");
console.log(`- GET http://localhost:${server.port}/setup-static`);
console.log("Then visit the homepage to see the static files in action:");
console.log(`- GET http://localhost:${server.port}/`);

// Export the app for testing purposes
export default app;