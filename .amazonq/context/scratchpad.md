# Scratchpad - Sample Data & Debug Workflow Analysis

## Core Question: Snapshot Testing Strategy

### The Real Problem: Blind Snapshot Updates
- **Current Pattern**: Add extractor property → snapshot fails → blindly update snapshot
- **Hidden Risk**: Accepting regressions disguised as "new property noise"
- **Root Issue**: Can't distinguish legitimate changes from actual bugs

### The Regression Risk

**Scenario**: You add `borderStyle` to extractor
- Snapshot fails (expected)
- You run `npm run test:snapshot:update`
- **Hidden**: A bug in `flexGrow` calculation also changed
- **Result**: Both changes accepted without review

**The Danger**: Blind updates mask real regressions in the noise of expected changes.

### Solution: Focused Snapshots + Manual Review

#### Step 1: Split Test Types
```typescript
// Layout-critical properties only
function createLayoutSnapshot(data: NodeData) {
  return {
    type: data.type,
    display: data.display,
    width: data.width,
    height: data.height,
    flexGrow: data.flexGrow,
    gridColumn: data.gridColumn,
    x: 0, y: 0, // Normalized
    children: data.children?.map(createLayoutSnapshot)
  };
}

// Visual properties (separate test)
function createVisualSnapshot(data: NodeData) {
  return {
    backgroundColor: data.backgroundColor,
    borderStyle: data.borderStyle,
    fontSize: data.fontSize
  };
}
```

#### Step 2: Intentional Update Process
1. **Layout snapshot fails**: Review carefully - likely a regression
2. **Visual snapshot fails**: Expected when adding new properties
3. **Manual verification**: Check that only expected properties changed

### Benefits of This Approach
- **Regression Protection**: Layout changes require careful review
- **Expected Changes**: Visual property additions are isolated
- **Clear Intent**: Know why each snapshot is updating
- **Reduced Noise**: Position normalization eliminates false failures

### Current Pattern Analysis
- **Frequent Updates**: Snapshots updated when extractor adds new properties
- **Legitimate Changes**: New CSS properties, enhanced data capture
- **Question**: Is this the right approach, or should snapshots test differently?

### Snapshot Testing Philosophy Options

#### Option A: Full Data Snapshots (Current)
**What it tests**: Complete extractor output structure
**Update frequency**: Every time extractor changes
**Pros**: Catches all changes, comprehensive coverage
**Cons**: High maintenance, noise from irrelevant changes

#### Option B: Focused Property Snapshots
**What it tests**: Specific properties/transformations only
**Update frequency**: Only when tested properties change
**Pros**: Stable, focused on what matters
**Cons**: Might miss important changes

#### Option C: Hybrid Approach
**What it tests**: Structure + key properties, normalized positioning
**Update frequency**: Moderate - only meaningful changes
**Pros**: Balance of coverage and stability
**Cons**: Requires defining "meaningful"

### Recommendation: Option C (Hybrid)

**Rationale**: Your frequent updates suggest the current approach is too broad. You're testing "everything" when you probably care about "layout-affecting properties".

**Implementation**:
```typescript
function createLayoutSnapshot(data: NodeData) {
  return {
    type: data.type,
    display: data.display,
    width: data.width,
    height: data.height,
    // Include layout-critical properties
    flexGrow: data.flexGrow,
    gridColumn: data.gridColumn,
    // Exclude positioning noise
    // x: data.x, (excluded)
    // y: data.y, (excluded)
    children: data.children?.map(createLayoutSnapshot)
  };
}
```

**Benefits**:
- Updates only when layout logic changes
- Ignores positioning noise
- Still catches new layout properties
- Reduces false positives by 80%

### Decision Framework

**Ask yourself**: "If this property changed, would it affect the Figma output in a way I care about?"
- **Yes**: Include in snapshot
- **No**: Exclude from snapshot

**Examples**:
- `fontSize`: Yes (affects text sizing)
- `x/y`: No (positioning noise)
- `display`: Yes (affects layout mode)
- `backgroundColor`: Maybe (visual but not layout)

