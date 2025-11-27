#!/usr/bin/env node
/**
 * Test Google API authentication and FCM endpoint directly
 */
const https = require("https");
const { JWT } = require("google-auth-library");

async function testGoogleAuth() {
  console.log("\n🔐 Testing Google service account authentication...\n");

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

  let privateKey = rawPrivateKey?.includes("\\n")
    ? rawPrivateKey.replace(/\\n/g, "\n")
    : rawPrivateKey;

  if (!projectId || !clientEmail || !privateKey) {
    console.error("❌ Missing credentials");
    process.exit(1);
  }

  try {
    // Create JWT client for Google authentication
    const jwtClient = new JWT({
      email: clientEmail,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/cloud-platform"],
    });

    console.log("📝 Signing JWT token...");
    const credentials = await jwtClient.authorize();
    console.log("✅ JWT authorization successful");
    console.log(`   Access token (first 50 chars): ${credentials.access_token?.substring(0, 50)}...`);

    // Try to call FCM API endpoint
    console.log("\n📤 Testing FCM API endpoint with authenticated request...\n");

    const options = {
      hostname: "fcm.googleapis.com",
      port: 443,
      path: `/v1/projects/${projectId}/messages:send`,
      method: "POST",
      headers: {
        "Authorization": `Bearer ${credentials.access_token}`,
        "Content-Type": "application/json",
      },
    };

    return new Promise((resolve) => {
      const req = https.request(options, (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => {
          console.log(`✅ FCM endpoint response:`);
          console.log(`   Status Code: ${res.statusCode}`);
          console.log(`   Headers:`, Object.keys(res.headers).slice(0, 5));
          if (data) {
            console.log(`   Response (first 200 chars): ${data.substring(0, 200)}`);
          }
          resolve();
        });
      });

      req.on("error", (err) => {
        console.error("❌ Request failed:", err.message);
        resolve();
      });

      // Send an invalid message to see what the API says
      req.write(
        JSON.stringify({
          message: {
            token: "invalid_token_for_testing",
            notification: {
              title: "Test",
              body: "Test",
            },
          },
        })
      );
      req.setTimeout(5000);
      req.end();
    });
  } catch (err) {
    console.error("❌ Error:", err.message);
  }
}

testGoogleAuth();
