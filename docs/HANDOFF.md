# Rosetta — Engineering Handoff & Release Readiness

**Written:** 2026-08-14
**Audience:** engineer picking up Rosetta to release it to Charter's internal Figma plugin store
**Basis:** full read of both active branches at `main@121c37d` and `chrome-extension-and-desktop-app@b0cc4ac`, plus build/test/typecheck runs recorded verbatim in [Verified state](#verified-state)

> Everything in the "Verified state" and "Release blockers" sections was executed, not inferred. Everything
> else is a reading of the source. Where I could not verify something, it is called out explicitly under
> [Open questions](#open-questions-for-the-new-owner) rather than guessed at.

---

## Contents

1. [Release readiness verdict](#release-readiness-verdict)
2. [Release blockers](#release-blockers)
3. [What Rosetta is](#what-rosetta-is)
4. [The branch split — the decision in front of you](#the-branch-split--the-decision-in-front-of-you)
5. [Repo layout and commands](#repo-layout-and-commands)
6. [The pipeline in detail](#the-pipeline-in-detail)
7. [Verified state](#verified-state)
8. [How the code got here](#how-the-code-got-here)
9. [Debt inventory](#debt-inventory)
10. [Open questions for the new owner](#open-questions-for-the-new-owner)

---

## Release readiness verdict

**The pipeline is in good shape. The release packaging is not.**

The transformation core — extraction → preprocessing → node creation → post-processing — is mature,
well-tested, and has been hardened against real-world captures over a sustained debugging campaign. `bun
run build` passes. 179 package tests pass.

What is not ready is everything *around* the plugin as a shippable artifact: the manifest is not
store-presentable, a production build currently ships development code that dials `localhost`, the plugin
package has never been successfully type-checked, and there is no release process, changelog, or versioning
discipline. None of these are deep problems. All of them are between you and a store submission.

Estimate: **B1–B4 below are a day or two of work.** The branch merge (see [The branch
split](#the-branch-split--the-decision-in-front-of-you)) is the larger question and depends on scope
decisions only you and the stakeholders can make.

---

## Release blockers

Ordered by severity. Each has the evidence that established it and the fix.

### B1 — Production builds ship the dev WebSocket bridge (localhost egress)

**Severity: blocking.** This is the one I would fix first.

`core/plugin/build/bundle.ts` strips development-only sections from `ui.html` in production by matching
`__DEV_ONLY_START__` / `__DEV_ONLY_END__` marker pairs. **Those markers no longer exist in the source.**

Traced across history:

```
2efc359  markers=4  :: feat: add WebSocket bridge to plugin UI for CLI automation
807defa  markers=4  :: feat(diagnose): add Figma REST export after plugin creates frame
9c4c440  markers=0  :: fix: prevent backgroundColor variable from binding to text node fills   ← lost here
0545fb4  markers=0  :: feat: add rosetta-diagnose skill for visual debug loop
121c37d  markers=0  :: Merge feat/phase-1 ...
```

`2efc359` introduced the markers and its commit message states "Production builds strip all WebSocket
code." `9c4c440` rewrote 61 lines of `ui.html` to add the 3-second reconnect loop and dropped the markers
in the process. The regex has matched nothing since.

Consequences, all confirmed by running the build:

- The build prints `ui.html: copied (prod, dev-only stripped)` — a **false success message**.
- Production and development `ui.html` are byte-identical: both `md5 f9b716e0a3ecc42a3e6e50dd6cc25e2c`.
- The shipped `plugin/ui.html` contains `new WebSocket('ws://localhost:9800')` and the `wsBridge` object
  (lines 244–261).

Why it matters for a store release, in order of importance:

1. **Review risk.** A plugin that opens a WebSocket to `localhost` is exactly what a security reviewer
   flags. You do not want to explain the diagnose CLI in a store review.
2. **Runtime noise.** `devAllowedDomains` is honored only when a plugin runs from local development. A
   published plugin ignores it, so the connection is blocked by Figma's network sandbox and throws console
   errors on every launch.
3. The dev bridge is a debugging affordance for the `rosetta-diagnose` loop. It has no business in a
   release build.

**Fix:** restore the marker pair around the bridge block in `core/plugin/src/ui.html` (the block starting
`// WebSocket bridge for diagnose CLI automation` at line ~254, plus the `if (wsBridge)` forwarding calls at
~244–248), and around `devAllowedDomains` in the manifest if you templatize it. Then make the failure
loud — the stripping step should assert that either zero or a matched even number of markers were found,
and that a production build's `ui.html` differs from a dev build's. A silent no-op regex is how this
regressed unnoticed for ~10 commits.

**Verify after fixing:**

```bash
cd core/plugin && bun build/bundle.ts && cd ../..
grep -c "9800\|new WebSocket" plugin/ui.html   # expect 0
```

### B2 — The manifest is not store-presentable

Current `plugin/manifest.json` on `main`:

```json
{
  "name": "@rosetta/react",
  "id": "1584718665153073426",
  "capabilities": [],
  "documentAccess": "dynamic-page",
  "editorType": ["dev", "figma", "figjam"],
  "networkAccess": {
    "allowedDomains": ["https://fonts.googleapis.com", "https://fonts.gstatic.com"],
    "devAllowedDomains": ["ws://localhost:9800"]
  }
}
```

Problems:

- **`name` is `@rosetta/react`.** This is the string users see in the store and in the plugin menu. It is
  an npm-style package name, and "react" is misleading — the default and best-supported mode is HTML;
  React/JSX is the incomplete path. Should be `Rosetta` or similar.
- **`editorType` includes `figjam`.** Rosetta creates auto-layout frames with bound variables. Nothing
  about it makes sense in FigJam. Claiming an editor surface you do not support invites a review question
  at best and a bad first-run experience at worst.
- **`editorType` includes `dev`.** Per the branch's own `STATUS.md`, "Figma Dev Mode is read-only — layer
  creation requires Design mode." Advertising Dev Mode means the plugin can be opened where its core
  function cannot work.
- **`networkAccess.allowedDomains`** lists Google Fonts. Confirm that is actually reached at runtime — if
  fonts are loaded via `figma.loadFontAsync` (which is how `node-factory` does it), those domains may be
  unnecessary, and a narrower `networkAccess` is an easier review. If you keep them, add a `reasoning`
  string; the extension branch's manifest already models this well.
- **No `reasoning` field.** The branch version includes one for the relay domains. Whatever domains
  survive, a reviewer will want the justification inline.

### B3 — No release artifact, and a sourcemap is committed

- `plugin/code.js` is **gitignored** (`.gitignore:4`). It is the plugin entry point named by the manifest,
  so there is no committed, reproducible release artifact. You cannot currently point at a commit and say
  "that is what shipped." Either commit the built bundle on release tags or add a documented release build
  step; pick one deliberately.
- `plugin/code.js.map` **is tracked** (371 KB). That is inverted: the sourcemap is in git while the code it
  maps is not. A shipped sourcemap exposes full original TypeScript source. Decide whether you want that in
  an internal release — for internal distribution it may be acceptable and even useful, but it should be a
  decision, not an accident. Note the map is also a recurring diff-noise source across the last ten
  commits.
- **Version drift.** Root `package.json` is `1.0.0-alpha.1`; `core/plugin/package.json` is `1.0.0`; the
  manifest carries no version at all. Figma's store tracks versions independently, but you need one source
  of truth to talk about releases coherently.
- **No release tooling.** `grep publish|release` across the root and plugin package files returns nothing.
  No changelog, no tagging script, no release checklist. Existing tags (`v1.0.0-alpha.1`,
  `wave-1-walking-skeleton`, `wave-2-extension`, `wave-4-electron-host`) are milestone markers, not
  releases.

### B4 — `@rosetta/plugin` has never been type-checked

`bun run check-types` fails in four packages. The default script aborts after the first failure, so three
of the four are invisible unless you pass `--continue`.

| Package | Errors | Root cause |
|---|---|---|
| `@rosetta/react` | 9 | Real type errors. `ComponentMappingConfig` test fixtures predate `version` becoming required; mock components typed as `() => void` lack `displayName`. |
| `@rosetta/commands` | 4 | `Cannot find module 'bun:test'` — `@types/bun` is a root devDependency and this package's `tsconfig.json` does not pick up its `types`. Plus one `verbatimModuleSyntax` type-only import. |
| `@rosetta/node-factory` | 6 | Same `bun:test` resolution failure. |
| `@rosetta/plugin` | 34 | One misconfiguration: `rootDir` is the package dir while workspace deps resolve to TS sources instead of built `.d.ts`, so every cross-package import is `TS6059: not under rootDir`. |

The `@rosetta/plugin` failure is the one that matters for release. `bun run build` succeeds regardless
because esbuild does not type-check — which means **the code you are about to ship has never been validated
by the compiler as a whole.** Fix the `rootDir`/project-references setup before you ship, then make
`check-types --continue` a gate.

`@rosetta/configs` and `@rosetta/demo` have no `check-types` script at all, so turbo reports 11 packages in
scope but only 9 tasks exist.

---

## What Rosetta is

A toolchain that converts arbitrary web UI (HTML or React) into editable, CSS-accurate Figma layers. Four
runtime pieces plus a shared transformation core:

1. **Extractor** — browser-side script that walks the DOM (or React fiber tree) and emits a JSON **Capture**
2. **Relay** — loopback HTTP/WebSocket broker on `127.0.0.1` and `::1`
3. **Figma plugin** — connects *out* to the relay, runs the pipeline, creates layers
4. **Browser extension / desktop host** — ergonomic front-ends (element picker; Electron app supervising the relay)

The architectural keystone is a Figma constraint: **a plugin cannot accept inbound connections.** Only its
UI iframe has network egress, gated by `manifest.json → networkAccess.allowedDomains`. So a browser
extension cannot push into the plugin. A loopback relay sits between them and the plugin dials *out* to it.
That is ADR-001, and it is the reason the relay exists at all.

**Read `CONTEXT.md` first.** It is a domain-language file defining the project vocabulary precisely
(Capture, Extraction, Preprocessing, Node Creation, Post-Processing, Variable Binding, Component
Instantiation) with an "avoid" list per term and worked example dialogue. It is the fastest orientation in
the repo and the terms are used consistently in code and commits.

---

## The branch split — the decision in front of you

**The extension, relay, and desktop app do not exist on `main`.** They live on
`chrome-extension-and-desktop-app`, which is 26 commits ahead of a shared merge base at `750d4a9`.

```
750d4a9 ─┬─ main (10 commits) ─────────────── 121c37d   Phase 1 + 2: layout fidelity, variable binding
         └─ chrome-extension-… (26 commits) ─ b0cc4ac   extractor pkg, relay, extension, Electron, docs
```

`git diff main..chrome-extension-and-desktop-app` is **333 files, +76,405 / −14,603**. It is not a
fast-forward in either direction — both branches edited the same files. The conflicts are concentrated and
knowable:

| File | `main` | branch |
|---|---|---|
| `plugin/manifest.json` | `devAllowedDomains: ["ws://localhost:9800"]`, `capabilities: []`, editorType includes `figjam` | `allowedDomains` + `http://localhost:51737` + `ws://localhost:51737` + `reasoning`, `capabilities: ["inspect"]`, no figjam |
| `plugin/ui.html` | diagnose-CLI WS client on port **9800**, 3s retry, `variablesSummary` display | relay client on port **51737** (`/stream`), 4s reconnect, relay status pill |
| `@rosetta-types/lib/index.ts` | +19 lines of layout fields (`flexBasis`, `figmaMinWidth`, `alignSelf`, `siblingHasFlexGrow`, `nodeId` on result) | +26 lines: `CapturePayload` wire contract |
| `extractor/*` (6 files, ~1,400 lines) | actively developed | **deleted** — ported into `packages/@rosetta-extractor` |
| `layout-rules.ts`, `optimization.ts`, `node-factory/lib/index.ts` | heavily changed (Phase 1/2) | at merge-base state |

So: **the branch has the transport but none of the Phase 1/2 fidelity fixes; `main` has the fidelity but no
transport.** Each is internally coherent and each is missing the other's core value.

### Recommendation

For a **first internal store release, ship from `main` and do not merge yet.**

Rationale: the store deliverable is the plugin. `main` has the better plugin — every layout-fidelity and
variable-binding fix lives there. The extension/relay/desktop track adds an ergonomics layer whose
distribution is separately blocked anyway (managed Chrome blocks unpacked extensions; the desktop app is
unsigned), and it drags in `localhost` network access that complicates review. Paste-to-draw is a complete,
working workflow.

Then merge deliberately for a second release. Suggested sequencing, since a single merge commit here will
be miserable:

1. Land `main` → branch first (not the reverse), so the Phase 1/2 fidelity work lands on top of the newer
   architecture rather than being buried under it.
2. Take the branch's `@rosetta/extractor` wholesale and delete the four hand-maintained `extractStyles`
   copies (see [D1](#d1--four-copies-of-extractstyles-and-the-most-divergent-one-is-live)). This resolves
   the largest file-count conflict and fixes a live bug simultaneously.
3. Reconcile `ui.html` by hand — it is one file with two independently-written transport clients. Decide
   whether the diagnose bridge (9800) survives alongside the relay client (51737); if both, they should
   share one connection abstraction rather than being two IIFEs.
4. Union-merge `@rosetta-types` — the two additions are non-overlapping (layout fields vs. `CapturePayload`).
5. Take the branch's `manifest.json` as the base — it is closer to store-ready — then apply [B2](#b2--the-manifest-is-not-store-presentable).
6. Take the branch's docs wholesale. `c1ac3f6` already rewrote the README and refreshed steering; that work
   is currently stranded and fixes most of [D3](#d3--documentation-drift).

### Working-tree state

Your checkout carries stale artifacts from the other branch: untracked `apps/extension/` (dist +
`picker-harness.iife.js`), `core/relay/` (`out/`, `scripts/console-sender.iife.js`), plus gitignored
`apps/relay-desktop/` (including a built `Rosetta Relay.app`) and `packages/@rosetta-extractor/out/`. All
build output — **no source is stranded.** Safe to delete; they will regenerate.

One uncommitted source change: `apps/demo/public/extractor/extractor.js`, +45/−3. It is a pure catch-up
sync — commits `ba7bf9c` and `9752146` changed `extractor/extractor.js` without syncing the demo copy. The
two files are now byte-identical (`md5 288a034deeb868140d791b96cb6b7bad`). **Commit it.**

---

## Repo layout and commands

Bun 1.2.20 + Turborepo 2.x. Workspaces: `apps/*`, `core/*`, `packages/*`.

```
packages/
  @rosetta-types        leaf — NodeData (~200 fields), ProcessingResult, ReactComponentMetadata
  @rosetta-constants    leaf — PLACEHOLDER_COLORS, DASH_PATTERNS, UNIT_CONVERSION, BOUNDS, VALIDATION
  @rosetta-configs      leaf — shared tsconfig presets
  @rosetta-utils        color/font/gradient/shadow parsing, neutral wrapper, perf logger, safeExecute
  @rosetta-preprocessor CSS → Figma data transformation (largest package)
  @rosetta-commands     command-pattern post-processing
  @rosetta-node-factory Figma API calls + variable binding
  @rosetta-react        fiber extraction, component detection, variant coercion
  @rosetta-analyzer     static component-registry parsing (dormant — gated on Springfield integration)
  @rosetta-extractor    [branch only] shared extraction core
core/plugin             esbuild IIFE bundle → plugin/code.js
core/relay              [branch only] Bun.serve loopback broker
apps/demo               Vite/React showcase + dry-run harness
apps/extension          [branch only] MV3 extension
apps/relay-desktop      [branch only] Electron host
tools/diagnose          Playwright → preprocessor → WS → Figma-REST debug loop
plugin/                 Figma plugin output (code.js, ui.html, manifest.json)
.v1/                    archived pre-monorepo codebase — ignore
```

Dependency order: `types`/`constants` → `utils` → `preprocessor` → `node-factory`; `commands` on
`types`+`utils`; `core/plugin` on everything.

```bash
bun install
bun run build          # all packages (turbo)
bun run test           # package tests only — see caveat below
bun run test:all       # root bun test — includes 6 known failures
bun run check-types    # currently fails; add --continue to see all
bun run diagnose <file.html>   # visual debug loop

cd core/plugin && bun build/bundle.ts        # production plugin build
cd core/plugin && bun run build:dev          # dev build (currently identical — see B1)
cd core/plugin && bun run watch
```

**Caveat on `bun run test`:** turbo only runs packages that declare a `test` script. That excludes
`extractor/` (36 tests), `tools/diagnose/` (14), and `@rosetta/types` (2) — **61 passing tests invisible to
CI.** A regression in CSS-variable extraction or the WS bridge would not fail the default test command.

To load the plugin locally: Figma → Plugins → Development → Import plugin from manifest →
`plugin/manifest.json`. **Design mode, not Dev Mode** — Dev Mode is read-only and cannot create layers.

---

## The pipeline in detail

### 1. Extraction

`extractStyles(element)` recurses the DOM. Three resolution strategies layered:

- **`getOriginalCSSValue`** — inline `element.style` first, then walks every `document.styleSheets` rule
  testing `element.matches(rule.selectorText)`, returning the *authored* value. First match wins; **no
  specificity or cascade ordering.** Cross-origin sheets are swallowed in a bare `catch`.
- **`getSemanticDefault`** — hardcoded ~60-tag HTML display table (block/inline/inline-block/list-item plus
  the full table family; `SCRIPT`/`STYLE`/`HEAD`/`META`/`LINK` → `none`).
- **`getDisplayValue`** — explicit CSS wins unless `initial`/`unset`, else semantic default.

Capturing the *authored* value alongside the computed one is the single most important design choice in the
extractor: `widthCSS: "auto"` vs `"100%"` vs `"150px"` all compute to the same pixel number but must map to
HUG / FILL / FIXED respectively. The preprocessor cannot recover that distinction from computed values.

Captured per node: geometry from `getBoundingClientRect`; `widthCSS`/`heightCSS`; background, opacity,
radius; `borderWidth` plus all four per-side widths (with a `Math.max` fallback because the shorthand
computes to `0` for mixed declarations like `border-bottom: 2px solid`); padding/margin box models;
min/max width; display/position/zIndex; positional offsets; flex props (only when computed display is
flex); `flexBasis`; `alignSelf`; grid props (only when display is grid); boxSizing/overflow;
shadows/transform/backgroundImage; textAlign.

Conditional additions: `cssVariables` (flat `{ property: '--var-name' }`); `imageData` for `IMG`; **SVG
early-return** (no markup serialized — the plugin draws a placeholder, and children are never walked); form
text for `INPUT`/`TEXTAREA` (`.value` priority, else `.placeholder` with its color read via
`getComputedStyle(el, '::placeholder')`); a single-text-node optimization; grid item props;
`pseudoElements` for `::before`/`::after`; and inline `TEXT_NODE` children from `element.childNodes`.

Not captured: `color` on non-text elements, `visibility`, `outline`, `cursor`, `float` (the preprocessor
reads `float` but nothing produces it), `filter`, `aspect-ratio`, `object-fit`, per-corner radii, per-side
border colors, `SELECT`/`OPTION` text.

**CSS-variable detection** is regex over *authored* CSS only — computed values have already substituted the
variable away. 18 scanned longhands, plus two shorthand strategies: resolved-value matching for
`background`/`border*`/`outline`/`font` (resolve `--x`, normalize hex→rgb so `#FEF2F2` matches
`rgb(254, 242, 242)`, then find the longhand whose computed value `.includes()` it) and positional
expansion for `padding`/`margin` (`[0,0,0,0]`, `[0,1,0,1]`, `[0,1,2,1]`, `[0,1,2,3]`). Two known
sharp edges: the global regex requires a closing paren so `var(--c, red)` is missed inside
`resolveShorthandVars`; and the `.includes()` match is a substring test, so a variable resolving to `0px`
or `1px` can false-positive onto an unrelated longhand.

### 2. Preprocessing

`preprocessData` runs five ordered stages, each a named function — the step-down style is applied
consistently and is easy to follow:

| Stage | Does |
|---|---|
| `validateInputData` | circular-reference detection |
| `ensureNeutralRoot` | wraps the root if it has layout context (flex/grid), positioning context (absolute/fixed/sticky), or complex styling (transform/zIndex/overflow) |
| `prepareDataStructure` | inject `parentDisplay`/`parentChildCount`/`parentFlex*`/`siblingHasFlexGrow`; prune `display:none`, collapsed grid containers, and 0×0 nodes without layout impact; hoist pseudo-elements to children |
| `applyDataTransformations` | defaults → validate → unit conversion → bounds → **`resolveLayoutConflicts`** → inline grouping → positioning → overflow |
| `optimizeDataStructure` | margin collapse (sibling + parent-child, with correct blockers) → merge adjacent text nodes → image placeholders → margin→wrapper conversion → align-self wrappers → layer names → flatten redundant single-child nodes |
| `finalizeProcessing` | strip properties matching defaults |

**`layout-rules.ts` is the heart of the system.** A `LAYOUT_RULES` table keyed by CSS display (`root`,
`block`, `inline`, `inline-block`, `flex`, `grid`, `table`, `table-row`, `table-cell`, `table-*-group`,
`table-caption`, `list-item`, `inline-table`, `default`), each entry carrying
`layoutMode`/`primaryAxisSizingMode`/`counterAxisSizingMode`/optional
`layoutWrap`/`counterAxisAlignItems` and a `getSizing(node)` closure. Three override passes then compose on
top:

1. `applyParentContextSizing` — flex-child and grid-child rules (this is where the subtlest logic lives)
2. `applyCSSizingOverrides` — `widthCSS` → HUG for `fit-content`/`max-content`/`min-content`, FILL for
   `100%`, FIXED for anything numeric
3. axis-mode derivation — `primaryAxisSizingMode`/`counterAxisSizingMode` from the resolved sizing

**If you change one file in this repo, this is the one that will bite you.** Most of the last ten commits
touch it, and one of them (`2c8fd79`) exists purely to fix a regression introduced by an earlier one
(`1b260e7`). It has 314 dedicated tests in `flex-child-sizing.test.ts`; run them.

### 3. Node creation

`@rosetta-node-factory` is deliberately dumb — it trusts preprocessed data and makes Figma API calls. The
architectural rule (from `.kiro/steering/development-standards.md`) is worth preserving:

- **Intrinsic properties** (colors, text, borders) → `node-factory`
- **Relationships** (positioning, sizing constraints, layout fixes) → `commands`
- **Data transformation** (CSS parsing, unit conversion, layout resolution) → `preprocessor`

The notable machinery here is the font system: an LRU cache capped at 100 entries with hit/miss stats, and a
four-tier fallback — chain walk → retry once → Regular weight → Inter Regular — each tier reporting through
`errorReporter.reportFallback` so the user learns what was substituted.

### 4. Variable binding

A data-driven `BINDING_CONFIG` maps CSS property → `{ type: COLOR | FLOAT, target | fields }`.

- `TEXT_BINDINGS = [color, fontSize]`
- `FRAME_BINDINGS = [backgroundColor, padding, padding*, gap, borderRadius]`

That split exists because of bug `9c4c440`: a `backgroundColor` variable was binding to a text node's fill,
making text the same color as its background and therefore invisible. `bindVariables` now takes a
`nodeType` parameter to discriminate.

Bind-or-create: search all local collections by name (case-sensitive, `--` stripped) → bind if found; else
create in `"Rosetta Imports"` and bind. Individual padding sides override uniform padding. FLOAT values are
read from *preprocessed data*, not from the Figma node, to avoid an ordering bug where layout has not been
applied yet.

Design intent worth preserving (from `docs/prd/phase-2.md`, user story 6): **binding is purely additive
metadata.** The resolved value is applied first, then the variable is bound on top, so output looks
identical whether or not binding succeeds. Keep that property.

### 5. Post-processing

Priority-ordered command queue with dependency resolution:

```
Z_INDEX_ORDERING (2) → COMPONENT_INSTANCE (5) → SIZING_CONSTRAINTS (10)
  → GRID_ROW_SIZING (20) → FLEX_SIZING (30) → POSITIONING (40)
```

Commands hold direct Figma-node + NodeData references captured at creation time. The header comment
explains why: it solves the "two-map problem" — the JSON hierarchy and Figma's physical tree diverge
because Figma auto-generates content nodes, so any post-hoc traversal by array index is wrong.

Two things to know:

- **`SizingConstraintsCommand.canExecute()` hard-returns `false`**, with a comment that "Smart Initial
  Sizing" superseded it. ~150 lines of unreachable logic sit below the return, including the whole
  `parentLacksSpaceForChild` heuristic. Dead code, safe to delete, but read the comment first.
- **`FlexSizingCommand` and the preprocessor fight over sizing.** Two of the last ten commits are about
  this. The command now bails when the preprocessor explicitly set `HUG` or `FIXED`. The `align-self`
  wrapper additionally sets `widthCSS` to a pixel value specifically so the command's enqueue condition
  (`widthCSS === 'auto' || !widthCSS`) will not match. That coupling is subtle and undocumented outside
  `figma-gotchas.md` — do not "clean it up" without reading that file.

---

## Verified state

Commands run on `main@121c37d`, 2026-08-14. Output verbatim.

### `bun run build` — passes

```
Tasks:    10 successful, 10 total
Time:     3.83s
```

Plugin bundles to `plugin/code.js` (124 KB IIFE, es6 target, minified in prod) with extractor scripts
injected via an esbuild `onLoad` plugin that string-replaces `EXTRACTOR_CODE` / `EXTRACTOR_REACT_CODE`
placeholders in `ui-controller.ts`. `ui.html` is copied from `core/plugin/src/` — see [B1](#b1--production-builds-ship-the-dev-websocket-bridge-localhost-egress).

### `bun run test` — passes, 179 tests

```
@rosetta/analyzer:        7 pass, 0 fail,  13 expect()
@rosetta/react:          38 pass, 0 fail,  46 expect()
@rosetta/utils:          31 pass, 0 fail,  82 expect()
@rosetta/commands:       22 pass, 0 fail,  37 expect()
@rosetta/preprocessor:   39 pass, 0 fail,  88 expect()
@rosetta/node-factory:   42 pass, 0 fail, 115 expect()
─────────────────────────────────────────────────────
Total:                  179 pass, 0 fail, 381 expect(), 20 files
Tasks: 14 successful, 14 total (6 test + 8 transitive build)
```

Coverage is strongest exactly where it should be: `node-factory` 42 (almost entirely variable binding),
`preprocessor` 39 (including 314-line `flex-child-sizing` and `align-self` suites plus three real-capture
smoke fixtures), `react` 38.

### `bun run check-types` — FAILS

```
Tasks:  4 successful, 7 total
Failed: @rosetta/react#check-types
ERROR   run failed: command exited (2)
```

With `--continue`, the true scope: `@rosetta/commands`, `@rosetta/node-factory`, `@rosetta/plugin`,
`@rosetta/react`. See [B4](#b4--rosettaplugin-has-never-been-type-checked) for the breakdown.

### `bun run test:all` — 234 pass / 6 fail

All 6 failures are the demo E2E suite, and all are structural rather than flaky:

- 5 × `ReferenceError: document is not defined` — no DOM environment is registered anywhere. `bunfig.toml`
  preloads only `./test/test-utils.ts`, whose entire content is `// Legacy test preload stub`. No
  happy-dom or jsdom in the repo.
- 1 × asserting exports that `apps/demo/src/utils/processor.js` never had.

Scoped runs, all green: `extractor/` 36 pass, `tools/diagnose/` 14 pass, `@rosetta-types/` 2 pass.

---

## How the code got here

Useful context for judging what is load-bearing versus incidental.

### `main` — last 10 commits (2026-07-23/24)

A single sustained diagnose-driven debugging campaign, made possible by tooling built in the four commits
just before it.

**The tooling first** (`73fbac1` → `807defa`): `bun run diagnose <file.html>` launches headless Chromium at
1280×900, screenshots full-page, injects the extractor, runs the preprocessor, opens a single-shot
WebSocket server on 9800, sends the capture, waits for the plugin to return a node ID (30s connect / 60s
response timeouts), then calls the Figma REST API to export that frame as PNG at 2×. Output:
`debug/diagnose/{source.png, capture.json, preprocessed.json, figma.png}` — source and result side by side.

`0545fb4` codified the loop as the **`rosetta-diagnose` skill**: five phases with two explicit human gates
("align before investigating", "propose before implementing") plus a `figma-gotchas.md` index of CSS→Figma
workarounds. **Read `.kiro/skills/rosetta-diagnose/` before debugging anything visual.** It is the most
valuable process artifact in the repo and it encodes hard-won knowledge about Figma's layout model.

Then the fixes. Note that each commit message attributes a root-cause *layer* — extraction / preprocessing /
node creation / Figma limitation. That convention is worth continuing.

| Commit | Fix | Root cause layer |
|---|---|---|
| `21b6e5c` | **align-self wrapper pattern** — CSS `align-self` has no Figma equivalent; `layoutAlign: MAX` gets normalized away. Workaround is structural: full-width FILL wrapper carrying `counterAxisAlignItems`, containing a FIXED-width inner group. | Figma limitation |
| `1bdefc5` | `FlexSizingCommand` unconditionally overrode preprocessor HUG → FILL, pushing buttons inline into text flow. | Post-processing |
| `9752146` | Extractor never read `INPUT`/`TEXTAREA` — they have zero child nodes, so the single-text-node path never fired. | Extraction |
| `1b260e7` | Flex children pinned at `minWidth === width` → FIXED; `table-cell` → explicit FIXED; `flexBasis` px → `figmaMinWidth`. | Preprocessing |
| `ba7bf9c` | Three fixes from one diagnosis: prune collapsed grid containers (`height:0` + `gridTemplateRows` containing `0fr` — the standard CSS accordion pattern); per-side border widths + dominant-color extraction; **symbol-font fallback** — text of 1–3 chars in U+2190–27BF gets `fontFamily` forced to `Noto Sans Symbols 2`, because browsers auto-fallback for glyph coverage and Figma does not (triangles rendered as tofu). | Preprocessing + extraction |
| `5657cfd` | Inline elements FILL when sole child of a block parent; `table-row` gets `counterAxisAlignItems: MAX` (CSS baseline alignment). | Preprocessing |
| `2c8fd79` | **Self-corrected regression** — `1b260e7`'s blanket FILL for non-growing flex children broke three layouts. Now HUG when `siblingHasFlexGrow` or when the parent's `justify-content` distributes/centers. 314 new tests. | Preprocessing |
| `247ee3a`, `8fffd33` | FLOAT variable binding (padding/gap/fontSize/borderRadius) + UI summary. | Feature |

The `1b260e7` → `2c8fd79` pair is the clearest signal in the history: **sizing rules in `layout-rules.ts`
have non-local effects.** A change that fixes one layout routinely breaks three others. Treat that file as
high-risk and lean on its test suite.

### `chrome-extension-and-desktop-app` — 26 commits

Executed as a formal spec-driven track: **7 ADRs**, a backlog of 6 epics (A–F) with sized tickets and
explicit dependency order, wave handoff docs, and milestone tags.

- **Phase 0** `c351edb` — SPIKE-1 proved WebSockets work from the Figma plugin iframe and that **the
  plugin's `Origin` is `null`**. That finding is why origin-based CORS was rejected as a security control
  and a pairing token became the planned gate instead.
- **EPIC-A** (`ed57e86`, `3b90163`, `b3b9b76`, `a227209`) — `@rosetta/extractor` as single source of truth:
  portable core (`extract-styles.ts`, `semantic-defaults.ts`, `extract-react.ts`) plus per-consumer
  DevTools adapters. `extractReactTree` builds the layout tree once via `extractStyles`, then walks
  element+node in lockstep attaching fiber metadata — reusing both packages rather than duplicating either.
  The loose `extractor/*.js` scripts were deleted.
- **EPIC-B** `65b15a1`, `4dd3fb2` — `@rosetta/relay`. `Bun.serve` bound to **both** `127.0.0.1` and `::1`
  sharing state via closure, because `localhost` resolves ::1-first on macOS. Endpoints: `GET /health`, WS
  `/stream`, `POST /capture` (validated by `isCapturePayload`, 422 on mismatch), `GET /capture/latest`.
  Permissive CORS + `Access-Control-Allow-Private-Network`, with `paired: false` left as an explicit seam.
  `bun --compile` produces a self-contained ~60 MB `rosetta-relay` binary.
- **EPIC-E** `b5e85ab` — plugin UI dials `ws://localhost:51737/stream` and routes inbound captures into the
  **existing** `draw-json` message path. Zero pipeline changes; paste retained as fallback.
- **EPIC-D** `95477b2` → `0a6a9eb` — MV3 extension (Vite + `@crxjs/vite-plugin`). Capture-phase picker
  overlay at `zIndex: 2147483647` with pure unit-tested geometry/target-resolution helpers; HTML/JSX
  toggle; transport with a 1500 ms `AbortController` timeout and a three-tier fallback chain relay →
  clipboard → console, each surfacing a distinct page toast.
- **EPIC-C** `b9bf4ea` → `15e6602` — Electron host, hardened (`contextIsolation: true`,
  `nodeIntegration: false`, minimal preload). Spawns the relay as a managed sidecar: `bun bin/relay.ts` in
  dev, the compiled binary from `process.resourcesPath` when packaged. Dashboard observes the same
  `/stream` channel as the plugin.
- **Docs** `c1ac3f6`, `b0cc4ac` — `ARCHITECTURE.md` with Mermaid topology/sequence/dependency diagrams,
  `STATUS.md`, and a `docs-site/` kept deliberately *outside* the workspace (dxdocs needs React 19 while
  the apps are React 18; a hoisted tree produced two React instances and broke SSR).

Two real-world constraints were recorded rather than worked around, which is the right instinct: **managed
Chrome blocks unpacked extensions** (hence the throwaway pasteable `picker-harness.iife.js`), and **Figma
Dev Mode is read-only.** Relay auth (ADR-007) is fully designed — Shape 1: persistent token via `?token=`
query param, because browser WebSockets cannot set headers — but explicitly **deferred**, with written
re-trigger criteria.

---

## Debt inventory

Severity: **H** = fix before release · **M** = fix soon after · **L** = opportunistic.

### D1 — Four copies of `extractStyles`, and the most divergent one is live

**Severity: H**

```
extractor/extractor.js                    594 lines  md5 288a034d…   canonical
apps/demo/public/extractor/extractor.js   594 lines  md5 288a034d…   generated, tracked in git (!)
apps/demo/dist/extractor/extractor.js     594 lines                  gitignored build output
apps/demo/src/utils/extractor.js          402 lines  md5 8fa04bd2…   diverged fork — LIVE
extractor/extractor-react.js              641 lines                  stale fork
```

`apps/demo/src/utils/extractor.js` is imported by `captureFixture.js`, which backs all five demo capture
buttons. It is missing the **entire CSS-variable block**, per-side borders, `flexBasis`, `alignSelf`, form
placeholder text, and inline text nodes — a strict subset with nothing added, i.e. an abandoned older
snapshot. **Every fixture captured through the demo is blind to five features the plugin explicitly
supports.** Nothing detects this because `apps/demo` has no `test` or `check-types` script.

`extractor-react.js` is separately four features behind `extractor.js` (per-side borders, `alignSelf`, form
text, inline text nodes); only ~100 lines of it are the actual fiber delta.

**Fix:** take `@rosetta/extractor` from the branch and delete all four copies. This is the strongest single
argument for prioritizing the merge.

### D2 — The tested extractor modules do not test shipped code

**Severity: H**

`extractor/css-variables.js`, `extract-form-text.js`, and `extract-child-nodes.js` are ESM modules imported
**only by their own tests** (~600 lines of them). Their bodies are hand-duplicated inline into
`extractor.js`, which is a plain browser script and cannot consume ESM. Line 1 of `extractor.js` carries the
warning: `// CSS Variable Detection — tested in css-variables.test.js, keep in sync`.

Drift already exists: `extract-form-text.js` reads `element.tagName` raw while the inline copy uses
`.toUpperCase()`; the module returns a tagged union the caller must dispatch on while the inline version
pushes recursion results directly; the module uses numeric `1`/`3` where the inline version uses
`Node.ELEMENT_NODE`/`Node.TEXT_NODE`.

**This is the most misleading thing in the repo** — 600 lines of green tests giving the appearance of
coverage over code that does not ship. Either build the extractor *from* the modules, or delete the modules
and test the real thing.

### D3 — Documentation drift

**Severity: M**

- Root **`README.md`** describes the pre-monorepo `.v1/` layout: references `src/main.ts`,
  `plugin/tsconfig.json`, `npm run` scripts, "401 tests / 82.68% coverage", and `test/fixtures/*.json`
  files that do not exist. Actively misleading to a newcomer.
- **`LIMITATIONS.md`** says CSS Grid and gradients are unimplemented. Both are implemented.
- **`bunfig.toml`** comments cite a legacy suite that no longer exists and "54 package tests" (now 179).
- **`extractor/README.md`** documents 1 of 6 files in its directory.
- The README's fixture-capture workflow claims fixtures are "automatically saved to
  `test/fixtures/{category}-test.json`". Capture is **clipboard-only**; those files do not exist. `./test/`
  contains one comment-only stub.
- `docs/next-sprint.md` (branch) describes a Phase 2/3 that contradicts `docs/ROADMAP.md`.

Branch commit `c1ac3f6` already fixed the README and steering files. That work is stranded — recovering it
is most of this item.

### D4 — Demo test harness is partly theatre

**Severity: L**

`TestRunner.renderComponentHidden` **does not mount React.** It hand-writes inline-styled HTML for
`TableDemo`/`FlexDemo`/`GridDemo` and a generic block structure for everything else; the in-file comment
admits it. So the TestRunner exercises synthetic markup, not the actual showcase components. Three of its
four "Quick Test" buttons (`FlexDemo`, `GridDemo`, `BlockDemo`) reference components absent from the
registry and hit the "Component not found" path.

`figma-mocks.js` covers only four API surfaces (`createFrame`, `createText`, `currentPage.appendChild`,
`loadFontAsync`) and is guarded on `typeof window !== 'undefined'` — which is why the demo E2E tests fail
under `bun test`. Variables, `setBoundVariable`, `createRectangle`, and grid properties are unmocked, so
the variable-binding path cannot be exercised here at all.

Also: older `display-types/` demo components still advertise pre-Phase-1 behavior in their headings ("Table
Display Types (Grey Box Placeholders)"), which `table-layout.test.ts` now explicitly contradicts.

### D5 — Smaller items

**Severity: L**

- `tools/diagnose/index.ts` names its variable `preprocessedJson`, but `runCapturePipeline` returns
  `captureJson`. Behaviorally **correct** — raw capture must go to the plugin, which preprocesses
  internally; sending preprocessed data would double-process (documented in `figma-gotchas.md`) — but the
  name says the opposite of what the code does.
- `apps/demo/public/extractor/extractor.js` is a generated file tracked in git, and the `copy-extractor`
  Vite plugin only `console.warn`s on failure, so a silent copy failure leaves the demo on a stale
  extractor with no signal.
- `SizingConstraintsCommand`: ~150 lines of dead code behind `return false`.
- `generateNodeId` uses a module-level counter that is **never reset**, so repeated `extractStyles` calls in
  one page session keep incrementing. Harmless today; would break any test asserting stable IDs.
- `getPseudoElementCSSValue` resolves base selectors via `rule.selectorText.replace('::before','')`, a naive
  strip that misbehaves on selector lists.

---

## Open questions for the new owner

Things I could not determine from the repo. Flagging rather than guessing.

1. **Charter's internal plugin store process.** There is nothing in the repo about it — no submission
   checklist, review criteria, org/team requirements, or private-plugin publishing config. A repo-wide
   search for `plugin store` / `internal store` / `distribution` returns only Fidget component mappings and
   the branch's *browser-extension* distribution notes (which are about Chrome policy, not Figma). You will
   need this from whoever owns the org's Figma admin. Specifically unknown: whether a Spectrum Product
   Review Board (SPRB) submission is required, whether `networkAccess` domains need separate approval, and
   whether the plugin publishes under an org account (which affects the manifest `id`).
2. **Is Google Fonts network access actually needed?** `node-factory` loads fonts via
   `figma.loadFontAsync`, which does not obviously require the manifest domains. If they are vestigial,
   dropping them makes review materially simpler. Worth an empirical check with `allowedDomains: []`.
3. **Whose Figma file key / token drove the diagnose loop?** `tools/diagnose` reads `FIGMA_TOKEN` and
   `FIGMA_FILE_KEY` from env (`.env` is gitignored). You will need your own personal access token and a
   scratch file to use the debug loop.
4. **Fidget library component keys.** `config/component-mappings.json` maps seven Fidget patterns
   (`fidget/Button`, `Input`, `Select`, `Checkbox`, `Modal`, `Card`, `Icon`) to `figmaComponentKey` values.
   Whether those keys are real and current is unverified — `figma.importComponentByKeyAsync` will fail at
   runtime if not. This gates the React/component-instantiation path, not the HTML path.
5. **Scope for the first release.** Is paste-to-draw an acceptable v1, or is the extension a hard
   requirement? This determines whether you ship from `main` or must merge first. My recommendation is in
   [The branch split](#the-branch-split--the-decision-in-front-of-you), but it assumes paste-to-draw is
   acceptable.
6. **The 6 failing demo E2E tests.** Fix (register `happy-dom` via `bunfig.toml`, correct the `processor.js`
   import assertions) or delete? Leaving known-red tests in `test:all` trains people to ignore the suite.
   Either is defensible; deciding is not optional.

---

## Suggested first week

1. Read `CONTEXT.md`, then `.kiro/skills/rosetta-diagnose/SKILL.md` and `figma-gotchas.md`.
2. `bun install && bun run build`, load `plugin/manifest.json` into Figma **in Design mode**, and paste a
   capture through to see the whole thing work end to end. Use `apps/demo/public/float-variable-smoke-test.html`
   as a known-good input — it defines a full `:root` token set and exercises variable binding.
3. Commit the pending `apps/demo/public/extractor/extractor.js` sync; delete the stale untracked build
   artifacts from the other branch.
4. Fix [B1](#b1--production-builds-ship-the-dev-websocket-bridge-localhost-egress) and add an assertion so
   it cannot silently regress again. This is the highest-value hour available.
5. Fix [B4](#b4--rosettaplugin-has-never-been-type-checked) and make `check-types --continue` a gate. You do
   not want to ship code the compiler has never seen.
6. Resolve [B2](#b2--the-manifest-is-not-store-presentable) and [B3](#b3--no-release-artifact-and-a-sourcemap-is-committed)
   once you have the store requirements from question 1.
7. Then decide the merge, with the branch-landing sequence above as a starting point.

---

*Written from a full read of both branches. Build, test, and typecheck results were executed on
`main@121c37d`; re-verify before relying on them. Where this document and the code disagree, the code is
right and this document is stale — it is a snapshot, not a spec.*
