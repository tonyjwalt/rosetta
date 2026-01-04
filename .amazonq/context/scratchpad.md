# Node-85 Height Investigation - Scratchpad

## 🎯 Current Focus
**Target**: node-85 (INPUT element)
**Problem**: Height shows as 100px instead of expected 42.5px. Vertical sizing of Hug is correct. the final height shouldn't be 100.
**Goal**: Track height through every step of processing

## 📊 Height Tracking Log

### Current Debug Output
```
Processing node: node-85 (INPUT "Background")
🔍 [node-85] apply-external-layout-before: {currentWidth: 100, currentHeight: 100, verticalSizing: 'HUG', horizontalSizing: 'FILL'}
🔍 [node-85] apply-vertical-sizing: {sizing: 'HUG', heightAfter: 100}
🔍 [node-85] apply-horizontal-sizing: {sizing: 'FILL', widthAfter: 1113}
🔍 [node-85] apply-external-layout-after: {finalWidth: 1113, finalHeight: 100}
```

### Key Finding
**Missing Step**: No `node-factory-resize` debug output
**Implication**: The initial `frame.resize(1111, 42.5)` never happens
**Root Cause**: Resize condition not met for node-85

### Height Journey
1. **Node Creation**: Starts at Figma default 100px height
2. **Missing Resize**: Should resize to 42.5px but condition fails
3. **HUG Application**: Applies HUG to existing 100px height
4. **Final Result**: Stays at 100px

## 🔍 Debug Logging Added

### ✅ Preprocessor Output (`src/preprocessor/index.ts`)
- **Added**: `preprocessor-output` debug stage
- **Tracks**: Dimensions and sizing modes after preprocessing
- **Purpose**: See what dimensions are calculated before node-factory

### ✅ Core Processor Input/Output (`src/core-processor.ts`)
- **Added**: `core-processor-input` debug stage (before node-factory)
- **Added**: `core-processor-output` debug stage (after node-factory)
- **Tracks**: Node data dimensions and actual Figma node dimensions
- **Purpose**: See what gets passed to node-factory vs what gets created

### ✅ Command Execution (`src/commands/index.ts`)
- **Added**: `command-execution` debug stage
- **Tracks**: Which commands execute for targeted nodes
- **Purpose**: See if any sizing constraint commands affect node-85

## 📋 Expected Debug Flow
1. `preprocessor-output` - Dimensions after preprocessing
2. `core-processor-input` - Data passed to node-factory
3. `sizing-mode-check` - Resize condition evaluation (existing)
4. `node-factory-resize` - Initial resize (if condition met)
5. `apply-external-layout-*` - Sizing application (existing)
6. `core-processor-output` - Final node dimensions
7. `command-execution` - Post-processing commands

---
*Status: Debug logging added to track complete height journey*
*Next: Run plugin to see full debug output for node-85*