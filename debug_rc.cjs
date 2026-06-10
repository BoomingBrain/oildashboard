const fs = require('fs');
const path = require('path');

const bundlePath = path.join(__dirname, 'dist', 'assets', 'index-D8libeR9.js');
const content = fs.readFileSync(bundlePath, 'utf-8');

// Find all indexes of 'rc' as a word-like boundary
const regex = /\b(rc|lc|Gd|zh|xr)\b/g;
let match;
const found = {};
while ((match = regex.exec(content)) !== null) {
  const name = match[1];
  if (!found[name]) found[name] = [];
  if (found[name].length < 10) {
    found[name].push(match.index);
  }
}

for (const name in found) {
  console.log(`--- Instances of "${name}" ---`);
  for (const idx of found[name]) {
    const start = Math.max(0, idx - 80);
    const end = Math.min(content.length, idx + 120);
    console.log(`Index ${idx}:`);
    console.log(content.substring(start, end).replace(/\n/g, ' '));
  }
}
