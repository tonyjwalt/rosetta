# Add `cssVariables` Field to NodeData Type

## What to build

Add an optional `cssVariables` field to the `NodeData` interface in `@rosetta-types` to carry CSS variable references through the pipeline. This field maps CSS property names to their variable names as captured by the extractor.

```typescript
cssVariables?: Record<string, string>;  // e.g. { "color": "--primary", "backgroundColor": "--bg-surface" }
```

The field is optional — nodes without variable usage omit it entirely. The preprocessor and node factory pass it through unchanged in Phase 1. Phase 2 (Variable Binding) will consume it during node creation.

## Acceptance criteria

- [x] `NodeData` interface includes optional `cssVariables?: Record<string, string>`
- [x] TypeScript compiles cleanly across all packages (`bun run check-types`)
- [x] Existing tests pass without modification (field is optional, no breaking change)
- [x] Field is documented with a JSDoc comment explaining its purpose

## Blocked by

None - can start immediately
