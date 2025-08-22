// Centralized configuration constants for Simple POS API
// This eliminates duplicate hardcoded values across multiple files

export const TEST_ACCOUNTS = {
  admin: {
    email: 'admin@pos.com',
    password: 'admin123',
    role: 'ADMIN'
  },
  cashier: {
    email: 'cashier@pos.com',
    password: 'cashier123',
    role: 'CASHIER'
  }
};

export const API_ENDPOINTS = {
  base: 'http://localhost:3000',
  api: 'http://localhost:3000/api',
  health: 'http://localhost:3000/health',
  // React Native specific URLs
  reactNative: {
    android_emulator: 'http://10.0.2.2:3000/api',
    ios_simulator: 'http://localhost:3000/api',
    physical_device: 'http://192.168.182.160:3000/api' // Updated with detected IP
  }
};

export const COMMON_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json'
};

export const HTTP_TIMEOUT = 10000; // 10 seconds

// For Node.js environments (CommonJS)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    TEST_ACCOUNTS,
    API_ENDPOINTS,
    COMMON_HEADERS,
    HTTP_TIMEOUT
  };
}
