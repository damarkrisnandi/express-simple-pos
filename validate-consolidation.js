#!/usr/bin/env node

// Validation script to check for remaining duplicate data
const fs = require('fs');
const path = require('path');

console.log('🧹 Validating duplicate data consolidation...\n');

// Files to scan for duplicates
const filesToScan = [
  'debug-auth.js',
  'debug-frontend-auth.js',
  'debug-frontend.html',
  'test-api.js',
  'ReactNativeAuthDebugger.js',
  'src/seed.ts',
  'FRONTEND_AUTH_GUIDE.md',
  'API_DOCUMENTATION.md'
];

// Patterns that should now be centralized
const duplicatePatterns = [
  {
    pattern: /admin@pos\.com/g,
    description: 'Admin email hardcoded',
    allowedFiles: ['constants.js', 'CONFIG.md', 'seed-data.js', 'validate-consolidation.js'],
    note: 'Should use TEST_ACCOUNTS.admin.email from constants.js'
  },
  {
    pattern: /cashier@pos\.com/g,
    description: 'Cashier email hardcoded',
    allowedFiles: ['constants.js', 'CONFIG.md', 'seed-data.js', 'validate-consolidation.js'],
    note: 'Should use TEST_ACCOUNTS.cashier.email from constants.js'
  },
  {
    pattern: /admin123/g,
    description: 'Admin password hardcoded',
    allowedFiles: ['constants.js', 'CONFIG.md', 'validate-consolidation.js'],
    note: 'Should use TEST_ACCOUNTS.admin.password from constants.js'
  },
  {
    pattern: /cashier123/g,
    description: 'Cashier password hardcoded',
    allowedFiles: ['constants.js', 'CONFIG.md', 'validate-consolidation.js'],
    note: 'Should use TEST_ACCOUNTS.cashier.password from constants.js'
  },
  {
    pattern: /http:\/\/localhost:3000\/api/g,
    description: 'API URL hardcoded',
    allowedFiles: ['constants.js', 'CONFIG.md', 'validate-consolidation.js'],
    note: 'Should use API_ENDPOINTS.api from constants.js'
  },
  {
    pattern: /'Content-Type':\s*'application\/json'/g,
    description: 'Content-Type header hardcoded',
    allowedFiles: ['constants.js', 'CONFIG.md', 'validate-consolidation.js'],
    note: 'Should use COMMON_HEADERS from constants.js'
  },
  {
    pattern: /192\.168\.182\.160/g,
    description: 'IP address hardcoded',
    allowedFiles: ['constants.js', 'CONFIG.md', 'find-ip.js', 'validate-consolidation.js'],
    note: 'Should use API_ENDPOINTS.reactNative.physical_device from constants.js'
  }
];

let issuesFound = 0;
let totalFilesScanned = 0;

// Scan each file for patterns
filesToScan.forEach(filename => {
  const filepath = path.join(__dirname, filename);

  if (!fs.existsSync(filepath)) {
    console.log(`⚠️  File not found: ${filename}`);
    return;
  }

  totalFilesScanned++;
  const content = fs.readFileSync(filepath, 'utf8');

  duplicatePatterns.forEach(({ pattern, description, allowedFiles, note }) => {
    if (allowedFiles.includes(filename)) {
      return; // Skip files where pattern is allowed
    }

    const matches = content.match(pattern);
    if (matches) {
      console.log(`❌ ${filename}:`);
      console.log(`   ${description} found ${matches.length} time(s)`);
      console.log(`   💡 ${note}`);
      console.log();
      issuesFound++;
    }
  });
});

// Check for proper imports/requires of centralized files
const importChecks = [
  {
    file: 'debug-auth.js',
    shouldImport: ['constants', 'api-utils'],
    patterns: [
      /require\(['"]\.\/constants['"]\)/,
      /require\(['"]\.\/api-utils['"]\)/
    ]
  },
  {
    file: 'debug-frontend-auth.js',
    shouldImport: ['constants'],
    patterns: [
      /require\(['"]\.\/constants['"]\)/
    ]
  },
  {
    file: 'test-api.js',
    shouldImport: ['constants', 'api-utils'],
    patterns: [
      /require\(['"]\.\/constants['"]\)/,
      /require\(['"]\.\/api-utils['"]\)/
    ]
  },
  {
    file: 'src/seed.ts',
    shouldImport: ['seed-data'],
    patterns: [
      /require\(['"]\.\.\/seed-data\.js['"]\)/
    ]
  }
];

console.log('🔍 Checking centralized imports...\n');

importChecks.forEach(({ file, shouldImport, patterns }) => {
  const filepath = path.join(__dirname, file);

  if (!fs.existsSync(filepath)) {
    return;
  }

  const content = fs.readFileSync(filepath, 'utf8');

  patterns.forEach((pattern, index) => {
    if (!pattern.test(content)) {
      console.log(`❌ ${file}:`);
      console.log(`   Missing import for ${shouldImport[index]}`);
      console.log(`   💡 Should include: require('./${shouldImport[index]}')`);
      console.log();
      issuesFound++;
    }
  });
});

// Summary
console.log('📊 Consolidation Validation Summary');
console.log('='.repeat(40));
console.log(`Files scanned: ${totalFilesScanned}`);
console.log(`Issues found: ${issuesFound}`);

if (issuesFound === 0) {
  console.log('\n🎉 SUCCESS: All duplicate data has been properly consolidated!');
  console.log('\n✅ Centralized files in use:');
  console.log('   - constants.js: Test accounts, API endpoints, headers');
  console.log('   - api-utils.js: Unified API utility class');
  console.log('   - seed-data.js: Categories and products data');
  console.log('   - CONFIG.md: Central documentation');
} else {
  console.log('\n⚠️  ISSUES FOUND: Some duplicates still exist');
  console.log('\n💡 Next steps:');
  console.log('   1. Review the issues listed above');
  console.log('   2. Update files to use centralized configuration');
  console.log('   3. Run this script again to validate');
  console.log('\n📄 See CONFIG.md for centralized configuration details');
}

console.log();
