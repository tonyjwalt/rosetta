# JSON to Layers Plugin Roadmap

## Current Sprint (1-2 weeks)

### ✅ Phase 1A: Missing Display Types Support - COMPLETED
- [x] **Display Type Audit**: Complete inventory of all CSS display values
  - [x] Document current support status for each type
  - [x] Prioritize based on real-world usage patterns
- [x] **Unsupported Display Type Handling**: Implement tiered fallback strategy
  - [x] **Tier 1 - Easy Fallbacks**: `list-item` → `block` + pseudo-bullet, `inline-table` → `inline-block`
  - [x] **Tier 2 - Grey Box Placeholders**: `table`/`table-row`/`table-cell` → "Unsupported: display: table" placeholder
  - [x] **Tier 3 - Simple Fallbacks**: `table-header-group` etc. → `block`
- [x] **Logging & User Feedback**: Always log unsupported types with element context

**Results**: 9 new display types implemented, 15 new tests passing, zero regressions (314/314 tests passing)

### ✅ Phase 2: Demo Platform & E2E Testing Infrastructure - COMPLETED
- [x] **Phase 2A: Configurable Demo System**: Transform demo into configurable platform
  - [x] Feature set definitions with component mapping
  - [x] Dynamic component loading and rendering
  - [x] UI selector for switching between feature sets
- [x] **Phase 2B: E2E Testing Integration**: Automated testing without Figma API
  - [x] TestRunner class with component testing pipeline
  - [x] Full pipeline validation: HTML → Extract → Preprocess → Process
  - [x] Dry-run mode in core-processor for testing
  - [x] Automated test results display in demo UI
- [x] **Phase 2C: Real Plugin Integration**: Replace mock modules with actual plugin imports
  - [x] Vite configured to import actual plugin TypeScript modules
  - [x] Real preprocessData and processData functions operational in demo
  - [x] Enhanced validation using real plugin behavior
  - [x] Graceful fallback to mock mode with UI indicators

**Results**: Complete E2E testing infrastructure with real plugin integration, 4/4 components validated

### ✅ Phase 1B: Test Coverage & Code Quality - COMPLETED
- [x] **Test Coverage Analysis**: Investigate files with low/no coverage from `npm run test:coverage`
  - [x] Identify intentional gaps (UI files, generated code) vs actual coverage needs
  - [x] Prioritize core logic coverage (processor, commands, layout rules)
- [x] **Code Quality Review**: Apply step-down principle across codebase
  - [x] Core processor logic (drawNode, processChildren)
  - [x] Command pattern execution and dependency resolution
  - [x] Layout rules system edge cases
  - [x] Function extraction for complex logic
- [x] **Integration Testing**: Add tests for module interactions

**Results**: 82.68% overall coverage with >90% for core logic modules, 87 new tests added (401 total), step-down principle applied, zero regressions

### Phase 1C: Performance Optimization (1-2 weeks)
- [ ] **Performance Analysis**: Use PerformanceLogger data to identify bottlenecks
  - [ ] Profile font loading and caching performance
  - [ ] Analyze preprocessing pipeline performance
  - [ ] Monitor command execution overhead
- [ ] **Hot Path Optimization**: Focus on core processing pipeline
  - [ ] Optimize recursive node creation (drawNode, processChildren)
  - [ ] Reduce unnecessary object creation and memory allocations
  - [ ] Batch similar operations for efficiency
- [ ] **Font Cache Enhancement**: Improve font loading performance
  - [ ] Enhance cache hit rates and reduce memory usage
  - [ ] Optimize font fallback chain processing
  - [ ] Add performance monitoring for font operations

## Next Phase (2-4 weeks)

