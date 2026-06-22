# CSS variable capture and bind-or-create strategy

The extractor captures CSS variable references alongside resolved computed values. At node creation time, the Figma plugin checks whether a matching Figma variable exists in the file — if yes, binds to it; if not, creates it in a single "Rosetta Imports" collection, then binds.

We chose this because: (1) resolved values alone lose semantic information — a designer can't tell that three different blues are all `--color-primary`; (2) binding to existing Figma variables (e.g., from the Fidget design system library) means the output is live-linked to the source of truth; (3) creating missing variables gives designers a structured token system even for arbitrary HTML captures, which they can reorganize later.

The "Rosetta Imports" single-collection approach was chosen over smart grouping (inferring collections from naming like `--color-*` → Color collection) because it's simpler and doesn't impose taxonomy the designer might disagree with. Smart grouping can be added later if the flat collection proves annoying.

## Consequences

- The extractor must walk matched CSS rules to find `var()` references (not just `getComputedStyle` resolved values). The existing `getOriginalCSSValue()` infrastructure supports this.
- The Capture format gains a `variables` field per property: `{ resolved: "rgb(...)", variable: "--color-primary" }`.
- Node creation must use the Figma Variables API (`figma.variables.createVariable`, `setBoundVariable`).
- Variables are not scoped or grouped — all imports land in one collection. Designers reorganize manually.
