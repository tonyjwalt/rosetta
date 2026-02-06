// Capture utility for generating test fixtures from demo views
import { extractStyles } from './extractor.js';

export function captureFixture(fixtureName, containerSelector = null) {
  try {
    // Find the container element
    const container = containerSelector 
      ? document.querySelector(containerSelector)
      : document.querySelector('.layout-test-container, .visual-test-container, .structure-test-container, .button-test-container, .form-test-container');
    
    if (!container) {
      throw new Error('Container element not found');
    }

    // Extract the data using the extractor
    const extractedData = extractStyles(container);
    
    // Create the JSON string
    const jsonData = JSON.stringify(extractedData, null, 2);
    
    // Copy to clipboard
    navigator.clipboard.writeText(jsonData).then(() => {
      console.log(`✅ Captured fixture: ${fixtureName}.json`);
      console.log('📋 JSON data copied to clipboard');
      
      // Show success message to user
      showCaptureSuccess(fixtureName);
    }).catch(err => {
      console.error('Failed to copy to clipboard:', err);
      // Fallback: log the data
      console.log(`Fixture data for ${fixtureName}:`, jsonData);
    });
    
    return extractedData;
  } catch (error) {
    console.error(`Failed to capture fixture ${fixtureName}:`, error);
    showCaptureError(fixtureName, error.message);
    return null;
  }
}

function showCaptureSuccess(fixtureName) {
  // Create a temporary success message
  const message = document.createElement('div');
  message.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #4caf50;
    color: white;
    padding: 12px 20px;
    border-radius: 4px;
    z-index: 10000;
    font-family: system-ui, -apple-system, sans-serif;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  `;
  message.textContent = `✅ Captured ${fixtureName}.json - Check console and clipboard`;
  
  document.body.appendChild(message);
  
  // Remove after 3 seconds
  setTimeout(() => {
    if (message.parentNode) {
      message.parentNode.removeChild(message);
    }
  }, 3000);
}

function showCaptureError(fixtureName, errorMessage) {
  // Create a temporary error message
  const message = document.createElement('div');
  message.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #f44336;
    color: white;
    padding: 12px 20px;
    border-radius: 4px;
    z-index: 10000;
    font-family: system-ui, -apple-system, sans-serif;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  `;
  message.textContent = `❌ Failed to capture ${fixtureName}: ${errorMessage}`;
  
  document.body.appendChild(message);
  
  // Remove after 5 seconds
  setTimeout(() => {
    if (message.parentNode) {
      message.parentNode.removeChild(message);
    }
  }, 5000);
}