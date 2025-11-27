import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create superadmin user
  const superadmin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      password: await bcrypt.hash("admin123", 10),
      name: "Admin User",
      role: "SUPERADMIN",
    },
  });

  console.log("✓ Created superadmin:", superadmin.email);

  // Create normal users
  const users = [];
  for (let i = 1; i <= 3; i++) {
    const user = await prisma.user.upsert({
      where: { email: `user${i}@example.com` },
      update: {},
      create: {
        email: `user${i}@example.com`,
        password: await bcrypt.hash("user123", 10),
        name: `User ${i}`,
        role: "USER",
      },
    });
    users.push(user);
    console.log(`✓ Created user:`, user.email);
  }

  console.log("\nDatabase seeding completed!");
  console.log("\n📝 Test Credentials:");
  console.log("  Superadmin: admin@example.com / admin123");
  console.log("  User 1: user1@example.com / user123");
  console.log("  User 2: user2@example.com / user123");
  console.log("  User 3: user3@example.com / user123");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
