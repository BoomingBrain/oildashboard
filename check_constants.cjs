const fs = require('fs');
const path = require('path');

const bundlePath = path.join(__dirname, 'dist', 'assets', 'index-D8libeR9.js');
const content = fs.readFileSync(bundlePath, 'utf-8');

const targets = ['EY', 'NY', 'TY', '_Y', 'AY'];

for (const t of targets) {
  const pat = `${t}=`;
  let idx = 0;
  console.log(`--- Definition of ${t} ---`);
  while (true) {
    idx = content.indexOf(pat, idx);
    if (idx === -1) break;
    const start = Math.max(0, idx - 100);
    const end = Math.min(content.length, idx + 400);
    console.log(content.substring(start, end).replace(/\n/g, ' '));
    console.log('---');
    idx += pat.length;
  }
}
