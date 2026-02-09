import { preprocessData } from '../src/preprocessor/index';
import { createLayoutSnapshot } from './utils/snapshot-utils';
import * as fs from 'fs';
import * as path from 'path';

const layoutTestData = require('./fixtures/layout-test.json');

describe('Layout Snapshot Tests', () => {
  const snapshotPath = path.join(__dirname, 'snapshots/layout', 'layout-properties.json');
  
  it('should produce consistent layout properties', () => {
    const result = preprocessData(layoutTestData);
    const layoutSnapshot = createLayoutSnapshot(result);
    
    if (process.env.UPDATE_SNAPSHOTS === 'true') {
      fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
      fs.writeFileSync(snapshotPath, JSON.stringify(layoutSnapshot, null, 2));
      console.log('Updated layout snapshot at:', snapshotPath);
      expect(layoutSnapshot).toBeDefined();
    } else if (fs.existsSync(snapshotPath)) {
      const expectedOutput = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
      expect(layoutSnapshot).toEqual(expectedOutput);
    } else {
      fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
      fs.writeFileSync(snapshotPath, JSON.stringify(layoutSnapshot, null, 2));
      console.log('Generated initial layout snapshot at:', snapshotPath);
      expect(layoutSnapshot).toBeDefined();
    }
  });
  
  it('should normalize positioning coordinates', () => {
    const result = preprocessData(layoutTestData);
    const layoutSnapshot = createLayoutSnapshot(result);
    
    // Verify x/y are normalized to 0
    expect(layoutSnapshot.x).toBe(0);
    expect(layoutSnapshot.y).toBe(0);
    
    // Verify children also have normalized coordinates
    if (layoutSnapshot.children) {
      layoutSnapshot.children.forEach((child: any) => {
        expect(child.x).toBe(0);
        expect(child.y).toBe(0);
      });
    }
  });
});