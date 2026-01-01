const typescript = require('@rollup/plugin-typescript');
const replace = require('@rollup/plugin-replace');
const { readFileSync } = require('fs');

// Read sample data for debug injection
const sampleFile = process.env.SAMPLE_FILE === 'simple' ? 'archive/original-sample-capture-simple.json' : 'current-sample.json';
const sampleData = readFileSync(`./debug/${sampleFile}`, 'utf8');
const isDevelopment = process.env.NODE_ENV === 'development';

// Plugin to inject extractor code at build time
function injectExtractor() {
  return {
    name: 'inject-extractor',
    transform(code, id) {
      if (id.endsWith('ui-controller.ts')) {
        const extractorCode = readFileSync('./extractor/extractor.js', 'utf8');
        // Escape backticks and replace the placeholder
        const escapedCode = extractorCode.replace(/`/g, '\\`').replace(/\$/g, '\\$');
        return code.replace(
          /const EXTRACTOR_CODE = `[\s\S]*?`;/,
          `const EXTRACTOR_CODE = \`${escapedCode}\`;`
        );
      }
    }
  };
}

module.exports = {
  input: 'src/main.ts',
  output: {
    file: 'plugin/code.js',
    format: 'iife',
    name: 'plugin'
  },
  plugins: [
    typescript({
      tsconfig: './src/tsconfig.json'
    }),
    injectExtractor(), // Add the extractor injection plugin
    replace({
      // Environment-based replacements
      'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'production'),
      // Inject debug data only in development
      'const debugData = {};': isDevelopment ? `const debugData = ${sampleData};` : 'const debugData = {};',
      preventAssignment: true
    })
  ],
  external: [] // No external dependencies for Figma plugin
};