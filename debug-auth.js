// Simple debug test for axios authentication
const { APIUtils } = require('./api-utils');
const { TEST_ACCOUNTS, API_ENDPOINTS } = require('./constants');

async function debugLogin() {
  console.log('🔍 Debugging Login Request...\n');

  // Use centralized API utilities
  const api = new APIUtils();
  const adminAccount = TEST_ACCOUNTS.admin;

  // Test 1: Check server availability
  console.log('1. Checking server health...');
  const healthResult = await api.testHealth();
  if (!healthResult.success) {
    console.log('❌ Server not responding:', healthResult.error);
    return;
  }
  console.log('✅ Server is running:', healthResult.data);

  // Test 2: Login request with detailed logging
  console.log('\n2. Attempting login...');
  console.log('Request URL:', `${API_ENDPOINTS.api}/auth/login`);
  console.log('Request Body:', {
    email: adminAccount.email,
    password: '[HIDDEN]'
  });

  const loginResult = await api.login(adminAccount.email, adminAccount.password);

  if (loginResult.success) {
    console.log('\n✅ Login successful!');
    const { user, token } = loginResult.data;
    console.log('User:', user);
    console.log('Token (first 50 chars):', token?.substring(0, 50) + '...');

    // Test authenticated request
    console.log('\n3. Testing authenticated request...');
    const categoriesResult = await api.testProtectedRoute('/categories', token);

    if (categoriesResult.success) {
      console.log('✅ Authenticated request successful!');
      console.log('Categories count:', categoriesResult.data.length);
    } else {
      console.log('❌ Authenticated request failed:', categoriesResult.error);
    }
  } else {
    console.log('\n❌ Login failed:', loginResult.error);
    console.log('Status:', loginResult.status);
  }
}

// Test different credential scenarios
async function testDifferentCredentials() {
  console.log('\n🧪 Testing different credential scenarios...\n');

  const api = new APIUtils();
  const testCases = [
    {
      name: 'Admin credentials',
      ...TEST_ACCOUNTS.admin
    },
    {
      name: 'Cashier credentials',
      ...TEST_ACCOUNTS.cashier
    },
    {
      name: 'Invalid email',
      email: 'wrong@email.com',
      password: 'admin123'
    },
    {
      name: 'Invalid password',
      email: TEST_ACCOUNTS.admin.email,
      password: 'wrongpassword'
    }
  ];

  for (const testCase of testCases) {
    console.log(`\nTesting: ${testCase.name}`);
    const result = await api.login(testCase.email, testCase.password);

    if (result.success) {
      console.log(`✅ ${testCase.name}: SUCCESS`);
    } else {
      console.log(`❌ ${testCase.name}: FAILED (${result.status})`);
      console.log('Error:', result.error);
    }
  }
}

async function main() {
  console.log('🚀 Using centralized API utilities and configuration\n');

  await debugLogin();
  await testDifferentCredentials();

  console.log('\n📋 Common Issues Checklist:');
  console.log('1. ✓ Server is running on port 3000');
  console.log('2. ✓ Database is seeded with users');
  console.log('3. ✓ Content-Type header is set to application/json');
  console.log('4. ✓ Request body contains email and password');
  console.log('5. ✓ Email and password match seeded users');

  console.log('\n💡 If you\'re still having issues:');
  console.log('- Check the server logs for detailed error information');
  console.log('- Verify the JWT_SECRET is set in the .env file');
  console.log('- Ensure the database contains the seeded users');
  console.log('- Try running: npm run db:seed to recreate users');
  console.log('\n📄 Check CONFIG.md for centralized configuration details');
}

main().catch(console.error);
