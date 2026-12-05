import { env } from '../config/env.js';

async function purgeAdminDatabase() {
  const baseUrl = `http://localhost:${env.PORT || 5000}/api`;
  const email = env.ADMIN_EMAIL || 'moulinandi519@gmail.com';
  const password = env.ADMIN_PASSWORD || 'AriseAdmin@2026';

  console.log(`Connecting to ${baseUrl}...`);
  console.log(`Authenticating as Admin: ${email}`);

  try {
    // 1. Authenticate as Admin
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: email, password })
    });

    const loginData = await loginRes.json();
    if (!loginRes.ok || !loginData.success || !loginData.data?.token) {
      console.error('Admin authentication failed:', loginData);
      process.exit(1);
    }

    const token = loginData.data.token;
    console.log(`✓ Admin authenticated successfully. Token acquired.`);

    // 2. Call purge-fake-data endpoint
    console.log(`Executing clean production database purge...`);
    const purgeRes = await fetch(`${baseUrl}/admin/system/purge-fake-data`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const purgeData = await purgeRes.json();
    if (!purgeRes.ok || !purgeData.success) {
      console.error('Purge failed:', purgeData);
      process.exit(1);
    }

    console.log('----------------------------------------------------');
    console.log('✓ SUCCESS: Admin Database successfully wiped clean!');
    console.log('Summary of removed records:');
    console.log(JSON.stringify(purgeData.data?.purged, null, 2));
    console.log('Preserved Administrator Account:');
    console.log(JSON.stringify(purgeData.data?.preservedAdmin, null, 2));
    console.log('----------------------------------------------------');
  } catch (err) {
    console.error('Error during database purge:', err);
    process.exit(1);
  }
}

purgeAdminDatabase();
