import { Elysia } from "elysia";

// Mock database implementation (since we're focusing on Elysia integration patterns)
interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  inStock: boolean;
}

class MockDatabase {
  private users: User[] = [
    { id: 1, name: "John Doe", email: "john@example.com", createdAt: new Date().toISOString() },
    { id: 2, name: "Jane Smith", email: "jane@example.com", createdAt: new Date().toISOString() }
  ];
  
  private products: Product[] = [
    { id: 1, name: "Laptop", price: 999.99, inStock: true },
    { id: 2, name: "Mouse", price: 29.99, inStock: true },
    { id: 3, name: "Keyboard", price: 79.99, inStock: false }
  ];
  
  private nextUserId = 3;
  private nextProductId = 4;
  
  async connect() {
    console.log("Connected to mock database");
  }
  
  async disconnect() {
    console.log("Disconnected from mock database");
  }
  
  // User operations
  async getAllUsers(): Promise<User[]> {
    return [...this.users]; // Return a copy to prevent direct mutation
  }
  
  async getUserById(id: number): Promise<User | undefined> {
    return this.users.find(user => user.id === id);
  }
  
  async createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    const newUser: User = {
      id: this.nextUserId++,
      ...userData,
      createdAt: new Date().toISOString()
    };
    
    this.users.push(newUser);
    return newUser;
  }
  
  async updateUser(id: number, userData: Partial<Omit<User, 'id' | 'createdAt'>>): Promise<User | undefined> {
    const userIndex = this.users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
      return undefined;
    }
    
    this.users[userIndex] = { ...this.users[userIndex], ...userData };
    return this.users[userIndex];
  }
  
  async deleteUser(id: number): Promise<boolean> {
    const initialLength = this.users.length;
    this.users = this.users.filter(user => user.id !== id);
    return initialLength !== this.users.length;
  }
  
  // Product operations
  async getAllProducts(): Promise<Product[]> {
    return [...this.products];
  }
  
  async getProductById(id: number): Promise<Product | undefined> {
    return this.products.find(product => product.id === id);
  }
  
  async createProduct(productData: Omit<Product, 'id'>): Promise<Product> {
    const newProduct: Product = {
      id: this.nextProductId++,
      ...productData
    };
    
    this.products.push(newProduct);
    return newProduct;
  }
  
  async updateProduct(id: number, productData: Partial<Omit<Product, 'id'>>): Promise<Product | undefined> {
    const productIndex = this.products.findIndex(product => product.id === id);
    
    if (productIndex === -1) {
      return undefined;
    }
    
    this.products[productIndex] = { ...this.products[productIndex], ...productData };
    return this.products[productIndex];
  }
  
  async deleteProduct(id: number): Promise<boolean> {
    const initialLength = this.products.length;
    this.products = this.products.filter(product => product.id !== id);
    return initialLength !== this.products.length;
  }
  
  async getProductsInStock(): Promise<Product[]> {
    return this.products.filter(product => product.inStock);
  }
}

// Create the database instance
const db = new MockDatabase();

