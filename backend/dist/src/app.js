import Fastify from 'fastify';
import sensible from '@fastify/sensible';
import cors from '@fastify/cors';
import prismaPlugin from './plugins/prisma.js';
import jwtPlugin from './plugins/jwt.js';
import authModule from './modules/auth/index.js';
import productController from './modules/products/product.controller.js';
import { logError, logInfo } from './utils/logger.js';
export async function buildApp() {
    const app = Fastify({ logger: false });
    await app.register(sensible);
    await app.register(cors, { origin: true, credentials: true });
    await app.register(prismaPlugin);
    await app.register(jwtPlugin);
    app.get('/api/health', async () => ({ status: 'ok' }));
    await app.register(authModule, { prefix: '/api' });
    await app.register(productController, { prefix: '/api/products' });
    app.setErrorHandler((error, request, reply) => {
        const status = error.statusCode || 500;
        if (status >= 500) {
            logError('Unhandled error', { error, url: request.url, method: request.method });
        }
        else {
            logInfo('Handled error', { error: { message: error.message }, url: request.url, method: request.method });
        }
        reply.code(status).send({
            message: error.message ?? 'Internal Server Error'
        });
    });
    return app;
}
