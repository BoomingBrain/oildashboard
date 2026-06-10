const fs = require('fs');
const path = require('path');

const bundlePath = path.join(__dirname, 'dist', 'assets', 'index-D8libeR9.js');
const content = fs.readFileSync(bundlePath, 'utf-8');

const targets = ['aisstream', 'wss://', 'stream.aisstream.io'];

for (const t of targets) {
  const idx = content.indexOf(t);
  console.log(`Target "${t}" found at index: ${idx}`);
  if (idx !== -1) {
    console.log(content.substring(idx - 100, idx + 300).replace(/\n/g, ' '));
  }
}
