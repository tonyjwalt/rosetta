import React from 'react';
import { captureFixture } from '../utils/captureFixture.js';

const LayoutTestView = () => {
  return (
    <div className="layout-test-container">
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
        <h2>Layout Test Scenarios</h2>
        <p>Comprehensive layout scenarios for stable snapshot testing</p>
        <button 
          onClick={() => captureFixture('layout-test', '.layout-test-container')}
          style={{
            padding: '10px 20px',
            backgroundColor: '#2196f3',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold'
          }}
        >
          📸 Capture Layout Test Fixture
        </button>
      </div>

      {/* Flexbox Scenarios */}
      <section className="test-section" id="flexbox-scenarios">
        <h3>Flexbox Layouts</h3>
        
        {/* Basic Flex Row */}
        <div className="flex-row-basic" style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <div style={{ flex: '1', padding: '10px', backgroundColor: '#e3f2fd' }}>Flex Item 1</div>
          <div style={{ flex: '2', padding: '10px', backgroundColor: '#f3e5f5' }}>Flex Item 2 (grow 2)</div>
          <div style={{ width: '100px', padding: '10px', backgroundColor: '#e8f5e8' }}>Fixed 100px</div>
        </div>

        {/* Flex Column */}
        <div className="flex-column-basic" style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
          <div style={{ padding: '10px', backgroundColor: '#fff3e0' }}>Column Item 1</div>
          <div style={{ padding: '10px', backgroundColor: '#fce4ec' }}>Column Item 2</div>
        </div>

        {/* Flex Wrap */}
        <div className="flex-wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', width: '300px', marginBottom: '20px' }}>
          <div style={{ width: '120px', padding: '10px', backgroundColor: '#e1f5fe' }}>Wrap 1</div>
          <div style={{ width: '120px', padding: '10px', backgroundColor: '#e8eaf6' }}>Wrap 2</div>
          <div style={{ width: '120px', padding: '10px', backgroundColor: '#f1f8e9' }}>Wrap 3</div>
        </div>
      </section>

      {/* CSS Grid Scenarios */}
      <section className="test-section" id="grid-scenarios">
        <h3>CSS Grid Layouts</h3>
        
        {/* Basic Grid */}
        <div className="grid-basic" style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr 1fr', 
          gap: '10px', 
          marginBottom: '20px' 
        }}>
          <div style={{ padding: '10px', backgroundColor: '#ffebee' }}>Grid 1</div>
          <div style={{ padding: '10px', backgroundColor: '#f3e5f5' }}>Grid 2</div>
          <div style={{ padding: '10px', backgroundColor: '#e8f5e8' }}>Grid 3</div>
        </div>

        {/* Grid Auto-fit */}
        <div className="grid-auto-fit" style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
          gap: '10px', 
          marginBottom: '20px' 
        }}>
          <div style={{ padding: '10px', backgroundColor: '#e3f2fd' }}>Auto-fit 1</div>
          <div style={{ padding: '10px', backgroundColor: '#fff3e0' }}>Auto-fit 2</div>
          <div style={{ padding: '10px', backgroundColor: '#fce4ec' }}>Auto-fit 3</div>
        </div>

        {/* Grid Areas */}
        <div className="grid-areas" style={{ 
          display: 'grid', 
          gridTemplateColumns: '200px 1fr 100px',
          gridTemplateRows: '60px 1fr 40px',
          gridTemplateAreas: '"header header header" "sidebar content aside" "footer footer footer"',
          gap: '10px', 
          height: '300px',
          marginBottom: '20px' 
        }}>
          <div style={{ gridArea: 'header', padding: '10px', backgroundColor: '#e1f5fe' }}>Header</div>
          <div style={{ gridArea: 'sidebar', padding: '10px', backgroundColor: '#e8eaf6' }}>Sidebar</div>
          <div style={{ gridArea: 'content', padding: '10px', backgroundColor: '#f1f8e9' }}>Content</div>
          <div style={{ gridArea: 'aside', padding: '10px', backgroundColor: '#fff8e1' }}>Aside</div>
          <div style={{ gridArea: 'footer', padding: '10px', backgroundColor: '#fce4ec' }}>Footer</div>
        </div>
      </section>

      {/* Block Layout Scenarios */}
      <section className="test-section" id="block-scenarios">
        <h3>Block Layouts</h3>
        
        {/* Standard Block Flow */}
        <div className="block-flow" style={{ marginBottom: '20px' }}>
          <div style={{ padding: '10px', marginBottom: '10px', backgroundColor: '#ffebee' }}>Block Element 1</div>
          <div style={{ padding: '10px', marginBottom: '10px', backgroundColor: '#f3e5f5' }}>Block Element 2</div>
          <div style={{ padding: '10px', backgroundColor: '#e8f5e8' }}>Block Element 3</div>
        </div>

        {/* Inline-Block */}
        <div className="inline-block-flow" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'inline-block', padding: '10px', margin: '5px', backgroundColor: '#e3f2fd' }}>Inline-Block 1</div>
          <div style={{ display: 'inline-block', padding: '10px', margin: '5px', backgroundColor: '#fff3e0' }}>Inline-Block 2</div>
          <div style={{ display: 'inline-block', padding: '10px', margin: '5px', backgroundColor: '#fce4ec' }}>Inline-Block 3</div>
        </div>
      </section>

      {/* Positioning Scenarios */}
      <section className="test-section" id="positioning-scenarios">
        <h3>Positioning</h3>
        
        {/* Relative Positioning */}
        <div className="relative-container" style={{ position: 'relative', height: '150px', backgroundColor: '#f5f5f5', marginBottom: '20px' }}>
          <div style={{ position: 'absolute', top: '10px', left: '10px', padding: '10px', backgroundColor: '#e1f5fe' }}>Absolute Top-Left</div>
          <div style={{ position: 'absolute', bottom: '10px', right: '10px', padding: '10px', backgroundColor: '#e8eaf6' }}>Absolute Bottom-Right</div>
          <div style={{ position: 'relative', top: '20px', left: '50px', padding: '10px', backgroundColor: '#f1f8e9' }}>Relative Offset</div>
        </div>
      </section>

      {/* Sizing Scenarios */}
      <section className="test-section" id="sizing-scenarios">
        <h3>Sizing Constraints</h3>
        
        {/* Fixed Sizes */}
        <div className="fixed-sizes" style={{ marginBottom: '20px' }}>
          <div style={{ width: '200px', height: '50px', padding: '10px', backgroundColor: '#ffebee', marginBottom: '10px' }}>Fixed 200x50</div>
          <div style={{ minWidth: '150px', maxWidth: '300px', padding: '10px', backgroundColor: '#f3e5f5' }}>Min 150px, Max 300px</div>
        </div>

        {/* Percentage Sizes */}
        <div className="percentage-container" style={{ width: '400px', marginBottom: '20px' }}>
          <div style={{ width: '50%', padding: '10px', backgroundColor: '#e8f5e8', marginBottom: '10px' }}>50% Width</div>
          <div style={{ width: '75%', padding: '10px', backgroundColor: '#e3f2fd' }}>75% Width</div>
        </div>
      </section>
    </div>
  );
};

export default LayoutTestView;