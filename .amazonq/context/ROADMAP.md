# JSON to Layers Plugin Roadmap

## Phase 0: Data Preprocessing
- [x] **Invisible node pruning**: Remove nodes with zero dimensions, no background, no borders, and no children
- [x] **Margin collapse**: Implement CSS margin collapse between adjacent elements
- [x] **Margin-to-wrapper conversion**: Wrap nodes with margins in transparent containers
- [x] **Layout optimization**: Flatten unnecessary nesting and remove wrapper divs with single children
- [x] **CSS property normalization**:
  - [x] Unit conversion (%, em, rem, vw, vh to pixels)
  - [x] Default value cleanup (remove properties set to defaults)
- [x] **Preprocessor module**: Separate preprocessing logic into dedicated module
- [x] **Layout system fixes**:
  - [x] **Flex margin behavior**: Fix margin handling for flex items (wrapper conflicts with flex layout)
  - [x] **Flex container width**: Fix flex containers with auto width to fill parent instead of hugging content
  - [x] Resolve conflicting layouts (flex vs float)
  - [x] Normalize positioning (relative with no offsets → static)
  - [x] Handle overflow (convert overflow: hidden to clipping)
- [x] **Content optimization**:
  - [x] Merge adjacent text nodes with identical styling
  - [x] Handle pseudo-elements (::before, ::after)
  - [x] Optimize image handling
- [x] **Figma-specific optimizations**:
  - [x] Auto layout preparation (pre-calculate layout modes)
  - [x] Layer naming (generate meaningful names)
- [x] **Data validation**:
  - [x] Bounds checking (reasonable limits for dimensions/positions)
  - [x] Property validation (invalid CSS values → fallbacks)
  - [x] Circular reference detection
- [x] **Pipeline refactoring**:
  - [x] Break down complex preprocessing functions (convertUnits, preprocessData)
  - [x] Reduce cognitive complexity of the multi-step pipeline
- [x] **Node Factory Simplification** (Move business logic from node-factory to preprocessor):
  - [x] **Default value handling**: Move all `|| "fallback"` logic to preprocessor
    - [x] Image names (`data.imageAlt || data.name || "Image"`)
    - [x] SVG names (`data.name || "SVG Element"`)
    - [x] Frame names (`data.name || data.type || "Frame"`)
    - [x] Display values (`data.display || 'block'`)
    - [x] Padding defaults (`padding || { top: 0, right: 0, bottom: 0, left: 0 }`)
    - [x] Flex direction (`data.flexDirection || 'row'`)
    - [x] Font family (`data.fontFamily || "Inter"`)
    - [x] Font weight (`data.fontWeight || "400"`)
    - [x] Font size (`toNumber(data.fontSize) || 16`)
    - [x] Text align (`data.textAlign || "center"`)
    - [x] Text color (`parseColor(data.color || '#000000')`)
  - [x] **Complex conditional logic**: Move business rules to preprocessor
    - [x] Image source name concatenation
    - [x] Background image placeholder logic with hardcoded colors
    - [x] Border style handling (dashed pattern conversion)
    - [x] Button-specific alignment override logic
    - [x] Margin handling for flex containers
    - [x] Font fallback chain logic
    - [x] Line height unit conversion
    - [x] Text alignment CSS-to-Figma mapping
    - [x] Text decoration parsing
  - [x] **Data transformations**: Pre-calculate all conversions
    - [x] Dimension fallbacks (`|| 100`)
    - [x] Hardcoded values (dash patterns, placeholder colors)
    - [x] Unit conversions (line height percentage calculation)
    - [x] Gap conversion with `toNumber(data.gap)`
  - [x] **Business rules**: Move layout logic to preprocessor
    - [x] Special button centering behavior
    - [x] Block layout text-align handling
    - [x] All flex layout property mappings (justify-content, align-items)
    - [x] Layout alignment logic based on display types
  - [x] **CSS-to-Figma mappings**: Pre-convert all CSS values
    - [x] Justify-content values to Figma alignment
    - [x] Align-items values to Figma alignment
    - [x] Text-align values to Figma alignment
    - [x] Border-style to dash patterns
    - [x] Text-decoration to Figma decoration

