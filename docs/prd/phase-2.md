# Phase 2: Variable Binding

**Status: Active**

## Problem Statement

When Rosetta creates Figma layers, all colors, spacing, and typography values are flat literals — `rgb(37, 99, 235)` instead of a reference to `--color-primary`. Designers lose the semantic relationship between design tokens and visual properties. If the design system updates a token value, Rosetta-generated frames don't update with it. Designers must manually rebind values to Figma variables, which is tedious and error-prone.

Phase 1 added CSS variable capture to the extractor — the data is now available in Captures. This phase consumes that data to produce Figma output with live variable bindings.

## Solution

During node creation, when a property has a CSS variable reference in the Capture, bind it to a Figma variable. If the variable already exists in the file (e.g., from the Fidget design system library), bind to it. If not, create it in a "Rosetta Imports" collection, then bind. The result: designers get structured, token-linked output they can maintain over time.

## User Stories

1. As a designer, I want text colors that use CSS variables to be bound to Figma variables, so that I can update the token once and see it propagate across the file.
2. As a designer, I want background colors from CSS variables to bind to existing Figma variables when the names match, so that Rosetta output connects to my design system automatically.
3. As a designer, I want CSS variables that don't exist in my file to be created in a "Rosetta Imports" collection, so that I get a structured token system without manual setup.
4. As a designer, I want border colors, spacing (padding/gap), and font sizes from CSS variables to also bind to Figma variables, so that the full range of design tokens is connected.
5. As a designer, I want to see which variables were bound vs created after a capture, so that I know what connected to my system and what's new.
6. As a designer, I want Rosetta output to look identical whether or not variables are bound, so that variable binding is purely additive metadata — not a visual change.

## Vertical Slices

Each slice is end-to-end demoable: extractor → plugin → visible result in Figma.

### Slice 1: One color variable, bound in Figma

The thinnest possible path through the entire system.

- Node factory reads `cssVariables.color` from NodeData
- Creates a COLOR variable in "Rosetta Imports" collection (or finds existing)
- Binds the text node's fill to that variable
- **Demo:** Capture a `<p style="color: var(--my-red)">` → open Figma → select text → see variable binding in the color field

### Slice 2: Bind to existing Figma variable

- Before creating, search all local variable collections for a variable matching the CSS variable name
- If found, bind to it instead of creating a duplicate
- **Demo:** File has a Fidget variable `--color-primary` → capture a page using it → text binds to the existing variable (no new one created)

### Slice 3: Background-color variable binding

- Extend binding to `backgroundColor` → frame fill
- Same bind-or-create logic
- **Demo:** Capture a card with `background-color: var(--bg-surface)` → frame fill shows variable binding

### Slice 4: Spacing and sizing variables (padding, gap, font-size)

- Extend binding to numeric properties: padding, gap, font-size, border-radius
- These use FLOAT variables (not COLOR)
- **Demo:** Capture a container with `padding: var(--spacing-4)` → inspect frame → see padding bound to a variable

### Slice 5: Summary feedback

- After processing, show a summary: "Bound X variables (Y existing, Z created)"
- Report via the plugin's existing error/info reporting system
- **Demo:** Run capture → see "Bound 12 variables (3 existing, 9 created)" in the plugin UI

## Implementation Decisions

### Variable lookup strategy

Search order for matching an existing variable:
1. Search all local variable collections by variable name (exact match on `name` field)
2. Match is case-sensitive (CSS variables are case-sensitive)
3. If multiple matches exist across collections, prefer the first found (deterministic, not random)

### Variable naming

Figma variables use `/` as a group separator. CSS variables use `--` prefix with `-` separators. The mapping:
- `--color-primary` → Figma variable named `color-primary` (strip leading `--`)
- If creating in "Rosetta Imports", use the CSS name as-is (minus `--`) with no additional grouping

### Variable types

Figma variables have typed "resolved types":
- `COLOR` — for color properties (color, background-color, border-color, fill, stroke)
- `FLOAT` — for numeric properties (padding, gap, font-size, border-radius, opacity)

The node factory determines which type to create based on which CSS property the variable was used for.

### Binding API

Figma's Variables API:
- `figma.variables.getLocalVariableCollections()` — find existing collections
- `figma.variables.getLocalVariables()` — search for existing variables
- `figma.variables.createVariableCollection("Rosetta Imports")` — create collection (once, on first need)
- `figma.variables.createVariable(name, collectionId, resolvedType)` — create variable
- `node.setBoundVariable(field, variableId)` — bind to fills, strokes, etc.
- For fills: bind via `figma.variables.setBoundVariableForPaint(paint, 'color', variable)`

### Where binding happens

In `@rosetta-node-factory` during node creation — after applying the resolved value (so the node looks correct regardless), then binding the variable on top. This ensures:
- Output looks identical with or without variables (user story 6)
- Variable binding is additive — if it fails, the node still renders correctly

### Collection caching

Create the "Rosetta Imports" collection once per plugin run, cache the ID. Don't recreate if it already exists from a previous run — find it by name first.

## Testing Decisions

Each slice should have unit tests for the binding logic AND manual verification in Figma (since the Figma Variables API can't be fully mocked in unit tests).

**Unit-testable logic** (in `@rosetta-node-factory/lib/__tests__/`):
- Variable name extraction from `cssVariables` field
- Resolved type determination (COLOR vs FLOAT) based on property name
- Name transformation (strip `--` prefix)

**Manual verification per slice:**
- Create a simple HTML page with CSS variables
- Capture with extractor
- Paste into plugin
- Confirm variable binding visible in Figma's variables panel

**Integration test in demo app:**
- Dry-run processing with a fixture containing `cssVariables` field
- Verify the preprocessed data passes through correctly (variables aren't stripped)

## Out of Scope

- Variable modes (light/dark theme switching)
- Smart collection grouping (inferring "Color", "Spacing" collections from naming)
- Variable scoping (all imports go to one flat collection)
- Remote/library variables (only local variables are searched and created)
- CSS custom property inheritance (variables are bound per-node, not cascaded)
- Updating existing variable values (we bind, we don't overwrite)

## Further Notes

- Figma Plugin API v1.108+ supports the Variables API. The project already has `@figma/plugin-typings: ^1.108.0`.
- The Figma Variables API requires the file to have the "Variables" feature enabled (it is by default in modern Figma files).
- If variable binding fails for any reason (API error, unsupported property), the node should still render correctly with its resolved value — binding is best-effort.
- The "Rosetta Imports" collection name should be a constant in `@rosetta-constants` for consistency.
