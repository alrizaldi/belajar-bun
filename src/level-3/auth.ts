import { Elysia, t } from "elysia";

// Mock user database
interface User {
  id: number;
  username: string;
  email: string;
  password: string; // In real app, this would be hashed
  role: 'user' | 'admin';
  createdAt: string;
}

// Mock sessions store
interface Session {
  sessionId: string;
  userId: number;
  expiresAt: Date;
  createdAt: Date;
}

class AuthSystem {
  private users: User[] = [
    {
      id: 1,
      username: "admin",
      email: "admin@example.com",
      password: "admin123", // In a real app, this would be a hashed password
      role: "admin",
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      username: "user1",
      email: "user1@example.com",
      password: "user123", // In a real app, this would be a hashed password
      role: "user",
      createdAt: new Date().toISOString()
    }
  ];
  
  private sessions: Session[] = [];
  private nextUserId = 3;
  
  // Hash password (mock implementation)
  private hashPassword(password: string): string {
    // In a real application, use bcrypt or similar
    return `hashed_${password}`;
  }
  
  // Verify password (mock implementation)
  private verifyPassword(password: string, hash: string): boolean {
    // In a real application, use bcrypt.compare
    return this.hashPassword(password) === hash;
  }
  
  // Generate session ID
  private generateSessionId(): string {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }
  
  // Register a new user
  async register(username: string, email: string, password: string): Promise<{ success: boolean; message: string; user?: User }> {
    // Check if user already exists
    const existingUser = this.users.find(u => u.username === username || u.email === email);
    
    if (existingUser) {
      return { 
        success: false, 
        message: "Username or email already exists" 
      };
    }
    
    // Create new user
    const newUser: User = {
      id: this.nextUserId++,
      username,
      email,
      password: this.hashPassword(password), // Store hashed password
      role: "user",
      createdAt: new Date().toISOString()
    };
    
    this.users.push(newUser);
    
    return { 
      success: true, 
      message: "User registered successfully", 
      user: newUser 
    };
  }
  
  // Login user and create session
  async login(identifier: string, password: string): Promise<{ success: boolean; message: string; sessionId?: string; user?: User }> {
    // Find user by username or email
    const user = this.users.find(u => u.username === identifier || u.email === identifier);
    
    if (!user) {
      return { 
        success: false, 
        message: "Invalid credentials" 
      };
    }
    
    // Verify password
    if (!this.verifyPassword(password, user.password)) {
      return { 
        success: false, 
        message: "Invalid credentials" 
      };
    }
    
    // Create session
    const sessionId = this.generateSessionId();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Session expires in 7 days
    
    const session: Session = {
      sessionId,
      userId: user.id,
      expiresAt,
      createdAt: new Date()
    };
    
    this.sessions.push(session);
    
    return { 
      success: true, 
      message: "Login successful", 
      sessionId, 
      user 
    };
  }
  
  // Verify session
  async verifySession(sessionId: string): Promise<{ valid: boolean; user?: User }> {
    const session = this.sessions.find(s => s.sessionId === sessionId);
    
    if (!session || session.expiresAt < new Date()) {
      // Remove expired session
      if (session) {
        this.sessions = this.sessions.filter(s => s.sessionId !== sessionId);
      }
      return { valid: false };
    }
    
    // Extend session expiration
    session.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days from now
    
    const user = this.users.find(u => u.id === session.userId);
    
    if (!user) {
      // If user was deleted, remove session
      this.sessions = this.sessions.filter(s => s.sessionId !== sessionId);
      return { valid: false };
    }
    
    return { 
      valid: true, 
      user 
    };
  }
  
  // Logout user
  async logout(sessionId: string): Promise<boolean> {
    const initialCount = this.sessions.length;
    this.sessions = this.sessions.filter(s => s.sessionId !== sessionId);
    return initialCount !== this.sessions.length;
  }
  
  // Get user by ID
  async getUserById(userId: number): Promise<User | undefined> {
    return this.users.find(u => u.id === userId);
  }
  
  // Change password
  async changePassword(userId: number, oldPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const user = this.users.find(u => u.id === userId);
    
    if (!user) {
      return { 
        success: false, 
        message: "User not found" 
      };
    }
    
    if (!this.verifyPassword(oldPassword, user.password)) {
      return { 
        success: false, 
        message: "Current password is incorrect" 
      };
    }
    
    user.password = this.hashPassword(newPassword);
    
    return { 
      success: true, 
      message: "Password changed successfully" 
    };
  }
}

// Initialize auth system
const authSystem = new AuthSystem();