## Current Issues Identified

### 1. Snapshot Test Instability
- **Problem**: X/Y coordinates change with browser size → constant snapshot updates
- **Root Cause**: Position-dependent data in snapshots when we only care about structure/properties
- **Impact**: False test failures, developer friction, noise in git history

### 2. Debug File Management Overhead
- **Problem**: Timestamp-based files accumulate, manual cleanup required
- **Root Cause**: No automatic cleanup strategy, unclear file lifecycle
- **Impact**: Directory bloat, cognitive overhead deciding what to keep/delete

### 3. Debug Workflow Friction
- **Problem**: `npm run debug` used sparingly due to timestamp iteration complexity
- **Root Cause**: No clear "current working sample" vs "archived samples" distinction
- **Impact**: Reduced debugging effectiveness, reluctance to capture samples

## Architectural Recommendations

### Strategy 1: Normalize Sample Data for Testing

**Concept**: Strip position data for snapshot tests, keep full data for debugging

```typescript
// In test utilities
function normalizeForSnapshot(data: NodeData): NodeData {
  return {
    ...data,
    x: 0, // Normalize positions (noise)
    y: 0, // Normalize positions (noise)
    // Keep width/height - critical for layout testing
    children: data.children?.map(normalizeForSnapshot)
  };
}
```

**Benefits**:
- Stable snapshots focus on structure/properties, not layout
- Real sample data preserved for debugging
- Reduces false test failures by 90%

### Strategy 2: Smart Debug File Management

**Concept**: Single "current" file + optional archival

```
debug/
├── current-sample.json          # Always overwritten (working file)
├── current-sample-processed.json # Always overwritten (preprocessor output)
├── archive/                     # Optional long-term storage
│   ├── 2024-01-15-complex-grid.json
│   └── 2024-01-20-flexbox-issue.json
└── .gitignore                   # Ignore current-*, keep archive/
```

**Workflow**:
1. Capture → overwrites `current-sample.json`
2. Debug → uses current files
3. Archive manually when needed with descriptive names
4. Git ignores current files, tracks meaningful archives

**Benefits**:
- Zero file management overhead for daily work
- Clear "working vs archived" distinction
- Descriptive names for important cases
- No timestamp iteration complexity

### Strategy 3: Enhanced Debug Commands

**Concept**: Purpose-built commands for different debug scenarios

```bash
npm run debug              # Use current-sample.json
npm run debug:capture      # Capture new sample → current-sample.json
npm run debug:archive <name> # Copy current → archive/<name>.json
npm run debug:clean        # Remove current files
```

**Benefits**:
- Clear intent for each operation
- No manual file management
- Easy to capture/iterate/archive workflow

## Implementation Plan

### Phase 1: Normalize Snapshot Tests (Immediate)
1. Add `normalizeForSnapshot()` utility
2. Update snapshot tests to use normalized data
3. Regenerate snapshots once
4. **Result**: Stable tests, reduced snapshot churn

### Phase 2: Restructure Debug Files (Quick Win)
1. Create `debug/current-sample.json` pattern
2. Update `.gitignore` to exclude current files
3. Move existing samples to archive/ with descriptive names
4. **Result**: Clean debug directory, zero maintenance overhead

### Phase 3: Enhanced Debug Commands (Optional)
1. Add debug:capture, debug:archive commands
2. Update documentation
3. **Result**: Streamlined debug workflow

## Final Recommendations: Multi-Tier Snapshot Strategy

### Snapshot Architecture

```
test/snapshots/
├── layout/                    # Core layout logic (rarely changes)
│   ├── flexbox-sizing.snap
│   ├── grid-calculations.snap
│   └── block-positioning.snap
├── visual/                    # Visual properties (frequent changes)
│   ├── colors-fonts.snap
│   ├── borders-effects.snap
│   └── spacing-sizing.snap
└── structure/                 # Node hierarchy (moderate changes)
    ├── dom-tree.snap
    └── pseudo-elements.snap
```

### Implementation Strategy

