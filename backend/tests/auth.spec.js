import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import request from 'supertest';
import { buildApp } from '../src/app.js';
import { PrismaClient } from '@prisma/client';
let app;
let prisma;
describe('Auth', () => {
    beforeAll(async () => {
        app = await buildApp();
        prisma = new PrismaClient();
        await prisma.$connect();
    });
    afterAll(async () => {
        if (app) {
            await app.close();
        }
        if (prisma) {
            await prisma.$disconnect();
        }
    });
    it('register -> 201 and response shape', async () => {
        const res = await request(app.server)
            .post('/api/auth/register')
            .send({ name: 'Test User', email: 'testuser@example.com', password: 'Password123!' })
            .expect(201);
        expect(res.body).toHaveProperty('user');
        expect(res.body.user).toHaveProperty('id');
        expect(res.body.user.email).toBe('testuser@example.com');
        expect(typeof res.body.accessToken).toBe('string');
        expect(typeof res.body.refreshToken).toBe('string');
    });
    it('login -> 200 and returns tokens', async () => {
        await prisma.user.upsert({
            where: { email: 'login@example.com' },
            update: {},
            create: {
                name: 'Login User',
                email: 'login@example.com',
                passwordHash: '$2a$12$aMH8m4J3f19UqQvt5T7dQOdjG4r3JZ2s1sG9b3xjIp8xZQX8Kk6cy' // hash for Password123!
            }
        });
        const res = await request(app.server)
            .post('/api/auth/login')
            .send({ email: 'login@example.com', password: 'Password123!' })
            .expect(200);
        expect(res.body).toHaveProperty('user');
        expect(res.body).toHaveProperty('accessToken');
        expect(res.body).toHaveProperty('refreshToken');
    });
});
