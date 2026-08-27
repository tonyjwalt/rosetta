# Changelog

All notable changes to Rosetta are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

All workspace packages are versioned together (single source of truth in the
root `package.json`). The Figma plugin's store version is tracked separately by
Figma at publish time; the manifest carries no `version` field by design.

## [Unreleased]

## [0.1.0] — First internal release

First release to the Charter internal Figma organization. HTML capture →
CSS-accurate, editable Figma layers, delivered as a paste-to-draw plugin with no
network access.

### Added
- **Layout fidelity (Phase 1):** Flexbox, CSS Grid (incl. `repeat(auto-fit, minmax(...))`),
  block, inline-block, and the full `table` display family; absolute/relative
  positioning; z-index layer ordering.
- **Variable binding (Phase 2):** CSS variables captured and bound to Figma variables
  (COLOR and FLOAT); binds to existing variables by name, otherwise creates them in a
  "Rosetta Imports" collection; post-run summary of variables bound/created.
- Fills and effects: solid colors, linear/radial gradients, background images, opacity,
  border-radius, box-shadow.
- Typography: font-family fallback chains, CSS-compliant font-weight (100–900),
  line-height, letter-spacing, basic underline/strikethrough, symbol-font fallback.
- Extractor script embedded in the plugin UI ("Show Extractor Script") for DevTools use.

### Security
- Plugin makes no network requests: `networkAccess` is `["none"]`. The production build
  strips all development-only code (diagnose WebSocket bridge) and fails loudly if any
  `localhost`/WebSocket reference would ship.

### Known limitations
- See `LIMITATIONS.md`. Notably: flex-grow crushing, inline text spacing, SVG rendered as
  placeholder, no CSS transforms/filters/animations, basic borders/text-decoration only.

### Not yet available
- JSX / React mode is disabled in the UI (shown as "Soon"). Only HTML capture is
  supported; React component instantiation is planned (roadmap Phase 3).

[Unreleased]: https://example.com/compare/v0.1.0...HEAD
[0.1.0]: https://example.com/releases/v0.1.0
