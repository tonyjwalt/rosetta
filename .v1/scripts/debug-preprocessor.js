// Use ts-node to run TypeScript directly
require('ts-node').register({
  project: __dirname + '/tsconfig.json'
});

const { preprocessData } = require('../src/preprocessor/index.ts');
const fs = require('fs');
const path = require('path');

// Always use current-sample.json as working file
const sampleFile = process.env.SAMPLE_FILE === 'simple' ? 'archive/original-sample-capture-simple.json' : 'current-sample.json';
const sampleInput = require(`../debug/${sampleFile}`);

console.log(`Running preprocessor with ${sampleFile}...`);

// Generate current output
const result = preprocessData(sampleInput);

// Always write to current-sample-processed.json (overwrite)
const debugDir = path.join(__dirname, '..', 'debug');
const outputFile = process.env.SAMPLE_FILE === 'simple' ? 'current-sample-simple-processed.json' : 'current-sample-processed.json';

fs.writeFileSync(path.join(debugDir, outputFile), JSON.stringify(result, null, 2));

console.log(`✅ Debug output written to: debug/${outputFile}`);
console.log('💡 To archive this sample: npm run debug:archive <descriptive-name>');