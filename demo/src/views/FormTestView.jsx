import React from 'react';
import { captureFixture } from '../utils/captureFixture.js';

const FormTestView = () => {
  return (
    <div className="form-test-container">
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
        <h2>Form Test Scenarios</h2>
        <p>Comprehensive form element scenarios for stable snapshot testing</p>
        <button 
          onClick={() => captureFixture('form-test', '.form-test-container')}
          style={{
            padding: '10px 20px',
            backgroundColor: '#795548',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 'bold'
          }}
        >
          📋 Capture Form Test Fixture
        </button>
      </div>

      {/* Input Field Scenarios */}
      <section className="test-section" id="input-scenarios">
        <h3>Input Fields</h3>
        
        <div className="input-examples" style={{ marginBottom: '20px' }}>
          {/* Text Input */}
          <div style={{ marginBottom: '16px' }}>
            <label htmlFor="text-input" style={{ 
              display: 'block', 
              marginBottom: '6px', 
              fontWeight: '600',
              color: '#333'
            }}>
              Text Input
            </label>
            <input 
              id="text-input"
              type="text" 
              placeholder="Enter your name"
              style={{ 
                width: '100%', 
                padding: '10px 12px', 
                border: '1px solid #ddd', 
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Email Input */}
          <div style={{ marginBottom: '16px' }}>
            <label htmlFor="email-input" style={{ 
              display: 'block', 
              marginBottom: '6px', 
              fontWeight: '600',
              color: '#333'
            }}>
              Email Input
            </label>
            <input 
              id="email-input"
              type="email" 
              placeholder="your.email@example.com"
              style={{ 
                width: '100%', 
                padding: '10px 12px', 
                border: '1px solid #ddd', 
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Password Input */}
          <div style={{ marginBottom: '16px' }}>
            <label htmlFor="password-input" style={{ 
              display: 'block', 
              marginBottom: '6px', 
              fontWeight: '600',
              color: '#333'
            }}>
              Password Input
            </label>
            <input 
              id="password-input"
              type="password" 
              placeholder="Enter password"
              style={{ 
                width: '100%', 
                padding: '10px 12px', 
                border: '1px solid #ddd', 
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Number Input */}
          <div style={{ marginBottom: '16px' }}>
            <label htmlFor="number-input" style={{ 
              display: 'block', 
              marginBottom: '6px', 
              fontWeight: '600',
              color: '#333'
            }}>
              Number Input
            </label>
            <input 
              id="number-input"
              type="number" 
              placeholder="0"
              min="0"
              max="100"
              style={{ 
                width: '100%', 
                padding: '10px 12px', 
                border: '1px solid #ddd', 
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>
        </div>
      </section>

      {/* Textarea Scenarios */}
      <section className="test-section" id="textarea-scenarios">
        <h3>Textarea Elements</h3>
        
        <div className="textarea-examples" style={{ marginBottom: '20px' }}>
          <div style={{ marginBottom: '16px' }}>
            <label htmlFor="message-textarea" style={{ 
              display: 'block', 
              marginBottom: '6px', 
              fontWeight: '600',
              color: '#333'
            }}>
              Message
            </label>
            <textarea 
              id="message-textarea"
              placeholder="Enter your message here..."
              rows="4"
              style={{ 
                width: '100%', 
                padding: '10px 12px', 
                border: '1px solid #ddd', 
                borderRadius: '4px',
                fontSize: '14px',
                resize: 'vertical'
              }}
            />
          </div>
        </div>
      </section>

      {/* Select Scenarios */}
      <section className="test-section" id="select-scenarios">
        <h3>Select Elements</h3>
        
        <div className="select-examples" style={{ marginBottom: '20px' }}>
          {/* Single Select */}
          <div style={{ marginBottom: '16px' }}>
            <label htmlFor="country-select" style={{ 
              display: 'block', 
              marginBottom: '6px', 
              fontWeight: '600',
              color: '#333'
            }}>
              Country
            </label>
            <select 
              id="country-select"
              style={{ 
                width: '100%', 
                padding: '10px 12px', 
                border: '1px solid #ddd', 
                borderRadius: '4px',
                fontSize: '14px',
                backgroundColor: 'white'
              }}
            >
              <option value="">Select a country</option>
              <option value="us">United States</option>
              <option value="ca">Canada</option>
              <option value="uk">United Kingdom</option>
              <option value="de">Germany</option>
              <option value="fr">France</option>
            </select>
          </div>

          {/* Multiple Select */}
          <div style={{ marginBottom: '16px' }}>
            <label htmlFor="skills-select" style={{ 
              display: 'block', 
              marginBottom: '6px', 
              fontWeight: '600',
              color: '#333'
            }}>
              Skills (Multiple)
            </label>
            <select 
              id="skills-select"
              multiple
              size="4"
              style={{ 
                width: '100%', 
                padding: '8px', 
                border: '1px solid #ddd', 
                borderRadius: '4px',
                fontSize: '14px'
              }}
            >
              <option value="js">JavaScript</option>
              <option value="py">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="go">Go</option>
            </select>
          </div>
        </div>
      </section>

      {/* Checkbox & Radio Scenarios */}
      <section className="test-section" id="checkbox-radio-scenarios">
        <h3>Checkboxes & Radio Buttons</h3>
        
        <div className="checkbox-radio-examples" style={{ marginBottom: '20px' }}>
          {/* Checkboxes */}
          <fieldset style={{ 
            border: '1px solid #ddd', 
            borderRadius: '4px', 
            padding: '16px',
            marginBottom: '20px'
          }}>
            <legend style={{ fontWeight: '600', color: '#333' }}>Interests (Checkboxes)</legend>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input type="checkbox" style={{ marginRight: '8px' }} />
                <span>Web Development</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input type="checkbox" style={{ marginRight: '8px' }} />
                <span>Mobile Development</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input type="checkbox" style={{ marginRight: '8px' }} />
                <span>Data Science</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input type="checkbox" style={{ marginRight: '8px' }} />
                <span>Machine Learning</span>
              </label>
            </div>
          </fieldset>

          {/* Radio Buttons */}
          <fieldset style={{ 
            border: '1px solid #ddd', 
            borderRadius: '4px', 
            padding: '16px',
            marginBottom: '20px'
          }}>
            <legend style={{ fontWeight: '600', color: '#333' }}>Experience Level (Radio)</legend>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input type="radio" name="experience" value="beginner" style={{ marginRight: '8px' }} />
                <span>Beginner (0-1 years)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input type="radio" name="experience" value="intermediate" style={{ marginRight: '8px' }} />
                <span>Intermediate (2-5 years)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input type="radio" name="experience" value="advanced" style={{ marginRight: '8px' }} />
                <span>Advanced (5+ years)</span>
              </label>
            </div>
          </fieldset>
        </div>
      </section>

      {/* Form Layout Scenarios */}
      <section className="test-section" id="form-layout-scenarios">
        <h3>Form Layouts</h3>
        
        {/* Horizontal Form */}
        <form className="horizontal-form" style={{ 
          border: '1px solid #ddd', 
          borderRadius: '8px', 
          padding: '20px',
          marginBottom: '20px'
        }}>
          <h4 style={{ marginTop: '0', marginBottom: '16px' }}>Horizontal Form Layout</h4>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: '16px',
            marginBottom: '16px'
          }}>
            <div>
              <label htmlFor="first-name" style={{ 
                display: 'block', 
                marginBottom: '6px', 
                fontWeight: '600'
              }}>
                First Name
              </label>
              <input 
                id="first-name"
                type="text" 
                style={{ 
                  width: '100%', 
                  padding: '8px 12px', 
                  border: '1px solid #ddd', 
                  borderRadius: '4px'
                }}
              />
            </div>
            <div>
              <label htmlFor="last-name" style={{ 
                display: 'block', 
                marginBottom: '6px', 
                fontWeight: '600'
              }}>
                Last Name
              </label>
              <input 
                id="last-name"
                type="text" 
                style={{ 
                  width: '100%', 
                  padding: '8px 12px', 
                  border: '1px solid #ddd', 
                  borderRadius: '4px'
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label htmlFor="full-email" style={{ 
              display: 'block', 
              marginBottom: '6px', 
              fontWeight: '600'
            }}>
              Email Address
            </label>
            <input 
              id="full-email"
              type="email" 
              style={{ 
                width: '100%', 
                padding: '8px 12px', 
                border: '1px solid #ddd', 
                borderRadius: '4px'
              }}
            />
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center' 
          }}>
            <label style={{ display: 'flex', alignItems: 'center' }}>
              <input type="checkbox" style={{ marginRight: '8px' }} />
              <span>Subscribe to newsletter</span>
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                type="button"
                style={{ 
                  padding: '8px 16px', 
                  border: '1px solid #ddd', 
                  borderRadius: '4px', 
                  backgroundColor: 'white',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button 
                type="submit"
                style={{ 
                  padding: '8px 16px', 
                  border: 'none', 
                  borderRadius: '4px', 
                  backgroundColor: '#2196f3',
                  color: 'white',
                  cursor: 'pointer'
                }}
              >
                Submit
              </button>
            </div>
          </div>
        </form>

        {/* Inline Form */}
        <form className="inline-form" style={{ 
          border: '1px solid #ddd', 
          borderRadius: '8px', 
          padding: '20px'
        }}>
          <h4 style={{ marginTop: '0', marginBottom: '16px' }}>Inline Form Layout</h4>
          
          <div style={{ 
            display: 'flex', 
            gap: '12px', 
            alignItems: 'end',
            flexWrap: 'wrap'
          }}>
            <div style={{ flex: '1', minWidth: '200px' }}>
              <label htmlFor="search-input" style={{ 
                display: 'block', 
                marginBottom: '6px', 
                fontWeight: '600'
              }}>
                Search
              </label>
              <input 
                id="search-input"
                type="text" 
                placeholder="Enter search term"
                style={{ 
                  width: '100%', 
                  padding: '8px 12px', 
                  border: '1px solid #ddd', 
                  borderRadius: '4px'
                }}
              />
            </div>
            <div>
              <label htmlFor="category-select" style={{ 
                display: 'block', 
                marginBottom: '6px', 
                fontWeight: '600'
              }}>
                Category
              </label>
              <select 
                id="category-select"
                style={{ 
                  padding: '8px 12px', 
                  border: '1px solid #ddd', 
                  borderRadius: '4px',
                  backgroundColor: 'white'
                }}
              >
                <option>All</option>
                <option>Products</option>
                <option>Services</option>
                <option>Support</option>
              </select>
            </div>
            <button 
              type="submit"
              style={{ 
                padding: '8px 16px', 
                border: 'none', 
                borderRadius: '4px', 
                backgroundColor: '#4caf50',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              Search
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default FormTestView;