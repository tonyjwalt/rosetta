# Block Layout Research

## Research Prompt

**Context**: We're building a Figma plugin that converts CSS layouts to Figma's layout system. Currently missing proper block-level element behavior - need to implement basic block layout mode.

**Figma Layout Context**:
- **Frame nodes**: Can contain children and have layout properties
- **layoutMode**: Can be 'NONE' (absolute positioning) or 'VERTICAL'/'HORIZONTAL' (auto-layout)
- **primaryAxisSizingMode**: HUG, FILL, or FIXED for main axis sizing

**Current Gap**: No implementation of CSS `display: block` behavior. Need to understand default sizing and stacking behavior.

## Search Terms
"CSS display block layout behavior width height auto"
"CSS block level elements default sizing margin collapse"
"CSS block formatting context width 100% behavior"

## Key Questions
1. What is the exact default sizing behavior? (width: auto = 100% of parent?)
2. How does margin collapse work between block elements?
3. When does a block element NOT take full width?
4. How do block elements handle overflow and text wrapping?
5. What's the difference between `width: auto` and `width: 100%`?
6. How do block elements establish containing blocks?

## Research Format
```
**Key Behaviors**:
- [Bullet point of core behavior]

**Default Sizing Rules**:
- Width: [default behavior and exceptions]
- Height: [default behavior]
- Margins: [collapse behavior]

**Stacking Behavior**:
- Vertical flow: [how elements stack]
- Margin collapse: [when and how it happens]

**Common Edge Cases**:
- [Edge case that breaks layouts]

**Figma Mapping Recommendations**:
- How to implement block stacking in Figma
- When to use VERTICAL layoutMode vs NONE
- How to handle margin collapse in Figma's system
```

---

## Research Results

**Key Behaviors**:
- Vertical Stacking: Block-level elements stack vertically, one after another, by default.
- Full Width: They occupy the entire horizontal space of their container (effectively width: 100% of the parent's content box) unless a specific width is set.
- Line Breaking: A block element forces a new line before and after itself.
- Box Model: They respect width, height, margin, and padding properties.

**Default Sizing Rules**:
- **Width (auto)**: 
  - Behavior: The element fills the available width of its parent container.
  - Calculated as: width = parent content width - (element margins + element borders + element padding). It fits inside the parent without overflowing.
  - Exceptions: If the element is floated, absolutely positioned, or part of a Flex/Grid context, it typically shrinks to fit its content (shrink-to-fit) rather than expanding.
- **Width (100%)**:
  - Difference from auto: Sets the content width to exactly 100% of the parent's width. If the element has margins, padding, or borders (without box-sizing: border-box), it will overflow the container.
- **Height (auto)**:
  - Behavior: Expands vertically to fit all child content (text, other blocks). It effectively "hugs" its content.
  - Exceptions: If empty and no height/padding/border is set, height is 0.
- **Margins**:
  - Collapse: Vertical margins between adjacent block-level boxes (siblings) and nested blocks (parent/child) collapse into a single margin.

**Stacking Behavior**:
- **Vertical Flow**: Elements lay out top-to-bottom. The vertical distance between two sibling blocks is determined by margin collapse.
- **Margin Collapse**:
  - Sibling Collapse: When top and bottom margins of adjacent siblings touch, they merge. The distance is the maximum of the two margins (e.g., margin-bottom: 20px vs margin-top: 30px results in a 30px gap, not 50px).
  - Parent/Child Collapse: A parent's top margin collapses with its first child's top margin (and bottom with last child) if there is no border, padding, or inline content separating them. The larger margin effectively ends up outside the parent.
  - Prevention: Collapse does not happen if the parent establishes a new Block Formatting Context (e.g., overflow: hidden, display: flex, absolute positioning) or has padding/borders.

**Common Edge Cases**:
- **Width: 100% Overflow**: Adding padding to an element with width: 100% pushes it outside the parent bounds (unless box-sizing: border-box is used).
- **Disappearing Margins**: Margins on empty block elements collapse entirely (top and bottom merge), potentially making the element take up zero vertical space.
- **Float Interaction**: Block elements ignore floated siblings for positioning (sliding under them) unless they establish a BFC (e.g., overflow: hidden), which forces them to sit next to the float.

**Figma Mapping Recommendations**:
- **Layout Mode**: Map display: block to Auto Layout with Direction: Vertical (layoutMode: "VERTICAL").
- **Sizing**:
  - Width auto → Fill Container (layoutSizingHorizontal: "FILL").
  - Width fixed → Fixed Width (layoutSizingHorizontal: "FIXED").
  - Height auto → Hug Contents (layoutSizingVertical: "HUG").
- **Margin Collapse Handling**:
  - Figma does not support margin collapse. (It uses itemSpacing which is additive).
  - Strategy: You must pre-calculate the resolved spacing in the plugin logic.
  - Compare margin-bottom of Element A and margin-top of Element B.
  - Apply the max() value as the itemSpacing (gap) in the Figma Auto Layout frame, or as specific padding on the text node if not using gap.
  - Parent/Child: If a child's margin collapses out of the parent in CSS, apply that value to the Parent's outer padding/margin in Figma, rather than the child's layer.
- **Overflow**: Map CSS overflow: hidden to Figma clipsContent: true.