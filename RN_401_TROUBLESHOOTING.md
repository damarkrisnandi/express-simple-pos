# React Native 401 Error Troubleshooting Guide

Based on your IP address: **192.168.182.160**

## Quick Fix Checklist

### 1. **Use the Correct API URL**
```javascript
// For your setup:
const API_BASE = 'http://192.168.182.160:3000/api';

// Environment-specific URLs:
const API_CONFIGS = {
  android_emulator: 'http://10.0.2.2:3000/api',       // ✅ For Android emulator
  ios_simulator: 'http://localhost:3000/api',          // ✅ For iOS simulator
  physical_device: 'http://192.168.182.160:3000/api', // ✅ For your physical device
};
```

### 2. **Test Server Connectivity First**
```javascript
// Test this in your React Native app
const testServer = async () => {
  try {
    const response = await fetch('http://192.168.182.160:3000/health');
    const data = await response.json();
    console.log('Server status:', data);
  } catch (error) {
    console.error('Server unreachable:', error.message);
  }
};
```

### 3. **Common React Native Network Issues**

#### **Issue 1: Network Security Policy (Android 9+)**
Add to `android/app/src/main/res/xml/network_security_config.xml`:
```xml
<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <domain-config cleartextTrafficPermitted="true">
        <domain includeSubdomains="true">192.168.182.160</domain>
        <domain includeSubdomains="true">10.0.2.2</domain>
        <domain includeSubdomains="true">localhost</domain>
    </domain-config>
</network-security-config>
```

And in `android/app/src/main/AndroidManifest.xml`:
```xml
<application
  android:networkSecurityConfig="@xml/network_security_config"
  ...>
```

#### **Issue 2: Metro Bundler Conflicts**
```bash
# Clear React Native cache
npx react-native start --reset-cache

# Or for Expo
expo start --clear
```

#### **Issue 3: Firewall Blocking**
Make sure Windows Firewall allows Node.js on port 3000:
1. Windows Security → Firewall & network protection
2. Allow an app through firewall
3. Find Node.js and ensure both Private and Public are checked

### 4. **React Native Axios Configuration**
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://192.168.182.160:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
});

// Add request interceptor for debugging
api.interceptors.request.use(request => {
  console.log('Starting Request:', request.url);
  return request;
});

// Add response interceptor for debugging
api.interceptors.response.use(
  response => response,
  error => {
    console.log('Request Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);
```

### 5. **Test Authentication**
```javascript
const testLogin = async () => {
  try {
    const response = await api.post('/auth/login', {
      email: 'admin@pos.com',
      password: 'admin123'
    });

    console.log('Login successful:', response.data);
    return response.data.data.token;
  } catch (error) {
    console.error('Login failed:', {
      status: error.response?.status,
      message: error.response?.data?.message,
      code: error.code
    });
  }
};
```

### 6. **Debug Network Issues**
```javascript
// Add this to your React Native app for debugging
import NetInfo from '@react-native-community/netinfo';

const checkNetworkAndAPI = async () => {
  // Check network connectivity
  const netInfo = await NetInfo.fetch();
  console.log('Network Info:', netInfo);

  if (!netInfo.isConnected) {
    console.error('No network connection');
    return;
  }

  // Test API connectivity
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch('http://192.168.182.160:3000/health', {
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    console.log('API reachable:', await response.json());
  } catch (error) {
    if (error.name === 'AbortError') {
      console.error('API request timed out');
    } else {
      console.error('API unreachable:', error.message);
    }
  }
};
```

## Quick Test Commands

1. **Start your POS server:**
```bash
cd c:\Users\ogya\Downloads\lain-lain\expressjs\simple-pos
npm start
```

2. **Test from command line:**
```bash
curl -X POST http://192.168.182.160:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@pos.com\",\"password\":\"admin123\"}"
```

3. **Use the React Native debugger:**
```javascript
import ReactNativeAuthDebugger from './ReactNativeAuthDebugger';

const debugger = new ReactNativeAuthDebugger('http://192.168.182.160:3000/api');
debugger.runFullTest();
```

## Troubleshooting Steps

1. ✅ **Verify server is running** on port 3000
2. ✅ **Check firewall settings** for port 3000
3. ✅ **Use correct IP address**: `192.168.182.160`
4. ✅ **Test connectivity** before authentication
5. ✅ **Check network security config** (Android)
6. ✅ **Clear Metro cache** if needed
7. ✅ **Add request/response interceptors** for debugging

Your IP has been automatically updated in the ReactNativeAuthDebugger.js file. Use the debugger to test your authentication flow!
