import { ProductService } from './product.service.js';
const productController = async (app) => {
    const service = new ProductService(app.prisma);
    app.get('/', async (request) => {
        const { page = 1, limit = 10 } = request.query;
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
    });
    app.get('/:id', async (request, reply) => {
        const { id } = request.params;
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
    });
    app.post('/', {
        preHandler: [app.authenticate]
    }, async (request, reply) => {
        const body = request.body;
        const ownerId = request.user.id;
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
    });
    app.put('/:id', {
        preHandler: [app.authenticate]
    }, async (request, reply) => {
        const { id } = request.params;
        const body = request.body;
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
        }
        catch {
            return reply.code(404).send({ error: 'Product not found' });
        }
    });
    app.delete('/:id', {
        preHandler: [app.authenticate]
    }, async (request, reply) => {
        const { id } = request.params;
        try {
            const product = await service.delete(id);
            return { id: product.id };
        }
        catch {
            return reply.code(404).send({ error: 'Product not found' });
        }
    });
};
export default productController;