### Phase 2: HTML Semantic Understanding
- [ ] **Semantic Element Support**: Proper handling of all HTML5 elements
  - [ ] **Structural**: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`
  - [ ] **Content**: `<p>`, `<h1-h6>`, `<ul>`, `<ol>`, `<li>`, `<blockquote>`, `<pre>`, `<code>`
  - [ ] **Interactive**: `<button>`, `<input>`, `<select>`, `<textarea>`, `<form>`, `<label>`
  - [ ] **Media**: `<img>`, `<video>`, `<audio>`, `<canvas>`, `<svg>`, `<picture>`
- [ ] **Node-Specific Behaviors**: 
  - [ ] **Default Styling**: Each HTML element gets appropriate default styles
  - [ ] **Layout Defaults**: Proper display values (block, inline, inline-block)
  - [ ] **Semantic Layer Naming**: Intelligent names based on HTML semantics
  - [ ] **Accessibility Preservation**: Maintain semantic meaning in Figma structure

## Future Phases (2+ months)

### Phase 3: Demo Platform Extensions (Future)
- [ ] **Advanced Demo Features**: Extend configurable demo platform
  - [ ] **Visual Regression Testing**: MCP-based screenshot comparison
  - [ ] **Performance Benchmarking**: Large dataset testing scenarios
  - [ ] **CI/CD Integration**: Automated testing in build pipeline
  - [ ] **Snapshot Testing**: Expected vs actual behavior validation
- [ ] **Feature Set Expansion**: Add new configurable feature sets
  - [ ] **Positioning Features**: Absolute, relative, sticky positioning demos
  - [ ] **Flexbox Edge Cases**: Complex flex scenarios and edge cases
  - [ ] **Grid Layouts**: Advanced CSS Grid testing scenarios
  - [ ] **Animation Support**: CSS transitions and animations

### Phase 4: Component & Token System
- [ ] **Pattern Detection**: Automatic identification of repeated elements
  - [ ] **Structural Fingerprinting**: DOM hierarchy + CSS classes analysis
  - [ ] **Style Similarity Analysis**: Group elements with similar visual properties
  - [ ] **Content Variation Detection**: Same structure, different text/images
  - [ ] **Frequency Threshold**: Only componentize patterns with 3+ instances
- [ ] **Component Creation**: Generate Figma components from patterns
  - [ ] **Master Component Generation**: Create reusable component definitions
  - [ ] **Instance Replacement**: Replace repeated elements with component instances
  - [ ] **Property Overrides**: Text content, image sources, color variations
  - [ ] **Smart Component Naming**: Button/Primary, Card/Default, etc.
- [ ] **Design Token Extraction**: Automatic design system identification
  - [ ] **Color Palette Extraction**: Identify and organize color systems
  - [ ] **Typography Scale Detection**: Font size/weight hierarchies
  - [ ] **Spacing System Identification**: Consistent spacing patterns
  - [ ] **Token Application**: Apply extracted tokens to component properties

### Phase 5: React/Storybook Integration
- [ ] **Input Abstraction Layer**: Separate HTML scraping from generic node processing
- [ ] **React Component Pipeline**: 
  - [ ] Component metadata extraction (props, variants, states)
  - [ ] React AST parsing vs runtime extraction
  - [ ] Storybook story parsing for component variations
- [ ] **Component Mapping**: React component names → Figma component names
- [ ] **Story Variation Handling**: Multiple component states from Storybook

### Phase 6: Advanced Features
- [ ] **Z-Index Layer Ordering**: Sort nodes by z-index after creation
  - [ ] **Layer reordering**: Sort nodes by z-index after creation
  - [ ] **Stacking context**: Handle nested z-index contexts
  - [ ] **Default ordering**: Maintain DOM order when z-index equal
- [ ] **Visual Regression Testing**: MCP-based screenshot comparison
  - [ ] **Screenshot workflow**: Capture Figma output programmatically
  - [ ] **Golden reference system**: Store approved visual baselines
  - [ ] **Automated comparison**: Detect pixel-level differences
- [ ] **Enhanced Positioning**: Complex absolute positioning, sticky support
  - [ ] **Complex absolute positioning**: Multiple positioned ancestors
  - [ ] **Sticky positioning**: CSS sticky support
  - [ ] **Transform-based positioning**: CSS transform integration
- [ ] **Advanced Features**:
  - [ ] **Animations**: Basic transition/animation data
  - [ ] **Advanced SVG Support**: Parse SVG children, create vector nodes
  - [ ] **Custom Font Loading**: Non-system font support
  - [ ] **Performance Optimization**: Optimize for large JSON structures (>1000 nodes)

## Technical Debt & Optimizations

- [ ] **Performance optimizations**:
  - [ ] Optimize font loading performance
  - [ ] Optimize preprocessing for large JSON structures

## Architecture Notes for Future Development

### React Integration Preparation
**Current architecture compatibility:**
- ✅ **Modular preprocessor** - Can add React AST pipeline alongside HTML
- ✅ **Command pattern** - Works for any node source
- ✅ **Type system** - NodeData interface flexible enough
- ✅ **Error handling** - Centralized system handles any input type

**No immediate changes required** - current architecture is extensible for React integration.

---

*For completed features and historical achievements, see [COMPLETED.md](COMPLETED.md)*