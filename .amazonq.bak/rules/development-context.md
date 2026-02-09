# JSON to Layers Plugin - Development Context

## Architecture Overview

**For detailed architecture and module responsibilities, see [`src/README.md`](src/README.md)**

- **Build System**: Rollup bundler with TypeScript support and debug data injection
- **Testing**: Jest with TypeScript support, 88% coverage, stable snapshot testing with dedicated fixtures
- **Pipeline**: Preprocessor → Node-Factory → Command Pattern Post-Processing → Ready in Figma

### Key Modules
1. **`src/main.ts`**: Plugin entry point routing (debug vs production modes)
2. **`src/core-processor.ts`**: Pure data processing logic:
   - Main processing pipeline (processData function)
   - Recursive node creation (drawNode, processChildren)
   - Returns structured ProcessingResult
3. **`src/ui-controller.ts`**: UI interaction and message handling:
   - UI display and message routing
   - Extractor script display functionality
   - Processing results presentation
4. **`src/preprocessor/`**: Modular data transformation pipeline:
   - `index.ts` - Main pipeline orchestration (preprocessData function)
   - `validation.ts` - Input validation, bounds checking, circular reference detection
   - `units.ts` - CSS unit conversion (convertUnits, parseValueAndUnit)
   - `layout.ts` - Layout conflict resolution, positioning normalization, layout configuration with display-specific helpers
   - `optimization.ts` - Node optimization, margin collapse, text merging
   - `css-conversion.ts` - CSS-to-Figma property mapping (alignment, colors)
5. **`src/layout-rules.ts`**: Centralized layout rules system with complete CSS display type to Figma layout mapping
6. **`src/node-factory.ts`**: Figma node creation and intrinsic properties
7. **`src/post-processor.ts`**: Command pattern execution system
   - Executes queued commands in dependency order
   - No more tree traversal or array indexing bugs
8. **`src/commands/`**: Command pattern post-processing operations:
   - `index.ts` - Command interface, queue system, dependency resolution
   - `positioning-command.ts` - Absolute positioning with direct node references
   - `grid-row-sizing-command.ts` - Grid row sizing fixes for `repeat(auto-fit, minmax(...))`
   - `flex-sizing-command.ts` - Flex container sizing corrections
   - `sizing-constraints-command.ts` - HUG/FILL conflict resolution
8. **`src/utils.ts`**: Centralized utility functions with focused helper functions for gradient parsing, font validation, data validation, and performance monitoring
9. **`src/types.ts`**: TypeScript interfaces supporting `string | number` for CSS properties, UI messages, and processing results
10. **`src/error-handler.ts`**: Centralized error handling and graceful degradation

## Development Standards & Patterns

### Quality & Maintenance
- **No Broken Windows**: Fix build errors immediately - Rollup will catch dependency issues
- **DRY Principle**: Before adding functions, check if logic exists in `src/utils.ts`
- **Test-First**: Add tests to `test/` directory before implementing features. make sure a test properly fails, then make it pass.

### Code Design
- **Architecture Separation**: Follow the golden rule in `src/README.md` - intrinsic properties in node-factory, relationships in post-processor
- **Centralized Utilities**: All shared functions go in `src/utils.ts` - Rollup handles proper bundling
- **Function Extraction**: Complex functions broken into focused helpers following stepdown rule
- **Type Safety**: Use helper functions for string/number conversion, never assume types

### Implementation Guidelines
- **Build Verification**: Always run `npm run build` after changes to catch TypeScript errors
- **Test Coverage**: Maintain >85% coverage, add edge cases for CSS parsing and unit conversion
- **Error Handling**: Fail early with descriptive errors, especially for invalid CSS values

### Project-Specific Patterns

#### Stable Test Fixture System
- **Demo Views as Generators**: Test scenarios are created as visual demo views that generate stable fixture data
- **Fixture Capture**: Demo views have capture buttons that extract DOM data to `test/fixtures/`
- **Snapshot Stability**: Tests use dedicated fixtures instead of changing `debug/current-sample.json`
- **Test Categories**: Layout, Visual, Structure, Button, and Form scenarios with comprehensive coverage
- **Workflow**: Update demo view → Capture fixture → Snapshot tests use stable data
- **Benefits**: Tests only fail when code logic changes, not when debug data changes

