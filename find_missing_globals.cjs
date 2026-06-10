const fs = require('fs');
const path = require('path');

const bundlePath = path.join(__dirname, 'dist', 'assets', 'index-D8libeR9.js');
const content = fs.readFileSync(bundlePath, 'utf-8');

const vars = ['Gd', 'lc', 'zh', 'xr', 'rc'];

console.log('Searching for declarations of variables:');
for (const v of vars) {
  const patterns = [
    `const ${v}=`,
    `let ${v}=`,
    `,${v}=`,
    `function ${v}(`
  ];
  
  let found = false;
  for (const pat of patterns) {
    let idx = 0;
    while (true) {
      idx = content.indexOf(pat, idx);
      if (idx === -1) break;
      
      const start = Math.max(0, idx - 100);
      const end = Math.min(content.length, idx + 200);
      console.log(`Match for "${pat}" at index ${idx}:`);
      console.log(content.substring(start, end).replace(/\n/g, ' '));
      console.log('---');
      found = true;
      idx += pat.length;
    }
  }
  
  if (!found) {
    // Try general search for "=v" or other assignments
    let idx = 0;
    while (true) {
      idx = content.indexOf(`=${v}`, idx);
      if (idx === -1) break;
      const start = Math.max(0, idx - 100);
      const end = Math.min(content.length, idx + 200);
      console.log(`Fallback Match for "=${v}" at index ${idx}:`);
      console.log(content.substring(start, end).replace(/\n/g, ' '));
      console.log('---');
      idx += v.length + 1;
    }
  }
}
