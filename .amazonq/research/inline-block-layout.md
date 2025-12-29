# Inline-Block Layout Research

## Research Prompt

**Context**: We're building a Figma plugin that converts CSS layouts to Figma's layout system. Currently missing inline-block layout support - need to implement horizontal flow with block properties.

**Figma Layout Context**:
- **layoutMode: 'HORIZONTAL'**: Horizontal arrangement of children
- **counterAxisAlignItems**: Vertical alignment (TOP, CENTER, BOTTOM, BASELINE)
- **itemSpacing**: Gap between inline-block elements

**Current Gap**: No implementation of CSS `display: inline-block` behavior. Need to understand baseline alignment and wrapping behavior.

## Search Terms
"CSS display inline-block baseline alignment wrapping behavior"
"CSS inline-block anonymous inline box text baseline"
"CSS inline-block width height margins padding behavior"

## Key Questions
1. How does baseline alignment work with different font sizes?
2. What happens when inline-block elements exceed container width?
3. How do margins/padding behave differently from block elements?
4. What's the "anonymous inline box" behavior?
5. How does vertical-align affect inline-block positioning?
6. When do inline-block elements wrap to new lines?

## Research Format
```
**Key Behaviors**:
- [Bullet point of core behavior]

**Flow Behavior**:
- Horizontal arrangement: [how elements flow]
- Line wrapping: [when and how wrapping occurs]
- Baseline alignment: [default alignment behavior]

**Sizing Behavior**:
- Width/height: [how explicit dimensions work]
- Margins: [how they affect spacing and alignment]

**Common Edge Cases**:
- [Edge case that breaks layouts]

**Figma Mapping Recommendations**:
- How to implement inline flow in Figma
- Baseline alignment approximation strategies
- Handling line wrapping limitations
```

---

## Research Results

**Summary**: CSS inline-block elements flow horizontally like words in a sentence while respecting block dimensions (width, height, padding). In Figma, map this to Auto Layout (Horizontal) with Wrap enabled. Use Align to Baseline to mimic CSS's default vertical alignment, and replace implicit CSS whitespace with explicit itemSpacing.

**Key Behaviors**:
- **Hybrid Nature**: Elements sit on a line (inline) but allow explicit dimensions and vertical margins (block).
- **Vertical Alignment**: Defaults to vertical-align: baseline, aligning the element's last line of text with the parent's text baseline.
- **Whitespace**: HTML whitespace (spaces, newlines) between elements renders as a small gap (approx. 4px/0.25em), unlike block elements.

**Flow Behavior**:
- **Horizontal Arrangement**: Elements flow left-to-right (in LTR) until the line is full, creating a "line box".
- **Line Wrapping**: When an element exceeds the container's remaining width, it moves entirely to the start of the next line. It does not break inside (like text) unless it contains breakable content and specific break properties.
- **Baseline Alignment**:
  - Standard: The baseline is the baseline of the last line box inside the element.
  - Empty/Overflow: If the element has overflow set to anything other than visible (e.g., hidden, auto), or if it is empty, its baseline becomes its bottom margin edge.

**Sizing Behavior**:
- **Width/Height**: Explicit dimensions are respected. If width is not set, it shrinks to fit content (unlike display: block which stretches).
- **Margins/Padding**:
  - No Collapse: Vertical margins do not collapse with neighbors (unlike block elements).
  - Full Respect: Padding and margins push surrounding elements away on all sides.

**Common Edge Cases**:
- **The "Phantom" Gap**: A ~4px gap often appears between elements due to whitespace in HTML code.
- **Baseline Jump**: Adding overflow: hidden to an inline-block element triggers a sudden vertical shift because its baseline point moves from the text baseline to the bottom box edge.
- **Anonymous Inline Boxes**: Naked text strings adjacent to inline-block elements are wrapped in "anonymous inline boxes" by the browser to participate in the same formatting context.

**Figma Mapping Recommendations**:
- **CSS Feature** → **Figma Implementation Strategy**:
  - display: inline-block → Auto Layout set to Horizontal with Wrap enabled.
  - Flow → Set Resizing to Hug Contents (for auto width) or Fixed (for explicit width).
  - Baseline Alignment → Enable Align to baseline in Auto Layout settings (shortcut: select parent, press B). Note: Figma uses the first text baseline found; manual adjustment may be needed for overflow: hidden equivalents.
  - Whitespace Gaps → CSS implicit gaps must be converted to explicit itemSpacing (Gap). Default recommendation: 4px if HTML is not minified.
  - Anonymous Boxes → Wrap any raw text strings in their own Text Layers so they become siblings in the Auto Layout.
  - vertical-align: top/middle → Change Auto Layout alignment to Top-Left or Center-Left.