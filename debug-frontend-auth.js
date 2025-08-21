const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api';

// Test function with comprehensive debugging
async function testAuth() {
  console.log('🧪 Testing Frontend Authentication Issues...\n');

  try {
    // 1. Test health endpoint first
    console.log('1. Testing health endpoint...');
    const healthResponse = await axios.get('http://localhost:3000/health');
    console.log('✅ Health check:', healthResponse.data);
    console.log('Status:', healthResponse.status);
    console.log();

    // 2. Test login with various configurations
    const loginData = {
      email: 'admin@pos.com',
      password: 'admin123'
    };

    console.log('2. Testing login with default axios configuration...');
    console.log('Request data:', loginData);

    try {
      const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, loginData);
      console.log('✅ Login successful:', loginResponse.data);
      console.log('Status:', loginResponse.status);
      console.log('Headers:', loginResponse.headers);
    } catch (error) {
      console.log('❌ Login failed with default config');
      console.log('Error status:', error.response?.status);
      console.log('Error message:', error.response?.data);
      console.log('Request headers:', error.config?.headers);
      console.log('Response headers:', error.response?.headers);
    }

    console.log('\n3. Testing login with explicit headers...');
    try {
      const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, loginData, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 5000
      });
      console.log('✅ Login successful with explicit headers:', loginResponse.data);
    } catch (error) {
      console.log('❌ Login failed with explicit headers');
      console.log('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          headers: error.config?.headers,
          data: error.config?.data
        }
      });
    }

    console.log('\n4. Testing with fetch API...');
    try {
      const fetchResponse = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(loginData)
      });

      console.log('Fetch response status:', fetchResponse.status);
      console.log('Fetch response ok:', fetchResponse.ok);

      if (!fetchResponse.ok) {
        const errorText = await fetchResponse.text();
        console.log('❌ Fetch error response:', errorText);
      } else {
        const responseData = await fetchResponse.json();
        console.log('✅ Fetch login successful:', responseData);
      }
    } catch (error) {
      console.log('❌ Fetch request failed:', error.message);
    }

    console.log('\n5. Testing CORS preflight...');
    try {
      const corsResponse = await axios.options(`${API_BASE_URL}/auth/login`);
      console.log('✅ CORS preflight successful');
      console.log('CORS headers:', corsResponse.headers);
    } catch (error) {
      console.log('❌ CORS preflight failed:', error.message);
    }

  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
  }
}

// Additional test with different user
async function testCashierLogin() {
  console.log('\n🧪 Testing Cashier Login...');

  const cashierData = {
    email: 'cashier@pos.com',
    password: 'cashier123'
  };

  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, cashierData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Cashier login successful:', response.data);
  } catch (error) {
    console.log('❌ Cashier login failed:', {
      status: error.response?.status,
      data: error.response?.data
    });
  }
}

// Test invalid credentials
async function testInvalidLogin() {
  console.log('\n🧪 Testing Invalid Credentials...');

  const invalidData = {
    email: 'invalid@pos.com',
    password: 'wrongpassword'
  };

  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, invalidData);
    console.log('❌ This should have failed but didn\'t:', response.data);
  } catch (error) {
    if (error.response?.status === 401) {
      console.log('✅ Invalid credentials correctly rejected');
      console.log('Response:', error.response.data);
    } else {
      console.log('❌ Unexpected error for invalid credentials:', {
        status: error.response?.status,
        data: error.response?.data
      });
    }
  }
}

// Main test runner
async function runAllTests() {
  console.log('🚀 Starting comprehensive authentication debugging...\n');

  await testAuth();
  await testCashierLogin();
  await testInvalidLogin();

  console.log('\n✨ All tests completed!');
}

if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = { testAuth, testCashierLogin, testInvalidLogin };
