import { preprocessData } from '../src/preprocessor/index';
import * as fs from 'fs';
import * as path from 'path';

const sampleInput = require('../extractor/sample-capture.json');

describe('Preprocessor Snapshot Tests', () => {
  const snapshotPath = path.join(__dirname, 'snapshots', 'preprocessed-output.json');
  
  it('should produce consistent preprocessed output', () => {
    const result = preprocessData(sampleInput);
    
    if (process.env.UPDATE_SNAPSHOTS === 'true') {
      // Always update when explicitly requested
      fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
      fs.writeFileSync(snapshotPath, JSON.stringify(result, null, 2));
      console.log('Updated snapshot at:', snapshotPath);
      expect(result).toBeDefined();
    } else if (fs.existsSync(snapshotPath)) {
      // Normal comparison
      const expectedOutput = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
      expect(result).toEqual(expectedOutput);
    } else {
      // Generate initial snapshot
      fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
      fs.writeFileSync(snapshotPath, JSON.stringify(result, null, 2));
      console.log('Generated initial snapshot at:', snapshotPath);
      expect(result).toBeDefined();
    }
  });
});