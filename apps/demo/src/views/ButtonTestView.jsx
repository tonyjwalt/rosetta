import React from 'react';
import { captureFixture } from '../utils/captureFixture.js';

const ButtonTestView = () => {
  return (
    <div className="button-test-container">
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
        <h2>Button Test Scenarios</h2>
        <p>Comprehensive button scenarios for stable snapshot testing</p>
        <button 
          onClick={() => captureFixture('button-test', '.button-test-container')}
          style={{
            padding: '10px 20px',
            backgroundColor: '#9c27b0',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold'
          }}
        >
          🔘 Capture Button Test Fixture
        </button>
      </div>

      {/* Button Variants */}
      <section className="test-section" id="button-variants">
        <h3>Button Variants</h3>
        
        <div className="button-grid" style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
          gap: '16px',
          marginBottom: '20px' 
        }}>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#2196f3', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}>
            Primary Button
          </button>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#6c757d', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}>
            Secondary Button
          </button>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: 'transparent', 
            color: '#2196f3', 
            border: '2px solid #2196f3', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}>
            Outline Button
          </button>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#4caf50', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}>
            Success Button
          </button>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#f44336', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}>
            Danger Button
          </button>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#ff9800', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}>
            Warning Button
          </button>
        </div>
      </section>

      {/* Button Sizes */}
      <section className="test-section" id="button-sizes">
        <h3>Button Sizes</h3>
        
        <div className="size-examples" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '16px', 
          marginBottom: '20px',
          flexWrap: 'wrap'
        }}>
          <button style={{ 
            padding: '6px 12px', 
            fontSize: '12px',
            backgroundColor: '#2196f3', 
            color: 'white', 
            border: 'none', 
            borderRadius: '3px'
          }}>
            Small
          </button>
          <button style={{ 
            padding: '10px 20px', 
            fontSize: '14px',
            backgroundColor: '#2196f3', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px'
          }}>
            Medium
          </button>
          <button style={{ 
            padding: '14px 28px', 
            fontSize: '16px',
            backgroundColor: '#2196f3', 
            color: 'white', 
            border: 'none', 
            borderRadius: '6px'
          }}>
            Large
          </button>
          <button style={{ 
            padding: '18px 36px', 
            fontSize: '18px',
            backgroundColor: '#2196f3', 
            color: 'white', 
            border: 'none', 
            borderRadius: '8px'
          }}>
            Extra Large
          </button>
        </div>
      </section>

      {/* Button States */}
      <section className="test-section" id="button-states">
        <h3>Button States</h3>
        
        <div className="state-examples" style={{ 
          display: 'flex', 
          gap: '16px', 
          marginBottom: '20px',
          flexWrap: 'wrap'
        }}>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#2196f3', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}>
            Normal State
          </button>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#1976d2', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer',
            transform: 'translateY(-1px)',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}>
            Hover State
          </button>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#1565c0', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer',
            transform: 'translateY(1px)',
            boxShadow: '0 1px 2px rgba(0,0,0,0.2)'
          }}>
            Active State
          </button>
          <button 
            disabled
            style={{ 
              padding: '12px 24px', 
              backgroundColor: '#e0e0e0', 
              color: '#9e9e9e', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'not-allowed'
            }}
          >
            Disabled State
          </button>
        </div>
      </section>

      {/* Icon Buttons */}
      <section className="test-section" id="icon-buttons">
        <h3>Icon Buttons</h3>
        
        <div className="icon-examples" style={{ 
          display: 'flex', 
          gap: '16px', 
          marginBottom: '20px',
          flexWrap: 'wrap'
        }}>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#2196f3', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>📧</span>
            Send Email
          </button>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#4caf50', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>💾</span>
            Save
          </button>
          <button style={{ 
            padding: '12px', 
            backgroundColor: '#f44336', 
            color: 'white', 
            border: 'none', 
            borderRadius: '50%',
            width: '48px',
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span>🗑️</span>
          </button>
          <button style={{ 
            padding: '8px 16px', 
            backgroundColor: 'transparent', 
            color: '#666', 
            border: '1px solid #ddd', 
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            Download
            <span>⬇️</span>
          </button>
        </div>
      </section>

      {/* Button Groups */}
      <section className="test-section" id="button-groups">
        <h3>Button Groups</h3>
        
        {/* Horizontal Button Group */}
        <div className="button-group-horizontal" style={{ 
          display: 'flex', 
          marginBottom: '16px' 
        }}>
          <button style={{ 
            padding: '10px 16px', 
            backgroundColor: '#2196f3', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px 0 0 4px'
          }}>
            Left
          </button>
          <button style={{ 
            padding: '10px 16px', 
            backgroundColor: '#1976d2', 
            color: 'white', 
            border: 'none', 
            borderRadius: '0'
          }}>
            Center
          </button>
          <button style={{ 
            padding: '10px 16px', 
            backgroundColor: '#2196f3', 
            color: 'white', 
            border: 'none', 
            borderRadius: '0 4px 4px 0'
          }}>
            Right
          </button>
        </div>

        {/* Vertical Button Group */}
        <div className="button-group-vertical" style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          width: 'fit-content',
          marginBottom: '20px' 
        }}>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#4caf50', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px 4px 0 0'
          }}>
            Top
          </button>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#388e3c', 
            color: 'white', 
            border: 'none', 
            borderRadius: '0'
          }}>
            Middle
          </button>
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#4caf50', 
            color: 'white', 
            border: 'none', 
            borderRadius: '0 0 4px 4px'
          }}>
            Bottom
          </button>
        </div>
      </section>

      {/* Special Button Types */}
      <section className="test-section" id="special-buttons">
        <h3>Special Button Types</h3>
        
        <div className="special-examples" style={{ 
          display: 'flex', 
          gap: '16px', 
          marginBottom: '20px',
          flexWrap: 'wrap'
        }}>
          {/* Loading Button */}
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#2196f3', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{ 
              width: '16px', 
              height: '16px', 
              border: '2px solid transparent',
              borderTop: '2px solid white',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></span>
            Loading...
          </button>

          {/* Toggle Button */}
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#ff9800', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            position: 'relative'
          }}>
            Toggle: ON
          </button>

          {/* Badge Button */}
          <button style={{ 
            padding: '12px 24px', 
            backgroundColor: '#6c757d', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            position: 'relative'
          }}>
            Messages
            <span style={{ 
              position: 'absolute',
              top: '-8px',
              right: '-8px',
              backgroundColor: '#f44336',
              color: 'white',
              borderRadius: '50%',
              width: '20px',
              height: '20px',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              3
            </span>
          </button>
        </div>
      </section>
    </div>
  );
};

export default ButtonTestView;