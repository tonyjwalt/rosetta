import React from 'react';
import { extractElementData } from '../../utils/processor.js';

const ButtonShowcase = () => {
  const handleExtract = (elementId) => {
    const element = document.getElementById(elementId);
    if (element) {
      const data = extractElementData(element);
      console.log(`Extracted data for ${elementId}:`, data);
      // Copy to clipboard for easy testing
      navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      alert('Button data copied to clipboard! Paste it into the Figma plugin.');
    }
  };

  return (
    <div className="showcase-container">
      <h2>Button Components Showcase</h2>
      <p>Testing semantic button recognition, default styling, and accessibility attributes.</p>

      {/* Button Variants */}
      <section className="showcase-section" id="button-variants-section">
        <h3>Button Variants</h3>
        <div className="button-group" id="button-variants">
          <button className="btn btn-primary" id="btn-primary">Primary Button</button>
          <button className="btn btn-secondary" id="btn-secondary">Secondary Button</button>
          <button className="btn btn-outline" id="btn-outline">Outline Button</button>
        </div>
        <button onClick={() => handleExtract('button-variants-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Button Sizes */}
      <section className="showcase-section" id="button-sizes-section">
        <h3>Button Sizes</h3>
        <div className="button-group" id="button-sizes">
          <button className="btn btn-primary btn-small" id="btn-small">Small</button>
          <button className="btn btn-primary btn-medium" id="btn-medium">Medium</button>
          <button className="btn btn-primary btn-large" id="btn-large">Large</button>
        </div>
        <button onClick={() => handleExtract('button-sizes-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Button States */}
      <section className="showcase-section" id="button-states-section">
        <h3>Button States</h3>
        <div className="button-group" id="button-states">
          <button className="btn btn-primary" id="btn-default">Default State</button>
          <button className="btn btn-primary hover" id="btn-hover">Hover State</button>
          <button className="btn btn-primary" disabled id="btn-disabled">Disabled State</button>
        </div>
        <button onClick={() => handleExtract('button-states-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Button Types */}
      <section className="showcase-section" id="button-types-section">
        <h3>Button Types</h3>
        <div className="button-group" id="button-types">
          <button className="btn btn-primary" id="btn-text-only">Text Only</button>
          <button className="btn btn-primary btn-icon-only" id="btn-icon-only" aria-label="Settings">
            ⚙️
          </button>
          <button className="btn btn-primary btn-text-icon" id="btn-text-icon">
            📧 Send Email
          </button>
        </div>
        <button onClick={() => handleExtract('button-types-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Accessibility Features */}
      <section className="showcase-section" id="button-accessibility-section">
        <h3>Accessibility Features</h3>
        <div className="button-group" id="button-accessibility">
          <button 
            className="btn btn-primary" 
            id="btn-aria-label"
            aria-label="Close dialog"
            aria-describedby="close-help"
          >
            ✕
          </button>
          <button 
            className="btn btn-secondary" 
            id="btn-aria-pressed"
            aria-pressed="false"
            role="button"
          >
            Toggle
          </button>
          <button 
            className="btn btn-outline" 
            id="btn-aria-expanded"
            aria-expanded="false"
            aria-controls="dropdown-menu"
          >
            Menu ▼
          </button>
        </div>
        <div id="close-help" className="sr-only">Closes the current dialog</div>
        <button onClick={() => handleExtract('button-accessibility-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Flex Layout Test */}
      <section className="showcase-section" id="button-flex-layout-section">
        <h3>Flex Layout Test</h3>
        <div className="flex-container" id="button-flex-layout">
          <button className="btn btn-primary flex-item">Flex Item 1</button>
          <button className="btn btn-secondary flex-item">Flex Item 2</button>
          <button className="btn btn-outline flex-item">Flex Item 3</button>
        </div>
        <button onClick={() => handleExtract('button-flex-layout-section')} className="extract-btn">
          Extract Section
        </button>
      </section>
    </div>
  );
};

export default ButtonShowcase;