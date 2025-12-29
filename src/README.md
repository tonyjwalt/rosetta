# Source Code Architecture

This directory contains the modular source code for the JSON to Layers Figma plugin. The code is organized into focused modules that handle specific aspects of the DOM-to-Figma conversion process.

## File Overview

### `error-handler.ts` - Centralized Error System
**Purpose**: Centralized error reporting and graceful degradation
**Responsibilities**:
- Issue collection and categorization (fallbacks, warnings, errors, skips)
- Debug vs production mode logging with centralized flag logic
- Final summary reporting (nodes created vs issues encountered)
- Retry mechanisms for transient failures (font loading)
- User notifications and actionable error messages

**Key Functions**:
- `errorReporter.reportFallback()` - Log fallback usage with original/fallback values
- `errorReporter.reportWarning()` - Log warnings for recoverable issues
- `errorReporter.reportError()` - Log errors for failed operations
- `errorReporter.showSummary()` - Display final processing summary
- `safeExecute()` - Execute functions with error handling and fallbacks
- `retryOnce()` - Retry operations once before failing

### `main.ts` - Plugin Entry Point
**Purpose**: Entry point routing between debug and production modes
**Responsibilities**:
- Debug vs production mode routing based on NODE_ENV
- Debug data processing (bypasses UI)
- UI initialization for production mode

**Key Functions**:
- Entry point routing logic only
- Debug mode: calls processData() directly
- Production mode: calls initializeUI()

### `core-processor.ts` - Pure Data Processing
**Purpose**: Core business logic for DOM-to-Figma conversion
**Responsibilities**:
- Main processing pipeline orchestration
- Recursive node creation (drawNode, processChildren)
- Error handling and statistics collection
- Returns structured ProcessingResult

**Key Functions**:
- `processData()` - Main processing pipeline coordinator
- `drawNode()` - Recursive node creation following proper Figma order of operations
- `processChildren()` - Child node processing and positioning

### `ui-controller.ts` - UI Interaction Handler
**Purpose**: User interface and message handling
**Responsibilities**:
- UI display and interaction management
- Message routing between UI and core processor
- Extractor script display functionality
- Processing results presentation
- Error notification to users

**Key Functions**:
- `initializeUI()` - Initialize UI and message handlers
- Message handling for 'draw-json' and 'show-extractor'
- Results display coordination

### `layout-rules.ts` - Centralized Layout Rules System
**Purpose**: Complete CSS display type to Figma layout mapping with centralized business logic
**Responsibilities**:
- Layout rule definitions for all display types (block, inline-block, flex, grid, grid-child, root)
- Direction-aware sizing logic (HUG/FILL/STRETCH decisions)
- Parent context awareness (root vs child node behavior)
- Layout configuration calculation with comprehensive rule application
- Validation and debugging helpers for layout consistency

**Key Functions**:
- `getLayoutRule()` - Get layout rule for display type with parent context
- `calculateLayoutConfig()` - Complete Figma layout configuration calculation
- `validateLayoutConfig()` - Layout consistency validation
- `describeLayout()` - Human-readable layout behavior descriptions

**Design Principle**: All layout business logic centralized here. Preprocessor uses these rules, node-factory applies results directly.

### `preprocessor/` - Modular Data Transformation Pipeline
**Purpose**: Transforms raw DOM data into Figma-optimized structure through focused modules
**Responsibilities**:
- **`index.ts`**: Main pipeline orchestration and data flow coordination
- **`validation.ts`**: Input validation, circular reference detection, bounds checking
- **`units.ts`**: CSS unit conversion (px, %, em, rem, vw, vh) with parent context
- **`layout.ts`**: Layout conflict resolution, positioning normalization, display type resolution, Figma layout configuration
- **`optimization.ts`**: Node optimization, margin collapse simulation, text merging, layer naming
- **`css-conversion.ts`**: CSS-to-Figma property mapping (colors, fonts, alignment)