// Create Elysia app with authentication
const app = new Elysia()
  .state('auth', authSystem)
  // Middleware to extract and verify session
  .derive(async ({ headers, store: { auth } }) => {
    const authHeader = headers.get('Authorization');
    let sessionId: string | undefined;
    let authenticatedUser: User | undefined;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      sessionId = authHeader.substring(7);
      const sessionResult = await auth.verifySession(sessionId);
      
      if (sessionResult.valid) {
        authenticatedUser = sessionResult.user;
      }
    }
    
    return {
      sessionId,
      authenticatedUser,
      isAuthenticated: !!authenticatedUser,
      requireAuth: async () => {
        if (!authenticatedUser) {
          throw new Error("Authentication required");
        }
        return authenticatedUser;
      },
      requireRole: async (role: 'user' | 'admin') => {
        if (!authenticatedUser) {
          throw new Error("Authentication required");
        }
        if (authenticatedUser.role !== role) {
          throw new Error("Insufficient permissions");
        }
        return authenticatedUser;
      }
    };
  })
  // Registration endpoint
  .post("/register", async ({ body, store: { auth } }) => {
    const result = await auth.register(body.username, body.email, body.password);
    
    if (!result.success) {
      return { error: result.message };
    }
    
    // Don't return the password in the response
    const { password, ...userWithoutPassword } = result.user!;
    
    return {
      message: result.message,
      user: userWithoutPassword
    };
  }, {
    body: t.Object({
      username: t.String({ minLength: 3, maxLength: 30 }),
      email: t.String({ pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$" }),
      password: t.String({ minLength: 6 })
    })
  })
  // Login endpoint
  .post("/login", async ({ body, store: { auth } }) => {
    const result = await auth.login(body.identifier, body.password);
    
    if (!result.success) {
      return { error: result.message };
    }
    
    // Don't return the password in the response
    const { password, ...userWithoutPassword } = result.user!;
    
    return {
      message: result.message,
      sessionId: result.sessionId,
      user: userWithoutPassword
    };
  }, {
    body: t.Object({
      identifier: t.String({ minLength: 1 }), // Can be username or email
      password: t.String({ minLength: 1 })
    })
  })
  // Profile endpoint (requires authentication)
  .get("/profile", async ({ authenticatedUser, isAuthenticated }) => {
    if (!isAuthenticated || !authenticatedUser) {
      return { error: "Authentication required" };
    }
    
    // Don't return the password in the response
    const { password, ...userWithoutPassword } = authenticatedUser;
    
    return {
      message: "Profile retrieved successfully",
      user: userWithoutPassword
    };
  })
  // Update profile (requires authentication)
  .put("/profile", async ({ authenticatedUser, isAuthenticated, body, store: { auth } }) => {
    if (!isAuthenticated || !authenticatedUser) {
      return { error: "Authentication required" };
    }
    
    // In a real app, you would update the user in the database
    // For this example, we'll just return a success message
    return {
      message: "Profile updated successfully",
      updatedFields: Object.keys(body),
      userId: authenticatedUser.id
    };
  })
  // Change password (requires authentication)
  .post("/change-password", async ({ authenticatedUser, isAuthenticated, body, store: { auth } }) => {
    if (!isAuthenticated || !authenticatedUser) {
      return { error: "Authentication required" };
    }
    
    const result = await auth.changePassword(
      authenticatedUser.id, 
      body.currentPassword, 
      body.newPassword
    );
    
    if (!result.success) {
      return { error: result.message };
    }
    
    return {
      message: result.message
    };
  }, {
    body: t.Object({
      currentPassword: t.String({ minLength: 1 }),
      newPassword: t.String({ minLength: 6 })
    })
  })
  // Admin-only endpoint (requires admin role)
  .get("/admin/users", async ({ authenticatedUser, isAuthenticated }) => {
    if (!isAuthenticated || !authenticatedUser) {
      return { error: "Authentication required" };
    }
    
    if (authenticatedUser.role !== 'admin') {
      return { error: "Admin access required" };
    }
    
    return {
      message: "Admin: List of all users",
      users: [{ id: 1, username: "admin", role: "admin" }, { id: 2, username: "user1", role: "user" }]
    };
  })
  // Logout endpoint
  .post("/logout", async ({ sessionId, store: { auth } }) => {
    if (!sessionId) {
      return { error: "Session ID required" };
    }
    
    const loggedOut = await auth.logout(sessionId);
    
    if (loggedOut) {
      return { message: "Logged out successfully" };
    } else {
      return { message: "Already logged out or invalid session" };
    }
  })
  // Public endpoint to test without auth
  .get("/", () => ({
    message: "Welcome to the Authentication Example!",
    timestamp: new Date().toISOString(),
    endpoints: [
      "POST /register",
      "POST /login", 
      "GET /profile (requires auth)",
      "PUT /profile (requires auth)",
      "POST /change-password (requires auth)",
      "GET /admin/users (requires admin)",
      "POST /logout"
    ]
  }));

// Error handler for auth-related errors
app.onError(({ code, error }) => {
  if (error.message === "Authentication required") {
    return new Response(JSON.stringify({ error: "Unauthorized", message: "Authentication required" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }
  
  if (error.message === "Insufficient permissions") {
    return new Response(JSON.stringify({ error: "Forbidden", message: "Insufficient permissions" }), {
      status: 403,
      headers: { "Content-Type": "application/json" }
    });
  }
  
  // Default error handler
  return new Response(JSON.stringify({ 
    error: "Internal Server Error", 
    message: "An unexpected error occurred" 
  }), {
    status: 500,
    headers: { "Content-Type": "application/json" }
  });
});

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3011, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Authentication Example is running at http://localhost:${server.port}`);
console.log("Try these endpoints:");
console.log(`- POST http://localhost:${server.port}/register (with JSON: {username: "testuser", email: "test@example.com", password: "testpass123"})`);
console.log(`- POST http://localhost:${server.port}/login (with JSON: {identifier: "admin", password: "admin123"})`);
console.log(`- GET http://localhost:${server.port}/profile (with header: Authorization: Bearer <session-id>)`);
console.log(`- GET http://localhost:${server.port}/admin/users (with admin session token)`);

// Export the app for testing purposes
export default app;