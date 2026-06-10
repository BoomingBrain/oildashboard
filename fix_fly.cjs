const fs = require('fs');
const path = 'C:/Users/ayush.rai.1/antigravity/Oil-Market-Analyst-Dashboard/src/App.tsx';
const lines = fs.readFileSync(path, 'utf8').split('\n');

const flyCodeStart = 1573; // 1574 is 1-indexed, so index 1573
const flyCodeEnd = 1627; // 1628 is 1-indexed, so index 1627

const flyCode = lines.slice(flyCodeStart, flyCodeEnd + 1);

let targetIdx = -1;
for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('{/* Price Delivery Forward Curve */}')) {
        targetIdx = i;
        break;
    }
}

let newLines = [];
for (let i = 0; i < lines.length; i++) {
    if (i >= flyCodeStart && i <= flyCodeEnd) continue; // skip the extracted block
    
    if (i === targetIdx) {
        newLines.push(...flyCode);
    }
    
    newLines.push(lines[i]);
}

fs.writeFileSync(path, newLines.join('\n'));
console.log('Restored FLY code block!');
