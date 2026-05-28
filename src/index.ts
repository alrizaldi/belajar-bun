import { Elysia } from "elysia";

const app = new Elysia();

// Main landing page with links to different examples
app.get("/", () => `
<!DOCTYPE html>
<html>
<head>
    <title>Elysia.js Learning Examples</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        h1 { color: #ff6b6b; }
        .examples { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
        .example-card { border: 1px solid #ddd; padding: 15px; border-radius: 5px; }
        .example-card h3 { margin-top: 0; color: #4ecdc4; }
        .example-card ul { padding-left: 20px; }
        .example-card li { margin-bottom: 5px; }
        .port-info { font-size: 0.9em; color: #666; }
    </style>
</head>
<body>
    <h1>🦊 Elysia.js with Bun Learning Examples</h1>
    <p>This project contains various examples organized by skill level:</p>
    
    <div class="examples">
        <div class="example-card">
            <h3>Level 1: Beginner</h3>
            <ul>
                <li><a href="http://localhost:3001">Basic Server</a> <span class="port-info">(Port 3001)</span></li>
                <li><a href="http://localhost:3002">Routes (GET, POST, PUT, DELETE)</a> <span class="port-info">(Port 3002)</span></li>
                <li><a href="http://localhost:3003">Path & Query Parameters</a> <span class="port-info">(Port 3003)</span></li>
                <li><a href="http://localhost:3004">Request Body Handling</a> <span class="port-info">(Port 3004)</span></li>
            </ul>
        </div>
        
        <div class="example-card">
            <h3>Level 2: Intermediate</h3>
            <ul>
                <li><a href="http://localhost:3004">Validation & Type Safety</a> <span class="port-info">(Port 3004)</span></li>
                <li><a href="http://localhost:3005">Middleware</a> <span class="port-info">(Port 3005)</span></li>
                <li><a href="http://localhost:3006">Hooks</a> <span class="port-info">(Port 3006)</span></li>
                <li><a href="http://localhost:3007">Static Files</a> <span class="port-info">(Port 3007)</span></li>
                <li><a href="http://localhost:3008">Error Handling</a> <span class="port-info">(Port 3008)</span></li>
            </ul>
        </div>
        
        <div class="example-card">
            <h3>Level 3: Advanced</h3>
            <ul>
                <li><a href="http://localhost:3009">Plugins System</a> <span class="port-info">(Port 3009)</span></li>
                <li><a href="http://localhost:3010">Database Integration</a> <span class="port-info">(Port 3010)</span></li>
                <li><a href="http://localhost:3011">Authentication</a> <span class="port-info">(Port 3011)</span></li>
                <li><a href="http://localhost:3012">WebSocket Support</a> <span class="port-info">(Port 3012)</span></li>
                <li><a href="http://localhost:3013">Testing Strategies</a> <span class="port-info">(Port 3013)</span></li>
            </ul>
        </div>
        
        <div class="example-card">
            <h3>Level 4: Expert</h3>
            <ul>
                <li><a href="http://localhost:3014">Performance Optimization</a> <span class="port-info">(Port 3014)</span></li>
                <li><a href="http://localhost:3015">Security Best Practices</a> <span class="port-info">(Port 3015)</span></li>
            </ul>
        </div>
        
        <div class="example-card">
            <h3>Usage Instructions</h3>
            <p>Run individual examples with:</p>
            <pre style="background-color: #f5f5f5; padding: 10px;">bun run src/level-1/basic-server.ts
bun run src/level-2/validation.ts
bun run src/level-3/database.ts
bun run src/level-4/performance.ts</pre>
            <p>Each example runs on its own port as indicated above.</p>
        </div>
    </div>
    
    <footer>
        <p>See <a href="https://github.com/yourusername/belajar-bun/blob/main/README.md">README.md</a> for complete learning path.</p>
    </footer>
</body>
</html>
`);

// API endpoint to get all available examples
app.get("/api/examples", () => {
    return {
        message: "Available Elysia.js examples",
        examples: {
            "Level 1": [
                { name: "Basic Server", path: "src/level-1/basic-server.ts", port: 3001 },
                { name: "Routes", path: "src/level-1/routes.ts", port: 3002 },
                { name: "Parameters", path: "src/level-1/params.ts", port: 3003 },
                { name: "Body Handling", path: "src/level-1/body-handling.ts", port: 3004 }
            ],
            "Level 2": [
                { name: "Validation", path: "src/level-2/validation.ts", port: 3004 },
                { name: "Middleware", path: "src/level-2/middleware.ts", port: 3005 },
                { name: "Hooks", path: "src/level-2/hooks.ts", port: 3006 },
                { name: "Static Files", path: "src/level-2/static-files.ts", port: 3007 },
                { name: "Error Handling", path: "src/level-2/error-handling.ts", port: 3008 }
            ],
            "Level 3": [
                { name: "Plugins", path: "src/level-3/plugins.ts", port: 3009 },
                { name: "Database", path: "src/level-3/database.ts", port: 3010 },
                { name: "Authentication", path: "src/level-3/auth.ts", port: 3011 },
                { name: "WebSocket", path: "src/level-3/websocket.ts", port: 3012 },
                { name: "Testing", path: "src/level-3/testing.ts", port: 3013 }
            ],
            "Level 4": [
                { name: "Performance", path: "src/level-4/performance.ts", port: 3014 },
                { name: "Security", path: "src/level-4/security.ts", port: 3015 }
            ]
        }
    };
});

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3000,
  fetch: app.fetch,
});

console.log(`🦊 Elysia Learning Dashboard is running at http://localhost:${server.port}`);
console.log("Visit http://localhost:3000 to see the examples menu");
console.log("");
console.log("Run individual examples with:");
console.log("- bun run src/level-1/basic-server.ts");
console.log("- bun run src/level-2/validation.ts");
console.log("- bun run src/level-3/database.ts");
console.log("- bun run src/level-4/performance.ts");

// Export the app for testing purposes
export default app;