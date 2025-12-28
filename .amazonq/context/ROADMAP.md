# JSON to Layers Plugin Roadmap

## Phase 1: Robust Layout System (HIGHEST PRIORITY)
- [ ] **Layout Mode Mastery**: Perfect implementation of all CSS layout modes
  - [ ] **Block Layout**: Proper block-level element behavior and sizing
  - [ ] **Inline-Block Layout**: Correct inline-block flow and dimensions
  - [ ] **Flexbox Layout**: Fix HUG vs STRETCH conflicts, perfect flex behavior
  - [ ] **CSS Grid Layout**: Fix uneven distribution, proper minmax + 1fr handling
- [ ] **Layout Conflict Resolution**: 
  - [ ] **Smart Sizing Detection**: Use FIXED when explicit dimensions, AUTO when content-based
  - [ ] **Cross-Layout Nesting**: Proper behavior when layout modes are nested
  - [ ] **Responsive Behavior**: Intelligent FILL vs HUG vs FIXED decisions
- [ ] **Layout Testing**: Comprehensive test suite for all layout combinations

## Phase 2: HTML Node Understanding (HIGH PRIORITY)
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

## Phase 3: Component & Token System (HIGH PRIORITY)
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

## Phase 4: Core Missing Features (MEDIUM PRIORITY)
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

## Phase 5: Advanced Features (LOW PRIORITY)
- [ ] **Animations**: Basic transition/animation data
- [ ] **Advanced SVG Support**: Parse SVG children, create vector nodes
  - [ ] Parse SVG children (circle, path, etc.) and create proper Figma vector nodes with fills
- [ ] **Custom Font Loading**: Non-system font support
  - [ ] Support for non-system fonts (requires font URL fetching, format conversion, and Figma font registration)
- [ ] **Performance Optimization**: Optimize for large JSON structures (>1000 nodes)

## Recently Completed
- [x] **CSS Grid Support**: Full grid layout with minmax parsing, gap handling
  - [x] Grid container detection and layout mode configuration
  - [x] minmax() parsing for responsive grid items
  - [x] Grid gap handling (gridGap, gridColumnGap, gridRowGap)
  - [x] Grid item positioning support
- [x] **Background Gradients**: Linear & radial gradient parsing with Figma transforms
  - [x] Linear gradient parsing with angle calculation
  - [x] Radial gradient parsing with transform generation
  - [x] Color stop parsing and Figma gradient conversion
- [x] **Pseudo-elements**: ::before/::after conversion to child nodes
  - [x] Pseudo-element detection and processing
  - [x] Proper ordering (before, existing children, after)
  - [x] Content and styling preservation
- [x] **Performance Monitoring**: PerformanceLogger class, font cache stats
  - [x] Automatic timing for operations >1s
  - [x] Performance warnings for slow operations >5s
  - [x] Dataset warnings (>500 nodes, >50 levels deep)
  - [x] Font cache monitoring with hit rate tracking
- [x] **Enhanced Error Handling**: Centralized ErrorReporter with debug/production modes
  - [x] Issue collection and categorization
  - [x] Debug vs production mode logging
  - [x] Final summary reporting
  - [x] Retry mechanisms for transient failures
- [x] **Absolute positioning enhancements**: Complete CSS positioning system with proper Figma constraints
  - [x] CSS positioning property preservation (cssTop, cssRight, cssBottom, cssLeft)
  - [x] Post-processor positioning application with correct Figma constraints (MIN/MAX)
  - [x] Right/bottom positioning support with proper constraint mapping
  - [x] Fixed constraint type errors and updated test expectations
