// React Native API Debug Service
// This file helps debug authentication issues in React Native

import axios from 'axios';

// Import centralized configuration (adjust import path as needed for your setup)
// const { TEST_ACCOUNTS, API_ENDPOINTS, COMMON_HEADERS, HTTP_TIMEOUT } = require('./constants');

// Configuration for different environments (uses detected IP from constants)
const API_CONFIGS = {
  // For Android emulator
  android_emulator: 'http://10.0.2.2:3000/api',

  // For iOS simulator
  ios_simulator: 'http://localhost:3000/api',

  // For physical device (updated with detected IP)
  physical_device: 'http://192.168.182.160:3000/api',

  // For production
  production: 'https://your-api-domain.com/api'
};

// Default test accounts (see constants.js for centralized config)
const DEFAULT_TEST_ACCOUNTS = {
  admin: { email: 'admin@pos.com', password: 'admin123' },
  cashier: { email: 'cashier@pos.com', password: 'cashier123' }
};

class ReactNativeAuthDebugger {
  constructor(baseURL) {
    this.baseURL = baseURL;
    this.setupAxiosInterceptors();
  }

  setupAxiosInterceptors() {
    // Request interceptor for debugging
    axios.interceptors.request.use(
      (config) => {
        console.log('🚀 Making request:', {
          url: config.url,
          method: config.method,
          baseURL: config.baseURL,
          headers: config.headers,
          data: config.data
        });
        return config;
      },
      (error) => {
        console.error('❌ Request error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for debugging
    axios.interceptors.response.use(
      (response) => {
        console.log('✅ Response received:', {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
          data: response.data
        });
        return response;
      },
      (error) => {
        console.error('❌ Response error:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          headers: error.response?.headers,
          data: error.response?.data,
          message: error.message,
          code: error.code
        });
        return Promise.reject(error);
      }
    );
  }

  // Test server connectivity
  async testConnectivity() {
    console.log('🧪 Testing server connectivity...');

    try {
      const healthUrl = this.baseURL.replace('/api', '/health');
      const response = await axios.get(healthUrl, {
        timeout: 10000,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ Server connectivity test passed:', response.data);
      return true;
    } catch (error) {
      console.error('❌ Server connectivity test failed:', error.message);
      return false;
    }
  }

  // Test login with different configurations
  async testLogin(email = DEFAULT_TEST_ACCOUNTS.admin.email, password = DEFAULT_TEST_ACCOUNTS.admin.password) {
    console.log('🔐 Testing login...');

    const testConfigs = [
      // Standard config
      {
        name: 'Standard Request',
        config: {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        }
      },
      // With additional headers for React Native
      {
        name: 'React Native Enhanced',
        config: {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'User-Agent': 'ReactNative/0.72',
            'X-Requested-With': 'XMLHttpRequest'
          }
        }
      },
      // Without Content-Type to test server handling
      {
        name: 'No Content-Type',
        config: {
          headers: {
            'Accept': 'application/json'
          }
        }
      }
    ];

    const loginData = { email, password };

    for (const test of testConfigs) {
      console.log(`\n📝 Testing: ${test.name}`);

      try {
        const response = await axios.post(
          `${this.baseURL}/auth/login`,
          loginData,
          {
            ...test.config,
            timeout: 10000
          }
        );

        console.log(`✅ ${test.name} - Login successful:`, {
          user: response.data.data.user,
          tokenLength: response.data.data.token.length
        });

        return response.data.data.token;

      } catch (error) {
        console.error(`❌ ${test.name} - Login failed:`, {
          status: error.response?.status,
          message: error.response?.data?.message || error.message,
          code: error.code
        });

        // Log specific React Native network errors
        if (error.code === 'NETWORK_ERROR') {
          console.error('🚨 Network Error - Check your API URL and network connectivity');
        }
        if (error.code === 'ECONNREFUSED') {
          console.error('🚨 Connection Refused - Server might not be running');
        }
      }
    }

    return null;
  }

  // Test protected route
  async testProtectedRoute(token) {
    if (!token) {
      console.log('⚠️ No token available for protected route test');
      return;
    }

    console.log('\n🔒 Testing protected route...');

    try {
      const response = await axios.get(`${this.baseURL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });

      console.log('✅ Protected route test passed:', response.data);
    } catch (error) {
      console.error('❌ Protected route test failed:', {
        status: error.response?.status,
        message: error.response?.data?.message || error.message
      });
    }
  }

  // Comprehensive test suite
  async runFullTest() {
    console.log('🚀 Starting React Native Authentication Debug Suite...');
    console.log('API Base URL:', this.baseURL);

    // Test 1: Connectivity
    const isConnected = await this.testConnectivity();
    if (!isConnected) {
      console.error('🛑 Cannot proceed - Server is not accessible');
      return;
    }

    // Test 2: Login
    const token = await this.testLogin();

    // Test 3: Protected route
    if (token) {
      await this.testProtectedRoute(token);
    }

    console.log('\n🏁 Debug suite completed!');
  }
}

// Export for use in React Native app
export default ReactNativeAuthDebugger;

// Example usage:
/*
import ReactNativeAuthDebugger from './ReactNativeAuthDebugger';

// For Android emulator
const debugger = new ReactNativeAuthDebugger('http://10.0.2.2:3000/api');

// Or for physical device (replace IP with your computer's IP)
// const debugger = new ReactNativeAuthDebugger('http://192.168.182.160:3000/api');

// Run the test
debugger.runFullTest();
*/
