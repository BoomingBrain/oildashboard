const fs = require('fs');
const path = 'C:/Users/ayush.rai.1/antigravity/Oil-Market-Analyst-Dashboard/src/App.tsx';
const lines = fs.readFileSync(path, 'utf8').split('\n');

const eiaStart = 1444 - 1;
const eiaEnd = 1573 - 1;
const eiaCode = lines.slice(eiaStart, eiaEnd + 1);

const trumpStart = 2147 - 1;
const trumpEnd = 2231 - 1;
const trumpCode = lines.slice(trumpStart, trumpEnd + 1);

const equityStart = 2232 - 1;
const equityEnd = 2316 - 1;
const equityCode = lines.slice(equityStart, equityEnd + 1);

let newLines = [];
let targetEiaIdx = -1;
let targetEquityIdx = -1;

for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('{/* Global supply & demand of oil widget - Full Page Width */}')) {
        targetEiaIdx = i;
    }
    if (lines[i].includes('        {/* -- RIGHT COLUMN: INTEGRATED SENTIMENT / CORE BROKER / TRADE BAR -- */}')) {
        targetEquityIdx = i - 1; // Put it before the `</div>` or `</section>` ? 
        // Actually, put it right before the right column comment.
    }
}

for (let i = 0; i < lines.length; i++) {
    // Skip extracted blocks
    if (i >= eiaStart && i <= eiaEnd) continue;
    if (i >= trumpStart && i <= trumpEnd) continue;
    if (i >= equityStart && i <= equityEnd) continue;

    // We want Trump code to be inserted at eiaStart position!
    if (i === eiaStart) {
        newLines.push(...trumpCode);
    }
    
    // EIA code inserted at targetEiaIdx
    if (i === targetEiaIdx) {
        newLines.push(...eiaCode);
    }

    // Equity code inserted at targetEquityIdx
    // Wait, targetEquityIdx means right before "RIGHT COLUMN" comment.
    if (i === targetEquityIdx + 1) { // We want it before the line containing the comment
        newLines.push(...equityCode);
    }

    newLines.push(lines[i]);
}

fs.writeFileSync(path, newLines.join('\n'));
console.log('Successfully reverted layout!');
