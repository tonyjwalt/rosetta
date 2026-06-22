# JSON to Layers Figma Plugin

A Figma plugin that converts JSON data representing DOM elements into Figma layers with support for modern CSS layouts including Flexbox and CSS Grid.

## Features

- **CSS Layout Support**: Flexbox, CSS Grid (including `repeat(auto-fit, minmax(...))`), Block, and Inline-block layouts
- **Extended Display Types**: Support for 15+ CSS display types including table, list-item, inline-table with smart fallbacks
- **Smart Sizing**: Automatic HUG/FILL sizing with conflict resolution
- **CSS Grid Auto-fit**: Proper 2x1 vs 2x2 grid layouts for responsive designs
- **High Test Coverage**: 82.68% overall coverage with >90% for core logic modules (401 comprehensive tests)

## Known Limitations

- **Flex Item Crushing**: Flex items with `flex-grow` may appear crushed (smaller than their content) in constrained containers due to Figma API layout recalculation limitations. This matches CSS `flex-shrink` behavior where items can shrink below their content size when space is insufficient. Users can manually adjust these items in Figma if needed.
- **Inline Text Node Spacing**: Figma trims leading/trailing whitespace from text node bounding boxes even in HUG mode. In mixed content (e.g., `text <span>element</span> text`), boundary spaces between inline text nodes and adjacent elements may not render, causing text to appear crammed together. Users can manually add spacing in Figma if needed.

## Project Structure

