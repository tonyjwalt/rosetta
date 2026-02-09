import { preprocessData } from '../src/preprocessor/index';
import { createStructureSnapshot } from './utils/snapshot-utils';
import * as fs from 'fs';
import * as path from 'path';

const structureTestData = require('./fixtures/structure-test.json');

describe('Structure Snapshot Tests', () => {
  const snapshotPath = path.join(__dirname, 'snapshots/structure', 'structure-hierarchy.json');
  
  it('should produce consistent structure hierarchy', () => {
    const result = preprocessData(structureTestData);
    const structureSnapshot = createStructureSnapshot(result);
    
    if (process.env.UPDATE_SNAPSHOTS === 'true') {
      fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
      fs.writeFileSync(snapshotPath, JSON.stringify(structureSnapshot, null, 2));
      console.log('Updated structure snapshot at:', snapshotPath);
      expect(structureSnapshot).toBeDefined();
    } else if (fs.existsSync(snapshotPath)) {
      const expectedOutput = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
      expect(structureSnapshot).toEqual(expectedOutput);
    } else {
      fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
      fs.writeFileSync(snapshotPath, JSON.stringify(structureSnapshot, null, 2));
      console.log('Generated initial structure snapshot at:', snapshotPath);
      expect(structureSnapshot).toBeDefined();
    }
  });
  
  it('should capture only structural properties', () => {
    const result = preprocessData(structureTestData);
    const structureSnapshot = createStructureSnapshot(result);
    
    // Verify visual properties are excluded
    expect(structureSnapshot.backgroundColor).toBeUndefined();
    expect(structureSnapshot.color).toBeUndefined();
    expect(structureSnapshot.fontSize).toBeUndefined();
    
    // Verify layout properties are excluded
    expect(structureSnapshot.width).toBeUndefined();
    expect(structureSnapshot.flexDirection).toBeUndefined();
    
    // Verify structural properties are included
    expect(structureSnapshot.nodeId).toBeDefined();
    expect(structureSnapshot.type).toBeDefined();
    if (result.text) {
      expect(structureSnapshot.text).toBeDefined();
    }
    if (result.pseudoElements) {
      expect(structureSnapshot.pseudoElements).toBeDefined();
    }
  });
  
  it('should preserve pseudo-element structure', () => {
    const result = preprocessData(structureTestData);
    const structureSnapshot = createStructureSnapshot(result);
    
    if (structureSnapshot.pseudoElements) {
      structureSnapshot.pseudoElements.forEach((pe: any) => {
        expect(pe.type).toMatch(/^PSEUDO_(BEFORE|AFTER)$/);
        expect(pe.content).toBeDefined();
        expect(pe.nodeId).toBeDefined();
      });
    }
  });
});