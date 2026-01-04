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

### Phase 1B: Test Coverage & Code Quality (1-2 weeks)
- [ ] **Test Coverage Analysis**: Investigate files with low/no coverage from `npm run test:coverage`
  - [ ] Identify intentional gaps (UI files, generated code) vs actual coverage needs
  - [ ] Prioritize core logic coverage (processor, commands, layout rules)
- [ ] **Code Quality Review**: Apply step-down principle across codebase
  - [ ] Core processor logic (drawNode, processChildren)
  - [ ] Command pattern execution and dependency resolution
  - [ ] Layout rules system edge cases
  - [ ] Function extraction for complex logic
- [ ] **Integration Testing**: Add tests for module interactions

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

### Phase 3: Component & Token System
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

### Phase 4: React/Storybook Integration
- [ ] **Input Abstraction Layer**: Separate HTML scraping from generic node processing
- [ ] **React Component Pipeline**: 
  - [ ] Component metadata extraction (props, variants, states)
  - [ ] React AST parsing vs runtime extraction
  - [ ] Storybook story parsing for component variations
- [ ] **Component Mapping**: React component names → Figma component names
- [ ] **Story Variation Handling**: Multiple component states from Storybook

### Phase 5: Advanced Features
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