#### Critical: Neutral Wrapper Behavior in Tests

**⚠️ ALWAYS check for neutral wrapper creation when debugging test failures!**

**Neutral Wrapper Triggers**: The preprocessor automatically wraps root nodes when they have:
- **Layout Context**: `display: 'flex'`, `display: 'grid'`, `display: 'inline-flex'`, `display: 'inline-grid'`
- **Positioning Context**: `position: 'absolute'`, `position: 'fixed'`, `position: 'sticky'`
- **Complex Styling**: `transform`, `zIndex > 0`, `overflow !== 'visible'`

**Impact on Tests**:
- **Wrapper Created**: Original node becomes `result.children[0]`, wrapper becomes `result`
- **Test Expectations**: Tests checking `result.someProperty` will get wrapper properties, not original node properties
- **Debug Step**: Check if `needsNeutralWrapper(originalInput)` returns `true`

**Fix Strategies**:
1. **Simple Property Tests**: Avoid wrapper triggers (use `display: 'block'` instead of `display: 'flex'`)
2. **Layout Tests**: Explicitly test wrapper behavior when it's the intended functionality
3. **Check Children**: If wrapper exists, test `result.children[0]` for original properties
4. **Restructure Test Data**: Use parent container to prevent wrapper creation
5. **NodeId Debugging**: Always add `nodeId` to test data for easier debugging

#### Test Data Standards

**Always Include NodeId**: Every test node should have a unique `nodeId` for debugging:
```typescript
const testData = {
  nodeId: 'test-node-1', // Always include for debugging
  tagName: 'div',
  // ... other properties
  children: [
    {
      nodeId: 'test-child-1', // Children too
      tagName: 'span',
      // ...
    }
  ]
};
```

**Benefits**:
- **Easier Debugging**: Track exact nodes through preprocessing pipeline
- **Clear Test Failures**: Know which node has wrong properties
- **Wrapper Navigation**: Identify when neutral wrappers are created
- **Property Validation**: Ensure testing the right node's properties

#### Adding New Utility Functions
1. Add to `src/utils.ts`
2. Add comprehensive tests to `test/utils.test.ts`
3. Import in other modules (never duplicate)
4. Run `npm run build` to verify no conflicts

#### Performance Monitoring
- **PerformanceLogger**: Use `PerformanceLogger.time()` for sync operations, `PerformanceLogger.timeAsync()` for async
- **Font Cache Stats**: Use `getFontCacheStats()` to monitor cache performance
- **Automatic Warnings**: System automatically warns about large datasets (>500 nodes), deep nesting (>50 levels), slow operations (>5s)
- **Console Output**: Performance metrics appear in browser DevTools console when running plugin

#### Debugging Utilities
- **Targeted Node Logging**: Use `setDebugTargets('node-72')` to focus console logs on specific problematic nodes
- **Debug Functions**: `debugNode(nodeId, stage, data)`, `debugNodeFlow(nodeId, stages)`, `debugComparison(nodeId, property, expected, actual)`
- **Target Management**: `setDebugTargets()` (replace), `addDebugTargets()` (add), `clearDebugTargets()` (clear all)
- **Console Output**: Only logs for targeted nodes, prevents spam from processing hundreds of nodes
- **Usage Pattern**: Set targets → Add debug calls in processing stages → Investigate with clean console output

#### Command Pattern Post-Processing Architecture (Phase 2 Implementation)
- **Command Pattern**: Operations queued during node creation, executed during post-processing
- **Eliminates Traversal Bugs**: Commands capture exact node + data references, impossible to get wrong nodes
- **Dependency Resolution**: Commands execute in dependency order (SIZING_CONSTRAINTS → GRID_ROW_SIZING → FLEX_SIZING → POSITIONING)
- **Perfect Context Capture**: Commands created when all information available during node creation
- **Canvas-Attached Processing**: Nodes created directly on canvas for stability (detached root pattern attempted but reverted due to Figma API limitations)
- **Figma API Limitation Discovered**: `parentNode.appendChild(node)` fails when parent is detached; `frame.remove()` invalidates node IDs
- **Smart Sizing Detection**: Layout-specific rules (Block: FILL/HUG, Flex: conflict resolution, Grid: Fill + minWidth)
- **CSS Grid Auto-fit Support**: `repeat(auto-fit, minmax(300px, 1fr))` detection and automatic row sizing via GridRowSizingCommand
- **Sizing Conflict Resolution**: SizingConstraintsCommand auto-detects HUG parent + FILL/flex-grow child conflicts, converts child to HUG
- **Performance Patterns**: Use `layoutSizingHorizontal/Vertical` shorthands, ban read-after-write operations

