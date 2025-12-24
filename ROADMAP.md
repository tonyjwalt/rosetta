# JSON to Layers Plugin Roadmap

## Phase 0: Data Preprocessing
- [x] **Invisible node pruning**: Remove nodes with zero dimensions, no background, no borders, and no children
- [x] **Margin collapse**: Implement CSS margin collapse between adjacent elements
- [x] **Margin-to-wrapper conversion**: Wrap nodes with margins in transparent containers
- [x] **Layout optimization**: Flatten unnecessary nesting and remove wrapper divs with single children
- [ ] **CSS property normalization**:
  - [ ] Unit conversion (%, em, rem, vw, vh to pixels)
  - [ ] Default value cleanup (remove properties set to defaults)
  - [ ] Font fallback resolution (handle font-family lists)
- [ ] **Layout system fixes**:
  - [ ] Resolve conflicting layouts (flex vs float)
  - [ ] Normalize positioning (relative with no offsets → static)
  - [ ] Handle overflow (convert overflow: hidden to clipping)
- [ ] **Content optimization**:
  - [ ] Merge adjacent text nodes with identical styling
  - [ ] Handle pseudo-elements (::before, ::after)
  - [ ] Optimize image handling
- [ ] **Figma-specific optimizations**:
  - [ ] Auto layout preparation (pre-calculate layout modes)
  - [ ] Component detection (identify repeated patterns)
  - [ ] Layer naming (generate meaningful names)
- [ ] **Data validation**:
  - [ ] Bounds checking (reasonable limits for dimensions/positions)
  - [ ] Property validation (invalid CSS values → fallbacks)
  - [ ] Circular reference detection

## Phase 1: Node Type Handling
- [ ] **Update plugin to use enhanced extractor data**: Utilize new properties from comprehensive style extraction
  - [ ] Apply padding and margin values to frames
  - [ ] Use flexbox properties (display, gap, flexDirection, etc.) for auto-layout
  - [ ] Apply border properties (width, color, style)
  - [ ] Use enhanced typography (lineHeight, letterSpacing, textDecoration)
  - [ ] Apply visual effects (boxShadow, textShadow, transform)
- [ ] **Differentiate node types**: Create specific handling for different HTML elements
  - [ ] P: Text nodes with paragraph styling
  - [ ] H1: Text nodes with heading styling  
  - [ ] BUTTON: Frames with background + centered text + padding
  - [ ] DIV: Container frames (may or may not have text)
- [ ] Create node type factory pattern
- [ ] Add node-specific styling logic

## Phase 2: Enhanced Styling
- [ ] **Opacity support**: Apply opacity values from JSON data
- [x] **Border support**: Add border width, style, and color properties
- [ ] **Shadow/effects**: Box-shadow and text-shadow support
- [ ] **Padding/margin**: Internal spacing for better text positioning
- [ ] **Background images**: Support for background-image property

## Phase 3: Font System Improvements
- [ ] **Font weight validation**: Check available font styles before loading
- [ ] **Font fallback chain**: Better handling of unavailable fonts
- [ ] **Custom font loading**: Support for non-system fonts
- [ ] **Font size units**: Handle rem, em, px conversions
- [ ] **Line height**: Support for line-height property

## Phase 4: Layout & Positioning
- [ ] **Auto-layout**: Use Figma's auto-layout for flex containers
- [ ] **Responsive sizing**: Better width/height calculations
- [ ] **Z-index handling**: Layer ordering support
- [ ] **Flexbox support**: Handle flex properties (justify-content, align-items)
- [ ] **Absolute positioning**: Better handling of positioned elements

## Phase 5: Developer Experience
- [ ] **Error reporting**: Better error messages and validation
- [ ] **Debug mode enhancements**: Visual indicators for different node types
- [ ] **Performance**: Optimize for large JSON structures
- [ ] **Progress indicators**: Show import progress for large files
- [ ] **Undo/redo support**: Better integration with Figma history
- [ ] **Testing framework**: Implement testing strategy
  - [ ] Unit tests for utility functions (parseColor, font mapping, etc.)
  - [ ] Integration tests for node creation logic
  - [ ] Visual regression testing via MCP screenshots
  - [ ] Test data management (multiple JSON fixtures)
  - [ ] Automated comparison of expected vs actual Figma output

## Phase 7: Testing Framework
- [ ] **Unit testing setup**: Traditional testing for utility functions
  - [ ] Test utility functions (parseColor, isTransparent, font mapping)
  - [ ] Test JSON parsing and validation logic
  - [ ] Set up Jest/Vitest in the project
- [ ] **Visual regression testing**: MCP-based screenshot comparison
  - [ ] Create test JSON fixtures for different scenarios
  - [ ] Implement screenshot capture workflow via MCP
  - [ ] Store and compare against "golden" reference images
  - [ ] Automated visual regression detection
- [ ] **Integration testing**: End-to-end workflow validation
  - [ ] Test complete JSON-to-Figma workflows
  - [ ] Verify node hierarchy, positioning, styling via MCP
  - [ ] Test error handling and edge cases
- [ ] **Test infrastructure**
  - [ ] Create `test/fixtures/` directory for test JSON data
  - [ ] Set up test data management system
  - [ ] Implement manual approval process for visual changes
  - [ ] Add CI/CD integration for automated testing

## Phase 8: Advanced Features
- [ ] **CSS Grid support**: Handle grid layouts
- [ ] **Animations**: Basic transition/animation data
- [ ] **Component variants**: Multiple states (hover, active, disabled)
- [ ] **Nested components**: Create Figma components from repeated patterns
- [ ] **Design tokens**: Extract colors, fonts, spacing into design tokens

## Completed Features
- [x] Basic JSON parsing and node creation
- [x] Text alignment support (left, center, right)
- [x] Font weight mapping (400, 500, 700)
- [x] Color parsing (RGB, hex)
- [x] Border radius support
- [x] Nested element hierarchy
- [x] Debug mode with embedded test data
- [x] Error handling for invalid JSON
- [x] Font family parsing (CSS font-family strings)
- [x] Enhanced extractor with comprehensive style data
  - [x] Border properties (width, color, style)
  - [x] Box model (padding, margin)
  - [x] Layout properties (display, position, zIndex)
  - [x] Flexbox properties (flexDirection, justifyContent, alignItems, gap)
  - [x] Visual effects (boxShadow, textShadow, transform)
  - [x] Enhanced typography (lineHeight, letterSpacing, textDecoration)

## Technical Debt
- [ ] Add proper TypeScript interfaces for all node types
- [ ] Improve error handling and user feedback
- [ ] Add unit tests for utility functions
- [ ] Optimize font loading performance
- [ ] Clean up debug data management