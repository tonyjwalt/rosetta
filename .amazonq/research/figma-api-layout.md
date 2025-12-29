# Figma API Layout System Research

## Research Prompt

**Context**: We're building a Figma plugin that converts CSS layouts to Figma's layout system. Need to understand Figma's layout API constraints, best practices, and optimal property application order.

**Current Implementation**: We have a preprocessing pipeline that transforms CSS data, then node-factory creates Figma nodes, then post-processor applies layout relationships.

**Key Questions About Figma API**:
1. What's the optimal order for setting layout properties?
2. Which properties must be set before others to avoid conflicts?
3. What are the constraints between different layout modes?
4. How does Figma handle layout property conflicts internally?

## Search Terms
"Figma Plugin API auto layout constraints best practices"
"Figma layoutMode primaryAxisSizingMode counterAxisSizingMode conflicts"
"Figma plugin layout property application order"

## Key Research Areas

### **Layout Property Dependencies**
1. Which properties must be set first (layoutMode before sizing modes?)
2. What happens when conflicting properties are set?
3. Are there properties that automatically change others?

### **Auto Layout Constraints**
1. What combinations of sizing modes are invalid?
2. How does Figma resolve HUG vs STRETCH conflicts?
3. When does Figma ignore layout properties?

### **Performance & Best Practices**
1. Is it better to set all properties at once or incrementally?
2. Are there expensive layout operations to avoid?
3. How does Figma handle rapid layout changes?

### **Error Handling**
1. What errors can layout property setting throw?
2. How to detect invalid layout configurations?
3. Best practices for graceful degradation?

## Research Format
```
**Property Application Order**:
- Step 1: [first properties to set]
- Step 2: [second properties to set]
- Final: [last properties to set]

**Layout Constraints**:
- Invalid combinations: [property conflicts to avoid]
- Auto-corrections: [what Figma changes automatically]

**Best Practices**:
- Performance: [optimization recommendations]
- Error handling: [how to handle failures]

**Common Pitfalls**:
- [Pitfall that causes layout issues]

**Recommendations for Our Pipeline**:
- Node-factory changes: [what to modify]
- Post-processor changes: [what to modify]
- Error handling improvements: [what to add]
```

---

## Research Results

**Layout Conversion Strategy Summary**: Optimal Order: Set layoutMode first, then use layoutSizing shorthands (simplifies grow/align/sizingMode logic), and apply itemSpacing/padding last. Key Constraint: layoutWrap: "WRAP" only works with layoutMode: "HORIZONTAL". Conflict Resolution: Figma strictly enforces hierarchy; a child set to FILL (Stretch) forces the parent axis to FIXED. Best Practice: Use layoutSizingHorizontal / layoutSizingVertical to prevent invalid state errors.

**Property Application Order**:
- **Step 1: Enable Auto Layout** - Set layoutMode: "HORIZONTAL" or "VERTICAL". Critical: You cannot set spacing, padding, or sizing modes until this is active.
- **Step 2: Set Wrapping (Conditional)** - If layout is wrapped, set layoutWrap: "WRAP". Constraint: This throws an error if layoutMode is "VERTICAL".
- **Step 3: Apply Sizing Shorthands (Recommended)** - Set layoutSizingHorizontal and layoutSizingVertical to "FIXED", "HUG", or "FILL". Why: These modern API properties automatically handle the complex interdependence between primaryAxisSizingMode, counterAxisSizingMode, layoutAlign, and layoutGrow.
- **Step 4: Detailed Layout Properties** - Set primaryAxisAlignItems, counterAxisAlignItems, itemSpacing, and padding.
- **Final: Child Constraints** - Apply layoutPositioning ("AUTO" or "ABSOLUTE") for children.

**Layout Constraints & Conflicts**:
- **Invalid Combinations**:
  - Vertical Wrap: layoutMode: "VERTICAL" + layoutWrap: "WRAP" is impossible. You must use Horizontal mode for wrapping grids.
  - Hug + Fill Conflict: A parent frame cannot be set to HUG (Auto) on an axis if its child is set to FILL (Stretch) on that same axis.
