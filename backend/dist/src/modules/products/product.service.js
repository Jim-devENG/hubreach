export class ProductService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    list(page, limit) {
        const skip = (page - 1) * limit;
        return this.prisma.$transaction(async (tx) => {
            const [items, total] = await Promise.all([
                tx.product.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
                tx.product.count()
            ]);
            return { items, total };
        });
    }
    get(id) {
        return this.prisma.product.findUnique({ where: { id } });
    }
    create(data) {
        return this.prisma.product.create({ data });
    }
    update(id, data) {
        return this.prisma.product.update({ where: { id }, data });
    }
    delete(id) {
        return this.prisma.product.delete({ where: { id } });
    }
}
