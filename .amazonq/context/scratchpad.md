# Scratchpad - Current Work Session
<!-- We use this file to align on the current work before implementing. -->
<!-- Only edit below this comment. -->

## File Structure Refactoring - Step-Down Organization

### Goal
Apply the same structured approach used in `preprocessor/index.ts` across key files:
1. **Clear intention statement** at the top explaining file purpose
2. **Step-down organization** (high-level → implementation details)
3. **Pipeline structure** with clear phases (where applicable)
4. **Meaningful section headers** with `===`

### Pattern Example (from `preprocessor/index.ts`)
```typescript
/**
 * Module Name - Clear Purpose Statement
 * 
 * DESIGN PRINCIPLE: Explain the core responsibility and constraints
 * 
 * This module is responsible for:
 * - Bullet point responsibilities
 * - Clear scope definition
 */

// === MAIN FUNCTION ===
export function mainFunction(): ReturnType {
  return orchestrateProcess();
}

// === LEVEL 1: PIPELINE ORCHESTRATION ===
function validateInput(): void { /* high-level steps */ }
function processData(): ProcessedType { /* high-level steps */ }
function finalizeOutput(): FinalType { /* high-level steps */ }

// === LEVEL 2: CORE IMPLEMENTATION ===
// Implementation details that support Level 1 functions

// === HELPER FUNCTIONS ===
// Low-level utilities
```

### Files to Refactor

#### High Priority (Pipeline Structure)
- [x] **`core-processor.ts`** - Main processing pipeline
  - Current: Has right functions but lacks clear pipeline structure
  - Target: `processData()` → `validateInput()` → `prepareProcessing()` → `executeProcessing()` → `finalizeResults()`

- [x] **`post-processor.ts`** - Layout fixes pipeline ✅
  - Added clear intention statement explaining post-tree-construction fixes
  - Implemented pipeline structure: `validateConstraints()` → `applyLayoutFixes()` → `finalizePositioning()`
  - Organized with step-down pattern: Main → Pipeline → Implementation → Helpers
  - Added `===` section headers for clear navigation
  - Maintained all existing functionality while improving structure

#### Medium Priority (Step-Down Organization)
- [x] **`node-factory.ts`** - Node creation functions ✅
  - Added clear section headers with `===` for navigation
  - Organized with step-down pattern: Main creators → Specialized creators → Layout application
  - Moved `createFrame` to top as primary interface function
  - Grouped related functions logically (buttons/headings/paragraphs, then images/SVG/text, then layout functions)
  - Maintained all existing functionality while improving structure

- [x] **`preprocessor/layout.ts`** - Layout resolution functions ✅
  - Added clear intention statement explaining layout conflict resolution purpose
  - Organized with step-down pattern: Main functions → Layout defaults → Display type resolution → Helper functions
  - Added `===` section headers for clear navigation
  - Moved main exported functions to top for visibility
  - Maintained all existing functionality while improving structure

- [x] **`preprocessor/optimization.ts`** - Data optimization functions ✅
  - Added clear intention statement explaining data optimization purpose
  - Organized with step-down pattern: Main optimization functions → Layer name generation → Helper functions
  - Simplified section headers to avoid over-segmentation
  - Maintained all existing functionality while improving structure

#### Lower Priority (Already Well-Structured)
- [x] **`preprocessor/validation.ts`** - Input validation ✅
  - Added clear intention statement explaining input validation purpose and design principle
  - Organized with step-down pattern: Main validation functions → Bounds validation → Helper functions
  - Moved main exported functions to top for better discoverability
  - Grouped bounds checking functions in dedicated section
  - Maintained all existing functionality while improving structure
- [x] **`preprocessor/units.ts`** - Unit conversion ✅
  - Added clear intention statement explaining CSS unit conversion purpose and design principle
  - Organized with step-down pattern: Main functions → Unit parsing → Conversion logic → Helper functions
  - Added `===` section headers for clear navigation
  - Moved main exported functions to top for better discoverability
  - Maintained all existing functionality while improving structure
- [x] **`preprocessor/css-conversion.ts`** - CSS mapping ✅
  - Added clear intention statement explaining CSS-to-Figma property mapping purpose and design principle
  - Organized with step-down pattern: Main conversion functions → Typography defaults → Border defaults
  - Added `===` section headers for clear navigation
  - Moved main exported functions to top for better discoverability
  - Grouped typography and border functions in dedicated sections
  - Maintained all existing functionality while improving structure

#### Skip (Collection Files)
- **`utils.ts`** - Collection of utilities (current structure appropriate)
- **`ui-controller.ts`** - Simple message handling (current structure appropriate)
- **`error-handler.ts`** - Utility module (current structure appropriate)

### Success Criteria
- Each file reads like a "table of contents" at the top
- Implementation details are pushed down to lower sections
- Related functions are grouped with clear headers
- Pipeline files show clear data flow
- No functional changes - pure structural refactoring
