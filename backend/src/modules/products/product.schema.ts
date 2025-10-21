import { z } from 'zod';

export const productBodySchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().min(1).max(2000),
  priceCents: z.number().int().nonnegative(),
  sku: z.string().min(1).max(64)
});

export type ProductBody = z.infer<typeof productBodySchema>;

export const productUpdateBodySchema = productBodySchema.partial();

export const productResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string(),
  priceCents: z.number().int(),
  sku: z.string(),
  createdAt: z.string(),
  updatedAt: z.string()
});

export const productListResponseSchema = z.object({
  page: z.number().int(),
  limit: z.number().int(),
  total: z.number().int(),
  items: z.array(productResponseSchema)
});


