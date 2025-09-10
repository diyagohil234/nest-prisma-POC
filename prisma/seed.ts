import { PrismaClient, TaskStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hashed = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: { email: 'test@example.com', password: hashed },
  });

  const work = await prisma.category.upsert({
    where: { userId_name: { userId: user.id, name: 'Work' } } as any,
    update: {},
    create: { name: 'Work', userId: user.id },
  });

  await prisma.task.createMany({
    data: [
      { title: 'Design DB schema', description: 'Define Prisma schema', userId: user.id, categoryId: work.id, status: TaskStatus.TODO },
      { title: 'Implement Auth', description: 'Signup/login', userId: user.id, status: TaskStatus.IN_PROGRESS },
      { title: 'Write docs', userId: user.id, status: TaskStatus.TODO },
    ],
  });

  console.log('Seeded demo user: test@example.com / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
