const fs = require('fs');
const content = fs.readFileSync('/src/App.tsx', 'utf8');
const openBraces = (content.match(/{/g) || []).length;
const closeBraces = (content.match(/}/g) || []).length;
console.log(`Open: ${openBraces}, Close: ${closeBraces}`);
const lines = content.split('\n');
lines.forEach((line, i) => {
  if (line.includes('}')) {
    // console.log(`${i+1}: ${line}`);
  }
});
