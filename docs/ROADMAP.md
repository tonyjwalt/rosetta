# Rosetta Roadmap

## Phase 1: Layout Fidelity ✅

Stabilize the HTML→Figma pipeline for real-world captures.

- [x] **Table support** (moderate): `display: table` → vertical auto-layout, `table-row` → horizontal, `table-cell` → fixed-width from computed rect
- [x] **Z-index layer ordering**: Sort children within each parent frame by z-index, preserve DOM order as tiebreaker
- [x] **CSS variable capture**: Extend extractor to capture `var()` references alongside resolved computed values
- [x] **Real-world capture testing**: Run captures against diverse pages, identify and fix failure patterns

## Phase 2: Variable Binding (short-term)

Connect CSS variables to Figma's variable system.

- [x] **Figma Variables API integration**: Node factory uses `figma.variables` to bind paint/text properties
- [x] **Bind-or-create logic**: Check for existing variable → bind; if missing → create in "Rosetta Imports" collection → bind
- [x] **Fidget library connection**: Existing Fidget variables matched by name automatically
- [x] **FLOAT variable binding**: Padding, gap, fontSize, borderRadius bound as FLOAT variables
- [ ] **Summary feedback**: Show count of variables bound/created after processing

## Phase 3: Component Instantiation (medium-term)

Use real Figma component instances when a design system match is found.

- [ ] **Component resolver**: Match Capture metadata to Figma library components via `component-mappings.json`
- [ ] **React fiber extraction**: Capture component names, props, and variant data from fiber tree
- [ ] **Instance insertion**: Replace layer subtree with Figma component instance for matches; render layers for misses
- [ ] **Chrome extension**: Ergonomic extraction from browser (auto-detects React vs DOM, sends Capture to plugin)

## Phase 4: Pattern Detection & Auto-Componentization (later)

Identify repeated structures and extract design tokens.

- [ ] **Structural fingerprinting**: DOM hierarchy + style similarity analysis for repeated elements (3+ threshold)
- [ ] **Token extraction**: Color palettes, typography scales, spacing systems from capture data
- [ ] **Component creation**: Generate new Figma components from detected patterns
- [ ] **Instance replacement**: Swap repeated elements for component instances with property overrides

---

## Deferred

| Item | Reason |
|------|--------|
| Semantic type system | Not needed until pattern detection (Phase 4) |
| Performance optimization | Premature — no evidence of bottlenecks at current scale |
| Demo platform extensions | Not user-facing value |
| Animations / advanced SVG / custom fonts | Not requested by designers |
| `@rosetta-analyzer` enhancements | Depends on Springfield integration; revisit at Phase 3 |

---

*For completed work, see [COMPLETED.md](COMPLETED.md)*
