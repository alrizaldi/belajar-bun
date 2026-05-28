import { t } from "elysia";

// Common schemas used across different levels
export const UserSchema = t.Object({
  name: t.String(),
  email: t.String({ 
    pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$" // Email pattern validation
  }),
  age: t.Number({ minimum: 0, maximum: 120 }),
  isActive: t.Boolean(),
  role: t.Enum(["admin", "user", "moderator"]) // Enum validation
});

export const ProductSchema = t.Object({
  name: t.String({ minLength: 1, maxLength: 100 }),
  description: t.Optional(t.String({ maxLength: 500 })),
  price: t.Transform(t.String()).to(value => {
    const num = parseFloat(value);
    if (isNaN(num) || num <= 0) {
      throw new Error("Price must be a positive number");
    }
    return num;
  }),
  inStock: t.Boolean()
});

export const SearchQuerySchema = t.Object({
  q: t.Optional(t.String()),
  limit: t.Optional(t.Number({ minimum: 1, maximum: 100 })),
  offset: t.Optional(t.Number({ minimum: 0 }))
});

export const UserIdParamSchema = t.Object({
  id: t.String({ pattern: "\\d+" }) // Ensure id is numeric string
});