- [x] **Unit conversions elimination**: Moved all remaining `toNumber()` calls from node-factory to preprocessor, ensuring all numeric values are pre-converted and type-safe
- [x] **Hardcoded values centralization**: Created constants file and replaced all hardcoded values (placeholder colors, dash patterns, dimensions, unit conversions) with named constants for better maintainability
- [x] **Dimension fallbacks**: Successfully implemented comprehensive dimension fallbacks (width, height, x, y, borderRadius, gap) in preprocessor, eliminating toNumber() fallbacks in node-factory
- [x] **Data Preprocessing**: Complete preprocessing pipeline with all optimizations
  - [x] **Invisible node pruning**: Remove nodes with zero dimensions, no background, no borders, and no children
  - [x] **Margin collapse**: Implement CSS margin collapse between adjacent elements
  - [x] **Margin-to-wrapper conversion**: Wrap nodes with margins in transparent containers
  - [x] **Layout optimization**: Flatten unnecessary nesting and remove wrapper divs with single children
  - [x] **CSS property normalization**: Unit conversion, default value cleanup
  - [x] **Preprocessor module**: Separate preprocessing logic into dedicated module
  - [x] **Layout system fixes**: Flex margin behavior, container width, conflict resolution
  - [x] **Content optimization**: Text node merging, pseudo-elements, image handling
  - [x] **Figma-specific optimizations**: Auto layout preparation, layer naming
  - [x] **Data validation**: Bounds checking, property validation, circular reference detection
  - [x] **Pipeline refactoring**: Break down complex functions, reduce cognitive complexity
  - [x] **Node Factory Simplification**: Move all business logic to preprocessor

## Completed Features
- [x] Basic JSON parsing and node creation
- [x] Text alignment support (left, center, right)
- [x] **Font weight mapping (100-900)**: Complete CSS-compliant font weight fallback system
- [x] Color parsing (RGB, hex)
- [x] Border radius support
- [x] Nested element hierarchy
- [x] Debug mode with embedded test data
- [x] Error handling for invalid JSON
- [x] Font family parsing (CSS font-family strings)
- [x] **Enhanced extractor with comprehensive style data**:
  - [x] Border properties (width, color, style)
  - [x] Box model (padding, margin)
  - [x] Layout properties (display, position, zIndex)
  - [x] Flexbox properties (flexDirection, justifyContent, alignItems, gap, flexWrap)
  - [x] Visual effects (boxShadow, textShadow, transform)
  - [x] Enhanced typography (lineHeight, letterSpacing, textDecoration)
- [x] **Enhanced font system**: CSS-compliant font weight fallback logic (100-900)
- [x] **Box shadow parsing**: Convert CSS box-shadow to Figma effects
- [x] **Comprehensive testing**: 88% coverage on utility functions with Jest framework
- [x] **Layer naming system**: Intelligent naming based on content and properties
- [x] **Preprocessing pipeline**: 10-step data normalization and optimization
- [x] **Post-processing system**: Layout fixes applied after tree construction for reliable flex container sizing
- [x] **Auto-layout**: Use Figma's auto-layout for flex containers
- [x] **Flexbox support**: Handle flex properties (justify-content, align-items)
- [x] **Absolute positioning**: Complete CSS positioning system with Figma constraints
- [x] **Apply enhanced extractor data**: Utilize new properties from comprehensive style extraction
- [x] **Differentiate node types**: Create specific handling for different HTML elements
- [x] **Opacity support**: Apply opacity values from JSON data
- [x] **Border support**: Add border width, style, and color properties
- [x] **Shadow/effects**: Box-shadow and text-shadow support
- [x] **Padding/margin**: Internal spacing for better text positioning
- [x] **Background images**: Support for background-image property
- [x] **Font weight validation**: Check available font styles before loading
- [x] **Font fallback chain**: Better handling of unavailable fonts
- [x] **Font fallback resolution**: Parse font-family lists and test availability with figma.loadFontAsync
- [x] **Font size units**: Handle rem, em, px conversions
- [x] **Line height**: Support for line-height property
- [x] **Unit testing setup**: Traditional testing for utility functions
- [x] **Test infrastructure**: Create `test/fixtures/` directory for test JSON data

## Technical Debt
- [ ] **Architecture improvements**:
  - [x] Separate post-processing logic into dedicated module
  - [ ] Separate UI logic from core processing in main.ts
  - [x] Split preprocessing pipeline into smaller, focused functions
  - [x] Add proper TypeScript interfaces for all node types
- [x] **Code quality fixes**:
  - [x] Remove commented-out code in cleanupDefaults()
  - [x] Fix build system creating duplicate functions
  - [x] Improve error handling and user feedback
- [x] Add unit tests for utility functions
- [ ] **Performance optimizations**:
  - [ ] Optimize font loading performance
  - [ ] Optimize preprocessing for large JSON structures
- [x] **Build system**:
  - [x] Fix bundled plugin/code.ts (should be generated, not committed)
  - [x] Clean up debug data management
  - [x] Evaluate standard bundler alternatives