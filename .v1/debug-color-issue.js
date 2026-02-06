// Debug the color validation issue
import { preprocessData } from '../src/preprocessor/index';

const input = {
  type: 'DIV',
  color: '#ff0000',
  backgroundColor: 'rgba(255, 0, 0, 0.5)',
  opacity: 0.8,
  display: 'flex',
  borderStyle: 'dashed',
  borderWidth: 2,
  textAlign: 'center',
  fontWeight: '700'
};

console.log('=== DEBUG COLOR VALIDATION ===');
console.log('Input color:', input.color);

// Add some debugging to the validateColor function
const { validateColor } = require('../src/utils');
console.log('validateColor result:', validateColor(input.color));

const result = preprocessData(input);
console.log('Final result color:', result.color);
console.log('Final result backgroundColor:', result.backgroundColor);