const fs = require('fs');

const cySource = fs.readFileSync('cy_source.js', 'utf-8').split('\n');
const targets = ['Gd', 'lc', 'zh', 'xr', 'rc'];

for (const target of targets) {
  console.log(`--- Uses of "${target}" ---`);
  cySource.forEach((line, idx) => {
    if (line.includes(target)) {
      console.log(`${idx + 1}: ${line.trim()}`);
    }
  });
  console.log('---------------------------\n');
}
