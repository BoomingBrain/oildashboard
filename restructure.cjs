const fs = require('fs');

const path = 'C:/Users/ayush.rai.1/antigravity/Oil-Market-Analyst-Dashboard/src/App.tsx';
const lines = fs.readFileSync(path, 'utf8').split('\n');

// 1. Trump Policy Desk
const trumpDeskStart = 1443 - 1;
const trumpDeskEnd = 1526 - 1;
const trumpDeskCode = lines.slice(trumpDeskStart, trumpDeskEnd + 1).join('\n');

// 2. EIA & Rig Counts grid
const eiaStart = 1847 - 1;
const eiaEnd = 1976 - 1;
const eiaCode = lines.slice(eiaStart, eiaEnd + 1).join('\n');

// 3. Macro-Economic Trackers
const macroStart = 2115 - 1;
const macroEnd = 2169 - 1;
const macroCode = lines.slice(macroStart, macroEnd + 1).join('\n');

// 4. Equity Balance Curve
const equityStart = 2229 - 1;
const equityEnd = 2313 - 1;
const equityCode = lines.slice(equityStart, equityEnd + 1).join('\n');

let newLines = [];
const leftColumnEndIdx = 1528 - 1; 
const rightColumnStartIdx = 2315 - 1;

for (let i = 0; i < lines.length; i++) {
    if (i >= trumpDeskStart && i <= trumpDeskEnd) continue;
    if (i >= eiaStart && i <= eiaEnd) continue;
    if (i >= macroStart && i <= macroEnd) continue;
    if (i >= equityStart && i <= equityEnd) continue;

    if (i === leftColumnEndIdx) {
        newLines.push(eiaCode);
        newLines.push(macroCode);
    }
    
    newLines.push(lines[i]);

    if (i === rightColumnStartIdx) {
        newLines.push(trumpDeskCode);
        newLines.push(equityCode);
    }
}

fs.writeFileSync(path, newLines.join('\n'));
console.log('Successfully restructured layout.');