#### Layout Mode Specifications
- **Block Layout**: `layoutMode: 'VERTICAL'`, `layoutSizingHorizontal: 'FILL'`, `layoutSizingVertical: 'HUG'`, margin collapse = max(adjacent)
- **Inline-Block Layout**: `layoutMode: 'HORIZONTAL'`, `layoutWrap: 'WRAP'`, `counterAxisAlignItems: 'BASELINE'`, HTML gaps → itemSpacing
- **Flexbox Layout**: HUG when adapting to children, FILL when defining structure, prevent "HUG + FILL" deadlocks
- **CSS Grid Layout**: Use Fill + minWidth strategy, avoid CSS "min-width: auto" blowout behavior, proper space distribution algorithm
- **CSS Grid Auto-fit**: `repeat(auto-fit, minmax(300px, 1fr))` creates correct row count (2x1 vs 2x2) via post-processor

#### Command Pattern Sizing Conflict Resolution
- **Problem**: HUG parents + FILL/flex-grow children create circular dependencies (no space to fill)
- **Detection**: SizingConstraintsCommand identifies deadlocks using direct node + data references
- **Solution**: Convert child from FILL/flex-grow → HUG to force parent growth
- **Scope**: Handles both `figmaLayoutSizing*: 'FILL'` and `figmaLayoutGrow > 0` cases
- **Smart Exceptions**: Respects `clipsContent: true` and `flexWrap: 'wrap'`
- **Property Cleanup**: Removes conflicting `figmaLayoutGrow` and `figmaLayoutAlign` when converting
- **No Traversal Bugs**: Commands capture exact parent-child relationships during creation
- **Gradient Parsing**: `parseLinearGradient()` and `parseRadialGradient()` use focused helpers
- **Font Validation**: `validateFontAvailability()` broken into cache, retry, and fallback helpers
- **Layout Configuration**: `calculateFigmaLayoutConfig()` uses display-specific configuration functions
- **Pattern**: Main functions read like "table of contents", helpers handle implementation details

#### Adding New Post-Processing Operations
1. Create new command class in `src/commands/` implementing Command interface
2. Add command type to CommandType enum and specify dependencies
3. Queue commands during node creation in `src/core-processor.ts` drawNode()
4. Add comprehensive tests for command execution
5. Commands automatically execute in dependency order during post-processing

#### Modifying Architecture
1. Check `src/README.md` for module responsibilities
2. Follow the golden rule: intrinsic properties → node-factory, relationships → commands
3. Update relevant module and add tests
4. Verify with `npm run build`

#### Handling CSS Properties
- Support both string and number values
- Use `toNumber()` for arithmetic operations
- Use `isPositiveNumber()` for validation
- Convert units with parent context when available

### Testing Standards
- **Edge Cases**: Test boundary conditions (zero dimensions, invalid CSS, missing properties)
- **CSS Compliance**: Test against real browser behavior for margin collapse, font weights, unit conversion
- **Stable Snapshots**: Use dedicated fixture files from demo views, not changing debug data
- **Build Integration**: Ensure tests work with Rollup bundler system

### Known Limitations to Work Around
- **Font Availability**: No validation before loading - handle gracefully
- **Large JSON Performance**: Optimize for structures with >1000 nodes

## Quick Decision Framework

### When Adding Features
1. Check `src/README.md` for correct module placement
2. Are shared functions centralized in utils.ts?
3. Does it maintain CSS compliance?
4. Are there comprehensive tests?
5. Does `npm run build` pass?

### When Debugging
1. Run `npm run build` to see Rollup bundling errors
2. Check `src/README.md` for module responsibilities
3. Confirm type conversions use helper functions
4. Test with edge case CSS values

