const fs = require('fs');
const path = require('path');

const cySource = fs.readFileSync('cy_source.js', 'utf-8');
const bundlePath = path.join(__dirname, 'dist', 'assets', 'index-D8libeR9.js');
const bundleContent = fs.readFileSync(bundlePath, 'utf-8');

// Match y.jsx(Identifier, or y.jsxs(Identifier, or y.jsx("Tag", or y.jsxs("Tag",
// Regular expression to find identifiers inside y.jsx(VAR, or y.jsxs(VAR,
const regex = /y\.jsxs?\(\s*([a-zA-Z0-9_\$]+)/g;
const components = new Set();
let match;
while ((match = regex.exec(cySource)) !== null) {
  const comp = match[1];
  // Ignore HTML tags like "div", "header", etc. (they have quotes)
  if (!comp.startsWith('"') && !comp.startsWith("'") && !comp.startsWith('`')) {
    components.add(comp);
  }
}

console.log('Found JSX component variables:', Array.from(components));

console.log('\nSearching for declarations of these variables:');
for (const comp of components) {
  if (comp === 'y' || comp === 'Sg') continue;
  
  // Search patterns
  const patterns = [
    `const ${comp}=`,
    `let ${comp}=`,
    `,${comp}=`,
    `function ${comp}(`
  ];
  
  let found = false;
  for (const pat of patterns) {
    const idx = bundleContent.indexOf(pat);
    if (idx !== -1) {
      const start = Math.max(0, idx - 60);
      const end = Math.min(bundleContent.length, idx + 140);
      console.log(`Match for "${pat}" at index ${idx}:`);
      console.log(bundleContent.substring(start, end).replace(/\n/g, ' '));
      console.log('---');
      found = true;
      break;
    }
  }
  if (!found) {
    console.log(`Could not find declaration for "${comp}"`);
  }
}
