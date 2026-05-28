import { t } from "elysia";

// Common schemas used across different levels
export const UserSchema = t.Object({
  name: t.String(),
  email: t.String({ 
    pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$" // Email pattern validation
  }),
  age: t.Number({ minimum: 0, maximum: 120 }),
  isActive: t.Boolean(),
  role: t.Union([
    t.Literal('admin'),
    t.Literal('user'),
    t.Literal('moderator')
  ]) // Using Union of Literals instead of Enum
});

export const ProductSchema = t.Object({
  name: t.String({ minLength: 1, maxLength: 100 }),
  description: t.Optional(t.String({ maxLength: 500 })),
  price: t.Number({ minimum: 0.01 }), // Positive number validation (minimum > 0 ensures it's positive)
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