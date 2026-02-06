import React from 'react';
import { extractElementData } from '../../utils/processor.js';

const FlexShowcase = () => {
  const handleExtract = (elementId) => {
    const element = document.getElementById(elementId);
    if (element) {
      const data = extractElementData(element);
      console.log(`Extracted data for ${elementId}:`, data);
      navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      alert('Flex data copied to clipboard! Paste it into the Figma plugin.');
    }
  };

  return (
    <div className="showcase-container">
      <h2>Flex Layout Showcase</h2>
      <p>Testing flex containers, item sizing, alignment, and positioning algorithms.</p>

      {/* Basic Flex Containers */}
      <section className="showcase-section" id="flex-basic-containers">
        <h3>Basic Flex Containers</h3>
        <div className="flex-demo-row" id="flex-basic-row">
          <div className="flex-item-demo">Item 1</div>
          <div className="flex-item-demo">Item 2</div>
          <div className="flex-item-demo">Item 3</div>
        </div>
        <div className="flex-demo-column" id="flex-basic-column">
          <div className="flex-item-demo">Item A</div>
          <div className="flex-item-demo">Item B</div>
          <div className="flex-item-demo">Item C</div>
        </div>
        <button onClick={() => handleExtract('flex-basic-containers')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Flex Grow/Shrink/Basis */}
      <section className="showcase-section" id="flex-item-sizing">
        <h3>Flex Item Sizing</h3>
        <div className="flex-demo-row" id="flex-sizing">
          <div className="flex-item-grow-1">Grow 1</div>
          <div className="flex-item-grow-2">Grow 2</div>
          <div className="flex-item-fixed">Fixed 100px</div>
          <div className="flex-item-shrink">Shrinkable Content</div>
        </div>
        <button onClick={() => handleExtract('flex-item-sizing')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Justify Content */}
      <section className="showcase-section" id="flex-justify-content">
        <h3>Justify Content Alignment</h3>
        <div className="flex-demo-justify-center" id="flex-justify-center">
          <div className="flex-item-demo">Center 1</div>
          <div className="flex-item-demo">Center 2</div>
        </div>
        <div className="flex-demo-justify-between" id="flex-justify-between">
          <div className="flex-item-demo">Start</div>
          <div className="flex-item-demo">Middle</div>
          <div className="flex-item-demo">End</div>
        </div>
        <div className="flex-demo-justify-around" id="flex-justify-around">
          <div className="flex-item-demo">Around 1</div>
          <div className="flex-item-demo">Around 2</div>
        </div>
        <button onClick={() => handleExtract('flex-justify-content')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Align Items */}
      <section className="showcase-section" id="flex-align-items">
        <h3>Align Items</h3>
        <div className="flex-demo-align-center" id="flex-align-center">
          <div className="flex-item-tall">Tall Item</div>
          <div className="flex-item-demo">Normal</div>
          <div className="flex-item-short">Short</div>
        </div>
        <div className="flex-demo-align-stretch" id="flex-align-stretch">
          <div className="flex-item-demo">Stretch 1</div>
          <div className="flex-item-demo">Stretch 2</div>
        </div>
        <button onClick={() => handleExtract('flex-align-items')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Flex Wrap */}
      <section className="showcase-section" id="flex-wrap-section">
        <h3>Flex Wrap</h3>
        <div className="flex-demo-wrap" id="flex-wrap">
          <div className="flex-item-wrap">Wrap Item 1</div>
          <div className="flex-item-wrap">Wrap Item 2</div>
          <div className="flex-item-wrap">Wrap Item 3</div>
          <div className="flex-item-wrap">Wrap Item 4</div>
          <div className="flex-item-wrap">Wrap Item 5</div>
        </div>
        <button onClick={() => handleExtract('flex-wrap-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Nested Flex */}
      <section className="showcase-section" id="flex-nested-section">
        <h3>Nested Flex Containers</h3>
        <div className="flex-demo-nested-outer" id="flex-nested">
          <div className="flex-item-demo">Outer Item 1</div>
          <div className="flex-demo-nested-inner">
            <div className="flex-item-small">Inner 1</div>
            <div className="flex-item-small">Inner 2</div>
          </div>
          <div className="flex-item-demo">Outer Item 3</div>
        </div>
        <button onClick={() => handleExtract('flex-nested-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Real-World Patterns */}
      <section className="showcase-section" id="flex-real-world-patterns">
        <h3>Real-World Patterns</h3>
        
        {/* Card Layout */}
        <div className="flex-card-container" id="flex-card-layout">
          <div className="flex-card">
            <div className="card-header">Card Title</div>
            <div className="card-content">Card content that can vary in length</div>
            <div className="card-footer">
              <button className="btn btn-primary btn-small">Action</button>
            </div>
          </div>
          <div className="flex-card">
            <div className="card-header">Another Card</div>
            <div className="card-content">Different content length here with more text</div>
            <div className="card-footer">
              <button className="btn btn-secondary btn-small">Action</button>
            </div>
          </div>
        </div>

        {/* Navbar Pattern */}
        <nav className="flex-navbar" id="flex-navbar">
          <div className="navbar-brand">Brand</div>
          <div className="navbar-nav">
            <a href="#" className="nav-link">Home</a>
            <a href="#" className="nav-link">About</a>
            <a href="#" className="nav-link">Contact</a>
          </div>
          <div className="navbar-actions">
            <button className="btn btn-outline btn-small">Login</button>
          </div>
        </nav>

        <button onClick={() => handleExtract('flex-real-world-patterns')} className="extract-btn">
          Extract Section
        </button>
      </section>
    </div>
  );
};

export default FlexShowcase;