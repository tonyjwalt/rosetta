#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Read sample data
const sampleData = fs.readFileSync(path.join(__dirname, '../extractor/sample-capture.json'), 'utf8');

// Read TypeScript source
let tsCode = fs.readFileSync(path.join(__dirname, '../plugin/code.ts'), 'utf8');

// Store original for restoration
const originalPlaceholder = '// @DEBUG_DATA_INJECT - This placeholder gets replaced with sample data during build\nconst debugData: NodeData = {};';

// Replace placeholder with actual data
tsCode = tsCode.replace(
  originalPlaceholder,
  `const debugData: NodeData = ${sampleData};`
);

// Write injected version
fs.writeFileSync(path.join(__dirname, '../plugin/code.ts'), tsCode);

console.log('Sample data injected into code.ts');

// Run TypeScript compilation
const { execSync } = require('child_process');
try {
  execSync('tsc -p plugin/tsconfig.json', { cwd: path.join(__dirname, '..'), stdio: 'inherit' });
  console.log('TypeScript compilation completed');
} catch (error) {
  console.error('TypeScript compilation failed:', error.message);
  process.exit(1);
}

// Restore original placeholder
tsCode = tsCode.replace(
  /const debugData: NodeData = \{[\s\S]*?\};/,
  originalPlaceholder
);

fs.writeFileSync(path.join(__dirname, '../plugin/code.ts'), tsCode);
console.log('Restored placeholder in code.ts');