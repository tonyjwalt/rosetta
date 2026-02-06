const fs = require('fs');
const path = require('path');

const debugDir = path.join(__dirname, '..', 'debug');

// Find all preprocessed-*.json files
const files = fs.readdirSync(debugDir)
  .filter(file => file.startsWith('preprocessed-') && file.endsWith('.json'));

if (files.length === 0) {
  console.log('🧹 No debug files to clean up');
} else {
  files.forEach(file => {
    fs.unlinkSync(path.join(debugDir, file));
    console.log(`🗑️  Deleted: ${file}`);
  });
  console.log(`✅ Cleaned up ${files.length} debug file(s)`);
}