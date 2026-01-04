# Current Sprint - Demo Platform & Testing Infrastructure

## Overview
This document tracks the larger body of work for building a configurable demo platform and testing infrastructure. This extends beyond immediate Phase 1A validation needs.

## Vision: Configurable Feature Testing Platform

### Enhanced Objectives
1. **Configurable Feature Testing**: Easy payload switching for different CSS features
2. **End-to-End Testing**: Automated testing from HTML → JSON → Plugin processing
3. **Development Tool**: Reusable platform for future feature validation
4. **Visual Validation**: Real-time testing of plugin behavior

## Architecture: Configurable Demo System

### Demo App Structure
```
json-to-layers/
├── demo/                           # Configurable demo app
│   ├── package.json               # Vite + React + Testing setup
│   ├── index.html                 # Entry point
│   ├── src/
│   │   ├── App.jsx                # Main demo orchestrator
│   │   ├── config/
│   │   │   ├── feature-sets.js    # Feature configuration definitions
│   │   │   └── current-config.js  # Active feature set selector
│   │   ├── components/
│   │   │   ├── FeatureSelector.jsx    # UI to switch feature sets
│   │   │   ├── TestRunner.jsx         # End-to-end test execution
│   │   │   ├── display-types/         # Display type demos
│   │   │   │   ├── TableDemo.jsx
│   │   │   │   ├── ListDemo.jsx
│   │   │   │   └── ...
│   │   │   ├── positioning/           # Future: positioning demos
│   │   │   ├── flexbox/              # Future: flexbox demos
│   │   │   └── grid/                 # Future: grid demos
│   │   ├── utils/
│   │   │   ├── extractor.js          # Copy of extractor script
│   │   │   ├── processor.js          # Import actual plugin processor
│   │   │   └── test-runner.js        # E2E test automation
│   │   └── styles/
│   │       ├── display-types.css     # CSS for display type demos
│   │       ├── positioning.css       # Future: positioning styles
│   │       └── base.css             # Common demo styles
│   └── tests/
│       ├── e2e/
│       │   ├── display-types.test.js # Automated E2E tests
│       │   └── test-helpers.js       # Test utilities
│       └── snapshots/                # Expected JSON outputs
```

### Configuration System

#### feature-sets.js - Configurable Feature Definitions
```javascript
export const FEATURE_SETS = {
  'display-types-phase1a': {
    name: 'Display Types (Phase 1A)',
    description: '9 newly implemented display types',
    components: ['TableDemo', 'ListDemo', 'TableGroupDemo', 'InlineTableDemo'],
    expectedBehaviors: {
      'table': 'grey-box-placeholder',
      'list-item': 'smart-fallback-bullet',
      'inline-table': 'inline-block-fallback'
    }
  },
  'positioning-absolute': {
    name: 'Absolute Positioning',
    description: 'Complex positioning scenarios',
    components: ['AbsoluteDemo', 'RelativeDemo', 'StickyDemo'],
    expectedBehaviors: { /* ... */ }
  },
  'flexbox-edge-cases': {
    name: 'Flexbox Edge Cases',
    description: 'Flex grow/shrink scenarios',
    components: ['FlexGrowDemo', 'FlexShrinkDemo'],
    expectedBehaviors: { /* ... */ }
  }
};
```

#### current-config.js - Active Feature Selector
```javascript
export const ACTIVE_FEATURE_SET = 'display-types-phase1a';
// Change this to switch demo focus
```

### End-to-End Testing Integration

#### Automated Testing Pipeline
1. **HTML Generation**: Demo components render test cases
2. **Extraction**: Extractor script generates JSON
3. **Processing**: Import actual plugin processor to transform JSON
4. **Validation**: Compare output against expected snapshots
5. **Reporting**: Visual diff of expected vs actual behavior

#### processor.js - Direct Plugin Integration
```javascript
// Import actual plugin modules for E2E testing
import { preprocessData } from '../src/preprocessor/index.js';
import { processData } from '../src/core-processor.js';

export async function runFullPipeline(htmlElement) {
  // 1. Extract JSON from HTML
  const extractedJSON = extractFromElement(htmlElement);
  
  // 2. Run actual plugin preprocessing
  const preprocessed = await preprocessData(extractedJSON);
  
  // 3. Run actual plugin processing (without Figma API calls)
  const processed = await processData(preprocessed, { dryRun: true });
  
  return { extractedJSON, preprocessed, processed };
}
```

#### test-runner.js - Automated Validation
```javascript
export class TestRunner {
  async runFeatureSet(featureSetId) {
    const featureSet = FEATURE_SETS[featureSetId];
    const results = [];
    
    for (const component of featureSet.components) {
      const result = await this.testComponent(component);
      results.push(result);
    }
    
    return this.generateReport(results);
  }
  
  async testComponent(componentName) {
    // 1. Render component in hidden DOM
    // 2. Run extraction → processing pipeline
    // 3. Validate against expected behaviors
    // 4. Return pass/fail with details
  }
}
```

## Benefits of This Architecture

### 1. **Easy Feature Switching**
- Change `ACTIVE_FEATURE_SET` to focus on different features
- No code changes needed, just configuration
- Reusable components across feature sets

### 2. **End-to-End Testing Without Figma**
- Import actual plugin modules directly
- Test full pipeline: HTML → JSON → Processing
- Validate behavior before Figma integration
- Automated regression testing

### 3. **Development Workflow Integration**
- Run tests during development: `npm run test:e2e`
- Visual validation: `npm run demo:validate`
- Snapshot testing: `npm run test:snapshots`
- CI/CD integration possible

### 4. **Future-Proof Design**
- Add new feature sets without architectural changes
- Reuse testing infrastructure
- Consistent validation patterns

## Enhanced Demo Features

### Current Session (Display Types)
- **Feature Selector**: Dropdown to choose active feature set
- **Visual Examples**: All 9 display types rendered
- **E2E Test Runner**: Automated validation with results
- **JSON Inspector**: View extracted and processed JSON
- **Behavior Validation**: Check expected vs actual behaviors

### Future Sessions (Easy to Add)
- **Positioning Features**: Switch config to positioning demos
- **Flexbox Features**: Switch config to flex scenarios
- **Grid Features**: Switch config to grid layouts
- **Performance Testing**: Large dataset scenarios

## Implementation Phases

### Phase 1: Basic Configurable Demo (1-2 hours)
- Setup Vite React app with configuration system
- Implement display types feature set
- Basic extraction integration

### Phase 2: E2E Testing Integration (2-3 hours)
- Import plugin modules for direct testing
- Implement automated test runner
- Snapshot testing system

### Phase 3: Advanced Validation (1 hour)
- Visual diff reporting
- CI/CD integration
- Performance benchmarking

## Success Criteria
- [ ] Demo app runs with configurable feature sets
- [ ] Easy switching between different CSS features
- [ ] E2E testing without Figma API calls
- [ ] Automated validation of expected behaviors
- [ ] Snapshot testing for regression prevention
- [ ] Visual reporting of test results
- [ ] Reusable for future feature development

## Priority & Timeline

### Immediate (This Sprint)
- **Minimal demo for Phase 1A validation** (see scratchpad.md)
- Basic React app with display type examples

### Near Term (Next Sprint)
- **Configuration system implementation**
- **E2E testing integration**
- **Automated validation framework**

### Future Sprints
- **Advanced reporting and CI/CD integration**
- **Performance benchmarking tools**
- **Visual regression testing**

## Status
**PLANNED** - Architecture designed, ready for incremental implementation after immediate Phase 1A validation needs are met.