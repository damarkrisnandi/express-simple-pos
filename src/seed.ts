import { PrismaClient } from '@prisma/client';
import { hashPassword } from './lib/auth';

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
    });

    console.log('✅ Users created:', { admin: admin.username, cashier: cashier.username });

    // Create categories
    const categories = await Promise.all([
      prisma.category.upsert({
        where: { name: 'Beverages' },
        update: {},
        create: {
          name: 'Beverages',
          description: 'Drinks and beverages'
        }
      }),
      prisma.category.upsert({
        where: { name: 'Snacks' },
        update: {},
        create: {
          name: 'Snacks',
          description: 'Snacks and quick bites'
        }
      }),
      prisma.category.upsert({
        where: { name: 'Electronics' },
        update: {},
        create: {
          name: 'Electronics',
          description: 'Electronic devices and accessories'
        }
      }),
      prisma.category.upsert({
        where: { name: 'Food' },
        update: {},
        create: {
          name: 'Food',
          description: 'Food items and meals'
        }
      })
    ]);

    console.log('✅ Categories created:', categories.map(c => c.name));

    // Create products
    const beverageCategory = categories.find(c => c.name === 'Beverages')!;
    const snacksCategory = categories.find(c => c.name === 'Snacks')!;
    const electronicsCategory = categories.find(c => c.name === 'Electronics')!;
    const foodCategory = categories.find(c => c.name === 'Food')!;

    const products = [
      // Beverages
      {
        name: 'Coca Cola',
        description: 'Classic Coca Cola 330ml can',
        price: 1.50,
        stock: 100,
        categoryId: beverageCategory.id
      },
      {
        name: 'Water Bottle',
        description: 'Pure drinking water 500ml',
        price: 0.75,
        stock: 200,
        categoryId: beverageCategory.id
      },
      {
        name: 'Coffee',
        description: 'Premium ground coffee',
        price: 3.50,
        stock: 50,
        categoryId: beverageCategory.id
      },
      // Snacks
      {
        name: 'Potato Chips',
        description: 'Crispy potato chips 150g',
        price: 2.25,
        stock: 80,
        categoryId: snacksCategory.id
      },
      {
        name: 'Chocolate Bar',
        description: 'Milk chocolate bar 100g',
        price: 1.75,
        stock: 120,
        categoryId: snacksCategory.id
      },
      // Electronics
      {
        name: 'USB Cable',
        description: 'USB-C charging cable 1m',
        price: 9.99,
        stock: 30,
        categoryId: electronicsCategory.id
      },
      {
        name: 'Phone Charger',
        description: 'Universal phone charger',
        price: 15.99,
        stock: 25,
        categoryId: electronicsCategory.id
      },
      // Food
      {
        name: 'Sandwich',
        description: 'Fresh ham and cheese sandwich',
        price: 4.50,
        stock: 40,
        categoryId: foodCategory.id
      },
      {
        name: 'Apple',
        description: 'Fresh red apple per piece',
        price: 0.50,
        stock: 150,
        categoryId: foodCategory.id
      }
    ];    const createdProducts = [];
    for (const productData of products) {
      const product = await prisma.product.create({
        data: productData
      });
      createdProducts.push(product);
    }    console.log('✅ Products created:', createdProducts.length);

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
    }

    console.log('🎉 Database seeded successfully!');
    console.log('\n📝 Login credentials:');
    console.log('Admin - Email: admin@pos.com, Password: admin123');
    console.log('Cashier - Email: cashier@pos.com, Password: cashier123');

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
