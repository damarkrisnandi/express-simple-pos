# Frontend Authentication Guide for Simple POS API

This guide provides complete examples for using the Simple POS API with Axios and Fetch, including proper error handling.

> **📄 Configuration Note**: This codebase now uses centralized configuration. See `CONFIG.md` for test accounts and API endpoints, and `constants.js` for programmatic access to these values.

## Table of Contents
- [Quick Setup](#quick-setup)
- [Axios Examples](#axios-examples)
- [Fetch Examples](#fetch-examples)
- [Error Handling](#error-handling)
- [Common Issues & Solutions](#common-issues--solutions)
- [React Integration](#react-integration)

## Quick Setup

### Install Axios (if using)
```bash
npm install axios
```

### API Base Configuration
```javascript
// Option 1: Use centralized constants (recommended)
const { API_ENDPOINTS } = require('./constants');
const API_BASE_URL = API_ENDPOINTS.api;

// Option 2: Direct URL
const API_BASE_URL = 'http://localhost:3000/api';
```

## Axios Examples

### 1. Basic Axios Setup with Interceptors

```javascript
import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000 // 10 seconds timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_data');
      // Redirect to login page
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### 2. Authentication Functions with Axios

```javascript
// auth.js
import api from './api-config'; // The axios instance above

export const authAPI = {
  // Login function
  async login(credentials) {
    try {
      const response = await api.post('/auth/login', {
        email: credentials.email,
        password: credentials.password
      });

      if (response.data.success) {
        const { user, token } = response.data.data;

        // Store token and user data
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user_data', JSON.stringify(user));

        return {
          success: true,
          user,
          token
        };
      }
    } catch (error) {
      console.error('Login error:', error);

      if (error.response) {
        // Server responded with error
        return {
          success: false,
          error: error.response.data.error || 'Login failed',
          status: error.response.status
        };
      } else if (error.request) {
        // Network error
        return {
          success: false,
          error: 'Network error. Please check your connection.',
          status: 0
        };
      } else {
        // Other error
        return {
          success: false,
          error: 'An unexpected error occurred',
          status: 0
        };
      }
    }
  },

  // Register function
  async register(userData) {
    try {
      const response = await api.post('/auth/register', {
        email: userData.email,
        username: userData.username,
        password: userData.password,
        role: userData.role || 'CASHIER'
      });

      if (response.data.success) {
        const { user, token } = response.data.data;

        // Store token and user data
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user_data', JSON.stringify(user));

        return {
          success: true,
          user,
          token
        };
      }
    } catch (error) {
      console.error('Register error:', error);

      if (error.response) {
        return {
          success: false,
          error: error.response.data.error || 'Registration failed',
          status: error.response.status,
          details: error.response.data.details // Validation errors
        };
      } else if (error.request) {
        return {
          success: false,
          error: 'Network error. Please check your connection.',
          status: 0
        };
      } else {
        return {
          success: false,
          error: 'An unexpected error occurred',
          status: 0
        };
      }
    }
  },

  // Logout function
  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
  },

  // Check if user is authenticated
  isAuthenticated() {
    return !!localStorage.getItem('auth_token');
  },

  // Get current user
  getCurrentUser() {
    const userData = localStorage.getItem('user_data');
    return userData ? JSON.parse(userData) : null;
  }
};
```

### 3. API Functions with Axios

```javascript
// api.js
import api from './api-config';

export const posAPI = {
  // Products
  async getProducts(params = {}) {
    try {
      const response = await api.get('/products', { params });
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return this.handleError(error);
    }
  },

  async createProduct(productData) {
    try {
      const response = await api.post('/products', productData);
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return this.handleError(error);
    }
  },

  // Categories
  async getCategories() {
    try {
      const response = await api.get('/categories');
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return this.handleError(error);
    }
  },

  // Orders
  async createOrder(orderData) {
    try {
      const response = await api.post('/orders', orderData);
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return this.handleError(error);
    }
  },

  async getOrders(params = {}) {
    try {
      const response = await api.get('/orders', { params });
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return this.handleError(error);
    }
  },

  // Generic error handler
  handleError(error) {
    console.error('API Error:', error);

    if (error.response) {
      return {
        success: false,
        error: error.response.data.error || 'Request failed',
        status: error.response.status,
        details: error.response.data.details
      };
    } else if (error.request) {
      return {
        success: false,
        error: 'Network error. Please check your connection.',
        status: 0
      };
    } else {
      return {
        success: false,
        error: 'An unexpected error occurred',
        status: 0
      };
    }
  }
};
```

## Fetch Examples

### 1. Basic Fetch Helper

```javascript
// fetch-helper.js
const API_BASE_URL = 'http://localhost:3000/api';

class APIClient {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Get auth headers
  getHeaders() {
    const token = localStorage.getItem('auth_token');
    const headers = {
      'Content-Type': 'application/json'
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return headers;
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getHeaders(),
      ...options
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return {
        success: true,
        data: data.data || data,
        message: data.message
      };
    } catch (error) {
      console.error('API request failed:', error);
      return {
        success: false,
        error: error.message,
        status: error.status || 0
      };
    }
  }

  // HTTP methods
  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return this.request(url, { method: 'GET' });
  }

  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new APIClient();
```

### 2. Authentication with Fetch

```javascript
// auth-fetch.js
import { apiClient } from './fetch-helper';

export const authFetch = {
  async login(credentials) {
    try {
      const result = await apiClient.post('/auth/login', {
        email: credentials.email,
        password: credentials.password
      });

      if (result.success) {
        const { user, token } = result.data;
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user_data', JSON.stringify(user));
        return { success: true, user, token };
      }

      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Login failed'
      };
    }
  },

  async register(userData) {
    try {
      const result = await apiClient.post('/auth/register', {
        email: userData.email,
        username: userData.username,
        password: userData.password,
        role: userData.role || 'CASHIER'
      });

      if (result.success) {
        const { user, token } = result.data;
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user_data', JSON.stringify(user));
        return { success: true, user, token };
      }

      return result;
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Registration failed'
      };
    }
  },

  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
  }
};
```

## Error Handling

### Common Error Response Format
```json
{
  "success": false,
  "error": "Error message",
  "details": [] // Optional validation details
}
```

### Handling Different Error Types

```javascript
function handleAPIError(error) {
  if (error.response) {
    // Server responded with error status
    const { status, data } = error.response;

    switch (status) {
      case 400:
        return `Validation Error: ${data.error}`;
      case 401:
        localStorage.removeItem('auth_token');
        return 'Please log in again';
      case 403:
        return 'You don\'t have permission to perform this action';
      case 404:
        return 'Resource not found';
      case 409:
        return `Conflict: ${data.error}`;
      case 500:
        return 'Server error. Please try again later';
      default:
        return data.error || 'An error occurred';
    }
  } else if (error.request) {
    // Network error
    return 'Network error. Please check your connection';
  } else {
    // Other error
    return 'An unexpected error occurred';
  }
}
```

## Common Issues & Solutions

### Issue 1: CORS Errors
**Problem**: "Access to fetch at... from origin... has been blocked by CORS policy"
**Solution**: The API includes CORS middleware. Ensure the server is running and accessible.

### Issue 2: Token Not Included
**Problem**: 401 Unauthorized errors on protected routes
**Solution**:
```javascript
// Make sure token is stored and included
const token = localStorage.getItem('auth_token');
if (!token) {
  // Redirect to login
  return;
}

// Include in headers
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}
```

### Issue 3: Invalid JSON Response
**Problem**: "Unexpected token < in JSON"
**Solution**: Check if server is running and returning JSON, not HTML error pages.

```javascript
// Add response type check
const response = await fetch(url, options);
const contentType = response.headers.get('content-type');
if (!contentType || !contentType.includes('application/json')) {
  throw new Error('Server returned non-JSON response');
}
```

### Issue 4: Request Timeout
**Problem**: Requests hanging indefinitely
**Solution**:
```javascript
// Add timeout to fetch
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 seconds

try {
  const response = await fetch(url, {
    ...options,
    signal: controller.signal
  });
  clearTimeout(timeoutId);
  // Handle response
} catch (error) {
  if (error.name === 'AbortError') {
    throw new Error('Request timeout');
  }
  throw error;
}
```

## React Integration

### Custom Hook for Authentication

```javascript
// useAuth.js
import { useState, useEffect, useContext, createContext } from 'react';
import { authAPI } from './auth';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing auth on app start
    const token = localStorage.getItem('auth_token');
    const userData = localStorage.getItem('user_data');

    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    setLoading(true);
    try {
      const result = await authAPI.login(credentials);
      if (result.success) {
        setUser(result.user);
      }
      return result;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authAPI.logout();
    setUser(null);
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
```

### Login Component Example

```javascript
// LoginComponent.js
import { useState } from 'react';
import { useAuth } from './useAuth';

function LoginForm() {
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const { login, loading } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const result = await login(credentials);
    if (!result.success) {
      setError(result.error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <input
          type="email"
          placeholder="Email"
          value={credentials.email}
          onChange={(e) => setCredentials({
            ...credentials,
            email: e.target.value
          })}
          required
        />
      </div>

      <div>
        <input
          type="password"
          placeholder="Password"
          value={credentials.password}
          onChange={(e) => setCredentials({
            ...credentials,
            password: e.target.value
          })}
          required
        />
      </div>

      {error && <div className="error">{error}</div>}

      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}
```

## Testing Your Implementation

### Test Script
```javascript
// test-your-auth.js
import { authAPI } from './auth';

async function testAuth() {
  console.log('Testing authentication...');
  // Test with valid credentials
  const loginResult = await authAPI.login({
    email: 'admin@pos.com', // See CONFIG.md for all test accounts
    password: 'admin123'
  });

  console.log('Login result:', loginResult);

  if (loginResult.success) {
    console.log('✅ Login successful');
    console.log('User:', loginResult.user);
    console.log('Token stored:', !!localStorage.getItem('auth_token'));
  } else {
    console.log('❌ Login failed:', loginResult.error);
  }
}

testAuth();
```

This comprehensive guide should help you implement authentication correctly with both Axios and Fetch. The key points are:

1. **Always include proper headers** (`Content-Type` and `Authorization`)
2. **Handle errors gracefully** with proper error checking
3. **Store tokens securely** in localStorage or sessionStorage
4. **Use interceptors/helpers** for consistent token handling
5. **Add timeout and network error handling**

Try implementing these examples and let me know if you encounter any specific errors!

## Centralized Configuration

This codebase now uses centralized configuration files to eliminate duplicate hardcoded values:

- **`CONFIG.md`** - Documentation for test accounts and API configuration
- **`constants.js`** - Programmatic access to test accounts, endpoints, and headers
- **`api-utils.js`** - Unified API utility class for common operations
- **`seed-data.js`** - Centralized seed data for categories and products

For debugging, use the provided debug tools:
- `debug-frontend.html` - Browser-based testing
- `debug-frontend-auth.js` - Node.js frontend debugging
- `test-api.js` - Comprehensive API testing suite
