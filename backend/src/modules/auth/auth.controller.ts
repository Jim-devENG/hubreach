import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { AuthService } from './auth.service.js';

const authController: FastifyPluginAsync = async (app: FastifyInstance) => {
  const service = new AuthService(app);

  app.post(
    '/register',
    async (request, reply) => {
      const { name, email, password } = request.body as { name: string; email: string; password: string };
      const { user, accessToken, refreshToken } = await service.register(name, email, password);
      return reply.code(201).send({
        user: { id: user.id, name: user.name, email: user.email },
        accessToken,
        refreshToken
      });
    }
  );

  app.post(
    '/login',
    async (request, reply) => {
      const { email, password } = request.body as { email: string; password: string };
      const { user, accessToken, refreshToken } = await service.login(email, password);
      return reply.code(200).send({
        user: { id: user.id, name: user.name, email: user.email },
        accessToken,
        refreshToken
      });
    }
  );

  app.post(
    '/refresh',
    async (request, reply) => {
      const { refreshToken } = request.body as { refreshToken: string };
      const { accessToken, user } = await service.refresh(refreshToken);
      return reply.code(200).send({ accessToken, user: { id: user.id, name: user.name, email: user.email } });
    }
  );

  app.post(
    '/logout',
    async (request, reply) => {
      const { refreshToken } = request.body as { refreshToken: string };
      await service.logout(refreshToken);
      return reply.code(200).send({});
    }
  );

  app.get(
    '/me',
    {
      preHandler: [app.authenticate]
    },
    async (request) => {
      const user = request.user;
      return { id: user.id, name: user.name, email: user.email };
    }
  );
};

export default authController;


