# JSON to Layers Plugin - Development Context

## Purpose
Provide comprehensive development context for the JSON to Layers Figma plugin, including architecture, patterns, and project-specific conventions.

## Priority
**High**

## Instructions

### Architecture Overview (ID: ARCHITECTURE_OVERVIEW)

**For detailed architecture and module responsibilities, see [`src/README.md`](../../src/README.md)**

- **Build System**: Rollup bundler with TypeScript support and debug data injection
- **Testing**: Jest with TypeScript support, 88% coverage, stable snapshot testing with dedicated fixtures
- **Pipeline**: Preprocessor → Node-Factory → Command Pattern Post-Processing → Ready in Figma

#### Key Modules
1. **`src/main.ts`**: Plugin entry point routing (debug vs production modes)
2. **`src/core-processor.ts`**: Pure data processing logic
3. **`src/ui-controller.ts`**: UI interaction and message handling
4. **`src/preprocessor/`**: Modular data transformation pipeline
5. **`src/layout-rules.ts`**: Centralized layout rules system
6. **`src/node-factory.ts`**: Figma node creation
7. **`src/post-processor.ts`**: Command pattern execution system
8. **`src/commands/`**: Command pattern post-processing operations
9. **`src/utils.ts`**: Centralized utility functions
10. **`src/types.ts`**: TypeScript interfaces
11. **`src/error-handler.ts`**: Centralized error handling

### Development Standards & Patterns (ID: DEV_STANDARDS)

#### Quality & Maintenance
- ALWAYS fix build errors immediately - Rollup will catch dependency issues
- ALWAYS check if logic exists in `src/utils.ts` before adding functions (DRY Principle)
- ALWAYS add tests to `test/` directory before implementing features
- ALWAYS ensure tests properly fail before making them pass

#### Code Design
- ALWAYS follow the golden rule: intrinsic properties in node-factory, relationships in post-processor
- ALWAYS add shared functions to `src/utils.ts` - Rollup handles proper bundling
- ALWAYS break complex functions into focused helpers following stepdown rule
- ALWAYS use helper functions for string/number conversion, never assume types

#### Implementation Guidelines
- ALWAYS run `npm run build` after changes to catch TypeScript errors
- ALWAYS maintain >85% test coverage
- ALWAYS add edge cases for CSS parsing and unit conversion
- ALWAYS fail early with descriptive errors, especially for invalid CSS values

### Project-Specific Patterns (ID: PROJECT_PATTERNS)

#### Stable Test Fixture System
- ALWAYS use demo views as generators for test scenarios
- ALWAYS capture fixtures to `test/fixtures/` using demo view capture buttons
- ALWAYS use dedicated fixtures instead of changing `debug/current-sample.json`
- Test categories: Layout, Visual, Structure, Button, Form scenarios
- Workflow: Update demo view → Capture fixture → Snapshot tests use stable data
- Benefits: Tests only fail when code logic changes, not when debug data changes

#### Critical: Neutral Wrapper Behavior in Tests
**⚠️ ALWAYS check for neutral wrapper creation when debugging test failures!**

Neutral Wrapper Triggers:
- Layout Context: `display: 'flex'`, `display: 'grid'`, `display: 'inline-flex'`, `display: 'inline-grid'`
- Positioning Context: `position: 'absolute'`, `position: 'fixed'`, `position: 'sticky'`
- Complex Styling: `transform`, `zIndex > 0`, `overflow !== 'visible'`

Impact on Tests:
- Wrapper Created: Original node becomes `result.children[0]`, wrapper becomes `result`
- Test Expectations: Tests checking `result.someProperty` will get wrapper properties
- Debug Step: Check if `needsNeutralWrapper(originalInput)` returns `true`

Fix Strategies:
1. Simple Property Tests: Avoid wrapper triggers
2. Layout Tests: Explicitly test wrapper behavior
3. Check Children: Test `result.children[0]` for original properties
4. Restructure Test Data: Use parent container to prevent wrapper creation
5. NodeId Debugging: Always add `nodeId` to test data

#### Test Data Standards
ALWAYS include `nodeId` in every test node for debugging:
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

#### Adding New Utility Functions
1. Add to `src/utils.ts`
2. Add comprehensive tests to `test/utils.test.ts`
3. Import in other modules (never duplicate)
4. Run `npm run build` to verify no conflicts

#### Performance Monitoring
- ALWAYS use `PerformanceLogger.time()` for sync operations
- ALWAYS use `PerformanceLogger.timeAsync()` for async operations
- ALWAYS use `getFontCacheStats()` to monitor cache performance
- System automatically warns about large datasets (>500 nodes), deep nesting (>50 levels), slow operations (>5s)
- Performance metrics appear in browser DevTools console

#### Debugging Utilities
- ALWAYS use `setDebugTargets('node-72')` to focus console logs on specific problematic nodes
- Debug Functions: `debugNode(nodeId, stage, data)`, `debugNodeFlow(nodeId, stages)`, `debugComparison(nodeId, property, expected, actual)`
- Target Management: `setDebugTargets()` (replace), `addDebugTargets()` (add), `clearDebugTargets()` (clear all)
- Usage Pattern: Set targets → Add debug calls in processing stages → Investigate with clean console output

