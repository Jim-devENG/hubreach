import fp from 'fastify-plugin';
import jwt from '@fastify/jwt';
import { config } from '../config/index.js';
export default fp(async (app) => {
    await app.register(jwt, {
        secret: config.jwtSecret
    });
    app.decorate('authenticate', async (request, reply) => {
        try {
            await request.jwtVerify();
        }
        catch (err) {
            reply.code(401).send({ message: 'Unauthorized' });
        }
    });
});