// Create Elysia app with database integration
const app = new Elysia()
  // Add database to the app state
  .state('db', db)
  
  // Connect to database when app starts
  .onStart(async ({ store: { db } }) => {
    await db.connect();
    console.log("App started, database connected");
  })
  
  // Disconnect from database when app stops
  .onStop(async ({ store: { db } }) => {
    await db.disconnect();
    console.log("App stopped, database disconnected");
  })
  
  // Health check
  .get("/health", async ({ store: { db } }) => {
    try {
      await db.getAllUsers(); // Simple operation to test connection
      return { status: "healthy", timestamp: new Date().toISOString() };
    } catch (error) {
      return { status: "unhealthy", error: (error as Error).message };
    }
  })
  
  // User routes
  .get("/users", async ({ store: { db } }) => {
    const users = await db.getAllUsers();
    return {
      message: "Users retrieved successfully",
      data: users,
      count: users.length
    };
  })
  
  .get("/users/:id", async ({ params, store: { db } }) => {
    const id = parseInt(params.id);
    const user = await db.getUserById(id);
    
    if (!user) {
      return { error: `User with ID ${id} not found` };
    }
    
    return {
      message: "User retrieved successfully",
      data: user
    };
  })
  
  .post("/users", async ({ body, store: { db } }) => {
    // Validate input
    if (!body.name || !body.email) {
      return { error: "Name and email are required" };
    }
    
    // Check if email already exists
    const existingUsers = await db.getAllUsers();
    const emailExists = existingUsers.some(user => user.email === body.email);
    
    if (emailExists) {
      return { error: "User with this email already exists" };
    }
    
    const user = await db.createUser({
      name: body.name,
      email: body.email
    });
    
    return {
      message: "User created successfully",
      data: user
    };
  })
  
  .put("/users/:id", async ({ params, body, store: { db } }) => {
    const id = parseInt(params.id);
    const updatedUser = await db.updateUser(id, body);
    
    if (!updatedUser) {
      return { error: `User with ID ${id} not found` };
    }
    
    return {
      message: "User updated successfully",
      data: updatedUser
    };
  })
  
  .delete("/users/:id", async ({ params, store: { db } }) => {
    const id = parseInt(params.id);
    const deleted = await db.deleteUser(id);
    
    if (!deleted) {
      return { error: `User with ID ${id} not found` };
    }
    
    return {
      message: "User deleted successfully",
      deletedId: id
    };
  })
  
  // Product routes
  .get("/products", async ({ query, store: { db } }) => {
    let products: Product[];
    
    if (query.inStock === 'true') {
      products = await db.getProductsInStock();
    } else {
      products = await db.getAllProducts();
    }
    
    return {
      message: "Products retrieved successfully",
      data: products,
      count: products.length
    };
  })
  
  .get("/products/:id", async ({ params, store: { db } }) => {
    const id = parseInt(params.id);
    const product = await db.getProductById(id);
    
    if (!product) {
      return { error: `Product with ID ${id} not found` };
    }
    
    return {
      message: "Product retrieved successfully",
      data: product
    };
  })
  
  .post("/products", async ({ body, store: { db } }) => {
    // Validate input
    if (!body.name || typeof body.price !== 'number') {
      return { error: "Name and price are required, price must be a number" };
    }
    
    const product = await db.createProduct({
      name: body.name,
      price: body.price,
      inStock: body.inStock ?? true
    });
    
    return {
      message: "Product created successfully",
      data: product
    };
  })
  
  .put("/products/:id", async ({ params, body, store: { db } }) => {
    const id = parseInt(params.id);
    const updatedProduct = await db.updateProduct(id, body);
    
    if (!updatedProduct) {
      return { error: `Product with ID ${id} not found` };
    }
    
    return {
      message: "Product updated successfully",
      data: updatedProduct
    };
  })
  
  .delete("/products/:id", async ({ params, store: { db } }) => {
    const id = parseInt(params.id);
    const deleted = await db.deleteProduct(id);
    
    if (!deleted) {
      return { error: `Product with ID ${id} not found` };
    }
    
    return {
      message: "Product deleted successfully",
      deletedId: id
    };
  });

// Start the server using Bun's native capabilities
const server = Bun.serve({
  port: 3010, // Using a different port to avoid conflict
  fetch: app.fetch,
});

console.log(`🦊 Elysia Database Integration Example is running at http://localhost:${server.port}`);
console.log("Try these endpoints:");
console.log(`- GET http://localhost:${server.port}/users`);
console.log(`- GET http://localhost:${server.port}/users/1`);
console.log(`- POST http://localhost:${server.port}/users (with JSON body: {name: "New User", email: "new@example.com"})`);
console.log(`- GET http://localhost:${server.port}/products?inStock=true`);
console.log(`- POST http://localhost:${server.port}/products (with JSON body: {name: "New Product", price: 19.99})`);

// Export the app for testing purposes
export default app;