import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function randBetween(min, max) {
  return Math.random() * (max - min) + min;
}

async function main() {
  const adminEmail = 'admin@demo.local';
  const driverEmail = 'driver@demo.local';
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    create: {
      name: 'Admin',
      email: adminEmail,
      role: 'ADMIN',
      passwordHash: await bcrypt.hash('password', 10)
    },
    update: {}
  });
  const driver = await prisma.user.upsert({
    where: { email: driverEmail },
    create: {
      name: 'Driver',
      email: driverEmail,
      role: 'DRIVER',
      passwordHash: await bcrypt.hash('password', 10)
    },
    update: {}
  });

  const now = Date.now();
  const areas = [];
  for (let i = 0; i < 6; i++) {
    areas.push(await prisma.area.create({
      data: {
        name: `Area ${i + 1}`,
        polygonGeoJSON: { type: 'Polygon', coordinates: [] }
      }
    }));
  }

  const trafficRows = [];
  for (let h = 0; h < 24; h++) {
    for (const area of areas) {
      const ts = new Date(now - (24 - h) * 60 * 60 * 1000);
      const congestion = Math.round(randBetween(10, 90));
      const speed = Math.max(10, 80 - congestion * 0.5);
      trafficRows.push({
        areaId: area.id,
        avgSpeed: speed,
        congestionLevel: congestion,
        timestamp: ts
      });
    }
  }
  for (const row of trafficRows) {
    // eslint-disable-next-line no-await-in-loop
    await prisma.trafficData.create({ data: row });
  }

  await prisma.report.create({
    data: {
      userId: driver.id,
      description: 'Fender bender blocking right lane',
      locationLat: 37.7749,
      locationLng: -122.4194,
      status: 'PENDING'
    }
  });

  await prisma.alert.create({
    data: {
      title: 'Road work ahead',
      message: 'Expect delays on Market St.',
      locationLat: 37.776,
      locationLng: -122.417,
      createdBy: admin.id
    }
  });

  // eslint-disable-next-line no-console
  console.log('Seed complete');
}

main().finally(async () => {
  await prisma.$disconnect();
});

