# React Native 401 Error Quick Fix

> **Note**: For detailed React Native authentication guide, see `REACT_NATIVE_AUTH_GUIDE.md`
> **Note**: Your current IP configuration: `192.168.182.160` (see `CONFIG.md`)

## Quick Troubleshooting Steps

1. **Check API URL**: Use correct URL for your platform (see `CONFIG.md`)
2. **Test Server**: Verify server is running on port 3000
3. **Check Network**: Ensure device/emulator can reach your server
4. **Verify Headers**: Include `Content-Type: application/json`
5. **Test Credentials**: Use test accounts from `CONFIG.md`

## Common Issues & Solutions

### Android Network Security
- Add network security config for HTTP connections (Android 9+)
- Enable cleartext traffic for your IP address

### iOS App Transport Security
- Configure ATS for HTTP connections in development

### Debug Tools
- Use `ReactNativeAuthDebugger.js` for comprehensive testing
- Check server logs when making requests
- Test with Postman/curl first to verify API works

For complete troubleshooting guide and examples, see `REACT_NATIVE_AUTH_GUIDE.md`.