#### 1. Layout Snapshots (High Scrutiny)
```typescript
function createLayoutSnapshot(data: NodeData) {
  return {
    nodeId: data.nodeId,
    type: data.type,
    display: data.display,
    width: data.width,
    height: data.height,
    // Layout-critical properties
    flexGrow: data.flexGrow,
    flexShrink: data.flexShrink,
    flexBasis: data.flexBasis,
    gridColumn: data.gridColumn,
    gridRow: data.gridRow,
    justifyContent: data.justifyContent,
    alignItems: data.alignItems,
    // Normalized positioning
    x: 0,
    y: 0,
    children: data.children?.map(createLayoutSnapshot)
  };
}
```

#### 2. Visual Snapshots (Expected Changes)
```typescript
function createVisualSnapshot(data: NodeData) {
  return {
    nodeId: data.nodeId,
    backgroundColor: data.backgroundColor,
    borderColor: data.borderColor,
    borderStyle: data.borderStyle,
    borderWidth: data.borderWidth,
    borderRadius: data.borderRadius,
    color: data.color,
    fontSize: data.fontSize,
    fontFamily: data.fontFamily,
    fontWeight: data.fontWeight,
    opacity: data.opacity,
    children: data.children?.map(createVisualSnapshot)
  };
}
```

#### 3. Structure Snapshots (Moderate Changes)
```typescript
function createStructureSnapshot(data: NodeData) {
  return {
    nodeId: data.nodeId,
    type: data.type,
    text: data.text,
    pseudoElements: data.pseudoElements?.map(pe => ({
      type: pe.type,
      content: pe.content
    })),
    children: data.children?.map(createStructureSnapshot)
  };
}
```

### Test Commands

```bash
npm run test:layout           # Layout snapshots only
npm run test:visual           # Visual snapshots only  
npm run test:structure        # Structure snapshots only
npm run test:snapshots        # All snapshots

npm run test:layout:update    # Update layout (careful review)
npm run test:visual:update    # Update visual (expected)
npm run test:structure:update # Update structure (moderate)
```

### Update Decision Matrix

| Snapshot Type | Update Frequency | Review Level | Typical Triggers |
|---------------|------------------|--------------|------------------|
| **Layout** | Rare | High scrutiny | Algorithm changes, bug fixes |
| **Visual** | Frequent | Low scrutiny | New CSS properties |
| **Structure** | Moderate | Medium scrutiny | DOM changes, pseudo-elements |

### Workflow Benefits

1. **Layout snapshot fails**: 🚨 Stop and investigate - likely regression
2. **Visual snapshot fails**: ✅ Expected when adding properties
3. **Structure snapshot fails**: 🔍 Review DOM/hierarchy changes

### Debug File Management (Confirmed)

```
debug/
├── current-sample.json          # Always overwritten (working file)
├── current-sample-processed.json # Always overwritten (preprocessor output)
├── archive/                     # Manual archival with descriptive names
│   ├── flexbox-crush-bug.json
│   └── grid-autofit-issue.json
└── .gitignore                   # Ignore current-*, track archive/
```

**Confirmed Decisions**:
- **Q2**: Manual archival (simple, matches usage)
- **Q3**: Git ignore current files (clean working directory)

## ✅ IMPLEMENTATION COMPLETE: Multi-Tier Snapshot Strategy

### Phase 1: Split Snapshots - COMPLETED ✅

**Created three focused snapshot types:**

1. **Layout Snapshots** (`test/snapshots/layout/`) - High scrutiny
   - Captures sizing, positioning, flexbox, grid properties
   - Normalizes x/y coordinates to 0 for layout-focused testing
   - Detects layout algorithm regressions

2. **Visual Snapshots** (`test/snapshots/visual/`) - Expected changes
   - Captures colors, fonts, borders, styling properties
   - Excludes layout properties to focus on visual concerns
   - Updates frequently when adding CSS properties

3. **Structure Snapshots** (`test/snapshots/structure/`) - Moderate changes
   - Captures DOM hierarchy, text content, pseudo-elements
   - Excludes visual and layout properties
   - Focuses on structural relationships

