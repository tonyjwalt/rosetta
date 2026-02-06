const fs = require('fs');
const path = require('path');

const archiveName = process.argv[2];
if (!archiveName) {
  console.error('❌ Usage: npm run debug:archive <descriptive-name>');
  console.error('   Example: npm run debug:archive flexbox-crush-bug');
  process.exit(1);
}

const debugDir = path.join(__dirname, '..', 'debug');
const archiveDir = path.join(debugDir, 'archive');

// Copy current files to archive with descriptive name
const currentSample = path.join(debugDir, 'current-sample.json');
const currentProcessed = path.join(debugDir, 'current-sample-processed.json');

if (fs.existsSync(currentSample)) {
  fs.copyFileSync(currentSample, path.join(archiveDir, `${archiveName}.json`));
  console.log(`✅ Archived sample: archive/${archiveName}.json`);
}

if (fs.existsSync(currentProcessed)) {
  fs.copyFileSync(currentProcessed, path.join(archiveDir, `${archiveName}-processed.json`));
  console.log(`✅ Archived processed: archive/${archiveName}-processed.json`);
}

console.log(`📁 Archive complete: ${archiveName}`);