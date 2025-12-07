#!/usr/bin/env node

/**
 * Activation Code Generator
 * Generate unique 6-character activation codes
 * 
 * Usage: node generate-codes.js [count]
 * Example: node generate-codes.js 50
 */

const count = parseInt(process.argv[2]) || 10;
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

console.log(`\n🔑 Generating ${count} Activation Codes...\n`);
console.log('Copy these codes and add to activation-strict.js getValidCodes() array:\n');
console.log('```javascript');

const codes = [];
for (let i = 0; i < count; i++) {
  let code = '';
  for (let j = 0; j < 6; j++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  // Avoid duplicates
  if (!codes.includes(code)) {
    codes.push(code);
    if (i % 10 === 0 && i > 0) {
      console.log(`"${code}",  // Generated ${i}`);
    } else {
      console.log(`"${code}",`);
    }
  } else {
    i--; // Retry if duplicate
  }
}

console.log('```\n');

console.log('📋 Code List (for tracking):');
console.log('================================');
codes.forEach((code, idx) => {
  console.log(`${idx + 1}. ${code}`);
});

console.log(`\n✅ Generated ${codes.length} unique codes\n`);

// Optional: Save to file
const fs = require('fs');
const filename = `activation-codes-${Date.now()}.txt`;
fs.writeFileSync(filename, codes.join('\n'), 'utf8');
console.log(`📁 Saved to: ${filename}\n`);

console.log('Next Steps:');
console.log('1. Add these codes to activation-strict.js getValidCodes() array');
console.log('2. Run: npm run obfuscate');
console.log('3. Run: npm run zip');
console.log('4. Share the new ZIP with unique codes to each user\n');
