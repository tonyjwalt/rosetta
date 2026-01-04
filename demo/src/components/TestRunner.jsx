import React, { useState, useEffect } from 'react';
import { TestRunner } from '../utils/test-runner.js';
import { getCurrentConfig } from '../config/current-config.js';
import { loadPluginModules } from '../utils/processor.js';

export function TestRunnerComponent() {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [pluginMode, setPluginMode] = useState(null);

  // Check plugin mode on component mount
  useEffect(() => {
    const checkPluginMode = async () => {
      try {
        const modules = await loadPluginModules();
        setPluginMode(modules.isReal ? 'real' : 'mock');
      } catch (err) {
        setPluginMode('error');
      }
    };
    checkPluginMode();
  }, []);

  const runTests = async () => {
    setIsRunning(true);
    setError(null);
    setResults(null);

    try {
      const testRunner = new TestRunner();
      const config = getCurrentConfig();
      const testResults = await testRunner.runFeatureSet(config.id);
      
      setResults(testResults);
      testRunner.destroy();
    } catch (err) {
      setError(err.message || 'Testing failed');
    } finally {
      setIsRunning(false);
    }
  };

  const runSingleTest = async (componentName) => {
    setIsRunning(true);
    setError(null);

    try {
      const testRunner = new TestRunner();
      const result = await testRunner.testComponent(componentName);
      
      setResults({
        featureSetId: 'single-test',
        totalComponents: 1,
        passed: result.success ? 1 : 0,
        failed: result.success ? 0 : 1,
        componentResults: [result]
      });
      
      testRunner.destroy();
    } catch (err) {
      setError(err.message || 'Single test failed');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="test-runner">
      <div className="test-runner-header">
        <h3>🧪 Automated E2E Testing</h3>
        <p>Test components through the full HTML → JSON → Processing pipeline</p>
        
        {/* Plugin Mode Indicator */}
        <div className={`plugin-mode-indicator ${pluginMode}`}>
          {pluginMode === 'real' && '🔗 Real Plugin Mode'}
          {pluginMode === 'mock' && '🎭 Mock Plugin Mode'}
          {pluginMode === 'error' && '⚠️ Plugin Error'}
          {pluginMode === null && '⏳ Checking Plugin...'}
        </div>
      </div>

      <div className="test-runner-controls">
        <button 
          onClick={runTests} 
          disabled={isRunning}
          className="btn btn-primary"
        >
          {isRunning ? '⏳ Running Tests...' : '▶️ Run All Tests'}
        </button>
        
        <div className="single-test-controls">
          <span>Quick Tests: </span>
          {['TableDemo', 'FlexDemo', 'GridDemo', 'BlockDemo'].map(name => (
            <button
              key={name}
              onClick={() => runSingleTest(name)}
              disabled={isRunning}
              className="btn btn-secondary btn-sm"
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="test-error">
          <h4>❌ Error</h4>
          <p>{error}</p>
        </div>
      )}

      {results && (
        <div className="test-results">
          <div className="results-summary">
            <h4>📊 Test Results</h4>
            <div className="summary-stats">
              <span className="stat">
                ✅ Passed: <strong>{results.passed}</strong>
              </span>
              <span className="stat">
                ❌ Failed: <strong>{results.failed}</strong>
              </span>
              <span className="stat">
                📈 Success Rate: <strong>{Math.round((results.passed / results.totalComponents) * 100)}%</strong>
              </span>
            </div>
          </div>

          <div className="component-results">
            {results.componentResults.map((result, index) => (
              <div key={index} className={`component-result ${result.success ? 'success' : 'failure'}`}>
                <div className="result-header">
                  <span className="component-name">{result.componentName}</span>
                  <span className={`status ${result.success ? 'success' : 'failure'}`}>
                    {result.success ? '✅ PASS' : '❌ FAIL'}
                  </span>
                </div>
                
                {result.error && (
                  <div className="error-details">
                    <strong>Error:</strong> {result.error}
                  </div>
                )}
                
                {result.validations && (
                  <div className="validation-details">
                    <div className="validation-grid">
                      <div className={`validation ${result.validations.pipelineSuccess ? 'pass' : 'fail'}`}>
                        Pipeline: {result.validations.pipelineSuccess ? '✅' : '❌'}
                      </div>
                      <div className={`validation ${result.validations.cssMapping ? 'pass' : 'fail'}`}>
                        CSS Mapping: {result.validations.cssMapping ? '✅' : '❌'}
                      </div>
                      <div className={`validation ${result.validations.layoutMode ? 'pass' : 'fail'}`}>
                        Layout Mode: {result.validations.layoutMode ? '✅' : '❌'}
                      </div>
                      <div className={`validation ${result.validations.nodeCount ? 'pass' : 'fail'}`}>
                        Node Count: {result.validations.nodeCount ? '✅' : '❌'}
                      </div>
                    </div>
                  </div>
                )}
                
                {result.processedData && (
                  <details className="processed-data">
                    <summary>📋 Processed Data</summary>
                    <pre>{JSON.stringify(result.processedData, null, 2)}</pre>
                  </details>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .test-runner {
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 20px;
          margin: 20px 0;
          background: #f9f9f9;
        }
        
        .test-runner-header h3 {
          margin: 0 0 8px 0;
          color: #333;
        }
        
        .test-runner-header p {
          margin: 0 0 8px 0;
          color: #666;
          font-size: 14px;
        }
        
        .plugin-mode-indicator {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
          margin-bottom: 16px;
        }
        
        .plugin-mode-indicator.real {
          background: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }
        
        .plugin-mode-indicator.mock {
          background: #fff3cd;
          color: #856404;
          border: 1px solid #ffeaa7;
        }
        
        .plugin-mode-indicator.error {
          background: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }
        
        .test-runner-controls {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 20px;
        }
        
        .single-test-controls {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        
        .btn {
          padding: 8px 16px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
        }
        
        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .btn-primary {
          background: #007bff;
          color: white;
        }
        
        .btn-secondary {
          background: #6c757d;
          color: white;
        }
        
        .btn-sm {
          padding: 4px 8px;
          font-size: 12px;
        }
        
        .test-error {
          background: #f8d7da;
          border: 1px solid #f5c6cb;
          border-radius: 4px;
          padding: 12px;
          margin: 16px 0;
        }
        
        .test-error h4 {
          margin: 0 0 8px 0;
          color: #721c24;
        }
        
        .results-summary {
          background: white;
          border-radius: 4px;
          padding: 16px;
          margin-bottom: 16px;
        }
        
        .summary-stats {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
        }
        
        .stat {
          font-size: 14px;
        }
        
        .component-result {
          background: white;
          border-radius: 4px;
          padding: 16px;
          margin-bottom: 12px;
          border-left: 4px solid #ddd;
        }
        
        .component-result.success {
          border-left-color: #28a745;
        }
        
        .component-result.failure {
          border-left-color: #dc3545;
        }
        
        .result-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        
        .component-name {
          font-weight: bold;
          font-size: 16px;
        }
        
        .status.success {
          color: #28a745;
        }
        
        .status.failure {
          color: #dc3545;
        }
        
        .validation-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 8px;
          margin-top: 8px;
        }
        
        .validation {
          font-size: 12px;
          padding: 4px 8px;
          border-radius: 4px;
        }
        
        .validation.pass {
          background: #d4edda;
          color: #155724;
        }
        
        .validation.fail {
          background: #f8d7da;
          color: #721c24;
        }
        
        .processed-data {
          margin-top: 12px;
        }
        
        .processed-data pre {
          background: #f8f9fa;
          padding: 12px;
          border-radius: 4px;
          font-size: 12px;
          overflow-x: auto;
          max-height: 200px;
          overflow-y: auto;
        }
        
        .error-details {
          background: #f8d7da;
          padding: 8px;
          border-radius: 4px;
          margin-top: 8px;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
}