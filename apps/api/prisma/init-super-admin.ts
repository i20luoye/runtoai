import { config as loadEnv } from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

// Load environment variables
loadEnv({ path: '../../.env' });
loadEnv();

async function main() {
  const email = process.env.ADMIN_INITIAL_EMAIL;
  const password = process.env.ADMIN_INITIAL_PASSWORD;
  const name = process.env.ADMIN_INITIAL_NAME ?? 'RunToAI Super Admin';
  const forceReset = process.env.ADMIN_INITIAL_FORCE_RESET === 'true';

  if (!email || !password) {
    console.error(
      'Error: ADMIN_INITIAL_EMAIL and ADMIN_INITIAL_PASSWORD environment variables are required.',
    );
    process.exit(1);
  }

  const connectionString =
    process.env.DATABASE_URL ??
    'postgresql://runtoai:runtoai_password@localhost:5433/runtoai';

  console.log(`Connecting to database...`);
  const adapter = new PrismaPg({
    connectionString,
  });

  const prisma = new PrismaClient({ adapter });

  try {
    const existing = await prisma.admin.findUnique({
      where: { email },
    });

    if (existing) {
      if (forceReset) {
        console.log(
          `Admin user with email "${email}" already exists. Force reset is enabled. Updating password...`,
        );
        const passwordHash = await hash(password, 10);
        await prisma.admin.update({
          where: { email },
          data: {
            name,
            password: passwordHash,
            role: 'super_admin',
          },
        });
        console.log('Super admin password updated successfully.');
      } else {
        console.log(
          `Admin user with email "${email}" already exists. Skipping initialization. (Use ADMIN_INITIAL_FORCE_RESET=true to force update)`,
        );
      }
    } else {
      console.log(`Creating new super admin with email "${email}"...`);
      const passwordHash = await hash(password, 10);
      await prisma.admin.create({
        data: {
          email,
          name,
          password: passwordHash,
          role: 'super_admin',
        },
      });
      console.log('Super admin created successfully.');
    }
  } catch (error) {
    console.error('Failed to initialize super admin:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('Fatal initialization error:', error);
  process.exit(1);
});
