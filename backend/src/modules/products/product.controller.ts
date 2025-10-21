import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { ProductService } from './product.service.js';

const productController: FastifyPluginAsync = async (app: FastifyInstance) => {
  const service = new ProductService(app.prisma);

  app.get(
    '/',
    async (request) => {
      const { page = 1, limit = 10 } = request.query as { page?: number; limit?: number };
      const { items, total } = await service.list(page, limit);
      return {
        page,
        limit,
        total,
        items: items.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          priceCents: p.priceCents,
          sku: p.sku,
          createdAt: p.createdAt.toISOString(),
          updatedAt: p.updatedAt.toISOString()
        }))
      };
    }
  );

  app.get(
    '/:id',
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const product = await service.get(id);
      if (!product) {
        return reply.code(404).send({ error: 'Product not found' });
      }
      return {
        id: product.id,
        name: product.name,
        description: product.description,
        priceCents: product.priceCents,
        sku: product.sku,
        createdAt: product.createdAt.toISOString(),
        updatedAt: product.updatedAt.toISOString()
      };
    }
  );

  app.post(
    '/',
    {
      preHandler: [app.authenticate]
    },
    async (request, reply) => {
      const body = request.body as { name: string; description: string; priceCents: number; sku: string };
      const ownerId = (request.user as any).id as string;
      const product = await service.create({ ...body, ownerId });
      return reply.code(201).send({
        id: product.id,
        name: product.name,
        description: product.description,
        priceCents: product.priceCents,
        sku: product.sku,
        createdAt: product.createdAt.toISOString(),
        updatedAt: product.updatedAt.toISOString()
      });
    }
  );

  app.put(
    '/:id',
    {
      preHandler: [app.authenticate]
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const body = request.body as Partial<{ name: string; description: string; priceCents: number; sku: string }>;
      try {
        const product = await service.update(id, body);
        return {
          id: product.id,
          name: product.name,
          description: product.description,
          priceCents: product.priceCents,
          sku: product.sku,
          createdAt: product.createdAt.toISOString(),
          updatedAt: product.updatedAt.toISOString()
        };
      } catch {
        return reply.code(404).send({ error: 'Product not found' });
      }
    }
  );

  app.delete(
    '/:id',
    {
      preHandler: [app.authenticate]
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      try {
        const product = await service.delete(id);
        return { id: product.id };
      } catch {
        return reply.code(404).send({ error: 'Product not found' });
      }
    }
  );
};

export default productController;


