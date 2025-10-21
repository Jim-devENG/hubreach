import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import authController from './auth.controller.js';

const authModule: FastifyPluginAsync = async (app: FastifyInstance) => {
  await app.register(authController, { prefix: '/auth' });
};

export default authModule;


