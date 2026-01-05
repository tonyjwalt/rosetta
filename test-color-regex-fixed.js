// Test the corrected color validation regex
const colorRegex = /^(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\)|transparent|[a-zA-Z]+)$/;

const testColors = [
  '#ff0000',
  '#FF0000', 
  '#f00',
  'rgba(255, 0, 0, 0.5)',
  'rgb(255, 0, 0)',
  'transparent',
  'red',
  'invalid-color'
];

console.log('Testing corrected color validation regex:');
testColors.forEach(color => {
  const isValid = colorRegex.test(color.trim());
  console.log(`${color}: ${isValid ? '✅ VALID' : '❌ INVALID'}`);
});