- **Figma's Resolution**: If you force a child to FILL via the UI, Figma auto-switches the parent to FIXED. In the API, this can result in ignored properties or inconsistent states if not ordered correctly.
- **Auto-corrections**:
  - Setting layoutAlign: "STRETCH" (Fill) on a child strictly requires the parent's corresponding axis to be "FIXED".
  - Setting layoutGrow: 1 forces the axis to behave as "FIXED" for sizing calculations.

**Best Practices**:
- **Performance**:
  - Use Shorthands: Using layoutSizingHorizontal is significantly more performant and less error-prone than manually setting layoutGrow, layoutAlign, and primaryAxisSizingMode individually, as it reduces the number of IPC (Inter-Process Communication) calls between your plugin code and Figma's core.
  - Avoid Read-After-Write: Do not read a node's size immediately after setting a layout property. This forces a layout reflow. Batch all your "writes" first, then do any necessary "reads".
- **Error Handling**:
  - Wrap Logic: Always check node.type === "FRAME" (or equivalent) before applying layout props.
  - Try-Catch Blocks: Wrap specifically the layoutWrap assignment in a try-catch block, as it is the most likely property to throw a hard error if the axis orientation doesn't match.

**Common Pitfalls**:
- **The "Vertical Wrap" Trap**: Attempting to create a wrapping column (like a masonry layout) by setting layoutMode: "VERTICAL" and layoutWrap: "WRAP". This will crash the plugin. You must use a Horizontal layout with a fixed width to achieve wrapping.
- **Missing Parent Context**: Setting layoutGrow: 1 on a node that is not inside an auto-layout frame has no effect or may be ignored.

**Recommendations for Our Pipeline**:
- **Node-factory Changes**: Ensure frames are initialized with a default layoutMode (e.g., NONE) to prevent accidental layout calculations during creation.
- **Post-processor Changes**:
  - Adopt layoutSizing...: Replace logic that calculates primaryAxisSizingMode + counterAxisSizingMode with the direct mapping of CSS flex-grow / width -> layoutSizingHorizontal (FIXED/FILL/HUG).
  - Parent-First Resolution: Resolve Layout Mode on the parent before processing children's sizing. The parent must be FIXED for the child to successfully FILL.
- **Error Handling Improvements**: Add a specific check: if (css.flexWrap === 'wrap' && css.flexDirection === 'column') -> Log a warning that Figma does not support vertical wrapping; fallback to HORIZONTAL or remove wrapping.

---

## **FOLLOW-UP RESEARCH NEEDED: Recursive Processing Workflow**

**Context**: Based on the layout property dependencies discovered above (parent-first resolution, property order), we need to understand the optimal workflow for our recursive node creation and layout application.

**Current Implementation**: We have preprocessing → node-factory → post-processor pipeline with recursive tree processing.

**Critical Questions**:
1. **Node Creation Strategy**: Should we create the entire node tree first, then apply layout properties top-down? Or create + apply layout recursively as we go?
2. **Canvas Attachment Timing**: When should nodes be attached to the canvas? Immediately upon creation, or after all layout properties are set?
3. **Parent-Child Processing Order**: How do we ensure parent layout is resolved before processing children, given the "parent must be FIXED before child can FILL" constraint?
4. **Performance Optimization**: What's the most efficient way to handle deep hierarchies without triggering excessive layout reflows?
5. **Error Recovery**: If a parent layout fails, how do we handle children gracefully?
6. **Memory vs Canvas Trade-offs**: Keep nodes in memory during processing vs attach to canvas immediately?

**Search Terms**: 
"Figma plugin recursive node creation performance"
"Figma plugin canvas attachment timing layout reflow"
"Figma plugin parent child layout dependencies processing order"

**Research Format**:
```
**Optimal Processing Strategy**:
- Node creation: [create all first vs recursive]
- Layout application: [top-down vs bottom-up vs mixed]
- Canvas attachment: [timing recommendations]

**Parent-Child Dependencies**:
- Processing order: [how to handle layout dependencies]
- Error handling: [graceful degradation strategies]

**Performance Recommendations**:
- Memory management: [when to keep in memory vs canvas]
- Layout reflow: [how to minimize expensive operations]
- Batch operations: [optimal batching strategies]

**Implementation Changes Needed**:
- Node-factory: [modifications needed]
- Post-processor: [workflow changes]
- Error handling: [new strategies]
```

