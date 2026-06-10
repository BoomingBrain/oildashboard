const fs = require('fs');
const path = require('path');

const bundlePath = path.join(__dirname, 'dist', 'assets', 'index-D8libeR9.js');
const content = fs.readFileSync(bundlePath, 'utf-8');

const target = 'function CY(){';
const startIdx = content.indexOf(target);

if (startIdx === -1) {
  console.error('Target not found');
  process.exit(1);
}

console.log('Found function CY(){ at index:', startIdx);

// Let's extract the function body by counting matching braces.
let braceCount = 0;
let inString = null; // can be ', ", or `
let escape = false;
let endIdx = -1;

for (let i = startIdx + target.length - 1; i < content.length; i++) {
  const char = content[i];
  
  if (escape) {
    escape = false;
    continue;
  }
  
  if (char === '\\') {
    escape = true;
    continue;
  }
  
  if (inString) {
    if (char === inString) {
      inString = null;
    }
    continue;
  }
  
  if (char === "'" || char === '"' || char === '`') {
    inString = char;
    continue;
  }
  
  if (char === '{') {
    braceCount++;
  } else if (char === '}') {
    braceCount--;
    if (braceCount === 0) {
      endIdx = i;
      break;
    }
  }
}

if (endIdx === -1) {
  console.error('Could not find matching end brace.');
} else {
  const extracted = content.substring(startIdx, endIdx + 1);
  console.log('Extracted function of length:', extracted.length);
  fs.writeFileSync('cy_source.js', extracted);
  console.log('Saved to cy_source.js');
}
