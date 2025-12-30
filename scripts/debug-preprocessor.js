// Use ts-node to run TypeScript directly
require('ts-node').register({
  project: __dirname + '/tsconfig.json'
});

const { preprocessData } = require('../src/preprocessor/index.ts');
const fs = require('fs');
const path = require('path');

const sampleFile = process.env.SAMPLE_FILE === 'simple' ? 'sample-capture-simple.json' : 'sample-capture.json';
const sampleInput = require(`../debug/${sampleFile}`);

console.log(`Running preprocessor with ${sampleFile}...`);

// Generate current output
const result = preprocessData(sampleInput);

// Write to debug directory with timestamp
const debugDir = path.join(__dirname, '..', 'debug');
const now = new Date();
const date = now.toISOString().split('T')[0];
const time = now.toTimeString().split(' ')[0].replace(/:/g, '-').slice(0, 5); // HH-MM
const suffix = process.env.SAMPLE_FILE === 'simple' ? '-simple' : '';
const filename = `preprocessed${suffix}-${date}-${time}.json`;

fs.writeFileSync(path.join(debugDir, filename), JSON.stringify(result, null, 2));

console.log(`✅ Debug output written to: debug/${filename}`);