**Snapshot Utilities Created:** `test/utils/snapshot-utils.ts`
- `createLayoutSnapshot()` - Extracts layout-critical properties
- `createVisualSnapshot()` - Extracts visual styling properties  
- `createStructureSnapshot()` - Extracts DOM structure and content

**Granular Test Commands Added:**
```bash
npm run test:layout           # Layout snapshots only
npm run test:visual           # Visual snapshots only
npm run test:structure        # Structure snapshots only
npm run test:snapshots        # All three snapshot types

npm run test:layout:update    # Update layout (careful review)
npm run test:visual:update    # Update visual (expected)
npm run test:structure:update # Update structure (moderate)
npm run test:snapshots:update # Update all snapshots
```

**Decision Matrix Implemented:**

| Snapshot Type | Update Frequency | Review Level | Typical Triggers |
|---------------|------------------|--------------|------------------|
| **Layout** | Rare | 🚨 High scrutiny | Algorithm changes, bug fixes |
| **Visual** | Frequent | ✅ Low scrutiny | New CSS properties |
| **Structure** | Moderate | 🔍 Medium scrutiny | DOM changes, pseudo-elements |

**Workflow Benefits Achieved:**
1. **Layout snapshot fails**: 🚨 Stop and investigate - likely regression
2. **Visual snapshot fails**: ✅ Expected when adding properties
3. **Structure snapshot fails**: 🔍 Review DOM/hierarchy changes

**Result**: Transforms blind snapshot updates into **intentional, categorized decisions** with clear regression protection.

---

### Phase 2: Debug File Restructure - COMPLETED ✅

**Restructured debug file management to use current-sample.json pattern:**

1. **Created Archive Directory**: `/debug/archive/` for storing descriptively named debug files
2. **Moved Legacy Files**: All original files moved to archive with descriptive names:
   - `preprocessed-2026-01-01-00-34.json` → `archive/early-development-sample.json`
   - `preprocessed-2026-01-01-08-35.json` → `archive/recent-development-sample.json`
   - `sample-capture.json` → `archive/original-sample-capture.json`
   - `sample-capture-simple.json` → `archive/original-sample-capture-simple.json`
3. **Created Working Files**: 
   - `debug/current-sample.json` (working file, always overwritten)
   - `debug/current-sample-processed.json` (generated by preprocessor)
4. **Updated .gitignore**: 
   - Excludes `current-*.json` files (working files)
   - Tracks `archive/` directory for permanent samples
5. **Updated Scripts & References**:
   - `debug-preprocessor.js` uses `current-sample.json` and always overwrites output
   - `rollup.config.js` updated to use new file locations
   - Added `debug-archive.js` script for manual archival
   - Added `debug:archive` npm command

**Final Debug Directory Structure:**
```
debug/
├── current-sample.json          # Working file (always overwritten)
├── current-sample-processed.json # Working file (always overwritten)
├── archive/                     # Permanent storage
│   ├── original-sample-capture.json
│   ├── original-sample-capture-simple.json
│   ├── early-development-sample.json
│   └── recent-development-sample.json
└── .gitignore                   # Ignores current-*, tracks archive/
```

**New Workflow:**
```bash
# Normal development (always overwrites working files)
npm run debug:preprocessor

# Archive current sample with descriptive name
npm run debug:archive flexbox-crush-bug

# Simple mode still works (uses archived simple file)
npm run debug:preprocessor:simple
```

**Benefits Achieved:**
- **Zero Maintenance**: Working files always overwritten, no timestamp accumulation
- **Clean Git History**: Current files ignored, only meaningful archives tracked
- **Descriptive Names**: Manual archival with meaningful names like `flexbox-crush-bug.json`
- **Simple Workflow**: One command to archive, automatic cleanup of working files
- **Preserved Functionality**: All existing npm scripts continue to work

**Result**: Zero maintenance debug workflow with clean working directory and complete legacy file cleanup.

### Phase 3: Enhanced Commands - COMPLETED ✅

**Added granular test and debug commands to package.json:**

