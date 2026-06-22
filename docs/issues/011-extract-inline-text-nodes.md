# Extract inline text nodes from mixed content

## Parent

None — standalone extractor bug fix

## What to build

The DOM extractor (`extractor/extractor.js`) currently uses `element.children` (HTMLCollection) to recurse into child elements. This skips bare `Text` nodes that are siblings of elements in mixed-content containers.

**Example HTML:**
```html
<div class="callout-headline">
  <span class="tri">▲</span>
  You pay
  <span class="amount">$847 more</span>
  per year than the typical residential property
</div>
```

**Current output:** Only the two `<span>` elements are captured. "You pay" and "per year than..." are lost entirely.

**Expected output:** All content is captured in DOM order — text nodes emitted as inline text entries between the element children.

### Fix

In the "Recursively get children" section (line ~434), switch from `element.children` to `element.childNodes` and handle both element nodes and text nodes:

1. Iterate `element.childNodes` instead of `element.children`
2. For `Node.ELEMENT_NODE` children — recurse as before (`extractStyles(child)`)
3. For `Node.TEXT_NODE` children — if the text content is non-whitespace, emit a synthetic NodeData with:
   - `tag: "TEXT_NODE"`
   - `text: textContent.trim()`
   - Text styling inherited from the parent element (`color`, `fontSize`, `fontFamily`, etc.)
   - `display: "inline"`
   - No dimensions (let Figma auto-size via HUG)

The existing single-text-node optimization (line ~319) can remain as-is — it handles the common case of elements containing only text. The new logic handles the mixed-content case.

### Edge cases

- Whitespace-only text nodes (newlines, indentation) must be skipped
- Text nodes inside `<pre>` or `white-space: pre` elements should preserve whitespace
- The `cssVariables` from the parent should propagate to synthetic text nodes (they inherit color)

## Acceptance criteria

- [x] Mixed content `<div>text <span>element</span> text</div>` produces 3 children in order
- [x] Whitespace-only text nodes between elements are not emitted
- [x] Text styling (color, font, size) on synthetic text nodes comes from the parent's computed style
- [x] `cssVariables.color` from parent propagates to text node children
- [x] Elements that contain only a single text node still use the existing optimization (no regression)
- [x] DOM order is preserved — text nodes appear between their sibling elements

## Blocked by

None
