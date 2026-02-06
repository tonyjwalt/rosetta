import React from 'react';
import { captureFixture } from '../utils/captureFixture.js';

const VisualTestView = () => {
  return (
    <div className="visual-test-container">
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
        <h2>Visual Test Scenarios</h2>
        <p>Comprehensive visual styling scenarios for stable snapshot testing</p>
        <button 
          onClick={() => captureFixture('visual-test', '.visual-test-container')}
          style={{
            padding: '10px 20px',
            backgroundColor: '#ff9800',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold'
          }}
        >
          🎨 Capture Visual Test Fixture
        </button>
      </div>

      {/* Color Scenarios */}
      <section className="test-section" id="color-scenarios">
        <h3>Colors & Backgrounds</h3>
        
        {/* Solid Colors */}
        <div className="color-examples" style={{ marginBottom: '20px' }}>
          <div style={{ padding: '15px', backgroundColor: '#ff5722', color: 'white', marginBottom: '10px' }}>Solid Background #ff5722</div>
          <div style={{ padding: '15px', backgroundColor: 'rgba(33, 150, 243, 0.7)', color: 'white', marginBottom: '10px' }}>RGBA Background</div>
          <div style={{ padding: '15px', backgroundColor: 'hsl(120, 100%, 50%)', color: 'white' }}>HSL Background</div>
        </div>

        {/* Gradients */}
        <div className="gradient-examples" style={{ marginBottom: '20px' }}>
          <div style={{ 
            padding: '15px', 
            background: 'linear-gradient(45deg, #ff9800, #f44336)', 
            color: 'white',
            marginBottom: '10px' 
          }}>Linear Gradient 45deg</div>
          <div style={{ 
            padding: '15px', 
            background: 'radial-gradient(circle, #2196f3, #9c27b0)', 
            color: 'white',
            marginBottom: '10px' 
          }}>Radial Gradient</div>
          <div style={{ 
            padding: '15px', 
            background: 'linear-gradient(to right, #4caf50 0%, #2196f3 50%, #ff9800 100%)', 
            color: 'white' 
          }}>Multi-stop Gradient</div>
        </div>
      </section>

      {/* Typography Scenarios */}
      <section className="test-section" id="typography-scenarios">
        <h3>Typography</h3>
        
        {/* Font Sizes */}
        <div className="font-size-examples" style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '12px', marginBottom: '10px' }}>Small text (12px)</div>
          <div style={{ fontSize: '16px', marginBottom: '10px' }}>Normal text (16px)</div>
          <div style={{ fontSize: '24px', marginBottom: '10px' }}>Large text (24px)</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold' }}>Heading text (32px, bold)</div>
        </div>

        {/* Font Weights */}
        <div className="font-weight-examples" style={{ marginBottom: '20px' }}>
          <div style={{ fontWeight: '300', marginBottom: '10px' }}>Light weight (300)</div>
          <div style={{ fontWeight: '400', marginBottom: '10px' }}>Normal weight (400)</div>
          <div style={{ fontWeight: '600', marginBottom: '10px' }}>Semi-bold weight (600)</div>
          <div style={{ fontWeight: '800' }}>Extra-bold weight (800)</div>
        </div>

        {/* Text Alignment */}
        <div className="text-align-examples" style={{ marginBottom: '20px' }}>
          <div style={{ textAlign: 'left', marginBottom: '10px' }}>Left aligned text</div>
          <div style={{ textAlign: 'center', marginBottom: '10px' }}>Center aligned text</div>
          <div style={{ textAlign: 'right', marginBottom: '10px' }}>Right aligned text</div>
          <div style={{ textAlign: 'justify' }}>Justified text that should wrap and align to both left and right edges when it spans multiple lines</div>
        </div>
      </section>

      {/* Border Scenarios */}
      <section className="test-section" id="border-scenarios">
        <h3>Borders & Outlines</h3>
        
        {/* Border Styles */}
        <div className="border-examples" style={{ marginBottom: '20px' }}>
          <div style={{ 
            padding: '15px', 
            border: '2px solid #2196f3', 
            marginBottom: '10px' 
          }}>Solid Border (2px)</div>
          <div style={{ 
            padding: '15px', 
            border: '3px dashed #ff9800', 
            marginBottom: '10px' 
          }}>Dashed Border (3px)</div>
          <div style={{ 
            padding: '15px', 
            border: '1px dotted #4caf50', 
            marginBottom: '10px' 
          }}>Dotted Border (1px)</div>
          <div style={{ 
            padding: '15px', 
            borderLeft: '5px solid #f44336',
            backgroundColor: '#ffebee'
          }}>Left Border Only (5px)</div>
        </div>

        {/* Border Radius */}
        <div className="border-radius-examples" style={{ marginBottom: '20px' }}>
          <div style={{ 
            padding: '15px', 
            backgroundColor: '#e3f2fd', 
            borderRadius: '4px',
            marginBottom: '10px' 
          }}>Small Radius (4px)</div>
          <div style={{ 
            padding: '15px', 
            backgroundColor: '#f3e5f5', 
            borderRadius: '12px',
            marginBottom: '10px' 
          }}>Medium Radius (12px)</div>
          <div style={{ 
            padding: '15px', 
            backgroundColor: '#e8f5e8', 
            borderRadius: '50px' 
          }}>Large Radius (50px)</div>
        </div>
      </section>

      {/* Shadow Scenarios */}
      <section className="test-section" id="shadow-scenarios">
        <h3>Shadows & Effects</h3>
        
        {/* Box Shadows */}
        <div className="shadow-examples" style={{ marginBottom: '20px' }}>
          <div style={{ 
            padding: '15px', 
            backgroundColor: 'white',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            marginBottom: '15px' 
          }}>Subtle Shadow</div>
          <div style={{ 
            padding: '15px', 
            backgroundColor: 'white',
            boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
            marginBottom: '15px' 
          }}>Medium Shadow</div>
          <div style={{ 
            padding: '15px', 
            backgroundColor: 'white',
            boxShadow: '0 8px 16px rgba(0,0,0,0.3)' 
          }}>Strong Shadow</div>
        </div>

        {/* Text Shadows */}
        <div className="text-shadow-examples" style={{ marginBottom: '20px' }}>
          <div style={{ 
            fontSize: '24px',
            textShadow: '1px 1px 2px rgba(0,0,0,0.3)',
            marginBottom: '10px' 
          }}>Text with Shadow</div>
          <div style={{ 
            fontSize: '24px',
            color: 'white',
            textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
            backgroundColor: '#2196f3',
            padding: '10px' 
          }}>White Text on Blue</div>
        </div>
      </section>

      {/* Opacity & Transforms */}
      <section className="test-section" id="effects-scenarios">
        <h3>Opacity & Transforms</h3>
        
        {/* Opacity */}
        <div className="opacity-examples" style={{ marginBottom: '20px' }}>
          <div style={{ 
            padding: '15px', 
            backgroundColor: '#ff5722',
            color: 'white',
            opacity: '1',
            marginBottom: '10px' 
          }}>Full Opacity (1.0)</div>
          <div style={{ 
            padding: '15px', 
            backgroundColor: '#ff5722',
            color: 'white',
            opacity: '0.7',
            marginBottom: '10px' 
          }}>Partial Opacity (0.7)</div>
          <div style={{ 
            padding: '15px', 
            backgroundColor: '#ff5722',
            color: 'white',
            opacity: '0.3' 
          }}>Low Opacity (0.3)</div>
        </div>

        {/* Transforms */}
        <div className="transform-examples" style={{ marginBottom: '20px' }}>
          <div style={{ 
            padding: '15px', 
            backgroundColor: '#4caf50',
            color: 'white',
            transform: 'rotate(5deg)',
            marginBottom: '15px',
            display: 'inline-block'
          }}>Rotated 5deg</div>
          <div style={{ 
            padding: '15px', 
            backgroundColor: '#2196f3',
            color: 'white',
            transform: 'scale(1.1)',
            marginBottom: '15px',
            display: 'inline-block',
            marginLeft: '20px'
          }}>Scaled 1.1x</div>
        </div>
      </section>
    </div>
  );
};

export default VisualTestView;