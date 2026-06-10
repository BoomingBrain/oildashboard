const fs = require('fs');

const cySource = fs.readFileSync('cy_source.js', 'utf-8').split('\n');

const targets = ['V', 'le', 'fe', 'Ee', 'Te', 'ze'];

for (const t of targets) {
  console.log(`--- Uses of word "${t}" ---`);
  cySource.forEach((line, idx) => {
    if (line.match(new RegExp('\\b' + t + '\\b'))) {
      console.log(`${idx + 1}: ${line.trim()}`);
    }
  });
  console.log('---------------------------\n');
}
