const fs = require('fs');
const path = require('path');

const bundlePath = path.join(__dirname, 'dist', 'assets', 'index-D8libeR9.js');
if (!fs.existsSync(bundlePath)) {
  console.error('Bundle not found at:', bundlePath);
  process.exit(1);
}

const content = fs.readFileSync(bundlePath, 'utf-8');

// Find indexes of some key strings
const keys = [
  'Choke Point Watch',
  'Fundamentals Strip',
  'Baker Hughes',
  'ovxVolatilityIndex',
  'morning',
  'ovx'
];

for (const key of keys) {
  const idx = content.indexOf(key);
  console.log(`Key "${key}" index: ${idx}`);
  if (idx !== -1) {
    // Print 200 characters before and 800 characters after
    const start = Math.max(0, idx - 400);
    const end = Math.min(content.length, idx + 1200);
    console.log(`--- Context for "${key}" ---`);
    console.log(content.substring(start, end));
    console.log(`-----------------------------\n`);
  }
}
