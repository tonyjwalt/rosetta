// Use ts-node to run TypeScript directly
require('ts-node').register({
  project: __dirname + '/tsconfig.json'
});

const { preprocessData } = require('../src/preprocessor/index.ts');
const fs = require('fs');
const path = require('path');

const sampleInput = require('../debug/sample-capture.json');

console.log('Running preprocessor...');

// Generate current output
const result = preprocessData(sampleInput);

// Write to debug directory with timestamp
const debugDir = path.join(__dirname, '..', 'debug');
const now = new Date();
const date = now.toISOString().split('T')[0];
const time = now.toTimeString().split(' ')[0].replace(/:/g, '-').slice(0, 5); // HH-MM
const filename = `preprocessed-${date}-${time}.json`;

fs.writeFileSync(path.join(debugDir, filename), JSON.stringify(result, null, 2));

console.log(`✅ Debug output written to: debug/${filename}`);