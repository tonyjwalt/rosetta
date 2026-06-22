# Bind to existing Figma variable when name matches

## Parent

docs/prd/phase-2.md — Slice 2

## What to build

Extend the variable binding logic to search all local variable collections for an existing variable before creating a new one. If a variable with the matching name already exists (e.g., from the Fidget design system library), bind to it instead of creating a duplicate in "Rosetta Imports."

Search logic:
1. Call `figma.variables.getLocalVariables()` filtered by resolved type (COLOR)
2. Match by name (case-sensitive, compare against CSS variable name with `--` stripped)
3. If found, bind to it directly — skip creation
4. If not found, fall back to create in "Rosetta Imports" (existing behavior from slice 1)

## Acceptance criteria

- [ ] File already has a variable named `color-primary` in any collection → capture a page using `var(--color-primary)` → node binds to the existing variable
- [ ] No duplicate variable created in "Rosetta Imports" when a match exists
- [ ] Variables in different collections are all searched (not just "Rosetta Imports")
- [ ] Match is case-sensitive (`--Color-Primary` does NOT match `color-primary`)
- [ ] When no match exists, creation in "Rosetta Imports" still works (no regression)
- [ ] Demo: open a file with Fidget variables → capture AgentOS page → see bindings to existing Fidget variables

## Blocked by

- 006 (Bind one color variable end-to-end)
