import { Elysia, t } from "elysia";
import { mainRouter } from "./routes/mainRouter";
import { requestLogger } from "./middleware/requestLogger";

// IMPORTANT: This project requires Bun runtime to be installed
// If you get an error about Bun not being defined, please install Bun first:
// https://bun.sh/docs/installation
// Then verify with: bun --version

const app = new Elysia();

// Apply global middleware
requestLogger(app);

// Apply all routes from the main router
mainRouter(app);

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
        .endpoint { font-family: monospace; background-color: #f0f0f0; padding: 2px 4px; }
    </style>
</head>
<body>
    <h1>🦊 Elysia.js with Bun Learning Examples</h1>
    <p>All examples running on a single server! No need to restart for each level.</p>
    
    <div class="examples">
        <div class="example-card">
            <h3>Level 1: Beginner</h3>
            <ul>
                <li><a href="/level-1"><span class="endpoint">GET /level-1</span></a> - Basic server</li>
                <li><a href="/level-1/about"><span class="endpoint">GET /level-1/about</span></a> - About endpoint</li>
                <li><span class="endpoint">GET /level-1/users</span> - List users</li>
                <li><span class="endpoint">POST /level-1/users</span> - Create user</li>
                <li><span class="endpoint">PUT /level-1/users/:id</span> - Update user</li>
                <li><span class="endpoint">DELETE /level-1/users/:id</span> - Delete user</li>
                <li><span class="endpoint">GET /level-1/users/:id</span> - Get user by ID</li>
                <li><span class="endpoint">GET /level-1/users/:id/posts/:postId</span> - Nested params</li>
                <li><span class="endpoint">GET /level-1/search?q=test&limit=10</span> - Query params</li>
                <li><span class="endpoint">POST /level-1/users-create</span> - Handle JSON body</li>
                <li><span class="endpoint">POST /level-1/profile</span> - Profile creation with validation</li>
            </ul>
        </div>
        
        <div class="example-card">
            <h3>Level 2: Intermediate</h3>
            <ul>
                <li><span class="endpoint">POST /level-2/users</span> - Validation with schema</li>
                <li><span class="endpoint">PUT /level-2/users/:id</span> - Validated update</li>
                <li><span class="endpoint">GET /level-2/users/search?q=test&limit=20</span> - Query validation</li>
                <li><span class="endpoint">POST /level-2/products</span> - Transform validation</li>
                <li><span class="endpoint">GET /level-2/error</span> - Error handling</li>
                <li><span class="endpoint">GET /level-2/hooks-demo</span> - Hooks example</li>
                <li><span class="endpoint">GET /level-2/files/readme.txt</span> - Static file simulation</li>
            </ul>
        </div>
        
        <div class="example-card">
            <h3>Level 3: Advanced</h3>
            <ul>
                <li><span class="endpoint">GET /level-3/plugins/status</span> - Plugin system</li>
                <li><span class="endpoint">GET /level-3/db/users</span> - Database integration</li>
                <li><span class="endpoint">GET /level-3/auth/profile</span> - Authentication (send Bearer token)</li>
            </ul>
        </div>
        
        <div class="example-card">
            <h3>Level 4: Expert</h3>
            <ul>
                <li><a href="/level-4/health"><span class="endpoint">GET /level-4/health</span></a> - Health check</li>
                <li><span class="endpoint">GET /level-4/security/headers</span> - Security headers</li>
            </ul>
        </div>
        
        <div class="example-card">
            <h3>Usage Instructions</h3>
            <p>All examples run on a single server. Just run:</p>
            <pre style="background-color: #f5f5f5; padding: 10px;">bun run src/index.ts</pre>
            <p>Then visit the endpoints above to explore different concepts.</p>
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
                { name: "Basic Server", endpoint: "/level-1", method: "GET" },
                { name: "About Page", endpoint: "/level-1/about", method: "GET" },
                { name: "Users List", endpoint: "/level-1/users", method: "GET" },
                { name: "Create User", endpoint: "/level-1/users", method: "POST" },
                { name: "Update User", endpoint: "/level-1/users/:id", method: "PUT" },
                { name: "Delete User", endpoint: "/level-1/users/:id", method: "DELETE" },
                { name: "User by ID", endpoint: "/level-1/users/:id", method: "GET" },
                { name: "Nested Params", endpoint: "/level-1/users/:id/posts/:postId", method: "GET" },
                { name: "Query Params", endpoint: "/level-1/search", method: "GET" },
                { name: "JSON Body", endpoint: "/level-1/users-create", method: "POST" },
                { name: "Profile Creation", endpoint: "/level-1/profile", method: "POST" }
            ],
            "Level 2": [
                { name: "Validation", endpoint: "/level-2/users", method: "POST" },
                { name: "Validated Update", endpoint: "/level-2/users/:id", method: "PUT" },
                { name: "Query Validation", endpoint: "/level-2/users/search", method: "GET" },
                { name: "Transform Validation", endpoint: "/level-2/products", method: "POST" },
                { name: "Error Handling", endpoint: "/level-2/error", method: "GET" },
                { name: "Hooks Demo", endpoint: "/level-2/hooks-demo", method: "GET" },
                { name: "Static Files", endpoint: "/level-2/files/:filename", method: "GET" }
            ],
            "Level 3": [
                { name: "Plugins Status", endpoint: "/level-3/plugins/status", method: "GET" },
                { name: "Database Users", endpoint: "/level-3/db/users", method: "GET" },
                { name: "Auth Profile", endpoint: "/level-3/auth/profile", method: "GET" }
            ],
            "Level 4": [
                { name: "Health Check", endpoint: "/level-4/health", method: "GET" },
                { name: "Security Headers", endpoint: "/level-4/security/headers", method: "GET" }
            ]
        }
    };
});

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3000,
  fetch: app.fetch,
});

console.log(`🦊 Elysia Learning Server is running at http://localhost:${server.port}`);
console.log("Visit http://localhost:3000 to see the examples menu");
console.log("");
console.log("All examples from all levels are now available on a single server!");
console.log("No need to restart when switching between levels.");
console.log("");
console.log("💡 TIP: Make sure Bun is installed (https://bun.sh/) and run with: bun run src/index.ts");

// Export the app for testing purposes
export default app;