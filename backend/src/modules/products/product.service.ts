import { PrismaClient, Product } from '@prisma/client';

export class ProductService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  list(page: number, limit: number): Promise<{ items: Product[]; total: number }> {
    const skip = (page - 1) * limit;
    return this.prisma.$transaction(async (tx) => {
      const [items, total] = await Promise.all([
        tx.product.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
        tx.product.count()
      ]);
      return { items, total };
    });
  }

  get(id: string): Promise<Product | null> {
    return this.prisma.product.findUnique({ where: { id } });
  }

  create(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    return this.prisma.product.create({ data });
  }

  update(id: string, data: Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Product> {
    return this.prisma.product.update({ where: { id }, data });
  }

  delete(id: string): Promise<Product> {
    return this.prisma.product.delete({ where: { id } });
  }
}


