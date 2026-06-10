const fs = require('fs');
const path = 'C:/Users/ayush.rai.1/antigravity/Oil-Market-Analyst-Dashboard/src/App.tsx';
const lines = fs.readFileSync(path, 'utf8').split('\n');

const startIdx = 2508 - 1; // 0-indexed
let endIdx = -1;

for (let i = startIdx; i < lines.length; i++) {
    if (lines[i].includes('{/* Core trading desk execution manager */}')) {
        endIdx = i - 1; // remove up to the line right before the next widget
        break;
    }
}

if (endIdx > -1) {
    const newLines = [...lines.slice(0, startIdx), ...lines.slice(endIdx + 1)];
    fs.writeFileSync(path, newLines.join('\n'));
    console.log(`Successfully removed lines ${startIdx + 1} to ${endIdx + 1}`);
} else {
    console.error("Could not find end index!");
}