#### Command Pattern Post-Processing Architecture
- ALWAYS queue operations during node creation, execute during post-processing
- Commands capture exact node + data references (eliminates traversal bugs)
- Commands execute in dependency order: SIZING_CONSTRAINTS → GRID_ROW_SIZING → FLEX_SIZING → POSITIONING
- Nodes created directly on canvas for stability (detached root pattern not possible due to Figma API limitations)

#### Layout Mode Specifications
- **Block Layout**: `layoutMode: 'VERTICAL'`, `layoutSizingHorizontal: 'FILL'`, `layoutSizingVertical: 'HUG'`
- **Inline-Block Layout**: `layoutMode: 'HORIZONTAL'`, `layoutWrap: 'WRAP'`, `counterAxisAlignItems: 'BASELINE'`
- **Flexbox Layout**: HUG when adapting to children, FILL when defining structure
- **CSS Grid Layout**: Use Fill + minWidth strategy
- **CSS Grid Auto-fit**: `repeat(auto-fit, minmax(300px, 1fr))` creates correct row count via post-processor

#### Command Pattern Sizing Conflict Resolution
- Problem: HUG parents + FILL/flex-grow children create circular dependencies
- Detection: SizingConstraintsCommand identifies deadlocks using direct node + data references
- Solution: Convert child from FILL/flex-grow → HUG to force parent growth
- Scope: Handles both `figmaLayoutSizing*: 'FILL'` and `figmaLayoutGrow > 0` cases

#### Adding New Post-Processing Operations
1. Create new command class in `src/commands/` implementing Command interface
2. Add command type to CommandType enum and specify dependencies
3. Queue commands during node creation in `src/core-processor.ts` drawNode()
4. Add comprehensive tests for command execution
5. Commands automatically execute in dependency order

#### Modifying Architecture
1. Check `src/README.md` for module responsibilities
2. Follow the golden rule: intrinsic properties → node-factory, relationships → commands
3. Update relevant module and add tests
4. Verify with `npm run build`

#### Handling CSS Properties
- ALWAYS support both string and number values
- ALWAYS use `toNumber()` for arithmetic operations
- ALWAYS use `isPositiveNumber()` for validation
- ALWAYS convert units with parent context when available

### Testing Standards (ID: TESTING_STANDARDS)
- ALWAYS test edge cases: boundary conditions, invalid CSS, missing properties
- ALWAYS test against real browser behavior for margin collapse, font weights, unit conversion
- ALWAYS use dedicated fixture files from demo views, not changing debug data
- ALWAYS ensure tests work with Rollup bundler system

### Known Limitations (ID: KNOWN_LIMITATIONS)
- Font Availability: No validation before loading - handle gracefully
- Large JSON Performance: Optimize for structures with >1000 nodes
- Detached Root Pattern: Cannot be implemented due to Figma API limitation
- Text Merging in Grid Containers: Text nodes not merged to preserve grid structure

### Critical Implementation Details (ID: CRITICAL_DETAILS)

#### Font Weight System
- CSS-compliant fallback: <400 looks lighter first, 400-500 looks in range, >500 looks heavier
- Supports all 9 standard weights (100-900)
- Located in `src/utils.ts` with focused helper functions
- LRU Font Cache: 100-font limit with automatic eviction

#### CSS Unit Conversion
- Context-aware percentage conversion using parent dimensions
- Supports px, %, em, rem, vw, vh units
- `convertUnits()` and `convertToPixels()` functions in preprocessor

#### CSS Gradient Parsing
- Linear and radial gradient support with focused helper functions
- `parseLinearGradient()` and `parseRadialGradient()` use extracted helpers
- Located in `src/utils.ts`

#### Type Safety
- Helper functions: `isPositiveNumber()`, `toNumber()` for string/number conversion
- NodeData interface supports `string | number` for CSS properties
- Centralized in `src/utils.ts`

#### Build System Benefits
- Rollup handles proper dependency resolution (no function duplication)
- Built-in watch mode for development
- Tree-shaking eliminates unused code
- Standard tooling vs custom scripts

### Critical Test Debugging Patterns (ID: TEST_DEBUGGING)

#### Grid Auto-fit Issue Resolution
Problem: Text node merging in grid containers was destroying grid structure
Solution: Modified `mergeAdjacentTextNodes()` to skip text merging when `node.display === 'grid'`
Pattern: When grid tests fail, check if text merging is affecting grid item structure

#### Neutral Wrapper Navigation
Pattern: Complex nested structures (flex → grid → items) require careful wrapper navigation in tests
Debug Strategy: Use nodeId to track nodes through preprocessing pipeline

## Development Commands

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

## Notes
- Update this file whenever significant changes are made to architecture
- Document major bugs fixed and new features implemented
- Keep examples current with actual codebase patterns
