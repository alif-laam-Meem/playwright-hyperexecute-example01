// Prints one spec file per line for HyperExecute test discovery (autosplit).
const fs = require('fs');
const path = require('path');

const testDir = path.join(__dirname, '..', 'tests');
for (const file of fs.readdirSync(testDir)) {
  if (file.endsWith('.spec.ts')) console.log(`tests/${file}`);
}
