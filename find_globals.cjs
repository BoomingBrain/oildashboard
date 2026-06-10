const fs = require('fs');
const path = require('path');

const bundlePath = path.join(__dirname, 'dist', 'assets', 'index-D8libeR9.js');
const content = fs.readFileSync(bundlePath, 'utf-8');

// We want to see the declarations of the variables used in CY:
// ls, Yd, Kd, BE, kS, Bv, e4, etc.
const vars = ['ls', 'Yd', 'Kd', 'BE', 'kS', 'Bv', 'e4', 'ls', 'Sg'];

console.log('Searching for declarations of variables:');
for (const v of vars) {
  // Look for definitions like "const ls =" or "let ls =" or ",ls =" or "ls="
  const patterns = [
    `const ${v}=`,
    `let ${v}=`,
    `,${v}=`,
    `function ${v}(`
  ];
  
  for (const pat of patterns) {
    let idx = 0;
    while (true) {
      idx = content.indexOf(pat, idx);
      if (idx === -1) break;
      
      // Print context of the declaration
      const start = Math.max(0, idx - 50);
      const end = Math.min(content.length, idx + 150);
      console.log(`Match for "${pat}" at index ${idx}:`);
      console.log(content.substring(start, end));
      console.log('---');
      idx += pat.length;
    }
  }
}