**Why This Research Matters**: The layout property dependencies we discovered mean our current recursive processing might need restructuring to handle parent-first resolution correctly and optimize performance.

---

## **FOLLOW-UP RESEARCH RESULTS: Recursive Processing Workflow**

**Optimal Processing Strategy**:
1. **Node Creation & Hierarchy**: The "Detached Root" Strategy
   - To maximize performance and prevent layout thrashing (unnecessary reflows), do not build directly on the live canvas.
   - Strategy: Create a single root frame, immediately detach it, build the entire recursive tree in memory, and attach it to the canvas only once finished.
   - Implementation:
     ```typescript
     // 1. Create root
     const rootNode = figma.createFrame();
     // 2. Detach immediately to prevent rendering updates
     rootNode.remove(); 
     
     // 3. Build recursive tree (Top-Down)
     processNode(rootNode, cssData);
     
     // 4. Single attachment triggers one layout calculation
     figma.currentPage.appendChild(rootNode);
     ```
   - Why: figma.createFrame() adds nodes to the currentPage by default. Building a deep tree "live" triggers a render update for every node insertion. Detaching the root essentially gives you an "off-screen" buffer.

2. **Parent-Child Layout Processing Order**:
   - You must use a Top-Down approach for structural creation but a carefully ordered Two-Pass approach for layout property application to satisfy the FIXED vs FILL dependency.
   - **Pass 1: Structure & Layout Mode (Top-Down)**
     - Create the Node.
     - IMMEDIATELY set layoutMode (HORIZONTAL/VERTICAL).
     - Reason: You cannot set layoutSizing or alignment on a frame until layoutMode is active.
   - **Pass 2: Sizing Resolution (Parent-First)**
     - Constraint: A child cannot be set to FILL (Stretch) if the parent is set to HUG (Auto) on the same axis.
     - Logic: Set Parent layoutSizingHorizontal/Vertical → Check Validity: If Parent is HUG, ensure no children are queued to be FILL. If a child must be FILL (based on CSS flex: 1), you must forcefully switch the Parent to FIXED or the Child to FIXED → Recurse to Children.

**Performance Recommendations**:
- **The "Read-After-Write" Ban**: Never read a geometric property (like node.width, node.height, or absoluteRenderBounds) immediately after setting a layout property. Consequence: This forces Figma to synchronously recalculate the entire layout engine to give you the value, causing massive slowdowns (up to 50x slower). Solution: If you need to measure text to determine "HUG" vs "FIXED", do it in a preliminary "Measurement Pass" before you start building nodes.
- **Batch Operations**: Grouping appendChild calls is irrelevant if you use the "Detached Root" strategy. However, minimizing IPC (Inter-Process Communication) is key. If using layoutSizingHorizontal (the shorthand), you save 3 separate setters (grow, align, sizingMode).

**Error Handling & Recovery**:
- **Safe Property Application**: Wrap "dangerous" properties (specifically layoutWrap and layoutSizing) in individual try/catch blocks. Fallback: If setting layoutSizing: "FILL" fails (likely due to a parent conflict), catch the error and fallback to "FIXED" with the calculated pixel width from your CSS pre-processor.
- **Invalid CSS Scenarios**: Scenario: CSS flex-direction: column-reverse. Figma Limit: No reverse layouts. Fix: Reverse the child array order in your node factory before creating Figma nodes.

**Implementation Changes Needed**:
- **Node Factory**: Implement root.remove() pattern. Return the detached root to the main context.
- **Post-Processor**: Split into two phases: 1. Structure Phase: createNode → layoutMode. 2. Sizing Phase: Apply sizing → padding → spacing.
- **Safety**: Add a "Conflict Resolver" utility: if (parent.sizing === 'HUG' && child.sizing === 'FILL') { parent.sizing = 'FIXED'; }
- **Optimization**: Audit code to remove ALL node.width/height reads during the build loop.