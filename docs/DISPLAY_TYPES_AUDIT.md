# CSS Display Types - Complete Inventory & Support Status

## Currently Supported (in `src/layout-rules.ts`)
- ✅ `block` - Stack vertically, fill width, hug height
- ✅ `inline` - Flow horizontally, wrap, size to content  
- ✅ `inline-block` - Flow horizontally, size to content
- ✅ `flex` - Direction-aware with flex-grow support
- ✅ `grid` - CSS Grid layout with auto-fit support
- ✅ `none` - Element not displayed (handled elsewhere)

## Missing Display Types (Fallback to `default`)

### Table Display Types
- ❌ `table` - Block-level table container
- ❌ `table-row` - Table row
- ❌ `table-cell` - Table cell
- ❌ `table-column` - Table column (rarely used)
- ❌ `table-column-group` - Table column group (rarely used)
- ❌ `table-header-group` - Table header (`<thead>`)
- ❌ `table-footer-group` - Table footer (`<tfoot>`)
- ❌ `table-row-group` - Table body (`<tbody>`)
- ❌ `table-caption` - Table caption
- ❌ `inline-table` - Inline-level table container

### List Display Types
- ❌ `list-item` - List item with marker (bullet/number)

### Ruby Display Types (East Asian Typography - Very Rare)
- ❌ `ruby` - Ruby annotation container (for Japanese/Chinese pronunciation guides)
- ❌ `ruby-base` - Ruby base text
- ❌ `ruby-text` - Ruby annotation text
- ❌ `ruby-base-container` - Ruby base container
- ❌ `ruby-text-container` - Ruby text container

### Modern CSS Display Types (CSS3+ - Limited Usage)
- ❌ `flow-root` - Block container that establishes new block formatting context (modern alternative to clearfix)
- ❌ `contents` - Element's box is replaced by its contents (CSS3, limited browser support)

## Real-World Usage Frequency (Estimated)

### High Priority (Common)
1. **`table`** - Very common in data tables, legacy layouts
2. **`table-cell`** - Common in table structures
3. **`table-row`** - Common in table structures  
4. **`list-item`** - Common in `<li>` elements
5. **`inline-table`** - Occasionally used for inline tables

### Medium Priority (Occasional)
6. **`table-caption`** - Used in accessible tables
7. **`table-header-group`** - Used in semantic tables (`<thead>`)
8. **`table-footer-group`** - Used in semantic tables (`<tfoot>`)
9. **`table-row-group`** - Used in semantic tables (`<tbody>`)
10. **`flow-root`** - Modern CSS for clearing floats

### Low Priority (Very Rare - Specialized Use Cases)
11. **`table-column`** - Rarely used
12. **`table-column-group`** - Rarely used  
13. **`flow-root`** - Modern CSS alternative to clearfix (CSS3+)
14. **`contents`** - Modern CSS, limited browser support (CSS3+)
15. **`ruby`** - East Asian typography only (Japanese/Chinese pronunciation)
16. **`ruby-*`** - East Asian typography only

## Current Fallback Behavior

**All missing display types** → `LAYOUT_RULES.default`:
- `layoutMode: 'NONE'` (no auto-layout)
- `primaryAxisSizingMode: 'FIXED'`
- `counterAxisSizingMode: 'FIXED'`
- No layout sizing properties
- **Silent fallback** - no logging

## Confirmed Implementation Plan

### ✅ Implement (High + Medium Priority)
- `table` → Grey box placeholder
- `table-cell` → Grey box placeholder  
- `table-row` → Grey box placeholder
- `list-item` → `block` + pseudo-bullet
- `inline-table` → `inline-block`
- `table-caption` → `block` + center alignment
- `table-header-group` → `block` fallback
- `table-footer-group` → `block` fallback
- `table-row-group` → `block` fallback

### ❌ Skip (Specialized - Log Only)
- `flow-root` → Fallback to `default` + log
- `contents` → Fallback to `default` + log
- `ruby-*` → Fallback to `default` + log
- `table-column*` → Fallback to `default` + log

## Implementation Notes

### Grey Box Placeholder Strategy
For complex display types (`table`, `table-row`, `table-cell`):
- Create frame with light grey background
- Add text node: "Unsupported: display: [type]"
- Maintain original dimensions if available
- Log warning with element context

### List Item Strategy
For `list-item`:
- Use `block` layout rule as base
- Detect parent element type (`<ol>` vs `<ul>`)
- Add pseudo-content: "• " for `<ul>`, "1. " for `<ol>`
- Prepend to text content or create separate text node

### Logging Strategy
- Log once per unique display type per processing session
- Include: display type, element nodeId, element type
- Format: `"Unsupported display type: table (element: div#header)"`
- Keep messages concise as requested