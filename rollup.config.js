const typescript = require('@rollup/plugin-typescript');
const replace = require('@rollup/plugin-replace');
const { readFileSync } = require('fs');

// Read sample data for debug injection
const sampleData = readFileSync('./extractor/sample-capture.json', 'utf8');

module.exports = {
  input: 'src/main.ts',
  output: {
    file: 'plugin/code.ts',
    format: 'iife',
    name: 'plugin'
  },
  plugins: [
    typescript({
      tsconfig: './src/tsconfig.json'
    }),
    replace({
      // Inject debug data (matches compiled output)
      'const debugData = {};': `const debugData = ${sampleData};`,
      preventAssignment: true
    })
  ],
  external: [] // No external dependencies for Figma plugin
};