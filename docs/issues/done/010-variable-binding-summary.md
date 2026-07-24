# Variable binding summary feedback

## Parent

docs/prd/phase-2.md — Slice 5

## What to build

After processing a Capture, show the designer a summary of variable binding results: how many variables were bound, how many matched existing variables, and how many were newly created.

Use the existing error/info reporting system (`errorReporter` from `@rosetta-preprocessor`) to collect binding stats during node creation, then display in the final processing summary that already shows "nodes created" and "issues encountered."

Summary format: "Variables: X bound (Y existing, Z created)"

## Acceptance criteria

- [ ] After processing a Capture with CSS variables, plugin UI shows variable binding summary
- [ ] Summary distinguishes between existing variables bound vs new variables created
- [ ] When no CSS variables are present in the Capture, no variable summary is shown (don't clutter output)
- [ ] Counts are accurate (match actual Figma variables panel state)
- [ ] Demo: run capture on a variable-heavy page → see "Variables: 14 bound (3 existing, 11 created)" in plugin results

## Blocked by

- 008 (Background-color variable binding)
- 009 (Spacing and sizing variable binding)
