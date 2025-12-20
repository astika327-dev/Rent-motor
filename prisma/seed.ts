import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const bikes = [
    {
      model: 'Yamaha NMAX 155',
      category: 'scooter',
      plateNumber: 'DK 1234 AB',
      pricePerDay: 150000,
      imageUrl: '/images/nmax.jpg',
      status: 'AVAILABLE'
    },
    {
      model: 'Honda PCX 160',
      category: 'big-scooter',
      plateNumber: 'DK 5678 CD',
      pricePerDay: 160000,
      imageUrl: '/images/pcx.jpg',
      status: 'AVAILABLE'
    },
    {
      model: 'Honda Vario 125',
      category: 'scooter',
      plateNumber: 'DK 9012 EF',
      pricePerDay: 80000,
      imageUrl: '/images/vario.jpg',
      status: 'AVAILABLE'
    },
    {
      model: 'Honda Scoopy',
      category: 'scooter',
      plateNumber: 'DK 3456 GH',
      pricePerDay: 75000,
      imageUrl: '/images/scoopy.jpg',
      status: 'AVAILABLE'
    },
    {
      model: 'Yamaha XMAX 250',
      category: 'big-scooter',
      plateNumber: 'DK 7890 IJ',
      pricePerDay: 250000,
      imageUrl: '/images/xmax.jpg',
      status: 'AVAILABLE'
    },
    {
      model: 'Honda ADV 160',
      category: 'big-scooter',
      plateNumber: 'DK 2345 KL',
      pricePerDay: 180000,
      imageUrl: '/images/adv.jpg',
      status: 'AVAILABLE'
    },
    {
      model: 'Yamaha Fazzio',
      category: 'scooter',
      plateNumber: 'DK 6789 MN',
      pricePerDay: 90000,
      imageUrl: '/images/fazzio.jpg',
      status: 'AVAILABLE'
    },
    {
      model: 'Honda Beat',
      category: 'scooter',
      plateNumber: 'DK 0123 OP',
      pricePerDay: 60000,
      imageUrl: '/images/beat.jpg',
      status: 'AVAILABLE'
    },
  ];

  for (const bike of bikes) {
    await prisma.bike.upsert({
      where: { plateNumber: bike.plateNumber },
      update: {},
      create: bike,
    });
  }

  console.log('Seed data inserted');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
