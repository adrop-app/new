import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createLoyaltyMembers() {
  try {
    console.log('🏆 Creating loyalty members from existing customers...');

    // Get all customers
    const customers = await prisma.customer.findMany();
    
    // Get default tier (Bronze)
    const defaultTier = await prisma.loyaltyTier.findFirst({
      where: { name: 'برنز' }
    });

    if (!defaultTier) {
      console.error('❌ Default tier not found. Please run seed-loyalty-tiers.ts first');
      return;
    }

    // Check existing loyalty members
    const existingMembers = await prisma.loyaltyMember.findMany();
    const existingCustomerIds = new Set(existingMembers.map(m => m.customerId));

    let createdCount = 0;

    for (const customer of customers) {
      if (existingCustomerIds.has(customer.id)) {
        console.log(`⏭️  Customer ${customer.name} already has loyalty membership`);
        continue;
      }

      // Create loyalty member
      const member = await prisma.loyaltyMember.create({
        data: {
          customerId: customer.id,
          tierId: defaultTier.id,
          currentPoints: 100, // Welcome bonus
          totalEarnedPoints: 100,
          totalSpentPoints: 0,
          joinedAt: new Date(),
          lastActivity: new Date(),
          isActive: true,
          notes: 'عضو جدید - امتیاز خوش‌آمدگویی'
        }
      });

      // Create welcome bonus transaction
      await prisma.loyaltyPointsTransaction.create({
        data: {
          memberId: member.id,
          points: 100,
          type: 'EARNED',
          reason: 'امتیاز خوش‌آمدگویی به باشگاه مشتریان',
          details: JSON.stringify({ type: 'WELCOME_BONUS' }),
          isManual: false
        }
      });

      console.log(`✅ Created loyalty member: ${customer.name} (100 points)`);
      createdCount++;
    }

    console.log(`\n🎉 Successfully created ${createdCount} loyalty members!`);
    
    // Show summary
    const totalMembers = await prisma.loyaltyMember.count();
    console.log(`📊 Total loyalty members: ${totalMembers}`);

  } catch (error) {
    console.error('❌ Error creating loyalty members:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createLoyaltyMembers();
