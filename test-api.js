import axios from 'axios';

const API_BASE = 'http://localhost:3000/api';

async function testAPI() {
  console.log('🧪 Testing Simple POS API...\n');

  try {
    // Test health check
    console.log('1. Testing health check...');
    const healthResponse = await axios.get('http://localhost:3000/health');
    console.log('✅ Health check:', healthResponse.data.status);

    // Test login
    console.log('\n2. Testing login...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'admin@pos.com',
      password: 'admin123'
    });
    console.log('✅ Login successful:', loginResponse.data.data.user.username);

    const token = loginResponse.data.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    // Test get categories
    console.log('\n3. Testing get categories...');
    const categoriesResponse = await axios.get(`${API_BASE}/categories`, { headers });
    console.log(`✅ Categories retrieved: ${categoriesResponse.data.data.length} categories`);

    // Test get products
    console.log('\n4. Testing get products...');
    const productsResponse = await axios.get(`${API_BASE}/products`, { headers });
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
    const orderResponse = await axios.post(`${API_BASE}/orders`, orderData, { headers });
    console.log(`✅ Order created: ${orderResponse.data.data.id} - Total: $${orderResponse.data.data.total}`);

    // Test get orders
    console.log('\n6. Testing get orders...');
    const ordersResponse = await axios.get(`${API_BASE}/orders`, { headers });
    console.log(`✅ Orders retrieved: ${ordersResponse.data.data.orders.length} orders`);

    console.log('\n🎉 All API tests passed successfully!');
    console.log('\n📖 For detailed API documentation, see API_DOCUMENTATION.md');
    console.log('🌐 Try the API at: http://localhost:3000');

  } catch (error: any) {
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

main();
