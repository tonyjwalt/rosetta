import React from 'react';
import { captureFixture } from '../utils/captureFixture.js';

const StructureTestView = () => {
  return (
    <div className="structure-test-container">
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
        <h2>Structure Test Scenarios</h2>
        <p>Complex DOM hierarchy scenarios for stable snapshot testing</p>
        <button 
          onClick={() => captureFixture('structure-test', '.structure-test-container')}
          style={{
            padding: '10px 20px',
            backgroundColor: '#4caf50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold'
          }}
        >
          🏠 Capture Structure Test Fixture
        </button>
      </div>

      {/* Nested Structure Scenarios */}
      <section className="test-section" id="nested-structure">
        <h3>Nested DOM Hierarchy</h3>
        
        {/* Deep Nesting */}
        <div className="level-1" style={{ padding: '10px', border: '2px solid #2196f3', marginBottom: '20px' }}>
          <span>Level 1 Container</span>
          <div className="level-2" style={{ padding: '10px', border: '1px solid #4caf50', margin: '10px' }}>
            <span>Level 2 Container</span>
            <div className="level-3" style={{ padding: '10px', border: '1px dashed #ff9800', margin: '10px' }}>
              <span>Level 3 Container</span>
              <div className="level-4" style={{ padding: '10px', backgroundColor: '#f5f5f5', margin: '10px' }}>
                <span>Level 4 Content</span>
                <p>Deeply nested paragraph with <strong>bold text</strong> and <em>italic text</em></p>
              </div>
            </div>
          </div>
        </div>

        {/* Mixed Content Types */}
        <div className="mixed-content" style={{ padding: '15px', border: '1px solid #ccc', marginBottom: '20px' }}>
          <h4>Mixed Content Container</h4>
          <p>This container has various content types:</p>
          <ul>
            <li>List item with <a href="#" style={{ color: '#2196f3' }}>link</a></li>
            <li>List item with <code style={{ backgroundColor: '#f5f5f5', padding: '2px 4px' }}>inline code</code></li>
            <li>List item with <span style={{ backgroundColor: '#ffeb3b', padding: '2px 4px' }}>highlighted text</span></li>
          </ul>
          <blockquote style={{ borderLeft: '4px solid #2196f3', paddingLeft: '15px', margin: '15px 0', fontStyle: 'italic' }}>
            This is a blockquote element with styled content
          </blockquote>
        </div>
      </section>

      {/* Pseudo-element Scenarios */}
      <section className="test-section" id="pseudo-elements">
        <h3>Pseudo-elements & Special Content</h3>
        
        {/* Before/After Content */}
        <div className="pseudo-content" style={{ marginBottom: '20px' }}>
          <div 
            className="before-after-demo"
            style={{ 
              position: 'relative',
              padding: '20px',
              backgroundColor: '#e3f2fd',
              '::before': { content: '"→ "', color: '#2196f3', fontWeight: 'bold' },
              '::after': { content: '" ←"', color: '#2196f3', fontWeight: 'bold' }
            }}
          >
            Content with pseudo-elements (simulated)
          </div>
        </div>

        {/* Form Elements with Labels */}
        <div className="form-structure" style={{ marginBottom: '20px' }}>
          <form style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '4px' }}>
            <div style={{ marginBottom: '15px' }}>
              <label htmlFor="test-input" style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>
                Input Label
              </label>
              <input 
                id="test-input"
                type="text" 
                placeholder="Enter text here"
                style={{ 
                  width: '100%', 
                  padding: '8px 12px', 
                  border: '1px solid #ccc', 
                  borderRadius: '4px' 
                }}
              />
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'flex', alignItems: 'center' }}>
                <input 
                  type="checkbox" 
                  style={{ marginRight: '8px' }}
                />
                <span>Checkbox with label</span>
              </label>
            </div>
            <button 
              type="submit"
              style={{ 
                padding: '10px 20px', 
                backgroundColor: '#2196f3', 
                color: 'white', 
                border: 'none', 
                borderRadius: '4px' 
              }}
            >
              Submit Button
            </button>
          </form>
        </div>
      </section>

      {/* Table Structure */}
      <section className="test-section" id="table-structure">
        <h3>Table Structure</h3>
        
        <table style={{ 
          width: '100%', 
          borderCollapse: 'collapse', 
          marginBottom: '20px',
          border: '1px solid #ddd'
        }}>
          <thead>
            <tr style={{ backgroundColor: '#f5f5f5' }}>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Header 1</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Header 2</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Header 3</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>Row 1, Col 1</td>
              <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>Row 1, Col 2</td>
              <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>Row 1, Col 3</td>
            </tr>
            <tr style={{ backgroundColor: '#fafafa' }}>
              <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>Row 2, Col 1</td>
              <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>Row 2, Col 2</td>
              <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>Row 2, Col 3</td>
            </tr>
            <tr>
              <td style={{ padding: '12px' }}>Row 3, Col 1</td>
              <td style={{ padding: '12px' }}>Row 3, Col 2</td>
              <td style={{ padding: '12px' }}>Row 3, Col 3</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Complex Layout Combinations */}
      <section className="test-section" id="complex-combinations">
        <h3>Complex Layout Combinations</h3>
        
        {/* Card with Multiple Elements */}
        <div className="complex-card" style={{ 
          border: '1px solid #ddd', 
          borderRadius: '8px', 
          overflow: 'hidden',
          marginBottom: '20px'
        }}>
          <div className="card-header" style={{ 
            padding: '16px', 
            backgroundColor: '#2196f3', 
            color: 'white',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h4 style={{ margin: '0' }}>Card Title</h4>
            <span style={{ fontSize: '14px', opacity: '0.8' }}>Badge</span>
          </div>
          <div className="card-body" style={{ padding: '16px' }}>
            <p style={{ marginBottom: '12px' }}>Card content with multiple paragraphs and elements.</p>
            <div className="card-meta" style={{ 
              display: 'flex', 
              gap: '12px', 
              fontSize: '14px', 
              color: '#666',
              marginBottom: '16px'
            }}>
              <span>Author: John Doe</span>
              <span>•</span>
              <span>Date: 2024-01-15</span>
            </div>
            <div className="card-actions" style={{ 
              display: 'flex', 
              gap: '8px', 
              justifyContent: 'flex-end' 
            }}>
              <button style={{ 
                padding: '6px 12px', 
                border: '1px solid #ddd', 
                borderRadius: '4px', 
                backgroundColor: 'white' 
              }}>
                Cancel
              </button>
              <button style={{ 
                padding: '6px 12px', 
                border: 'none', 
                borderRadius: '4px', 
                backgroundColor: '#4caf50', 
                color: 'white' 
              }}>
                Confirm
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Structure */}
        <nav className="complex-nav" style={{ 
          backgroundColor: '#f8f9fa', 
          padding: '12px 0',
          borderTop: '1px solid #dee2e6',
          borderBottom: '1px solid #dee2e6'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '0 16px'
          }}>
            <div className="nav-brand" style={{ fontWeight: 'bold', fontSize: '18px' }}>
              Brand Logo
            </div>
            <ul style={{ 
              display: 'flex', 
              listStyle: 'none', 
              margin: '0', 
              padding: '0', 
              gap: '24px' 
            }}>
              <li><a href="#" style={{ textDecoration: 'none', color: '#495057' }}>Home</a></li>
              <li><a href="#" style={{ textDecoration: 'none', color: '#495057' }}>About</a></li>
              <li><a href="#" style={{ textDecoration: 'none', color: '#495057' }}>Services</a></li>
              <li><a href="#" style={{ textDecoration: 'none', color: '#495057' }}>Contact</a></li>
            </ul>
            <div className="nav-actions">
              <button style={{ 
                padding: '8px 16px', 
                border: '1px solid #2196f3', 
                borderRadius: '4px', 
                backgroundColor: 'white', 
                color: '#2196f3' 
              }}>
                Sign In
              </button>
            </div>
          </div>
        </nav>
      </section>
    </div>
  );
};

export default StructureTestView;