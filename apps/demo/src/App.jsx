import React, { useState } from 'react'
import FeatureSelector from './components/FeatureSelector'
import { TestRunnerComponent } from './components/TestRunner'
import { FEATURE_SETS } from './config/feature-sets'
import { ACTIVE_FEATURE_SET } from './config/current-config'
import { COMPONENT_REGISTRY } from './utils/component-registry'
import './styles.css'

function App() {
  const [currentFeatureSet, setCurrentFeatureSet] = useState(ACTIVE_FEATURE_SET);
  const [showTestRunner, setShowTestRunner] = useState(false);
  
  const extractJSON = () => {
    const demoContainer = document.getElementById('demo-container')
    if (window.extractStyles && demoContainer) {
      const data = window.extractStyles(demoContainer)
      const json = JSON.stringify(data, null, 2)
      
      // Copy to clipboard
      navigator.clipboard.writeText(json).then(() => {
        console.log('✅ JSON copied to clipboard!')
        alert('JSON copied to clipboard! Paste into Figma plugin.')
      }).catch(() => {
        // Fallback: show in console
        console.log('JSON Data:', json)
        alert('JSON logged to console. Copy from DevTools.')
      })
    }
  }

  return (
    <div className="app">
      <header>
        <h1>JSON to Layers - Display Types Demo</h1>
        <p>Showcasing 9 new CSS display types from Phase 1A</p>
        <div className="header-controls">
          <button onClick={extractJSON} className="extract-btn">
            Extract JSON
          </button>
          <button 
            onClick={() => setShowTestRunner(!showTestRunner)} 
            className="test-btn"
          >
            {showTestRunner ? '📋 Manual Mode' : '🧪 Auto Testing'}
          </button>
        </div>
      </header>

      <FeatureSelector onFeatureSetChange={setCurrentFeatureSet} />

      {showTestRunner ? (
        <TestRunnerComponent />
      ) : (
        <>
          <div id="demo-container" className="demo-container">
            {FEATURE_SETS[currentFeatureSet]?.components.map(componentName => {
              const Component = COMPONENT_REGISTRY[componentName];
              return Component ? <Component key={componentName} /> : null;
            })}
          </div>

          <footer>
            <h3>Instructions:</h3>
            <ol>
              <li>Click "Extract JSON" button above</li>
              <li>JSON will be copied to clipboard</li>
              <li>Paste into Figma plugin</li>
              <li>Verify display type behaviors</li>
            </ol>
          </footer>
        </>
      )}
    </div>
  )
}

export default App