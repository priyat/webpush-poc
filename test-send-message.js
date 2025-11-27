#!/usr/bin/env node
/**
 * Test the FCM message send endpoint with v1 API
 */
const jwt = require('jsonwebtoken');
const http = require('http');

const secret = process.env.JWT_SECRET;
const token = jwt.sign({ userId: 'admin-123', role: 'SUPERADMIN' }, secret, { expiresIn: '1h' });

const payload = JSON.stringify({
  title: 'Test Message - V1 API',
  content: 'Testing the new v1 FCM API endpoint',
  recipientIds: ['cmify742o0000uv6fu88smt7v']
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/messages/send',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': payload.length,
    'Authorization': `Bearer ${token}`
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('✅ Response Status:', res.statusCode);
    if (data) {
      try {
        const json = JSON.parse(data);
        console.log('Response Body:', JSON.stringify(json, null, 2));
      } catch {
        console.log('Response (first 1000 chars):', data.substring(0, 1000));
      }
    }
    process.exit(0);
  });
});

req.on('error', (e) => { 
  console.error('❌ Error:', e.message);
  process.exit(1);
});

console.log('📤 Sending test message...');
req.write(payload);
req.end();


