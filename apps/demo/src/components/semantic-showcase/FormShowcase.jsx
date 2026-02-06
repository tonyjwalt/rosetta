import React from 'react';
import { extractElementData } from '../../utils/processor.js';

const FormShowcase = () => {
  const handleExtract = (elementId) => {
    const element = document.getElementById(elementId);
    if (element) {
      const data = extractElementData(element);
      console.log(`Extracted data for ${elementId}:`, data);
      navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      alert('Form data copied to clipboard! Paste it into the Figma plugin.');
    }
  };

  return (
    <div className="showcase-container">
      <h2>Form Components Showcase</h2>
      <p>Testing semantic form elements, accessibility relationships, and form validation states.</p>

      {/* Basic Input Fields */}
      <section className="showcase-section" id="input-fields-section">
        <h3>Input Fields</h3>
        <div className="form-group" id="input-fields">
          <div className="field-group">
            <label htmlFor="text-input">Full Name</label>
            <input type="text" id="text-input" name="fullName" placeholder="Enter your full name" />
          </div>
          <div className="field-group">
            <label htmlFor="email-input">Email Address</label>
            <input type="email" id="email-input" name="email" placeholder="user@example.com" required />
          </div>
          <div className="field-group">
            <label htmlFor="password-input">Password</label>
            <input type="password" id="password-input" name="password" required />
          </div>
        </div>
        <button onClick={() => handleExtract('input-fields-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Form Controls */}
      <section className="showcase-section" id="form-controls-section">
        <h3>Form Controls</h3>
        <div className="form-group" id="form-controls">
          <fieldset className="checkbox-group">
            <legend>Preferences</legend>
            <div className="field-group">
              <input type="checkbox" id="newsletter" name="preferences" value="newsletter" />
              <label htmlFor="newsletter">Subscribe to newsletter</label>
            </div>
            <div className="field-group">
              <input type="checkbox" id="notifications" name="preferences" value="notifications" />
              <label htmlFor="notifications">Email notifications</label>
            </div>
          </fieldset>
          
          <fieldset className="radio-group">
            <legend>Account Type</legend>
            <div className="field-group">
              <input type="radio" id="personal" name="accountType" value="personal" />
              <label htmlFor="personal">Personal</label>
            </div>
            <div className="field-group">
              <input type="radio" id="business" name="accountType" value="business" />
              <label htmlFor="business">Business</label>
            </div>
          </fieldset>

          <div className="field-group">
            <label htmlFor="country-select">Country</label>
            <select id="country-select" name="country">
              <option value="">Select a country</option>
              <option value="us">United States</option>
              <option value="ca">Canada</option>
              <option value="uk">United Kingdom</option>
            </select>
          </div>
        </div>
        <button onClick={() => handleExtract('form-controls-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Form Validation States */}
      <section className="showcase-section" id="validation-states-section">
        <h3>Validation States</h3>
        <div className="form-group" id="validation-states">
          <div className="field-group field-success">
            <label htmlFor="valid-input">Valid Field</label>
            <input 
              type="text" 
              id="valid-input" 
              name="validField" 
              defaultValue="Valid input"
              aria-describedby="valid-help"
            />
            <div id="valid-help" className="field-help success">✓ This field is valid</div>
          </div>
          
          <div className="field-group field-error">
            <label htmlFor="error-input">Required Field *</label>
            <input 
              type="email" 
              id="error-input" 
              name="errorField" 
              aria-describedby="error-help"
              aria-invalid="true"
              required
            />
            <div id="error-help" className="field-help error">✗ Please enter a valid email address</div>
          </div>
          
          <div className="field-group field-warning">
            <label htmlFor="warning-input">Password Strength</label>
            <input 
              type="password" 
              id="warning-input" 
              name="warningField"
              aria-describedby="warning-help"
            />
            <div id="warning-help" className="field-help warning">⚠ Password should be at least 8 characters</div>
          </div>
        </div>
        <button onClick={() => handleExtract('validation-states-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Form Actions */}
      <section className="showcase-section" id="form-actions-section">
        <h3>Form Actions</h3>
        <div className="form-actions" id="form-actions">
          <button type="submit" className="btn btn-primary">Submit Form</button>
          <button type="reset" className="btn btn-secondary">Reset</button>
          <button type="button" className="btn btn-outline">Cancel</button>
        </div>
        <button onClick={() => handleExtract('form-actions-section')} className="extract-btn">
          Extract Section
        </button>
      </section>

      {/* Complete Form Example */}
      <section className="showcase-section" id="complete-form-section">
        <h3>Complete Form</h3>
        <form className="complete-form" id="complete-form">
          <fieldset>
            <legend>User Registration</legend>
            
            <div className="form-row">
              <div className="field-group">
                <label htmlFor="reg-firstname">First Name *</label>
                <input type="text" id="reg-firstname" name="firstName" required />
              </div>
              <div className="field-group">
                <label htmlFor="reg-lastname">Last Name *</label>
                <input type="text" id="reg-lastname" name="lastName" required />
              </div>
            </div>
            
            <div className="field-group">
              <label htmlFor="reg-email">Email Address *</label>
              <input type="email" id="reg-email" name="email" required />
            </div>
            
            <div className="field-group">
              <label htmlFor="reg-bio">Bio</label>
              <textarea id="reg-bio" name="bio" rows="3" placeholder="Tell us about yourself"></textarea>
            </div>
            
            <div className="field-group">
              <input type="checkbox" id="reg-terms" name="terms" required />
              <label htmlFor="reg-terms">I agree to the terms and conditions *</label>
            </div>
            
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">Create Account</button>
              <button type="button" className="btn btn-outline">Cancel</button>
            </div>
          </fieldset>
        </form>
        <button onClick={() => handleExtract('complete-form-section')} className="extract-btn">
          Extract Section
        </button>
      </section>
    </div>
  );
};

export default FormShowcase;