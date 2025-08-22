import { PrismaClient } from '@prisma/client';
import { hashPassword } from './lib/auth';

// Import centralized seed data
const { SEED_CATEGORIES, SEED_PRODUCTS } = require('../seed-data.js');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  try {
    // Create admin user
    const adminPassword = await hashPassword('admin123');
    const admin = await prisma.user.upsert({
      where: { email: 'admin@pos.com' },
      update: {},
      create: {
        email: 'admin@pos.com',
        username: 'admin',
        password: adminPassword,
        role: 'ADMIN'
      }
    });

    // Create cashier user
    const cashierPassword = await hashPassword('cashier123');
    const cashier = await prisma.user.upsert({
      where: { email: 'cashier@pos.com' },
      update: {},
      create: {
        email: 'cashier@pos.com',
        username: 'cashier',
        password: cashierPassword,
        role: 'CASHIER'
      }
    });    console.log('✅ Users created:', { admin: admin.username, cashier: cashier.username });

    // Create categories using centralized seed data
    const categories = await Promise.all(
      SEED_CATEGORIES.map(categoryData =>
        prisma.category.upsert({
          where: { name: categoryData.name },
          update: {},
          create: categoryData
        })
      )
    );    console.log('✅ Categories created:', categories.map(c => c.name));

    // Create products using centralized seed data
    const createdProducts = [];
    for (const productData of SEED_PRODUCTS) {
      // Find the category by name
      const category = categories.find(c => c.name === productData.categoryName);
      if (!category) {
        console.warn(`Category not found for product: ${productData.name}`);
        continue;
      }

      const product = await prisma.product.create({
        data: {
          name: productData.name,
          description: productData.description,
          price: productData.price,
          stock: productData.stock,
          categoryId: category.id
        }
      });
      createdProducts.push(product);
    }console.log('✅ Products created:', createdProducts.length);

    // Create a sample order
    if (createdProducts.length >= 2) {
      const order = await prisma.order.create({
        data: {
          userId: cashier.id,
          total: createdProducts[0].price * 2 + createdProducts[1].price * 1,
          status: 'COMPLETED',
          orderItems: {
            create: [
              {
                productId: createdProducts[0].id,
                quantity: 2,
                price: createdProducts[0].price
              },
              {
                productId: createdProducts[1].id,
                quantity: 1,
                price: createdProducts[1].price
              }
            ]
          }
        }
      });

      console.log('✅ Sample order created:', order.id);

      // Update stock for the sample order
      await prisma.product.update({
        where: { id: createdProducts[0].id },
        data: { stock: { decrement: 2 } }
      });

      await prisma.product.update({
        where: { id: createdProducts[1].id },
        data: { stock: { decrement: 1 } }
      });
    }    console.log('🎉 Database seeded successfully!');
    console.log('\n📝 Login credentials (see CONFIG.md for details):');
    console.log('Admin - Email: admin@pos.com, Password: admin123');
    console.log('Cashier - Email: cashier@pos.com, Password: cashier123');
    console.log('\n💡 All data now uses centralized configuration from seed-data.js');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