### When Refactoring
1. Maintain existing test coverage
2. Preserve CSS compliance behavior
3. Rollup handles dependency resolution automatically
4. Update both implementation and tests together

### Critical Implementation Details

#### Font Weight System
- CSS-compliant fallback: <400 looks lighter first, 400-500 looks in range, >500 looks heavier
- Supports all 9 standard weights (100-900)
- Located in `src/utils.ts` with focused helper functions for cache, retry, and fallback handling
- **LRU Font Cache**: 100-font limit with automatic eviction prevents memory leaks
- **Cache Statistics**: `getFontCacheStats()` provides hits, misses, size, and hit rate metrics

#### CSS Unit Conversion
- Context-aware percentage conversion using parent dimensions
- Supports px, %, em, rem, vw, vh units
- `convertUnits()` and `convertToPixels()` functions in preprocessor

#### CSS Gradient Parsing
- Linear and radial gradient support with focused helper functions
- `parseLinearGradient()` and `parseRadialGradient()` use extracted helpers for content parsing, angle calculation, and transform generation
- Located in `src/utils.ts`

#### Type Safety
- Helper functions: `isPositiveNumber()`, `toNumber()` for string/number conversion
- NodeData interface supports `string | number` for CSS properties
- Centralized in `src/utils.ts` to avoid build duplicates

#### Performance Monitoring
- **PerformanceLogger**: `time()` and `timeAsync()` methods for operation timing
- **Automatic Warnings**: Large datasets (>500 nodes), deep nesting (>50 levels), slow operations (>5s)
- **Font Cache Monitoring**: Tracks hit/miss rates, warns when performance drops (<50% hit rate)
- **Console Output**: All metrics logged to browser DevTools console

#### Build System Benefits
- Rollup handles proper dependency resolution (no function duplication)
- Built-in watch mode for development
- Tree-shaking eliminates unused code
- Standard tooling vs custom scripts

### Known Issues & Limitations
- **Font Availability**: No validation of font availability before loading
- **Visual Regression Testing**: Not yet implemented (planned MCP-based)
- **Detached Root Pattern**: Cannot be implemented due to Figma API limitation - `appendChild()` requires parent attached to document
- **Performance Optimization**: Canvas-attached processing used instead of detached root for stability
- **Text Merging in Grid Containers**: Text nodes in grid containers are not merged to preserve grid structure and positioning

### Critical Test Debugging Patterns

#### Grid Auto-fit Issue Resolution
**Problem**: Text node merging in grid containers was destroying grid structure by merging all grid items into a single text node.

**Solution**: Modified `mergeAdjacentTextNodes()` in `src/preprocessor/optimization.ts` to skip text merging when `node.display === 'grid'`.

**Pattern**: When grid tests fail, check if text merging is affecting grid item structure.

#### Neutral Wrapper Navigation
**Pattern**: Complex nested structures (flex → grid → items) require careful wrapper navigation in tests.

**Example**: Grid child may be direct child of flex node, not wrapped again - check actual structure before asserting properties.

**Debug Strategy**: Use nodeId to track nodes through preprocessing pipeline and identify wrapper creation points.

### Development Commands
```bash
# Build Commands
npm run build    # Production build (no debug data)
npm run build:dev # Development build (includes debug data)
npm run watch    # Rollup watch mode
npm run lint     # ESLint

# Testing Commands
npm run test     # Run all unit tests
npm run test:coverage # Run tests with coverage report
npm run test:watch    # Run tests in watch mode

# Granular Snapshot Testing
npm run test:layout    # Layout snapshots (sizing, positioning, flexbox, grid)
npm run test:visual    # Visual snapshots (colors, fonts, borders, styling)
npm run test:structure # Structure snapshots (DOM hierarchy, text content)
npm run test:snapshots # All snapshot types

# Snapshot Updates (use with caution)
npm run test:layout:update    # ⚠️ High scrutiny - likely regression
npm run test:visual:update    # ✅ Expected when adding CSS properties
npm run test:structure:update # 🔍 Moderate review needed
npm run test:snapshots:update # Update all snapshot types

# Debug Commands
npm run debug:capture     # Capture and preprocess current debug sample
npm run debug:preprocessor # Same as debug:capture (alias)
npm run debug:archive <name> # Archive current files with descriptive name
npm run debug:clean       # Clean current debug working files
npm run debug:preprocessor:simple # Use simple debug sample
```

