# Simple POS API Configuration

## Default Test Accounts
```json
{
  "admin": {
    "email": "admin@pos.com",
    "password": "admin123",
    "role": "ADMIN"
  },
  "cashier": {
    "email": "cashier@pos.com",
    "password": "cashier123",
    "role": "CASHIER"
  }
}
```

## API Configuration
```javascript
const API_CONFIG = {
  baseURL: 'http://localhost:3000/api',
  // For React Native development, use the appropriate URL based on your platform:
  reactNative: {
    android_emulator: 'http://10.0.2.2:3000/api',
    ios_simulator: 'http://localhost:3000/api',
    physical_device: 'http://192.168.182.160:3000/api'
  }
};
```

## Common Headers
```javascript
const COMMON_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json'
};
```

## Authentication Examples
For detailed authentication examples, see:
- `FRONTEND_AUTH_GUIDE.md` - Web frontend integration
- `REACT_NATIVE_AUTH_GUIDE.md` - React Native specific issues
- `RN_401_TROUBLESHOOTING.md` - 401 error troubleshooting

## Debug Tools
- `debug-frontend.html` - Browser-based API testing
- `ReactNativeAuthDebugger.js` - React Native debug class
- `test-api.js` - Node.js API testing script
