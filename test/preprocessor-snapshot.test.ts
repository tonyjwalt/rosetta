import { preprocessData } from '../src/preprocessor/index';
import { createLayoutSnapshot, createVisualSnapshot, createStructureSnapshot } from './utils/snapshot-utils';
import * as fs from 'fs';
import * as path from 'path';

const legacyTestData = require('./fixtures/layout-test.json');

describe('Preprocessor Snapshot Tests (Legacy)', () => {
  const snapshotPath = path.join(__dirname, 'snapshots', 'preprocessed-output.json');
  
  it('should produce consistent preprocessed output (full data)', () => {
    const result = preprocessData(legacyTestData);
    
    if (process.env.UPDATE_SNAPSHOTS === 'true') {
      // Always update when explicitly requested
      fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
      fs.writeFileSync(snapshotPath, JSON.stringify(result, null, 2));
      console.log('Updated legacy snapshot at:', snapshotPath);
      expect(result).toBeDefined();
    } else if (fs.existsSync(snapshotPath)) {
      // Normal comparison
      const expectedOutput = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
      expect(result).toEqual(expectedOutput);
    } else {
      // Generate initial snapshot
      fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
      fs.writeFileSync(snapshotPath, JSON.stringify(result, null, 2));
      console.log('Generated initial legacy snapshot at:', snapshotPath);
      expect(result).toBeDefined();
    }
  });
  
  it('should demonstrate snapshot utility separation', () => {
    const result = preprocessData(legacyTestData);
    
    const layoutSnapshot = createLayoutSnapshot(result);
    const visualSnapshot = createVisualSnapshot(result);
    const structureSnapshot = createStructureSnapshot(result);
    
    // Verify each snapshot captures different aspects
    expect(layoutSnapshot.width).toBeDefined();
    expect(visualSnapshot.width).toBeUndefined();
    expect(structureSnapshot.width).toBeUndefined();
    
    expect(layoutSnapshot.backgroundColor).toBeUndefined();
    expect(visualSnapshot.backgroundColor).toBeDefined();
    expect(structureSnapshot.backgroundColor).toBeUndefined();
    
    expect(layoutSnapshot.text).toBeUndefined();
    expect(visualSnapshot.text).toBeUndefined();
    
    // Find a text node in the structure (root DIV doesn't have text)
    const findTextNode = (node: any): any => {
      if (node.text) return node;
      if (node.children) {
        for (const child of node.children) {
          const textNode = findTextNode(child);
          if (textNode) return textNode;
        }
      }
      return null;
    };
    
    const textNode = findTextNode(structureSnapshot);
    expect(textNode).toBeDefined();
    expect(textNode.text).toBeDefined();
  });
});