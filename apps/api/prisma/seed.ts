import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Create a test user
  const hashedPassword = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      username: 'demouser',
      password: hashedPassword,
    },
  });

  console.log('Created user:', user.username);

  // Sample posts around a central location (e.g., Central Park, NYC)
  // 40.785091, -73.968285
  const posts = [
    {
      content: 'Beautiful morning in Central Park!',
      latitude: 40.785091,
      longitude: -73.968285,
    },
    {
      content: 'Any good coffee shops nearby?',
      latitude: 40.782091,
      longitude: -73.965285,
    },
    {
      content: 'Check out this street art!',
      latitude: 40.788091,
      longitude: -73.971285,
    },
    {
      content: 'A bit quiet here today.',
      latitude: 40.800091,
      longitude: -73.958285,
    },
    {
      content: 'Just arrived in the city. Love it!',
      latitude: 40.758896,
      longitude: -73.985130, // Times Square
    },
  ];

  for (const p of posts) {
    await prisma.post.create({
      data: {
        ...p,
        authorId: user.id,
      },
    });
  }

  console.log('Seed posts created');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
