// Simple debug test for axios authentication
const axios = require('axios');

const API_BASE = 'http://localhost:3000/api';

async function debugLogin() {
  console.log('🔍 Debugging Login Request...\n');

  // Test 1: Check server availability
  console.log('1. Checking server health...');
  try {
    const healthCheck = await axios.get('http://localhost:3000/health');
    console.log('✅ Server is running:', healthCheck.data);
  } catch (error) {
    console.log('❌ Server not responding:', error.message);
    return;
  }

  // Test 2: Login request with detailed logging
  console.log('\n2. Attempting login...');
  console.log('Request URL:', `${API_BASE}/auth/login`);
  console.log('Request Body:', {
    email: 'admin@pos.com',
    password: 'admin123'
  });

  try {
    const loginResponse = await axios({
      method: 'POST',
      url: `${API_BASE}/auth/login`,
      headers: {
        'Content-Type': 'application/json'
      },
      data: {
        email: 'admin@pos.com',
        password: 'admin123'
      },
      timeout: 10000, // 10 second timeout
      validateStatus: function (status) {
        // Accept all status codes to see what's happening
        return true;
      }
    });

    console.log('\n📊 Response Details:');
    console.log('Status:', loginResponse.status);
    console.log('Status Text:', loginResponse.statusText);
    console.log('Headers:', loginResponse.headers);
    console.log('Data:', JSON.stringify(loginResponse.data, null, 2));

    if (loginResponse.status === 200) {
      console.log('\n✅ Login successful!');
      const { user, token } = loginResponse.data.data;
      console.log('User:', user);
      console.log('Token (first 50 chars):', token?.substring(0, 50) + '...');

      // Test authenticated request
      console.log('\n3. Testing authenticated request...');
      const categoriesResponse = await axios({
        method: 'GET',
        url: `${API_BASE}/categories`,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('✅ Authenticated request successful!');
      console.log('Categories count:', categoriesResponse.data.data.length);

    } else {
      console.log('\n❌ Login failed with status:', loginResponse.status);
      console.log('Error response:', loginResponse.data);
    }

  } catch (error) {
    console.log('\n❌ Login request failed:');

    if (error.response) {
      // Server responded with error
      console.log('Response Status:', error.response.status);
      console.log('Response Headers:', error.response.headers);
      console.log('Response Data:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      // Request was made but no response
      console.log('No response received');
      console.log('Request details:', error.request);
    } else {
      // Something else happened
      console.log('Error message:', error.message);
      console.log('Error config:', error.config);
    }

    console.log('\n🔍 Full error object:');
    console.log(error);
  }
}

// Test different credential scenarios
async function testDifferentCredentials() {
  console.log('\n🧪 Testing different credential scenarios...\n');

  const testCases = [
    {
      name: 'Admin credentials',
      email: 'admin@pos.com',
      password: 'admin123'
    },
    {
      name: 'Cashier credentials',
      email: 'cashier@pos.com',
      password: 'cashier123'
    },
    {
      name: 'Invalid email',
      email: 'wrong@email.com',
      password: 'admin123'
    },
    {
      name: 'Invalid password',
      email: 'admin@pos.com',
      password: 'wrongpassword'
    }
  ];

  for (const testCase of testCases) {
    console.log(`\nTesting: ${testCase.name}`);
    try {
      const response = await axios.post(`${API_BASE}/auth/login`, {
        email: testCase.email,
        password: testCase.password
      }, {
        timeout: 5000,
        validateStatus: () => true // Accept all status codes
      });

      if (response.status === 200) {
        console.log(`✅ ${testCase.name}: SUCCESS`);
      } else {
        console.log(`❌ ${testCase.name}: FAILED (${response.status})`);
        console.log('Error:', response.data?.error || 'Unknown error');
      }
    } catch (error) {
      console.log(`❌ ${testCase.name}: ERROR`);
      console.log('Error:', error.message);
    }
  }
}

async function main() {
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
}

main().catch(console.error);
