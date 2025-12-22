#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Parse import statements to determine dependencies
function parseImports(content) {
  const imports = [];
  const importRegex = /import\s+(?:{[^}]*}|\*\s+as\s+\w+|\w+)\s+from\s+['"]([^'"]+)['"]/g;
  let match;
  
  while ((match = importRegex.exec(content)) !== null) {
    const importPath = match[1];
    if (importPath.startsWith('./')) {
      imports.push(importPath.replace('./', '').replace('.ts', ''));
    }
  }
  
  return imports;
}

// Topological sort to determine correct file order
function topologicalSort(files, dependencies) {
  const visited = new Set();
  const visiting = new Set();
  const result = [];
  
  function visit(file) {
    if (visiting.has(file)) {
      throw new Error(`Circular dependency detected involving ${file}`);
    }
    if (visited.has(file)) return;
    
    visiting.add(file);
    
    const deps = dependencies[file] || [];
    for (const dep of deps) {
      if (files.includes(dep)) {
        visit(dep);
      }
    }
    
    visiting.delete(file);
    visited.add(file);
    result.push(file);
  }
  
  for (const file of files) {
    visit(file);
  }
  
  return result;
}

// Strip import/export statements
function stripImportsExports(content) {
  return content
    .replace(/^import\s+.*?;?\s*$/gm, '')
    .replace(/^export\s+/gm, '')
    .replace(/^\s*$/gm, '')
    .trim();
}

// Main build function
function buildBundle() {
  const srcDir = path.join(__dirname, '../src');
  const sampleData = fs.readFileSync(path.join(__dirname, '../extractor/sample-capture.json'), 'utf8');
  
  // Get all TypeScript files
  const files = fs.readdirSync(srcDir)
    .filter(file => file.endsWith('.ts'))
    .map(file => file.replace('.ts', ''));
  
  // Parse dependencies
  const dependencies = {};
  for (const file of files) {
    const content = fs.readFileSync(path.join(srcDir, `${file}.ts`), 'utf8');
    dependencies[file] = parseImports(content);
  }
  
  // Sort files by dependencies
  const sortedFiles = topologicalSort(files, dependencies);
  
  console.log('Build order:', sortedFiles);
  
  // Concatenate files
  let bundledContent = '';
  
  for (const file of sortedFiles) {
    const filePath = path.join(srcDir, `${file}.ts`);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Strip imports/exports except from main file
    if (file !== 'main') {
      content = stripImportsExports(content);
    } else {
      // For main file, strip imports but keep the rest
      content = content.replace(/^import\s+.*?;?\s*$/gm, '');
      
      // Inject sample data
      content = content.replace(
        '// @DEBUG_DATA_INJECT - This placeholder gets replaced with sample data during build\nconst debugData: NodeData = {};',
        `const debugData: NodeData = ${sampleData};`
      );
    }
    
    bundledContent += '// ============================================================================\n';
    bundledContent += `// ${file.toUpperCase()}\n`;
    bundledContent += '// ============================================================================\n\n';
    bundledContent += content + '\n\n';
  }
  
  // Write bundled file to plugin directory
  fs.writeFileSync(path.join(__dirname, '../plugin/code.ts'), bundledContent);
  console.log('Files bundled and sample data injected');
  
  // Compile TypeScript
  const { execSync } = require('child_process');
  try {
    execSync('tsc -p plugin/tsconfig.json', { cwd: path.join(__dirname, '..'), stdio: 'inherit' });
    console.log('TypeScript compilation completed');
  } catch (error) {
    console.error('TypeScript compilation failed:', error.message);
    process.exit(1);
  }
  
  console.log('Build completed successfully');
}

buildBundle();