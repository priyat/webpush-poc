#!/usr/bin/env node
/**
 * Direct test of Firebase Admin SDK sendMulticast with explicit error inspection
 */
const admin = require("firebase-admin");

async function testFCM() {
  console.log("\n🔐 Initializing Firebase Admin SDK...\n");

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

  let privateKey = rawPrivateKey?.includes("\\n")
    ? rawPrivateKey.replace(/\\n/g, "\n")
    : rawPrivateKey;

  if (!projectId || !clientEmail || !privateKey) {
    console.error("❌ Missing credentials");
    console.error(`   FIREBASE_PROJECT_ID: ${projectId ? "✓" : "✗"}`);
    console.error(`   FIREBASE_CLIENT_EMAIL: ${clientEmail ? "✓" : "✗"}`);
    console.error(`   FIREBASE_PRIVATE_KEY: ${privateKey ? "✓" : "✗"}`);
    process.exit(1);
  }

  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      projectId,
    });

    console.log("✅ Admin SDK initialized");
    console.log(`   Project: ${projectId}`);
    console.log(`   Client: ${clientEmail}\n`);
  } catch (err) {
    console.error("❌ Init failed:", err.message);
    process.exit(1);
  }

  console.log("📤 Calling sendMulticast with fake token...\n");

  try {
    // Use a clearly invalid/expired token to avoid actually sending
    const response = await admin.messaging().sendMulticast({
      tokens: ["invalid_token_for_testing"],
      notification: {
        title: "Test",
        body: "Test message",
      },
    });

    console.log("✅ sendMulticast succeeded (or returned results)");
    console.log(`   Success: ${response.successCount}, Failure: ${response.failureCount}`);
    
    response.responses.forEach((resp, idx) => {
      if (resp.success) {
        console.log(`   [${idx}] ✅ Success: ${resp.messageId}`);
      } else {
        console.log(`   [${idx}] ❌ Error: ${resp.error.code} - ${resp.error.message}`);
      }
    });
  } catch (error) {
    console.error("❌ sendMulticast threw error:");
    console.error(`   Code: ${error.code}`);
    console.error(`   Message: ${error.message}`);
    
    // Inspect the underlying axios response if available
    if (error.response) {
      console.error(`   HTTP Status: ${error.response.status}`);
      console.error(`   HTTP Headers:`, Object.keys(error.response.headers || {}).slice(0, 5));
      console.error(`   Response Data (first 500 chars):`);
      const data = error.response.data;
      if (typeof data === "string") {
        console.error(`   ${data.substring(0, 500)}`);
      } else {
        console.error(`   ${JSON.stringify(data).substring(0, 500)}`);
      }
    }
    
    // Check for lower-level error details
    if (error.innerError) {
      console.error(`   Inner Error: ${error.innerError.message}`);
    }
  }
}

testFCM();