## Phase 1: Node Type Handling
- [x] **Apply enhanced extractor data**: Utilize new properties from comprehensive style extraction
  - [x] Apply padding and margin values to frames
  - [x] Use flexbox properties (display, gap, flexDirection, etc.) for auto-layout
  - [x] Apply border properties (width, color, style)
  - [x] Use enhanced typography (lineHeight, letterSpacing, textDecoration)
  - [x] Apply visual effects (boxShadow, textShadow, transform)
- [x] **Differentiate node types**: Create specific handling for different HTML elements
  - [x] P: Text nodes with paragraph styling
  - [x] H1-H6: Text nodes with heading styling  
  - [x] BUTTON: Frames with background + centered text + padding
  - [x] DIV: Container frames (may or may not have text)
- [x] Create node type factory pattern
- [x] Add node-specific styling logic

## Phase 2: Enhanced Styling
- [x] **Opacity support**: Apply opacity values from JSON data
- [x] **Border support**: Add border width, style, and color properties
- [x] **Shadow/effects**: Box-shadow and text-shadow support
- [x] **Padding/margin**: Internal spacing for better text positioning
- [x] **Background images**: Support for background-image property

## Phase 3: Font System Improvements
- [x] **Font weight validation**: Check available font styles before loading
- [x] **Font fallback chain**: Better handling of unavailable fonts (moved from preprocessing)
- [x] **Font fallback resolution**: Parse font-family lists and test availability with figma.loadFontAsync
- [x] **Font size units**: Handle rem, em, px conversions
- [x] **Line height**: Support for line-height property

## Phase 4: Layout & Positioning
- [x] **Auto-layout**: Use Figma's auto-layout for flex containers
- [ ] **Responsive sizing**: Better width/height calculations
- [ ] **Z-index handling**: Layer ordering support
- [x] **Flexbox support**: Handle flex properties (justify-content, align-items)
- [x] **Absolute positioning**: Complete CSS positioning system with Figma constraints
  - [x] CSS positioning property preservation (top, right, bottom, left)
  - [x] Post-processor constraint application (MIN for left/top, MAX for right/bottom)
  - [x] Proper positioning calculation relative to parent dimensions
  - [x] Figma constraint mapping for responsive behavior

## Phase 5: Testing & Developer Experience
- [x] **Unit testing setup**: Traditional testing for utility functions
  - [x] Test utility functions (parseColor, isTransparent, font mapping)
  - [x] Test JSON parsing and validation logic
  - [x] Set up Jest/Vitest in the project
- [ ] **Visual regression testing**: MCP-based screenshot comparison
  - [ ] Create test JSON fixtures for different scenarios
  - [ ] Implement screenshot capture workflow via MCP
  - [ ] Store and compare against "golden" reference images
  - [ ] Automated visual regression detection
- [ ] **Integration testing**: End-to-end workflow validation
  - [ ] Test complete JSON-to-Figma workflows
  - [ ] Verify node hierarchy, positioning, styling via MCP
  - [ ] Test error handling and edge cases
  - [ ] Add integration tests with real-world JSON data
- [x] **Test infrastructure**
  - [x] Create `test/fixtures/` directory for test JSON data
  - [x] Set up test data management system
  - [ ] Implement manual approval process for visual changes
  - [ ] Add CI/CD integration for automated testing
- [ ] **Error reporting**: Better error messages and validation
- [ ] **Debug mode enhancements**: Visual indicators for different node types
- [ ] **Performance**: Optimize for large JSON structures
- [ ] **Progress indicators**: Show import progress for large files
- [ ] **Undo/redo support**: Better integration with Figma history
- [ ] **Build system improvements**:
  - [x] Fix bundled code.ts generation (add to .gitignore)
  - [x] Eliminate function duplication in build process
  - [x] Consider replacing custom bundler with Webpack/Rollup

