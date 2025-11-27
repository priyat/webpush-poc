/**
 * Test script to diagnose FCM push notification issues
 * Run: node test-fcm.js
 */

const admin = require("firebase-admin");

// Load env vars
require("dotenv").config();

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

console.log("📋 Test FCM Configuration");
console.log("========================");
console.log(`Project ID: ${projectId}`);
console.log(`Client Email: ${clientEmail}`);
console.log(`Private Key (first 50 chars): ${rawPrivateKey?.substring(0, 50)}...`);

// Normalize private key
let privateKey = rawPrivateKey;
if (privateKey?.includes("\\n")) {
  privateKey = privateKey.replace(/\\n/g, "\n");
  console.log("✓ Private key normalized (replaced \\n with newlines)");
} else {
  console.log("✓ Private key contains actual newlines");
}

// Validate
if (!projectId || !clientEmail || !privateKey) {
  console.error("❌ Missing credentials!");
  process.exit(1);
}

console.log("\n🔧 Initializing Firebase Admin SDK...");
try {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      privateKey,
      clientEmail,
    }),
  });
  console.log("✅ Firebase Admin SDK initialized");
} catch (err) {
  console.error("❌ Initialization error:", err);
  process.exit(1);
}

// Test messaging instance
console.log("\n📤 Testing admin.messaging()...");
const messaging = admin.messaging();
console.log("✓ Messaging instance created");

// Test with a fake token to see the request/response
const testToken = "fake_device_token_for_testing_12345";

console.log("\n🚀 Sending test push notification...");
console.log(`Device token: ${testToken}`);

messaging
  .sendMulticast({
    tokens: [testToken],
    notification: {
      title: "Test Notification",
      body: "This is a test message from the FCM diagnostic script",
    },
  })
  .then((response) => {
    console.log("✅ sendMulticast succeeded!");
    console.log("Response:", JSON.stringify(response, null, 2));
  })
  .catch((error) => {
    console.error("❌ sendMulticast failed!");
    console.error("Error code:", error.code);
    console.error("Error message:", error.message);

    // Try to extract more detail
    if (error.errorInfo) {
      console.error("Error info:", JSON.stringify(error.errorInfo, null, 2));
    }
    if (error.response) {
      console.error("Response:", JSON.stringify(error.response, null, 2));
    }

    // Log the raw response if available
    try {
      const rawResponse = error.message;
      if (rawResponse.includes("404") || rawResponse.includes("google.com")) {
        console.error(
          "\n⚠️  DIAGNOSIS: Request returned a Google 404 page."
        );
        console.error(
          "This suggests the HTTP request did not reach the FCM API endpoint correctly."
        );
        console.error(
          "Possible causes:"
        );
        console.error(
          "  1. Network proxy rewriting requests (corporate proxy, VPN, etc.)"
        );
        console.error(
          "  2. Incorrect project ID or service account credentials"
        );
        console.error(
          "  3. DNS resolution issue"
        );
      }
    } catch (diagErr) {
      // Ignore
    }

    process.exit(1);
  });
