import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkCustomers() {
  try {
    const customers = await prisma.customer.findMany({
      select: {
        id: true,
        name: true,
        phone: true,
        createdAt: true
      }
    });
    
    console.log('📋 Existing customers:');
    customers.forEach((customer, index) => {
      console.log(`${index + 1}. ${customer.name} (${customer.phone}) - ID: ${customer.id}`);
    });
    
    console.log(`\n📊 Total customers: ${customers.length}`);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkCustomers();
