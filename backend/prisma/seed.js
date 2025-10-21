import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
async function main() {
    const passwordHash = await bcrypt.hash('Password123!', 12);
    const user = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            name: 'Admin',
            email: 'admin@example.com',
            passwordHash
        }
    });
    const existingProducts = await prisma.product.count();
    if (existingProducts === 0) {
        await prisma.product.createMany({
            data: [
                {
                    name: 'Hubreach Pro Plan',
                    description: 'Professional subscription plan.',
                    priceCents: 4900,
                    sku: 'PRO-001',
                    ownerId: user.id
                },
                {
                    name: 'Hubreach Starter Plan',
                    description: 'Starter subscription plan.',
                    priceCents: 1900,
                    sku: 'START-001',
                    ownerId: user.id
                },
                {
                    name: 'Hubreach Enterprise Plan',
                    description: 'Enterprise subscription plan.',
                    priceCents: 14900,
                    sku: 'ENT-001',
                    ownerId: user.id
                }
            ]
        });
    }
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
