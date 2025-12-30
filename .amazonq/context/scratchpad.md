# Scratchpad - Current Work Session
<!-- We use this file to align on the current work before implementing. -->
<!-- Only edit below this comment. -->

## Complete Processing Flow with Function Calls

### 1. Entry Point (`main.ts`)
```typescript
// Routes based on debug vs production mode
if (DEBUG) {
  processData(debugData) // Direct processing
} else {
  initializeUI() // Show UI for JSON input
}
```

### 2. Core Processor (`core-processor.ts`)
```typescript
export async function processData(rootData: NodeData) {
  // Step 1: Transform raw JSON → Figma-ready structure
  const normalizedData = preprocessData(rootData);
  
  // Step 2: Create main container frame
  const mainFrame = figma.createFrame();
  
  // Step 3: Recursively create child nodes
  await processChildren(mainFrame, normalizedData);
  
  // Step 4: Fix layout relationships after tree is built
  await postProcessLayout(mainFrame, normalizedData);
}

async function drawNode(data: NodeData, parentNode: FrameNode) {
  // Route to appropriate node creator
  let node = await createContainerNode(data); // or createButtonNode, etc.
  
  // Apply layout properties
  node = applyLayout(node, data);
  
  // Add text if present
  node = await addTextNode(node, data);
  
  // Attach to parent
  parentNode.appendChild(node);
  
  // Apply external layout properties
  node = applyExternalLayout(node, data);
  
  // Recursively process children
  await processChildren(node, data);
}
```

### 3. Preprocessing Pipeline (`preprocessor/index.ts`)
```typescript
export function preprocessData(data: NodeData): NodeData {
  // LEVEL 1: Pipeline orchestration
  validateInputData(data);           // Circular reference detection
  let processed = prepareDataStructure(data);    // Parent context, pruning
  processed = applyDataTransformations(processed); // Units, layout, validation
  processed = optimizeDataStructure(processed);   // Margins, text merging
  processed = finalizeProcessing(processed);      // Cleanup, validation
  
  return processed;
}

// LEVEL 2: Core transformations
function applyDataTransformations(data: NodeData) {
  let processed = resolveDefaults(data);      // Fill missing properties
  processed = validateProperties(processed);  // Bounds checking
  processed = convertUnits(processed);        // px, %, em → pixels
  processed = validateBounds(processed);      // Size validation
  processed = resolveLayoutConflicts(processed); // CSS → Figma layout
  processed = normalizePositioning(processed);   // Absolute positioning
  processed = handleOverflow(processed);         // Clips content
  
  return processed;
}
```

### 4. Data Transformation Examples

**Input (Raw DOM):**
```json
{
  "tagName": "div",
  "styles": {
    "display": "flex",
    "width": "300px",
    "padding": "20px",
    "backgroundColor": "#ff0000"
  }
}
```

**After Preprocessing:**
```json
{
  "type": "DIV",
  "name": "Container",
  "display": "flex",
  "width": 300,
  "padding": { "top": 20, "right": 20, "bottom": 20, "left": 20 },
  "backgroundColor": "#ff0000",
  "figmaLayoutMode": "HORIZONTAL",
  "figmaPrimaryAxisSizingMode": "AUTO",
  "figmaCounterAxisSizingMode": "FIXED",
  "fontFamily": "Inter",
  "fontSize": 16,
  "color": "#000000"
}
```

### 5. Node Factory (`node-factory.ts`)
```typescript
export async function createContainerNode(data: NodeData) {
  // Creates Figma frame with preprocessed data
  const frame = await createFrame(data);
  return frame;
}

export async function createFrame(data: NodeData) {
  const frame = figma.createFrame();
  frame.name = data.name!; // Guaranteed by preprocessor
  
  // Apply background (already parsed)
  if (!isTransparent(data.backgroundColor!)) {
    frame.fills = [{ type: 'SOLID', color: parseColor(data.backgroundColor!) }];
  }
  
  // Apply dimensions (already converted to pixels)
  frame.resize(data.width as number, data.height as number);
  
  return frame;
}

export function applyLayout(frame: FrameNode, data: NodeData) {
  // Apply preprocessed Figma layout properties
  if (data.figmaLayoutMode) {
    frame.layoutMode = data.figmaLayoutMode;
  }
  if (data.figmaPrimaryAxisSizingMode) {
    frame.primaryAxisSizingMode = data.figmaPrimaryAxisSizingMode;
  }
  
  return frame;
}
```

### 6. Post Processor (`post-processor.ts`)
```typescript
export function postProcessLayout(figmaNode: FrameNode, originalData: NodeData) {
  // Fix issues that require full tree context
  fixGridRowSizing(figmaNode, originalData);     // CSS Grid auto-fit
  fixFlexContainerSizing(figmaNode, originalData); // Flex sizing
  applyAbsolutePositioning(figmaNode, originalData); // Absolute positioning
}

function fixGridRowSizing(figmaNode: FrameNode, originalData: NodeData) {
  // Calculate correct row count for CSS Grid auto-fit
  if (originalData.figmaGridAutoFit && originalData.children) {
    const childrenCount = originalData.children.length;
    const columnsCount = figmaNode.gridColumnSizes?.length || childrenCount;
    const rowsNeeded = Math.ceil(childrenCount / columnsCount);
    
    figmaNode.gridRowSizes = Array(rowsNeeded).fill({ type: 'HUG', value: 0 });
  }
}
```

## Key Transformation Points

1. **CSS Units → Pixels**: `convertUnits()` in preprocessor
2. **CSS Display → Figma Layout**: `resolveLayoutConflicts()` in preprocessor  
3. **CSS Properties → Figma Properties**: Throughout preprocessing pipeline
4. **Parent-Child Relationships**: `appendChild()` in core-processor
5. **Layout Fixes**: Post-processor handles grid rows, flex sizing, absolute positioning

## The Journey Summary

A pseudo node travels through this pipeline:
1. **Raw DOM data** enters via `main.ts`
2. **Preprocessing** transforms CSS → Figma properties, converts units, resolves conflicts
3. **Core processor** orchestrates recursive node creation
4. **Node factory** creates actual Figma nodes with preprocessed data
5. **Post processor** fixes layout relationships that need full tree context
6. **Final result** is a complete Figma component tree