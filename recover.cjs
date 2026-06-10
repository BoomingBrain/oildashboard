const fs = require('fs');

const transcriptPath = 'C:/Users/ayush.rai.1/.gemini/antigravity/brain/06e0795b-f556-4d2e-9dcd-f7c2d1bcd10f/.system_generated/logs/transcript.jsonl';
if (!fs.existsSync(transcriptPath)) {
  console.log('Transcript not found.');
  process.exit(1);
}

const lines = fs.readFileSync(transcriptPath, 'utf-8').split('\n');
console.log(`Loaded ${lines.length} lines from transcript.`);

let maxAppTsxLength = 0;
let bestAppTsxContent = '';

for (const line of lines) {
  if (!line.trim()) continue;
  try {
    const entry = JSON.parse(line);
    // Check if there is content
    if (entry.content && typeof entry.content === 'string') {
      if (entry.content.includes('export default function App() {')) {
        // This might be the file content
        if (entry.content.length > maxAppTsxLength) {
           maxAppTsxLength = entry.content.length;
           bestAppTsxContent = entry.content;
        }
      }
    }
    
    // Check tool responses
    if (entry.type === 'TOOL_RESPONSE' && entry.content) {
        if (entry.content.includes('export default function App() {')) {
            if (entry.content.length > maxAppTsxLength) {
                maxAppTsxLength = entry.content.length;
                bestAppTsxContent = entry.content;
            }
        }
    }
  } catch(e) {}
}

console.log('Best length found:', maxAppTsxLength);
if (bestAppTsxContent) {
    // Sometimes the content is inside a json string or formatted.
    // Try to extract just the source code if there's logging around it.
    let code = bestAppTsxContent;
    if (code.includes('import React')) {
        code = code.substring(code.indexOf('import React'));
    }
    
    fs.writeFileSync('recovered_App.tsx', code);
    console.log('Saved best candidate to recovered_App.tsx');
} else {
    console.log('Could not find full App.tsx in transcript.');
}
