#!/usr/bin/env node
/**
 * Test the new v1 API FCM send function
 */
async function test() {
  // Load env vars
  const fs = require("fs");
  const path = require("path");
  const envPath = path.join(__dirname, ".env");
  const envContent = fs.readFileSync(envPath, "utf-8");
  
  // Parse .env manually
  envContent.split("\n").forEach((line) => {
    const match = line.match(/^([^=]+)="?([^"]*)"?$/);
    if (match && match[1] && !process.env[match[1]]) {
      process.env[match[1]] = match[2];
    }
  });

  // Import the function
  const { sendPushNotificationViaV1API } = await import("./src/lib/firebase-admin.ts");

  console.log("\n📤 Testing sendPushNotificationViaV1API...\n");

  try {
    const result = await sendPushNotificationViaV1API(
      ["invalid_token_for_testing"],
      "Test Notification",
      "Using v1 API directly",
      { source: "test" }
    );

    console.log("\n✅ Test complete!");
    console.log("Result:", result);
  } catch (error) {
    console.error("\n❌ Test failed:", error.message);
  }
}

test();
