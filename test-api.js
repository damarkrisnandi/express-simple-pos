const APIUtils = require('./api-utils');
const { TEST_ACCOUNTS } = require('./constants');

async function testAPI() {
  console.log('🧪 Testing Simple POS API with centralized utilities...\n');

  // Initialize API utils
  const api = new APIUtils();

  try {
    // Use centralized health check
    const healthResult = await api.testHealth();
    if (!healthResult.success) {
      console.log('❌ Server not accessible, stopping tests');
      return;
    }

    // Use centralized login
    console.log('2. Testing login...');
    const loginResult = await api.login(TEST_ACCOUNTS.admin.email, TEST_ACCOUNTS.admin.password);

    if (!loginResult.success) {
      console.log('❌ Login failed, stopping tests');
      return;
    }

    console.log('✅ Login successful:', loginResult.data.data.user.username);
    const token = loginResult.token;

    // Test protected endpoints using axios directly (since they're not in api-utils yet)
    const axios = require('axios');
    const headers = { Authorization: `Bearer ${token}` };

    // Test get categories
    console.log('\n3. Testing get categories...');
    const categoriesResponse = await axios.get(`${api.baseURL}/categories`, { headers });
    console.log(`✅ Categories retrieved: ${categoriesResponse.data.data.length} categories`);

    // Test get products
    console.log('\n4. Testing get products...');
    const productsResponse = await axios.get(`${api.baseURL}/products`, { headers });
    console.log(`✅ Products retrieved: ${productsResponse.data.data.products.length} products`);

    // Test create order
    console.log('\n5. Testing create order...');
    const orderData = {
      items: [
        {
          productId: productsResponse.data.data.products[0].id,
          quantity: 2
        }
      ]
    };
    const orderResponse = await axios.post(`${api.baseURL}/orders`, orderData, { headers });
    console.log(`✅ Order created: ${orderResponse.data.data.id} - Total: $${orderResponse.data.data.total}`);

    // Test get orders
    console.log('\n6. Testing get orders...');
    const ordersResponse = await axios.get(`${api.baseURL}/orders`, { headers });
    console.log(`✅ Orders retrieved: ${ordersResponse.data.data.orders.length} orders`);

    console.log('\n🎉 All API tests passed successfully!');
    console.log('\n📖 For detailed API documentation, see API_DOCUMENTATION.md');
    console.log(`🌐 Server running at: ${api.baseURL.replace('/api', '')}`);

  } catch (error) {
    console.error('❌ API Test failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Error:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
  }
}

// Install axios if not present and run tests
async function main() {
  try {
    await testAPI();
  } catch (error) {
    console.error('Failed to run tests. Make sure the server is running on port 3000');
    console.log('Run: npm run dev');
  }
}

// Also run the comprehensive test suite
async function runFullTests() {
  console.log('Running basic API tests...\n');
  await main();

  console.log('\n' + '='.repeat(50));
  console.log('Running comprehensive test suite...\n');

  const api = new APIUtils();
  await api.runFullTestSuite();
}

if (require.main === module) {
  runFullTests();
}
