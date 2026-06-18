const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    const isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(dirPath);
  });
}

let count = 0;
walkDir('/Users/tuan/Learn/cpp/chatapp/src', filePath => {
  if (filePath.endsWith('.css') || filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let original = fs.readFileSync(filePath, 'utf8');
    
    // Convert 16px to 1rem etc.
    let content = original.replace(/([0-9.]+)px/g, (match, p1) => {
      let val = parseFloat(p1);
      if (val === 0) return '0';
      let rem = val / 16;
      let remStr = parseFloat(rem.toFixed(4)).toString();
      return `${remStr}rem`;
    });

    if (content !== original) {
      fs.writeFileSync(filePath, content);
      console.log(`Updated ${filePath}`);
      count++;
    }
  }
});
console.log(`Updated ${count} files.`);
