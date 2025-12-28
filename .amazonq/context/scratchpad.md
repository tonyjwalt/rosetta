<!--
SCRATCHPAD - Working Space for Plan Alignment
-->

# UI Logic Separation Plan

## Current Problem
`main.ts` mixes UI concerns (message handling, UI display) with core processing logic (data transformation, node creation). This violates Single Responsibility Principle and makes testing harder.

## Proposed Solution
Create clean separation with 3 focused modules:

### 1. `src/core-processor.ts` (NEW)
**Responsibility**: Pure data processing, no UI concerns
**Functions to extract from main.ts**:
- `processData(rootData: NodeData)` - Main processing pipeline
- `drawNode(data, parentNode)` - Recursive node creation  
- `processChildren(parentNode, parentData)` - Child processing
- **NEW**: Return processing results/statistics instead of direct UI calls

**Key**: Zero UI dependencies, pure business logic, returns results

### 2. `src/ui-controller.ts` (NEW) 
**Responsibility**: UI interaction and message handling
**Functions to extract from main.ts**:
- `requestData()` - Show UI and handle messages
- Message parsing and validation
- Error notification to user
- **NEW**: Extractor code copy functionality
- **NEW**: Results display after processing completion

**Key**: Calls core-processor, handles all UI concerns, shows results

### 3. `src/main.ts` (SIMPLIFIED)
**New responsibility**: Entry point routing only
```typescript
// @ts-ignore
const DEBUG = process.env.NODE_ENV === 'development';

if (DEBUG) {
  processData(debugData);
} else {
  initializeUI();
}
```

### 4. `src/types.ts` (MINIMAL UPDATE)
Add UI message interface:
```typescript
export interface UIMessage {
  type: 'draw-json' | 'copy-extractor';
  jsonStr?: string;
}

export interface ProcessingResult {
  success: boolean;
  nodesCreated: number;
  errors: string[];
  warnings: string[];
  fallbacks: string[];
  performance?: {
    processingTime: number;
    fontCacheHitRate?: number;
  };
}
```

## Benefits
- **Testability**: Core processor can be unit tested without UI
- **Maintainability**: Clear separation of concerns
- **Reusability**: Core processor could be used by different UIs
- **Debugging**: Easier to isolate UI vs processing issues

## Files Modified
- `src/types.ts` - Add UIMessage + ProcessingResult interfaces
- `src/core-processor.ts` - Extract processing logic (3 functions) + return results
- `src/ui-controller.ts` - Extract UI logic + message handler + extractor copy + results display
- `src/main.ts` - Simplify to routing (5 lines)
- `plugin/ui.html` - Add "Copy Extractor" button + results display area

## Additional Feature: Extractor Code Copy
**UI Enhancement**: Add button to copy `extractor/extractor.js` content to clipboard
**Implementation**:
- Read extractor.js content at build time (embed as string)
- Add "Copy Extractor" button in UI
- Handle 'copy-extractor' message type
- Use navigator.clipboard.writeText() for copy functionality

**User Workflow**:
1. Click "Copy Extractor" button
2. Paste into browser DevTools console
3. Run script to capture DOM data
4. Copy generated JSON back to plugin
5. **NEW**: View processing results after completion

## Additional Feature: Processing Results Display
**UI Enhancement**: Show completion summary with statistics and feedback
**Implementation**:
- Core processor returns ProcessingResult instead of calling figma.notify directly
- UI controller displays results in dedicated results area
- Show: nodes created, errors, warnings, fallbacks used, performance metrics
- Replace current figma.notify calls with structured result display

**Result Categories**:
- **Success Stats**: "✅ Created 47 nodes in 1.2s"
- **Warnings**: "⚠️ 3 fonts fell back to system defaults"
- **Errors**: "❌ 2 images failed to load"
- **Performance**: "⏱️ Font cache hit rate: 85%"

## Questions for Alignment
1. Does this separation make sense architecturally? **✅ YES**
2. Should we keep the debug data handling in main.ts or move to core-processor? **KEEP IN MAIN.TS** - Debug mode bypasses UI entirely, so routing logic belongs in entry point
3. Any concerns about the proposed module boundaries? **✅ NO**
4. **NEW**: Should results display replace figma.notify calls or supplement them? **REPLACE** - Structured UI results are better than basic notifications
5. **NEW**: What level of detail should we show in results (minimal vs comprehensive)? **✅ MINIMAL**

## Final Implementation Plan
**Aligned and ready to proceed with:**
- Debug data handling stays in main.ts (entry point routing)
- Results display replaces figma.notify calls (better UX)
- Minimal detail level (nodes created + error count only)
- Clean 3-module separation with extractor copy feature

**Simplified ProcessingResult for minimal approach:**
```typescript
export interface ProcessingResult {
  success: boolean;
  nodesCreated: number;
  errorCount: number;
  processingTime?: number;
}
```

✅ **Ready to implement!**

## Documentation Updates Required
**Files to update after implementation:**
- `README.md` - Update architecture section with new 3-module structure
- `src/README.md` - Add core-processor.ts and ui-controller.ts module descriptions
- `ROADMAP.md` - Mark "Separate UI logic from core processing" as completed
- `.amazonq/rules/development-context.md` - Update file structure and module responsibilities