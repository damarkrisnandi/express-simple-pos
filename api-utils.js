// Centralized API utility functions to eliminate duplicate HTTP request patterns
const { TEST_ACCOUNTS, API_ENDPOINTS, COMMON_HEADERS, HTTP_TIMEOUT } = require('./constants');

class APIUtils {
  constructor(baseURL = API_ENDPOINTS.api) {
    this.baseURL = baseURL;
  }

  // Common request configuration
  getRequestConfig(additionalHeaders = {}) {
    return {
      headers: { ...COMMON_HEADERS, ...additionalHeaders },
      timeout: HTTP_TIMEOUT
    };
  }

  // Authentication requests
  async login(email, password, httpClient = 'axios') {
    const loginData = { email, password };
    const url = `${this.baseURL}/auth/login`;
    const config = this.getRequestConfig();

    console.log(`🔐 Attempting login for: ${email}`);

    try {
      let response;

      if (httpClient === 'axios') {
        const axios = require('axios');
        response = await axios.post(url, loginData, config);
        return { success: true, data: response.data, token: response.data.data.token };
      } else if (httpClient === 'fetch') {
        response = await fetch(url, {
          method: 'POST',
          headers: config.headers,
          body: JSON.stringify(loginData)
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`HTTP ${response.status}: ${errorText}`);
        }

        const data = await response.json();
        return { success: true, data, token: data.data.token };
      }
    } catch (error) {
      console.error(`❌ Login failed for ${email}:`, this.formatError(error));
      return { success: false, error: this.formatError(error) };
    }
  }

  // Test server connectivity
  async testHealth() {
    const url = API_ENDPOINTS.health;
    console.log('🏥 Testing server health...');

    try {
      const axios = require('axios');
      const response = await axios.get(url, { timeout: HTTP_TIMEOUT });
      console.log('✅ Server is healthy:', response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ Server health check failed:', this.formatError(error));
      return { success: false, error: this.formatError(error) };
    }
  }

  // Test protected route
  async testProtectedRoute(token, endpoint = '/users/me') {
    const url = `${this.baseURL}${endpoint}`;
    const config = this.getRequestConfig({ 'Authorization': `Bearer ${token}` });

    console.log(`🔒 Testing protected route: ${endpoint}`);

    try {
      const axios = require('axios');
      const response = await axios.get(url, config);
      console.log('✅ Protected route accessible:', response.data);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ Protected route failed:', this.formatError(error));
      return { success: false, error: this.formatError(error) };
    }
  }

  // Test all default accounts
  async testAllAccounts() {
    console.log('👥 Testing all default accounts...\n');
    const results = {};

    for (const [role, account] of Object.entries(TEST_ACCOUNTS)) {
      console.log(`Testing ${role} account...`);
      const result = await this.login(account.email, account.password);
      results[role] = result;

      if (result.success && result.token) {
        // Test protected route with this token
        const protectedResult = await this.testProtectedRoute(result.token);
        results[role].protectedRoute = protectedResult;
      }

      console.log(''); // Add space between tests
    }

    return results;
  }

  // Test CORS preflight
  async testCORS() {
    const url = `${this.baseURL}/auth/login`;
    console.log('🌐 Testing CORS preflight...');

    try {
      const axios = require('axios');
      const response = await axios.options(url, {
        headers: {
          'Origin': 'http://localhost:3001',
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'Content-Type'
        }
      });

      console.log('✅ CORS preflight successful');
      return { success: true, headers: response.headers };
    } catch (error) {
      console.error('❌ CORS preflight failed:', this.formatError(error));
      return { success: false, error: this.formatError(error) };
    }
  }

  // Comprehensive API test suite
  async runFullTestSuite() {
    console.log('🚀 Starting comprehensive API test suite...\n');
    console.log(`Base URL: ${this.baseURL}\n`);

    const results = {
      health: await this.testHealth(),
      accounts: await this.testAllAccounts(),
      cors: await this.testCORS()
    };

    console.log('\n📊 Test Results Summary:');
    console.log('========================');
    console.log(`Health Check: ${results.health.success ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Admin Login: ${results.accounts.admin?.success ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Cashier Login: ${results.accounts.cashier?.success ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`CORS: ${results.cors.success ? '✅ PASS' : '❌ FAIL'}`);

    return results;
  }

  // Format error for consistent logging
  formatError(error) {
    if (error.response) {
      return {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
        message: error.response.data?.error || error.response.statusText
      };
    } else if (error.request) {
      return {
        type: 'Network Error',
        message: 'No response received from server',
        code: error.code
      };
    } else {
      return {
        type: 'Request Error',
        message: error.message
      };
    }
  }
}

// Export for different module systems
module.exports = APIUtils;

// For ES6 imports (if needed)
if (typeof exports !== 'undefined') {
  exports.APIUtils = APIUtils;
}

// Usage examples:
// const APIUtils = require('./api-utils');
// const api = new APIUtils();
// await api.runFullTestSuite();
