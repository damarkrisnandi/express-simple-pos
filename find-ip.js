const os = require('os');

console.log('🔍 Finding your computer\'s IP address for React Native...\n');

// Get network interfaces
const networkInterfaces = os.networkInterfaces();
const validIPs = [];

Object.keys(networkInterfaces).forEach(interfaceName => {
  const interfaces = networkInterfaces[interfaceName];

  interfaces.forEach(interface => {
    // Skip loopback and internal addresses
    if (!interface.internal && interface.family === 'IPv4') {
      validIPs.push({
        interface: interfaceName,
        address: interface.address,
        netmask: interface.netmask
      });
    }
  });
});

if (validIPs.length === 0) {
  console.log('❌ No valid IP addresses found');
  console.log('Make sure you\'re connected to Wi-Fi or Ethernet');
  process.exit(1);
}

console.log('📡 Available Network Interfaces:');
console.log('=================================');

validIPs.forEach((ip, index) => {
  console.log(`${index + 1}. ${ip.interface}`);
  console.log(`   IP Address: ${ip.address}`);
  console.log(`   Netmask: ${ip.netmask}`);
  console.log('');
});

// Use the first IP as the primary one
const primaryIP = validIPs[0].address;

console.log(`🎯 Recommended IP for React Native: ${primaryIP}`);
console.log('');
console.log('📱 React Native Configuration:');
console.log('===============================');
console.log(`For Android Emulator: http://10.0.2.2:3000/api`);
console.log(`For iOS Simulator: http://localhost:3000/api`);
console.log(`For Physical Device: http://${primaryIP}:3000/api`);
console.log('');
console.log('🔥 Make sure your firewall allows connections to port 3000!');
console.log('');
console.log('📋 Copy this for your React Native app:');
console.log(`const API_BASE = 'http://${primaryIP}:3000/api';`);

// Update ReactNativeAuthDebugger.js if it exists
const fs = require('fs');
const path = require('path');

const debuggerFile = path.join(__dirname, 'ReactNativeAuthDebugger.js');

if (fs.existsSync(debuggerFile)) {
  try {
    let content = fs.readFileSync(debuggerFile, 'utf8');
    const updatedContent = content.replace(
      /http:\/\/192\.168\.\d+\.\d+:3000\/api/g,
      `http://${primaryIP}:3000/api`
    );

    fs.writeFileSync(debuggerFile, updatedContent);
    console.log('✅ Updated ReactNativeAuthDebugger.js with your IP');
  } catch (error) {
    console.log('⚠️  Could not update ReactNativeAuthDebugger.js:', error.message);
  }
}
