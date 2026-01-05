import { preprocessData } from '../src/preprocessor/index';
import { createVisualSnapshot } from './utils/snapshot-utils';
import * as fs from 'fs';
import * as path from 'path';

const visualTestData = require('./fixtures/visual-test.json');

describe('Visual Snapshot Tests', () => {
  const snapshotPath = path.join(__dirname, 'snapshots/visual', 'visual-properties.json');
  
  it('should produce consistent visual properties', () => {
    const result = preprocessData(visualTestData);
    const visualSnapshot = createVisualSnapshot(result);
    
    if (process.env.UPDATE_SNAPSHOTS === 'true') {
      fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
      fs.writeFileSync(snapshotPath, JSON.stringify(visualSnapshot, null, 2));
      console.log('Updated visual snapshot at:', snapshotPath);
      expect(visualSnapshot).toBeDefined();
    } else if (fs.existsSync(snapshotPath)) {
      const expectedOutput = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
      expect(visualSnapshot).toEqual(expectedOutput);
    } else {
      fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
      fs.writeFileSync(snapshotPath, JSON.stringify(visualSnapshot, null, 2));
      console.log('Generated initial visual snapshot at:', snapshotPath);
      expect(visualSnapshot).toBeDefined();
    }
  });
  
  it('should capture only visual properties', () => {
    const result = preprocessData(visualTestData);
    const visualSnapshot = createVisualSnapshot(result);
    
    // Verify layout properties are excluded
    expect(visualSnapshot.width).toBeUndefined();
    expect(visualSnapshot.height).toBeUndefined();
    expect(visualSnapshot.flexDirection).toBeUndefined();
    expect(visualSnapshot.gridTemplateColumns).toBeUndefined();
    
    // Verify visual properties are included
    expect(visualSnapshot.nodeId).toBeDefined();
    if (result.backgroundColor) {
      expect(visualSnapshot.backgroundColor).toBeDefined();
    }
  });
});