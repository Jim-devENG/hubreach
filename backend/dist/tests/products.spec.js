import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import request from 'supertest';
import { buildApp } from '../src/app.js';
let app;
let accessToken = '';
describe('Products', () => {
    beforeAll(async () => {
        app = await buildApp();
        const reg = await request(app.server)
            .post('/api/auth/register')
            .send({ name: 'Product Owner', email: 'owner@example.com', password: 'Password123!' });
        accessToken = reg.body.accessToken;
    });
    afterAll(async () => {
        if (app) {
            await app.close();
        }
    });
    it('public product list returns seeded or created products', async () => {
        const res = await request(app.server).get('/api/products?page=1&limit=10').expect(200);
        expect(res.body).toHaveProperty('items');
        expect(Array.isArray(res.body.items)).toBe(true);
    });
    it('create product (with auth) -> 201 and persisted', async () => {
        const product = {
            name: 'New Product',
            description: 'A great product.',
            priceCents: 2599,
            sku: `SKU-${Date.now()}`
        };
        const res = await request(app.server)
            .post('/api/products')
            .set('Authorization', `Bearer ${accessToken}`)
            .send(product)
            .expect(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.name).toBe(product.name);
        const fetched = await request(app.server).get(`/api/products/${res.body.id}`).expect(200);
        expect(fetched.body.id).toBe(res.body.id);
    });
});
