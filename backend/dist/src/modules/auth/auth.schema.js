import { z } from 'zod';
export const registerBodySchema = z.object({
    name: z.string().min(1).max(120),
    email: z.string().email().max(255),
    password: z.string().min(8).max(128)
});
export const loginBodySchema = z.object({
    email: z.string().email().max(255),
    password: z.string().min(8).max(128)
});
export const refreshBodySchema = z.object({
    refreshToken: z.string().min(1)
});
export const userResponseSchema = z.object({
    id: z.string().uuid(),
    name: z.string(),
    email: z.string().email()
});
export const authResponseSchema = z.object({
    user: userResponseSchema,
    accessToken: z.string(),
    refreshToken: z.string()
});
