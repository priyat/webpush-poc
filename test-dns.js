#!/usr/bin/env node
/**
 * Test DNS resolution to fcm.googleapis.com
 * This helps diagnose if the 404 error is due to DNS routing issues
 */

const dns = require("dns");
const https = require("https");
const { promises: dnsPromises } = dns;

async function testDNS() {
  console.log("🌐 Testing DNS resolution to fcm.googleapis.com...\n");

  try {
    const addresses = await dnsPromises.resolve4("fcm.googleapis.com");
    console.log("✅ DNS Resolution successful:");
    console.log(`   Resolved fcm.googleapis.com to: ${addresses.join(", ")}`);
  } catch (err) {
    console.error("❌ DNS Resolution failed:", err.message);
    return;
  }

  console.log("\n📡 Testing HTTPS connection to fcm.googleapis.com...\n");

  return new Promise((resolve) => {
    const options = {
      hostname: "fcm.googleapis.com",
      port: 443,
      path: "/v1/projects/rmart-75710/messages:send",
      method: "OPTIONS",
    };

    const req = https.request(options, (res) => {
      console.log(`✅ HTTP Response received:`);
      console.log(`   Status Code: ${res.statusCode}`);
      console.log(`   Headers:`, Object.keys(res.headers).slice(0, 5));
      res.destroy();
      resolve();
    });

    req.on("error", (err) => {
      console.error("❌ HTTPS request failed:", err.message);
      resolve();
    });

    req.setTimeout(5000);
    req.end();
  });
}

testDNS();
