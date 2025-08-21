# React Native Authentication Guide for Simple POS API

This guide addresses common 401 authentication issues when using the Simple POS API with React Native.

## Common React Native Issues & Solutions

### 1. **Network Configuration Issues**

#### Problem: `Network Error` or `ECONNREFUSED`

**Android Emulator:**
- Use `10.0.2.2` instead of `localhost`
- API URL: `http://10.0.2.2:3000/api`

**iOS Simulator:**
- Use `localhost` as normal
- API URL: `http://localhost:3000/api`

**Physical Device:**
- Use your computer's IP address
- API URL: `http://192.168.1.XXX:3000/api` (replace XXX with your IP)

#### Finding Your Computer's IP:
```bash
# Windows
ipconfig | findstr IPv4

# macOS/Linux
ifconfig | grep inet
```

### 2. **CORS Issues with React Native**

The server has been updated to allow all origins for mobile development. If you still have issues:

```javascript
// Make sure your requests include proper headers
const response = await fetch('http://10.0.2.2:3000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  body: JSON.stringify({
    email: 'admin@pos.com',
    password: 'admin123'
  })
});
```

### 3. **Metro Configuration for Network Requests**

Add to your `metro.config.js`:

```javascript
module.exports = {
  resolver: {
    assetExts: ['bin', 'txt', 'jpg', 'png', 'json'],
  },
  server: {
    experimentalImportSupport: false,
    // Enable network inspector
    enhanceMiddleware: (middleware) => {
      return (req, res, next) => {
        console.log('Metro request:', req.url);
        return middleware(req, res, next);
      };
    },
  },
};
```

### 4. **Axios Configuration for React Native**

```javascript
import axios from 'axios';

// Configure axios for React Native
const API_BASE_URL = __DEV__
  ? Platform.OS === 'android'
    ? 'http://10.0.2.2:3000/api'
    : 'http://localhost:3000/api'
  : 'https://your-production-api.com/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor for debugging
apiClient.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    console.log('Headers:', config.headers);
    console.log('Data:', config.data);
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for debugging
apiClient.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('Response Error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);
```

### 5. **Complete Authentication Service**

```javascript
// services/AuthService.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Platform } from 'react-native';

class AuthService {
  constructor() {
    this.baseURL = __DEV__
      ? Platform.OS === 'android'
        ? 'http://10.0.2.2:3000/api'
        : 'http://localhost:3000/api'
      : 'https://your-production-api.com/api';

    this.setupAxios();
  }

  setupAxios() {
    axios.defaults.timeout = 10000;

    // Add token to requests automatically
    axios.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Handle 401 responses
    axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await AsyncStorage.removeItem('auth_token');
          // Redirect to login screen
        }
        return Promise.reject(error);
      }
    );
  }

  async login(email, password) {
    try {
      console.log('🔐 Attempting login with:', { email, baseURL: this.baseURL });

      const response = await axios.post(`${this.baseURL}/auth/login`, {
        email,
        password
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      const { token, user } = response.data.data;

      // Store token
      await AsyncStorage.setItem('auth_token', token);
      await AsyncStorage.setItem('user_data', JSON.stringify(user));

      console.log('✅ Login successful:', user.username);
      return { success: true, token, user };

    } catch (error) {
      console.error('❌ Login failed:', {
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
        code: error.code
      });

      // Handle specific errors
      if (error.code === 'NETWORK_ERROR') {
        throw new Error('Network error. Check your connection and API URL.');
      }

      if (error.response?.status === 401) {
        throw new Error('Invalid email or password.');
      }

      throw new Error(error.response?.data?.message || 'Login failed');
    }
  }

  async logout() {
    await AsyncStorage.removeItem('auth_token');
    await AsyncStorage.removeItem('user_data');
  }

  async getCurrentUser() {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      if (!token) return null;

      const response = await axios.get(`${this.baseURL}/users/me`);
      return response.data.data;
    } catch (error) {
      await this.logout();
      return null;
    }
  }
}

export default new AuthService();
```

### 6. **React Native Hook for Authentication**

```javascript
// hooks/useAuth.js
import { useState, useEffect, createContext, useContext } from 'react';
import AuthService from '../services/AuthService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const currentUser = await AuthService.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.log('Not authenticated');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);

      const result = await AuthService.login(email, password);
      setUser(result.user);

      return result;
    } catch (error) {
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await AuthService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      error,
      login,
      logout,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
```

### 7. **Debugging Steps**

1. **Check Server Logs**: Look at the server console when making requests
2. **Use React Native Debugger**: Enable network inspection
3. **Test with curl first**: Verify API works outside React Native
4. **Check device network**: Ensure device can reach your computer
5. **Verify IP address**: Make sure you're using the correct IP

### 8. **Testing Commands**

```javascript
// Add this to your React Native app for debugging
const testAPI = async () => {
  const { ReactNativeAuthDebugger } = require('./ReactNativeAuthDebugger');
  const debugger = new ReactNativeAuthDebugger('http://10.0.2.2:3000/api');
  await debugger.runFullTest();
};

// Call this function to run diagnostics
testAPI();
```

### 9. **Common Error Codes**

| Error | Cause | Solution |
|-------|--------|----------|
| `NETWORK_ERROR` | Can't reach server | Check IP address and server status |
| `ECONNREFUSED` | Server not running | Start the server |
| `401 Unauthorized` | Invalid credentials or token | Check email/password |
| `TIMEOUT` | Request too slow | Increase timeout or check network |
| `ERR_NETWORK` | Network connectivity | Check WiFi/data connection |

### 10. **Production Considerations**

```javascript
// Use environment variables for API URLs
const API_CONFIGS = {
  development: {
    android: 'http://10.0.2.2:3000/api',
    ios: 'http://localhost:3000/api'
  },
  production: {
    android: 'https://your-api.com/api',
    ios: 'https://your-api.com/api'
  }
};

const getApiUrl = () => {
  const env = __DEV__ ? 'development' : 'production';
  return API_CONFIGS[env][Platform.OS];
};
```

## Quick Troubleshooting Checklist

- [ ] Server is running on port 3000
- [ ] Using correct IP address for your platform
- [ ] Headers include `Content-Type: application/json`
- [ ] Request body is properly stringified JSON
- [ ] Network permissions in Android manifest
- [ ] iOS App Transport Security configured
- [ ] Axios/Fetch timeout is sufficient
- [ ] Error handling is implemented

## Need Help?

If you're still experiencing issues:

1. Run the `ReactNativeAuthDebugger.js` script
2. Check the server logs for incoming requests
3. Verify your network configuration
4. Test the API with Postman or curl first
5. Enable React Native network debugging

The server now includes enhanced logging specifically for React Native debugging. Check the server console when making requests to see exactly what's being received.
