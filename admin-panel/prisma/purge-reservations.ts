import { prisma } from '@/lib/prisma';

async function main() {
  const count = await prisma.reservation.count();
  if (count === 0) {
    console.log('No reservations to delete.');
    return;
  }
  const res = await prisma.reservation.deleteMany({});
  console.log(`Deleted ${res.count} reservations.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
