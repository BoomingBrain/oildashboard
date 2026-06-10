const fs = require('fs');

const cySource = fs.readFileSync('cy_source.js', 'utf-8').split('\n');

console.log('--- Uses of word "se" ---');
cySource.forEach((line, idx) => {
  if (line.match(/\bse\b/)) {
    console.log(`${idx + 1}: ${line.trim()}`);
  }
});

console.log('\n--- Uses of word "he" ---');
cySource.forEach((line, idx) => {
  if (line.match(/\bhe\b/)) {
    console.log(`${idx + 1}: ${line.trim()}`);
  }
});
