# Flexbox Layout Research

## Research Prompt

**Context**: We're building a Figma plugin that converts CSS layouts to Figma's layout system. Currently experiencing HUG vs STRETCH conflicts where flex containers set to HUG children but flex children set to STRETCH, causing children to become smaller than their content.

**Figma Layout Context**:
- **HUG**: Size based on content (like CSS `width: fit-content`)
- **FILL**: Take all available space (like CSS `width: 100%`)
- **FIXED**: Explicit pixel dimensions (like CSS `width: 300px`)

**Current Problem**: Flex containers with `layoutMode: 'VERTICAL'` and `primaryAxisSizingMode: 'HUG'` containing children with `layoutAlign: 'STRETCH'` create sizing conflicts.

## Search Terms
"CSS flexbox flex-grow flex-shrink flex-basis sizing conflicts"
"flexbox container sizing fit-content vs available space"
"flex items ignore content size vs respect content"

## Key Questions
1. When do flex items ignore their content size vs respect it?
2. How do flex-grow/flex-shrink interact with explicit width/height?
3. What are the exact rules for flex container sizing (fit-content vs available space)?
4. Common flexbox sizing conflicts and solutions?
5. How does `align-items: stretch` interact with flex container sizing?
6. When should flex containers use intrinsic vs extrinsic sizing?

## Research Format
```
**Key Behaviors**:
- [Bullet point of core behavior]

**Sizing Rules**:
- Container width: [when does it hug vs fill]
- Container height: [when does it hug vs fill]
- Item sizing: [when do items stretch vs hug content]

**Flex Properties Interaction**:
- flex-grow + explicit width: [behavior]
- flex-shrink + min-content: [behavior]
- align-items stretch + container hug: [behavior]

**Common Edge Cases**:
- [Edge case that breaks layouts]

**Figma Mapping Recommendations**:
- When to use HUG vs FILL for flex containers
- When to use STRETCH vs HUG for flex items
- How to detect sizing conflicts before they occur
```

---

## Research Results

**Key Behaviors**:
- **Constraint-Based Sizing**: Flex items attempt to size themselves based on their flex-basis (or width/height if basis is auto) first.
- **Shrinking Priority**: When space is insufficient, items shrink based on flex-shrink. Crucially, flex items will not shrink below their minimum intrinsic size (content size) by default, because the default min-width / min-height for flex items is auto (effectively min-content), not 0.
- **Growing Dependency**: flex-grow only functions when there is positive free space. If a container is set to HUG (CSS fit-content or max-content), the container sizes itself exactly to the items, leaving zero free space, rendering flex-grow ineffective.

**Sizing Rules**:
- **Container Width (HUG/Intrinsic)**:
  - Row: Sum of child widths + gaps.
  - Column: Width of the widest child (determined by its content or fixed width).
- **Container Height (HUG/Intrinsic)**:
  - Row: Height of the tallest child.
  - Column: Sum of child heights + gaps.
- **Item Sizing**:
  - HUG (Content): Uses flex-basis: auto (or specific width) and flex-grow: 0.
  - FILL/STRETCH (Available Space):
    - Main Axis: Uses flex-grow: 1 (and often flex-basis: 0 to ignore content size). Requires the container to have an extrinsic size (FIXED or FILL) to define the space to grow into.
    - Cross Axis: Uses align-self: stretch. Requires the container to have a defined cross-size (either fixed or determined by the largest sibling).

**Flex Properties Interaction**:
- **flex-grow + Explicit Width**: If flex-basis is set to a value (e.g., 0 or a px value), it overrides width. If flex-basis is auto, the explicit width acts as the starting point. flex-grow adds space on top of that base size.
- **flex-shrink + min-content**: Even with flex-shrink: 1, an item will stop shrinking at its text/content limit unless min-width: 0 (row) or min-height: 0 (column) is explicitly set to override the automatic minimum.
- **align-items: stretch + Container HUG**:
  - In a Column (Vertical) container with width: hug (fit-content): The container width is dictated by the widest child's intrinsic content. All other stretch children expand to match this widest sibling.
  - Conflict: If a child is set to width: 100% (or similar) inside a fit-content container, it creates a circular dependency. Browsers resolve this by using the child's intrinsic size (max-content) to size the container, effectively treating the child as "HUG" despite the "STRETCH" command.

**Common Edge Cases**:
- **The "HUG + FILL" Deadlock**: A container set to HUG (main axis) and a child set to FILL (main axis) results in the child failing to grow. The container collapses to the child's intrinsic size (basis), often making the child look smaller than intended if the basis was 0.
- **Text Wrapping Collapse**: In a Vertical HUG container, a text child with align-self: stretch and width: auto may refuse to wrap because the container (HUG) expands to accommodate the full non-wrapped text width.
- **Zero-Size Collapse**: If flex-basis: 0 is used with flex-grow: 1 inside a HUG container, the element may collapse to 0px because the container sees "0px" as the content size and provides no extra space to grow.

**Figma Mapping Recommendations**:
- **When to use HUG vs FILL for flex containers**:
  - Use HUG (Intrinsic): When the container should adapt to the size of its children (e.g., buttons, lists).
  - Use FILL (Extrinsic): When the container defines the layout grid or page structure (e.g., main content areas, sidebars). Crucial: If children are set to FILL (Grow), the container MUST be FIXED or FILL.
- **When to use STRETCH vs HUG for flex items**:
  - STRETCH (Fill/Grow): Only use if the parent has a defined size (Fixed/Fill) in that axis.
  - HUG (Fit): Use for elements that determine their own size (icons, text labels).
- **Detecting Conflicts**:
  - Flag: Parent primaryAxisSizingMode: 'HUG' + Child layoutGrow: 1 (Main Axis FILL). Resolution: Change child to Fixed/Hug or Parent to Fill/Fixed.
  - Flag: Parent counterAxisSizingMode: 'HUG' + Child layoutAlign: 'STRETCH' (Cross Axis FILL) containing text. Resolution: This is valid (sizes to widest sibling), but ensure at least one sibling has a defined or max-content width to prevent infinite expansion or zero-width collapse.