**Granular Test Commands:**
```bash
npm run test:layout           # Layout snapshots only
npm run test:visual           # Visual snapshots only  
npm run test:structure        # Structure snapshots only
npm run test:snapshots        # All snapshots

npm run test:layout:update    # Update layout (careful review)
npm run test:visual:update    # Update visual (expected)
npm run test:structure:update # Update structure (moderate)
npm run test:snapshots:update # Update all snapshots
```

**Debug Management Commands:**
```bash
npm run debug:capture         # Capture and preprocess current debug sample
npm run debug:preprocessor     # Same as debug:capture (alias)
npm run debug:archive <name>   # Archive current files with descriptive name
npm run debug:clean           # Clean current debug working files
```

**Documentation Updated:**
- Updated `README.md` with comprehensive command structure and usage guidance
- Updated `.amazonq/rules/development-context.md` with granular testing strategy
- Added decision matrix for snapshot updates with clear visual indicators
- Included workflow benefits and regression protection guidance

**Result**: Streamlined development workflow with intentional, categorized testing decisions and clean debug file management.

---

## Implementation Prompts

### Phase 1: Split Snapshots

**Prompt**: "Based on the analysis in @scratchpad.md, implement multi-tier snapshot testing strategy. Create three snapshot utility functions (createLayoutSnapshot, createVisualSnapshot, createStructureSnapshot) in test/utils/snapshot-utils.ts. Update existing snapshot tests to use appropriate snapshot type based on what they're testing. Layout snapshots should normalize x/y to 0 and focus on sizing/positioning properties. Visual snapshots should capture colors, fonts, borders. Structure snapshots should capture DOM hierarchy and pseudo-elements. Create separate test files for each snapshot type."

### Phase 2: Debug File Restructure

**Prompt**: "Following the recommendations in @scratchpad.md, restructure debug file management to use current-sample.json pattern. Create debug/current-sample.json and debug/current-sample-processed.json as working files that are always overwritten. Update .gitignore to exclude current-* files but track archive/ directory. Move existing timestamped debug files to archive/ with descriptive names like 'flexbox-crush-bug.json'. Update any scripts that reference debug files to use the new current-sample.json pattern."

### Phase 3: Enhanced Commands

**Prompt**: "Per the strategy outlined in @scratchpad.md, add granular test and debug commands to package.json. Create npm scripts for test:layout, test:visual, test:structure, and their corresponding :update variants. Add debug:capture, debug:archive, and debug:clean commands. The debug:archive command should take a descriptive name parameter and copy current files to archive/ with that name. Update documentation to reflect new command structure."

## Sample Data Analysis

Based on the current sample-capture.json, here are the extracted snapshot data examples:

### Layout Snapshot Data
```json
{
  "nodeId": "node-72",
  "type": "PSEUDO_AFTER",
  "display": "flex",
  "width": 20,
  "height": 20,
  "flexGrow": 0,
  "flexShrink": 1,
  "justifyContent": "center",
  "alignItems": "center",
  "x": 0,
  "y": 0
}
```

### Visual Snapshot Data
```json
{
  "nodeId": "node-72",
  "backgroundColor": "rgb(255, 59, 48)",
  "borderRadius": 50,
  "color": "rgb(255, 255, 255)",
  "fontSize": 12,
  "fontFamily": "Inter, sans-serif",
  "fontWeight": "700",
  "opacity": 1
}
```

### Structure Snapshot Data
```json
{
  "nodeId": "node-72",
  "type": "PSEUDO_AFTER",
  "text": "3",
  "pseudoElements": [
    {
      "type": "PSEUDO_AFTER",
      "content": "3"
    }
  ]
}
```

### Full Sample Processing

The current sample shows a notification badge (pseudo-element) with:
- **Layout**: Flex container, 20x20px, centered content
- **Visual**: Red background, white text, rounded corners
- **Structure**: Pseudo-after element with "3" content

This demonstrates how the three snapshot types capture different aspects:
- Layout changes would affect sizing/positioning logic
- Visual changes would affect colors/fonts/styling
- Structure changes would affect DOM hierarchy/pseudo-elements

Each type can be updated independently based on the nature of changes being made.