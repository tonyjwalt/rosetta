// Debug script to test color validation
const { preprocessData } = require('./src/preprocessor/index');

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

console.log('Input:', input);
const result = preprocessData(input);
console.log('Result color:', result.color);
console.log('Result backgroundColor:', result.backgroundColor);
console.log('Result display:', result.display);