## Phase 6: Component System & Design Tokens
- [ ] **Pattern detection**: Identify repeated elements for componentization
  - [ ] Structural fingerprinting (DOM hierarchy + CSS classes)
  - [ ] Style similarity analysis (colors, fonts, dimensions, spacing)
  - [ ] Content variation detection (same structure, different text/images)
  - [ ] Minimum instance threshold (only componentize if 3+ instances)
- [ ] **Component creation**: Convert patterns to Figma components
  - [ ] Two-pass node creation (masters first, then instances)
  - [ ] Smart component naming (Button/Primary, Card/Default)
  - [ ] Instance property overrides (text content, image sources)
  - [ ] Component organization (group related components)
- [ ] **Component variants**: Multiple states and variations
  - [ ] Variant grouping (primary/secondary buttons → component set)
  - [ ] State detection (hover, active, disabled variations)
  - [ ] Property-based variants (size, color, state)
- [ ] **Design tokens**: Extract reusable design values
  - [ ] Color palette extraction from components
  - [ ] Typography scale detection
  - [ ] Spacing system identification
  - [ ] Token application to component properties

## Phase 7: Advanced Features
- [ ] **CSS Grid support**: Handle grid layouts
- [ ] **Animations**: Basic transition/animation data
- [ ] **Nested components**: Create Figma components from repeated patterns
- [ ] **Advanced SVG support**: Parse SVG children (circle, path, etc.) and create proper Figma vector nodes with fills
- [ ] **Custom font loading**: Support for non-system fonts (requires font URL fetching, format conversion, and Figma font registration)
- [ ] **Performance optimization**: Optimize for large JSON structures (>1000 nodes)

## Recently Completed
- [x] **Absolute positioning enhancements**: Complete CSS positioning system with proper Figma constraints
  - [x] CSS positioning property preservation (cssTop, cssRight, cssBottom, cssLeft)
  - [x] Post-processor positioning application with correct Figma constraints (MIN/MAX)
  - [x] Right/bottom positioning support with proper constraint mapping
  - [x] Fixed constraint type errors and updated test expectations
- [x] **Unit conversions elimination**: Moved all remaining `toNumber()` calls from node-factory to preprocessor, ensuring all numeric values are pre-converted and type-safe
- [x] **Hardcoded values centralization**: Created constants file and replaced all hardcoded values (placeholder colors, dash patterns, dimensions, unit conversions) with named constants for better maintainability
- [x] **Dimension fallbacks**: Successfully implemented comprehensive dimension fallbacks (width, height, x, y, borderRadius, gap) in preprocessor, eliminating toNumber() fallbacks in node-factory
- [x] **Default value handling in preprocessor**: Successfully moved all `|| "fallback"` logic from node-factory to preprocessor, making node-factory simpler and more reliable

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
- [x] **Comprehensive testing**: 98% coverage on utility functions with Jest framework
- [x] **Layer naming system**: Intelligent naming based on content and properties
- [x] **Preprocessing pipeline**: 10-step data normalization and optimization
- [x] **Post-processing system**: Layout fixes applied after tree construction for reliable flex container sizing

## Technical Debt
- [x] **Architecture improvements**:
  - [x] Separate post-processing logic into dedicated module
  - [ ] Separate UI logic from core processing in main.ts
  - [ ] Split preprocessing pipeline into smaller, focused functions
  - [ ] Add proper TypeScript interfaces for all node types
- [ ] **Code quality fixes**:
  - [x] Remove commented-out code in cleanupDefaults()
  - [x] Fix build system creating duplicate functions
  - [ ] Improve error handling and user feedback
- [x] Add unit tests for utility functions
- [ ] **Performance optimizations**:
  - [ ] Optimize font loading performance
  - [ ] Optimize preprocessing for large JSON structures
- [x] **Build system**:
  - [x] Fix bundled plugin/code.ts (should be generated, not committed)
  - [x] Clean up debug data management
  - [x] Evaluate standard bundler alternatives