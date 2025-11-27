#!/usr/bin/env node
/**
 * Seed test data for FCM testing
 */
async function seedTestData() {
  const { PrismaClient } = require("@prisma/client");
  const prisma = new PrismaClient();

  try {
    // Create test users
    const adminUser = await prisma.user.upsert({
      where: { email: "admin@test.com" },
      update: {},
      create: {
        id: "admin-123",
        email: "admin@test.com",
        password: "hashedpw",
        name: "Admin User",
        role: "SUPERADMIN",
      },
    });

    const testUser = await prisma.user.upsert({
      where: { email: "user1@test.com" },
      update: {},
      create: {
        email: "user1@test.com",
        password: "hashedpw",
        name: "Test User 1",
        role: "USER",
      },
    });

    console.log("✅ Test users created:");
    console.log(`   Admin: ${adminUser.id} (${adminUser.email})`);
    console.log(`   User: ${testUser.id} (${testUser.email})`);

    // Create a test device token for the user
    const deviceToken = await prisma.deviceToken.create({
      data: {
        userId: testUser.id,
        token: "test_token_abc123xyz",
        isActive: true,
      },
    });

    console.log(`\n✅ Test device token created:`);
    console.log(`   Token ID: ${deviceToken.id}`);
    console.log(`   User ID: ${deviceToken.userId}`);
    console.log(`   Token (first 30 chars): ${deviceToken.token.substring(0, 30)}...`);

    console.log(`\n📝 You can now send messages with:`);
    console.log(`   Admin User ID: admin-123`);
    console.log(`   Recipient User ID: ${testUser.id}`);
  } catch (error) {
    console.error("❌ Seeding failed:", error.message);
  } finally {
    await prisma.$disconnect();
    process.exit(0);
  }
}

seedTestData();
