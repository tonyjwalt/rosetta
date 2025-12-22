#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Read sample data
const sampleData = fs.readFileSync(path.join(__dirname, '../extractor/sample-capture.json'), 'utf8');

// Read TypeScript source
let tsCode = fs.readFileSync(path.join(__dirname, '../plugin/code.ts'), 'utf8');

// Replace placeholder with actual data
tsCode = tsCode.replace(
  '// @DEBUG_DATA_INJECT\nconst debugData: NodeData = {};',
  `const debugData: NodeData = ${sampleData};`
);

// Write back to file
fs.writeFileSync(path.join(__dirname, '../plugin/code.ts'), tsCode);

console.log('Sample data injected into code.ts');