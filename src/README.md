# Source Code Architecture

This directory contains the modular source code for the JSON to Layers Figma plugin. The code is organized into focused modules that handle specific aspects of the DOM-to-Figma conversion process.

## File Overview

### `main.ts` - Plugin Orchestrator
**Purpose**: Main entry point and orchestration logic
**Responsibilities**:
- Plugin lifecycle management (entry point, UI handling, cleanup)
- High-level data flow coordination
- Debug mode switching
- Figma API integration (viewport, notifications, plugin closing)

**Key Functions**:
- `processData()` - Main processing pipeline coordinator
- `drawNode()` - Recursive node creation following proper Figma order of operations
- `processChildren()` - Child node processing and positioning
- `requestData()` - UI interaction handling

### `preprocessor.ts` - Data Normalization
**Purpose**: Transforms raw DOM data into Figma-optimized structure
**Responsibilities**:
- CSS margin collapse simulation
- Margin-to-wrapper conversion (creates transparent wrapper nodes)
- Data structure optimization for Figma's layout system
- Recursive tree processing

**Key Functions**:
- `normalizeData()` - Main normalization pipeline
- `collapseMargins()` - Handles CSS margin collapse between adjacent elements
- `normalizeNode()` - Wraps nodes with margins in transparent containers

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
- Type safety for all data transformations

### `utils.ts` - Helper Utilities
**Purpose**: Shared utility functions for data processing
**Responsibilities**:
- Color parsing and conversion (CSS to Figma RGB)
- Font weight mapping (CSS to Figma font styles)
- Transparency detection
- Data validation helpers

## Data Flow

```
Raw DOM JSON → Preprocessor → Node Factory → Post-Processor → Ready in Figma
     ↓              ↓             ↓              ↓             ↓
1. Extract     2. Normalize   3. Create      4. Adjust     5. Complete
   from DOM       - Collapse     & Add to     Relationships   Layout
                  margins        Figma        - Absolute
                  - Wrap         - Apply      positioning
                  margins        styles       - Constraints
                  - Convert      - Add text   - Layout fixes
                  units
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

### Preprocessor → Node-Factory → Post-Processor Pipeline

**Preprocessor**: Data transformation and business logic
- ✅ CSS unit conversion, layout conflict resolution, data normalization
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
- **Process**: Collapse adjacent margins first, then wrap remaining margins

### Layout System
- **Block elements**: Vertical auto layout with 0 gap
- **Flex elements**: Direction-based auto layout with configurable gap
- **Buttons**: Special handling with stretch behavior and centered content

### Functional Pipeline
- All transformation functions return modified objects for chaining
- Consistent pattern: `node = transformFunction(node, data)`
- Enables clean, readable processing sequences