```
json-to-layers/
├── plugin/           # Figma plugin files
│   ├── code.js       # Generated plugin logic (do not edit)
│   ├── ui.html       # Plugin UI
│   ├── manifest.json # Plugin manifest
│   └── tsconfig.json # TypeScript config
├── src/              # Source TypeScript modules
│   ├── main.ts       # Plugin entry point routing
│   ├── core-processor.ts # Pure data processing logic
│   ├── ui-controller.ts # UI interaction and message handling
│   ├── types.ts      # Type definitions
│   ├── utils.ts      # Utility functions
│   ├── error-handler.ts # Centralized error handling and reporting
│   ├── layout-rules.ts # Centralized layout rules system
│   ├── node-factory.ts # Figma node creation
│   ├── preprocessor/ # Data preprocessing modules
│   │   ├── index.ts  # Main pipeline orchestration
│   │   ├── validation.ts # Input validation and bounds checking
│   │   ├── units.ts  # CSS unit conversion functions
│   │   ├── layout.ts # Layout conflict resolution
│   │   ├── optimization.ts # Node optimization and merging
│   │   └── css-conversion.ts # CSS-to-Figma property mapping
│   ├── commands/     # Command pattern post-processing operations
│   │   ├── index.ts  # Command interface and queue system
│   │   ├── positioning-command.ts # Absolute positioning
│   │   ├── grid-row-sizing-command.ts # Grid row sizing fixes
│   │   ├── flex-sizing-command.ts # Flex container sizing
│   │   └── sizing-constraints-command.ts # HUG/FILL conflict resolution
│   └── post-processor.ts # Command execution system
├── demo/             # E2E testing and demo platform
│   ├── src/          # Demo application source
│   ├── components/   # Test component library
│   ├── views/        # Test fixture views for snapshot testing
│   └── tests/        # E2E test suite
├── test/             # Unit tests and fixtures
│   ├── fixtures/     # Stable test fixtures from demo views
│   │   ├── layout-test.json    # Layout scenarios (Flexbox, Grid, positioning)
│   │   ├── visual-test.json    # Visual scenarios (colors, fonts, styling)
│   │   ├── structure-test.json # DOM hierarchy scenarios
│   │   ├── button-test.json    # Button variants and states
│   │   └── form-test.json      # Form elements and layouts
│   ├── snapshots/    # Generated snapshot files
│   └── utils/        # Test utilities
├── extractor/        # DOM extraction script
│   ├── README.md     # Extractor documentation
│   └── extractor.js  # Browser console script
└── package.json      # Project dependencies
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the plugin:
   ```bash
   npm run build        # Production build
   npm run build:dev    # Development build (with debug data)
   ```

3. Load the plugin in Figma:
   - Open Figma
   - Go to Plugins > Development > Import plugin from manifest
   - Select the `plugin/manifest.json` file

## Usage

1. Click "Show Extractor Script" in the plugin to get the extraction code
2. Copy the script and paste it into Chrome DevTools console
3. Select a DOM element and run the script to capture its data
4. Copy the generated JSON back to the plugin
5. Click "Create Layers" to generate the Figma elements

## Development

### Build Commands
- `npm run build` - Production build (no debug data)
- `npm run build:dev` - Development build (includes debug data)
- `npm run watch` - Watch for changes and auto-rebuild in development mode
- `npm run lint` - Run ESLint

### Testing Commands
- `npm run test` - Run all unit tests (401 tests, 82.68% coverage)
- `npm run test:coverage` - Run tests with coverage report
- `npm run test:watch` - Run tests in watch mode

#### Granular Snapshot Testing
- `npm run test:layout` - Layout snapshots only (sizing, positioning, flexbox, grid)
- `npm run test:visual` - Visual snapshots only (colors, fonts, borders, styling)
- `npm run test:structure` - Structure snapshots only (DOM hierarchy, text content)
- `npm run test:snapshots` - All snapshot types

**Stable Test Fixtures**: Snapshot tests use dedicated fixture files from demo views instead of changing debug data, ensuring tests only fail when code logic changes.

#### Snapshot Updates
- `npm run test:layout:update` - Update layout snapshots (⚠️ high scrutiny - likely regression)
- `npm run test:visual:update` - Update visual snapshots (✅ expected when adding CSS properties)
- `npm run test:structure:update` - Update structure snapshots (🔍 moderate review needed)
- `npm run test:snapshots:update` - Update all snapshot types
- `npm run test:snapshot:update` - Update legacy preprocessor snapshots

### Debug Commands
- `npm run debug:capture` - Capture and preprocess current debug sample
- `npm run debug:preprocessor` - Same as debug:capture (alias)
- `npm run debug:archive <name>` - Archive current debug files with descriptive name
- `npm run debug:clean` - Clean current debug working files
- `npm run debug:preprocessor:simple` - Use simple debug sample

**Important**: The `plugin/code.js` file is generated by Rollup. Edit source files in `src/` instead.

**Snapshot Testing Strategy**: 
- **Stable Fixtures**: Tests use dedicated fixture files from demo views, not changing debug data
- **Layout snapshots fail**: 🚨 Stop and investigate - likely regression
- **Visual snapshots fail**: ✅ Expected when adding CSS properties
- **Structure snapshots fail**: 🔍 Review DOM/hierarchy changes
- **Fixture Updates**: Recapture fixtures from demo views when test scenarios change

### Architecture

The plugin follows a clean architecture with comprehensive error handling:

1. **Entry Point** (`main.ts`) - Routes between debug and production modes
2. **Core Processor** (`core-processor.ts`) - Pure data processing logic:
   - Preprocessing pipeline orchestration
   - Recursive node creation (drawNode, processChildren)
   - Command queue management
   - Returns structured ProcessingResult
3. **UI Controller** (`ui-controller.ts`) - User interface and message handling:
   - UI display and interaction
   - Message routing between UI and core processor
   - Extractor script display functionality
   - Processing results presentation
4. **Preprocessing Pipeline** (`preprocessor/`) - Modular data transformation:
   - `validation.ts` - Input validation and circular reference detection
   - `units.ts` - CSS unit conversion (px, %, em, rem, vw, vh)
   - `layout.ts` - Layout conflict resolution and positioning, CSS Grid auto-fit detection
   - `optimization.ts` - Node optimization and margin collapse
   - `css-conversion.ts` - CSS-to-Figma property mapping
5. **Node Creation** (`node-factory.ts`) - Creates Figma nodes with initial styling
6. **Command Pattern Post-Processing** (`commands/`) - Modular post-processing operations:
   - `positioning-command.ts` - Absolute positioning with direct node references
   - `grid-row-sizing-command.ts` - Grid row sizing fixes
   - `flex-sizing-command.ts` - Flex container sizing corrections
   - `sizing-constraints-command.ts` - HUG/FILL conflict resolution
7. **Command Execution** (`post-processor.ts`) - Executes commands in dependency order
8. **Error Handling** (`error-handler.ts`) - Centralized error reporting and graceful degradation

This architecture ensures clean separation of concerns, testability, and robust error recovery.

### Quality & Testing

- **Comprehensive Test Suite**: 401 tests with 82.68% overall coverage
- **Core Logic Coverage**: >90% coverage for critical modules (preprocessor, commands, layout rules)
- **Stable Snapshot Testing**: Uses dedicated fixture files from demo views for consistent regression detection
- **Integration Testing**: Full module interaction validation
- **Code Quality**: Step-down principle applied with focused helper functions
- **Zero Regressions**: All existing functionality preserved through systematic testing

#### Design Principle: Smart Preprocessing, Simple Node Creation

The modular `preprocessor/` directory handles all business logic, data transformations, and defaults, while `node-factory.ts` remains focused purely on Figma API calls. This separation ensures:

- **Testability**: Complex logic is isolated in focused modules where it can be easily unit tested
- **Maintainability**: Each module has a single responsibility (validation, units, layout, etc.)
- **Reliability**: All data normalization happens before node creation, reducing edge cases
- **Debuggability**: Preprocessed data can be inspected and validated before Figma operations
- **Modularity**: 6 focused modules (50-200 lines each) instead of 1 monolithic file (1000+ lines)

### Error Handling & Reliability

- **Philosophy**: "Create as close to the capture as possible, let user finish manually if needed"
- **Graceful Degradation**: Continue processing on failures, collect issues, show summary
- **Debug Mode**: Verbose logging and detailed error context for development
- **Production Mode**: User-friendly messages and essential warnings only
- **Fallback System**: Font fallbacks, validation fallbacks, retry mechanisms
- **Final Summary**: Shows nodes created vs issues encountered

### Debug Mode

- **Development builds** (`npm run build:dev` or `npm run watch`) include sample debug data and skip the UI
- **Production builds** (`npm run build`) show the normal UI for JSON input
- Debug mode is controlled by `NODE_ENV` environment variable
- **Debug Output**: Preprocessor logs transformed data to console for inspection and testing
- **Error Tracking**: Comprehensive issue collection and reporting in debug mode
- **Fallback Notifications**: Always shows when fallback values are used

### Test Fixture System

The project uses a stable test fixture system to ensure snapshot tests only fail when code logic changes:

#### Demo Views as Fixture Generators
- **LayoutTestView**: Comprehensive layout scenarios (Flexbox, Grid, positioning, sizing)
- **VisualTestView**: Visual styling scenarios (colors, gradients, typography, borders)
- **StructureTestView**: DOM hierarchy scenarios (nested structures, pseudo-elements)
- **ButtonTestView**: Button variants, sizes, states, and groupings
- **FormTestView**: Form elements, inputs, selects, and layouts

#### Fixture Capture Workflow
1. Navigate to demo app → "Test Fixture Views"
2. Select test category tab (Layout, Visual, Structure, Buttons, Forms)
3. Click capture button to extract DOM data
4. Fixture automatically saved to `test/fixtures/{category}-test.json`
5. Snapshot tests use these stable fixtures instead of changing debug data

#### Benefits
- **Stability**: Tests only fail when code logic changes, not when debug data changes
- **Visibility**: See exactly what scenarios are being tested in the demo app
- **Maintainability**: Easy to add new test scenarios by updating demo views
- **Separation**: Debug data remains flexible while test data stays stable

### Performance Monitoring

The plugin includes built-in performance monitoring to help identify bottlenecks and optimize processing:

- **Automatic Timing**: Operations >1s are logged: `⏱️ preprocessData: 1234.5ms`
- **Performance Warnings**: Slow operations >5s trigger warnings: `⚠️ Slow operation: preprocessData took 6000.0ms`
- **Dataset Warnings**: Large datasets (>500 nodes) and deep nesting (>50 levels) are flagged
- **Font Cache Monitoring**: Low cache hit rates (<50%) are reported: `⚠️ Low font cache hit rate: 27.3%`
- **LRU Font Cache**: 100-font limit with automatic eviction prevents memory leaks

**Viewing Performance Metrics**: Open browser DevTools (F12) → Console tab when running the plugin in Figma.

**Performance Utilities**:
- `PerformanceLogger.time()` - Time synchronous operations
- `PerformanceLogger.timeAsync()` - Time asynchronous operations  
- `getFontCacheStats()` - Get font cache statistics (hits, misses, hit rate)

## Roadmap

See [ROADMAP.md](ROADMAP.md) for planned features and improvements.