**Key Functions**:
- `preprocessData()` - Main preprocessing pipeline coordinator (index.ts)
- `validateInput()` - Input validation and circular reference detection (validation.ts)
- `convertUnits()` - CSS unit conversion with parent context (units.ts)
- `resolveLayoutConflicts()` - Layout conflict resolution (layout.ts)
- `determineDisplayType()` - Display type resolution from HTML elements and CSS overrides (layout.ts)
- `calculateFigmaLayoutConfig()` - Layout configuration with display-specific helpers (layout.ts)
  - `calculateFlexConfig()` - Flex-specific configuration
  - `calculateGridConfig()` - Grid-specific configuration
  - `calculateInlineBlockConfig()` - Inline-block configuration
  - `calculateBlockConfig()` - Block configuration
  - `calculateDefaultConfig()` - Default fallback configuration
- `collapseMargins()` - CSS margin collapse simulation with parent-child and sibling collapse (optimization.ts)
- `convertCSSToFigma()` - CSS property mapping (css-conversion.ts)

### `node-factory.ts` - Figma Node Creation
**Purpose**: Creates and configures Figma nodes with proper styling
**Responsibilities**:
- Figma frame creation with visual properties
- Auto layout configuration (block vs flex, direction, spacing)
- Text node creation and typography
- External layout properties (stretch, sizing modes)

**Key Functions**:
- `createFrame()` - Creates base frame with background, borders, radius
- `applyLayout()` - Configures container layout rules (auto layout, padding)
- `addTextNode()` - Creates and styles text content
- `applyExternalLayout()` - Sets post-children layout properties

### `post-processor.ts` - Layout Relationship Handler
**Purpose**: Applies layout relationships and constraints that require the full node tree
**Responsibilities**:
- Absolute positioning with proper parent layout mode setup
- Figma constraint application (MIN/MAX/CENTER/STRETCH for responsive behavior)
- Position calculations using actual parent dimensions
- Layout relationship fixes (layoutAlign, layoutGrow for flex children)
- Tree-dependent corrections (flex container sizing, responsive behavior)

**Key Functions**:
- `postProcessLayout()` - Main post-processing coordinator
- `applyAbsolutePositioning()` - Sets layoutPositioning after ensuring parent context
- `applyCSSPositioning()` - Calculates positions using parent dimensions and sets constraints
- `fixFlexContainerSizing()` - Corrects flex container sizing after tree construction

**Critical Timing Requirements**:
- Must run AFTER complete node tree creation
- Requires parent nodes to have established layout modes
- Depends on actual parent dimensions for right/bottom positioning
- Cannot create new nodes (only modify existing relationships)

### `types.ts` - Type Definitions
**Purpose**: TypeScript interfaces and type definitions
**Responsibilities**:
- `NodeData` interface - Complete DOM element data structure
- `BoxModel` interface - CSS box model (padding, margin)
- `UIMessage` interface - UI message types for plugin communication
- `ProcessingResult` interface - Structured processing results and statistics
- Type safety for all data transformations

### `utils.ts` - Helper Utilities
**Purpose**: Shared utility functions for data processing and performance monitoring
**Responsibilities**:
- Color parsing and conversion (CSS to Figma RGB)
- Font weight mapping and validation with fallback chain processing
- CSS gradient parsing (linear and radial) with focused helper functions
- Transparency detection and validation helpers
- Data validation and type conversion utilities
- Performance monitoring and timing utilities
- Font cache management with LRU eviction

**Key Functions**:
- `parseColor()` - CSS color string to Figma RGB conversion
- `validateFontAvailability()` - Font loading with caching and fallback chain
  - `checkFontCache()` - Cache lookup logic with LRU behavior
  - `loadFontWithRetry()` - Font loading with retry mechanism
  - `tryFallbackWeight()` - Weight fallback handling
  - `loadFinalFallback()` - Final Inter fallback
- `parseLinearGradient()` - CSS linear gradient to Figma gradient conversion
  - `extractGradientContent()` - Parenthesis matching and content extraction
  - `splitGradientParts()` - Comma splitting with nested parentheses
  - `parseGradientAngle()` - Angle parsing logic
  - `calculateLinearGradientTransform()` - Transform calculation
  - `parseColorStops()` - Color stop parsing