### File Structure
```
json-to-layers/
├── src/                    # Source modules (see src/README.md for details)
│   ├── main.ts            # Plugin entry point routing
│   ├── core-processor.ts  # Pure data processing logic with command queue
│   ├── ui-controller.ts   # UI interaction and message handling
│   ├── preprocessor/       # Modular data transformation pipeline
│   │   ├── index.ts        # Main pipeline orchestration
│   │   ├── validation.ts   # Input validation and bounds checking
│   │   ├── units.ts        # CSS unit conversion functions
│   │   ├── layout.ts       # Layout conflict resolution with display-specific helpers
│   │   ├── optimization.ts # Node optimization and merging
│   │   └── css-conversion.ts # CSS-to-Figma property mapping
│   ├── commands/           # Command pattern post-processing operations
│   │   ├── index.ts        # Command interface, queue system, dependency resolution
│   │   ├── positioning-command.ts # Absolute positioning with direct node references
│   │   ├── grid-row-sizing-command.ts # Grid row sizing fixes
│   │   ├── flex-sizing-command.ts # Flex container sizing corrections
│   │   └── sizing-constraints-command.ts # HUG/FILL conflict resolution
│   ├── layout-rules.ts     # Centralized layout rules system
│   ├── node-factory.ts     # Figma node creation
│   ├── post-processor.ts   # Command execution system
│   ├── utils.ts           # Centralized utilities with focused helper functions
│   ├── types.ts           # TypeScript interfaces
│   └── error-handler.ts   # Centralized error handling
├── plugin/                # Figma plugin files
│   ├── code.js           # Compiled JavaScript (generated)
│   ├── ui.html           # Plugin UI
│   └── manifest.json     # Plugin manifest
├── test/                  # Test files
│   ├── fixtures/         # Stable test fixtures from demo views
│   │   ├── layout-test.json    # Layout scenarios (Flexbox, Grid, positioning)
│   │   ├── visual-test.json    # Visual scenarios (colors, fonts, styling)
│   │   ├── structure-test.json # DOM hierarchy scenarios
│   │   ├── button-test.json    # Button variants and states
│   │   └── form-test.json      # Form elements and layouts
│   ├── snapshots/        # Generated snapshot files
│   ├── preprocessor.test.ts
│   ├── utils.test.ts
│   └── fixtures/         # Test data
└── rollup.config.js      # Rollup configuration
```

## Quick Reference Commands

### Common Tasks
- **Add new utility function**: Add to `src/utils.ts` + test in `test/utils.test.ts`
- **Modify preprocessing logic**: Check appropriate module in `src/preprocessor/` directory
- **Add new post-processing operation**: Create command in `src/commands/` + queue in `core-processor.ts`
- **Fix build errors**: Check for duplicate functions, centralize in utils.ts
- **Update types**: Modify `src/types.ts` for new CSS properties

### Testing New Features
```bash
# General Testing
npm run test -- --watch          # Watch mode
npm run test -- --coverage       # Coverage report
npm run test -- utils.test.ts    # Specific test file

# Granular Snapshot Testing Strategy
npm run test:layout              # Test layout algorithm changes (uses layout-test.json)
npm run test:visual              # Test visual property additions (uses visual-test.json)
npm run test:structure           # Test DOM hierarchy changes (uses structure-test.json)

# Stable Test Fixtures
# Snapshots use dedicated fixtures from demo views instead of debug/current-sample.json
# This ensures tests only fail when code logic changes, not when debug data changes

# Snapshot Update Decision Matrix
# Layout snapshots fail: 🚨 Stop and investigate - likely regression
# Visual snapshots fail: ✅ Expected when adding CSS properties  
# Structure snapshots fail: 🔍 Review DOM/hierarchy changes
```

### Debugging Build Issues
1. Run `npm run build` to see Rollup bundling errors
2. Check `rollup.config.js` for configuration issues
3. Verify imports are correct in all modules
4. Rollup automatically handles dependency resolution

This context file should be updated whenever significant changes are made to the architecture, major bugs are fixed, or new features are implemented.