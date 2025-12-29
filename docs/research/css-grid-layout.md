# CSS Grid Layout Research

## Research Prompt

**Context**: We're building a Figma plugin that converts CSS layouts to Figma's layout system. Currently experiencing uneven grid space distribution where `minmax(300px, 1fr)` with 2 cards results in Card 1 = 300px, Card 2 = 500px instead of both cards = 400px (800px ÷ 2).

**Figma Layout Context**:
- **layoutGrow**: Similar to CSS `flex-grow` for space distribution
- **minWidth/minHeight**: Minimum dimensions before growth
- **Grid gaps**: Handled via `itemSpacing` property

**Current Problem**: Grid items not distributing space evenly when using minmax + fr units. Space calculation algorithm appears incorrect.

## Search Terms
"CSS grid minmax fr units space distribution grid-template-columns"
"CSS grid space distribution algorithm minmax calculation"
"CSS grid track sizing fr units vs auto vs minmax"

## Key Questions
1. How does `minmax(300px, 1fr)` actually distribute space with multiple items?
2. What's the difference between `1fr` and `auto` in grid sizing?
3. How do grid gaps affect space calculations?
4. Grid item sizing priority: content vs grid track vs explicit dimensions?
5. When do fr units distribute remaining space vs total space?
6. How does minmax interact with available space calculations?

## Research Format
```
**Key Behaviors**:
- [Bullet point of core behavior]

**Sizing Rules**:
- minmax(min, max): [exact calculation behavior]
- fr units: [how they distribute space]
- Grid gaps: [how they affect available space]

**Space Distribution Algorithm**:
- Step 1: [first calculation step]
- Step 2: [second calculation step]
- Final: [how remaining space is distributed]

**Common Edge Cases**:
- [Edge case that breaks layouts]

**Figma Mapping Recommendations**:
- How to calculate layoutGrow values from fr units
- How to handle minmax constraints in Figma
- Grid gap calculation for itemSpacing
```

---

## Research Results

**Summary**: The uneven 300px/500px distribution occurs because CSS Grid items have a default min-width: auto. If Card 2 contains content (e.g., a long word or image) that creates a min-content size of 500px, the grid algorithm forces that track to 500px before distributing any fr space. To fix this and achieve the expected 400px/400px, apply min-width: 0 to the grid items in CSS.

**Key Behaviors**:
- **Default Minimum Sizing**: Grid items do not default to 0 width. They default to min-width: auto, meaning they cannot shrink below the size of their content (or longest word) unless explicitly overridden.
- **Priority of Content**: In the track sizing algorithm, content size takes priority over fr distribution if the content is larger than the minmax minimum.
- **Grid Blowout**: This is a common edge case where a track defined as minmax(300px, 1fr) expands beyond 300px not because of available space, but because its content refuses to wrap or shrink.

**Sizing Rules**:
- **minmax(min, max)**:
  - min: Acts as a hard floor. The track will never be smaller than this value. Crucially, if min-width: auto (default) is active, the effective minimum is max(defined_min, content_min_size).
  - max: The target size. If set to 1fr, it attempts to fill remaining space after the minimums are satisfied.
- **fr units**: Represents a fraction of the leftover space (free space). Leftover space is calculated after all gaps and non-flexible base sizes (including the effective minimums of minmax tracks) are subtracted.
- **Grid gaps**: Gaps are subtracted from the grid container's total available space before any track sizing occurs. Available Space = Container Width - Total Gaps.

**Space Distribution Algorithm**:
For grid-template-columns: repeat(2, minmax(300px, 1fr)) in an 800px container with no gap:
- **Step 1: Determine Base Sizes**
  - The algorithm calculates the base minimum size for each track.
  - Card 1 (Empty/Small): Base = 300px (defined min).
  - Card 2 (Large Content): If content is 500px wide, Base = max(300px, 500px) = 500px.
- **Step 2: Calculate Free Space**
  - Free Space = Container (800px) - Sum(Base Sizes) - Gaps (0).
  - Free Space = 800px - (300px + 500px) = 0px.
- **Final Distribution**:
  - Since Free Space is 0, the 1fr component has nothing to distribute.
  - Final Sizes: Card 1 = 300px, Card 2 = 500px.
  - Note: If both cards had small content, Base would be 600px (300+300). Free Space = 200px. Each 1fr gets 100px. Final = 400px each.

**Common Edge Cases**:
- **The min-width: auto Trap**: A grid item with a long string, large image, or white-space: nowrap will force the track width to match that content, effectively ignoring the 1fr intended distribution. Fix: Set min-width: 0 (or min-width: 1px) on the grid item itself to allow the fr logic to shrink the item below its content size.
- **min > max**: If the calculated minimum size (e.g., 300px) is larger than the maximum size (which is rare with fr, but possible with fixed units), the max is ignored, and the track stays at the min size.

**Figma Mapping Recommendations**:
- **CSS to Figma Mapping**:
  - 1fr → Resizing: Fill container (layoutGrow: 1)
  - 2fr → Resizing: Fill container (layoutGrow: 2)
  - minmax(300px, 1fr) → Min Width: 300 + Resizing: Fill
  - gap: 20px → Gap between items: 20
  - min-width: auto → Warning: Figma does not naturally replicate the "blowout" bug
- **Recommendation for Plugin Logic**: Unless you specifically need to reproduce the CSS "blowout" bug, convert minmax(300px, 1fr) to Figma Fill + Min Width 300. This will result in the "correct" 400px/400px split the user likely expects. If strictly converting existing CSS that relies on content sizing, you must measure the content's rendered width to set the Figma Min Width.