- `parseRadialGradient()` - CSS radial gradient conversion
  - `calculateRadialGradientTransform()` - Radial transform calculation
- `isTransparent()`, `isPositiveNumber()`, `toNumber()` - Data validation helpers
- `validateColor()`, `validateOpacity()`, `validateDisplay()` - CSS property validation
- **Performance Monitoring**:
  - `PerformanceLogger.time()` - Time synchronous operations
  - `PerformanceLogger.timeAsync()` - Time asynchronous operations
  - `getFontCacheStats()` - Font cache statistics (hits, misses, hit rate)
  - Automatic warnings for large datasets (>500 nodes), deep nesting (>50 levels), slow operations (>5s)

## Data Flow

```
Raw DOM JSON → Preprocessor Modules → Node Factory → Post-Processor → Ready in Figma
     ↓              ↓                    ↓              ↓             ↓
1. Extract     2. Modular Pipeline    3. Create      4. Adjust     5. Complete
   from DOM       - Validate input      & Add to     Relationships   Layout
                  - Convert units       Figma        - Absolute
                  - Resolve layout      - Apply      positioning
                  - Optimize nodes      styles       - Constraints
                  - Convert CSS         - Add text   - Layout fixes

                  Error Handling (Cross-cutting):
                  - Collect issues at each stage
                  - Continue on failures with fallbacks
                  - Show final summary with statistics
```

## Order of Operations (Figma Best Practices)

The `drawNode()` function follows Figma's recommended node creation sequence:

1. **Create node** - Basic frame creation
2. **Internal styles** - Colors, borders, radius, effects
3. **Container rules** - Auto layout direction, padding, spacing
4. **Process children** - Recursive child creation
5. **External layout** - layoutAlign, sizing modes, positioning

## Architecture: Separation of Concerns

### The Golden Rule
> **If it requires knowledge of parent or sibling nodes, it belongs in post-processor. If it's an intrinsic property of the node itself, it belongs in node-factory.**

### Preprocessor Modules → Node-Factory → Post-Processor Pipeline

**Preprocessor Modules**: Modular data transformation and business logic
- ✅ CSS unit conversion, layout conflict resolution, data normalization (6 focused modules)
- ✅ Generate Figma-ready properties (figmaLayoutMode, textAlignFigma, etc.)
- ❌ Never touches Figma API

**Node-Factory**: Figma node creation and intrinsic properties  
- ✅ Create nodes, set dimensions, colors, fonts, effects, auto-layout configuration
- ✅ Properties that don't depend on parent-child relationships
- ❌ Never set layoutPositioning='ABSOLUTE' or layout relationships

**Post-Processor**: Tree-dependent relationships and constraints
- ✅ Absolute positioning, Figma constraints, layout relationships
- ✅ Properties requiring full tree context and parent dimensions
- ❌ Never create nodes or set intrinsic visual properties

### Critical Timing Issues
- **Absolute Positioning**: Must ensure parent has layout mode before setting layoutPositioning
- **Constraint Calculations**: Requires actual parent dimensions for right/bottom positioning
- **Layout Relationships**: layoutAlign and layoutGrow depend on parent-child context

## Build System

The modular source files are concatenated into a single `plugin/code.ts` file using the smart build system in `scripts/build-bundle.js`. This allows for:
- Clean modular development
- Proper dependency resolution
- Single-file Figma plugin distribution
- Build-time sample data injection

## Key Design Decisions

### Margin Handling
- **Problem**: CSS margins don't map directly to Figma's padding-based system
- **Solution**: Create transparent wrapper nodes that convert margins to padding
- **Process**: Collapse adjacent margins first (both sibling-to-sibling and parent-child), then wrap remaining margins
- **CSS Compliance**: Implements proper margin collapse rules - larger margin wins, blocked by padding/borders/flex containers

### Layout System
- **Block elements**: Vertical auto layout with 0 gap
- **Flex elements**: Direction-based auto layout with configurable gap
- **Buttons**: Special handling with stretch behavior and centered content

### Functional Pipeline
- All transformation functions return modified objects for chaining
- Consistent pattern: `node = transformFunction(node, data)`
- Enables clean, readable processing sequences