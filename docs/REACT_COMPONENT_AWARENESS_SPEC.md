# Rosetta React Component Awareness
## Spec Driven Development Document

**Document Version:** 1.3  
**Date:** February 11, 2026  
**Author:** Agent Tools Design Technology Team  
**Status:** Draft

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Current State Analysis](#2-current-state-analysis)
3. [Technical Architecture](#3-technical-architecture)
4. [Implementation Plan](#4-implementation-plan)
5. [Testing & Validation](#5-testing--validation)
6. [Risk Assessment](#6-risk-assessment)
7. [Success Criteria](#7-success-criteria)

---

## 1. Executive Summary

### Purpose
Extend the Rosetta Figma plugin with an optional JSX/React mode that understands React component boundaries, extracts component metadata (props, state, displayName), and instantiates Figma Components from the existing Fidget component library. This is purely additive — the existing HTML extraction pipeline remains the default and is completely untouched. A mode toggle in the plugin UI switches between HTML mode (current behavior) and JSX mode (React-aware behavior).

### Scope
- **In Scope:**
  - HTML/JSX mode toggle in plugin UI (HTML = default, JSX = React-aware)
  - Mode-aware extractor script serving (HTML extractor vs React extractor)
  - Mode-aware JSON processing pipeline (existing pipeline vs React-aware pipeline)
  - React-aware extractor script using `window.__REACT_FIBER_ASSISTANT__` for runtime fiber tree traversal
  - Static analysis pre-pass using `determine-react-component` for component map generation
  - React component metadata capture (displayName, props, state, hooks)
  - Figma Component instantiation from the Fidget component library
  - Component boundary detection and DOM tree collapsing for recognized components
  - Configurable component name → Figma Component mapping layer
  - NodeData type extensions for React metadata

- **Out of Scope:**
  - Modifying the existing HTML extraction/processing pipeline
  - Generic React app support (MUI platform MFE ecosystem only)
  - Figma Component library creation (already exists)
  - Final naming/mapping conventions (to be defined by design team)
  - Mutations or write-back to React state
  - React Native support

### Key Deliverables
1. HTML/JSX mode toggle in plugin UI with mode-aware behavior
2. React-aware extractor script (`extractor-react.js`) with FiberAssistant integration
3. Static analysis component map generator (`@rosetta-analyzer` package)
4. Extended `NodeData` types with React component metadata
5. Component resolver module for Figma Component instantiation
6. Updated core processor with mode-branching and component-aware node creation
7. Configurable component mapping registry

### Benefits
- **Zero Regression Risk:** Existing HTML pipeline is untouched; JSX mode is a parallel code path activated by an explicit toggle
- **Design System Fidelity:** Recognized components become real Figma Component instances, not approximated layers
- **Prop-Driven Variants:** Captured props enable automatic Figma variant selection (e.g., `variant="primary"` → primary Button variant)
- **Reduced Manual Work:** Designers receive structured, component-native Figma output instead of flat layers requiring manual reconstruction
- **Component Inventory:** Extraction produces a manifest of which components are used and how, useful for design audits

---

## 2. Current State Analysis

### 2.1 Rosetta Plugin Architecture

```
Current Flow:
┌──────────────┐    ┌──────────┐    ┌──────────────┐    ┌─────────────┐
│  Browser DOM  │───▶│ Extractor │───▶│  JSON Paste   │───▶│ Figma Plugin │
│  (DevTools)   │    │  Script   │    │  (Plugin UI)  │    │  (Layers)    │
└──────────────┘    └──────────┘    └──────────────┘    └─────────────┘
```

The extractor captures computed CSS styles, box model, layout properties, and text content. The plugin preprocesses this data and creates Figma frames/rectangles/text nodes. No awareness of React component boundaries exists — a `<Button>` renders as a frame with child text, not as a Figma Button component.

### 2.2 Rosetta Monorepo Structure

```
@rosetta/
├── core/plugin/          # Main Figma plugin (esbuild)
├── packages/
│   ├── @rosetta-types/       # NodeData, ProcessingResult, etc.
│   ├── @rosetta-utils/       # Shared utilities
│   ├── @rosetta-preprocessor/ # Data transformation pipeline
│   ├── @rosetta-commands/    # Post-processing command pattern
│   └── @rosetta-node-factory/ # Figma node creation
├── apps/demo/            # Vite/React demo app
├── plugin/               # Figma plugin output (code.js, ui.html)
└── .v1/                  # Archived legacy files
```

### 2.3 MUI Platform Capabilities

| Capability | Source | Access Method |
|---|---|---|
| FiberAssistant | `frontend-libs/react` react-utils | `window.__REACT_FIBER_ASSISTANT__` (runtime) |
| displayName() | babel plugin (charter-mui-platform) | Auto-generated on all components |
| determine-react-component | Fork AST analysis CLI | `mui rc` command (static) |
| getDisplayName() | react-utils | Resolves name from fiber type |

**FiberAssistant API (key methods):**
- `query({displayName?, pattern?, component?, props?})` → `FiberNodeList`
- `wait(criteria?, ms?, options?)` → `Promise<FiberNodeList>`
- `FiberNodeList.findDOMRoots()` → `Element[]` (DOM elements for fiber nodes)
- `FiberNode.getFiberNode()` → raw React fiber (access `memoizedProps`, `memoizedState`)

**displayName format:** `"packageName/path/to/component"` (e.g., `"ordering/src/features/orderingFlows/NewConnect"`)

### 2.4 Fidget Figma Component Library

An existing Figma component library maintained by designers that corresponds to the fidget design system. Component naming/mapping conventions are TBD but the library exists and is actively maintained. The mapping layer will be designed to be configurable to accommodate whatever conventions are established.

---

## 3. Technical Architecture

### 3.1 Mode Toggle & Branching Strategy

The plugin operates in one of two modes, selected via a toggle in the UI. The mode determines which extractor script is served and which processing pipeline handles the JSON input.

```
┌─────────────────────────────────────────────────────────┐
│                    Plugin UI                             │
│                                                         │
│   ┌──────────────────────────────────┐                  │
│   │  Mode: [HTML ◉] [JSX ○]         │                  │
│   └──────────────────────────────────┘                  │
│                    │                                     │
│         ┌─────────┴──────────┐                          │
│         ▼                    ▼                           │
│   ┌───────────┐       ┌────────────┐                    │
│   │ HTML Mode │       │ JSX Mode   │                    │
│   │           │       │            │                    │
│   │ • Show    │       │ • Show     │                    │
│   │   HTML    │       │   React    │                    │
│   │   extractor│      │   extractor│                    │
│   │ • Process │       │ • Process  │                    │
│   │   via     │       │   via React│                    │
│   │   existing│       │   pipeline │                    │
│   │   pipeline│       │ • Show     │                    │
│   │           │       │   component│                    │
│   │           │       │   summary  │                    │
│   └───────────┘       └────────────┘                    │
└─────────────────────────────────────────────────────────┘
```

**Mode affects three things:**
1. **Extractor script served:** "Show Extractor Script" returns `extractor.js` (HTML) or `extractor-react.js` (JSX)
2. **Processing pipeline:** "Create Layers" routes JSON through the existing pipeline (HTML) or the React-aware pipeline (JSX)
3. **Results display:** JSX mode shows a component detection summary alongside the standard results

**Message protocol extension:**

```typescript
// Existing messages (unchanged)
type UIMessage =
  | { type: 'draw-json'; jsonStr: string }
  | { type: 'show-extractor' }
  | { type: 'close' };

// Extended messages (additive)
type UIMessage =
  | { type: 'draw-json'; jsonStr: string; mode: 'html' | 'jsx' }
  | { type: 'show-extractor'; mode: 'html' | 'jsx' }
  | { type: 'close' }
  | { type: 'set-mode'; mode: 'html' | 'jsx' };
```

**Core processor branching:**

```typescript
// In main message handler — mode-aware routing
function handleDrawJson(jsonStr: string, mode: 'html' | 'jsx'): ProcessingResult {
  const data = JSON.parse(jsonStr);

  if (mode === 'jsx' && data.reactComponent) {
    return processReactTree(data);   // New React-aware pipeline
  }
  return processHTMLTree(data);      // Existing pipeline (untouched)
}
```

### 3.2 Extended Flow (JSX Mode)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        EXTRACTION PHASE (JSX Mode)                      │
│                                                                         │
│  ┌──────────────┐    ┌───────────────────┐    ┌──────────────────────┐  │
│  │ Static        │───▶│ Component Map      │    │ Browser Runtime      │  │
│  │ Analysis      │    │ (displayName →     │    │                      │  │
│  │ (mui rc)      │    │  component info)   │    │ window.__REACT_    │  │
│  └──────────────┘    └────────┬──────────┘    │ FIBER_ASSISTANT__  │  │
│                               │               └──────────┬───────────┘  │
│                               │                          │               │
│                               ▼                          ▼               │
│                      ┌────────────────────────────────────┐              │
│                      │     React-Aware Extractor           │              │
│                      │                                     │              │
│                      │  1. Walk DOM tree (existing logic)  │              │
│                      │  2. For each element, query fiber   │              │
│                      │  3. Detect component boundaries     │              │
│                      │  4. Capture props/state at boundary │              │
│                      │  5. Collapse recognized subtrees    │              │
│                      └──────────────┬─────────────────────┘              │
│                                     │                                    │
│                                     ▼                                    │
│                          Extended JSON (NodeData                         │
│                          + ReactComponentMetadata)                       │
└─────────────────────────────────────┬───────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        FIGMA CREATION PHASE (JSX Mode)                  │
│                                                                         │
│  ┌──────────────────┐    ┌───────────────────┐    ┌──────────────────┐  │
│  │ Component         │───▶│ Core Processor     │───▶│ Figma Output     │  │
│  │ Resolver          │    │ (React branch)     │    │                  │  │
│  │                   │    │                    │    │ • Component      │  │
│  │ displayName →     │    │ If recognized:     │    │   instances      │  │
│  │ Figma Component   │    │   instantiate      │    │ • DS-aware       │  │
│  │ key lookup        │    │ Else:              │    │   layers         │  │
│  │                   │    │   generate layers   │    │   (fallback)     │  │
│  │                   │    │   from DOM + DS     │    │ • Hybrid trees   │  │
│  └──────────────────┘    └───────────────────┘    └──────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

### 3.3 New Package: `@rosetta-react`

Houses all React-specific logic, keeping the core pipeline framework-agnostic.

```
packages/@rosetta-react/
├── lib/
│   ├── index.ts                  # Public API
│   ├── fiber-extractor.ts        # FiberAssistant integration for extractor
│   ├── component-detector.ts     # Component boundary detection logic
│   ├── props-extractor.ts        # Props/state capture and serialization
│   └── component-resolver.ts     # displayName → Figma Component mapping
├── package.json
└── build.ts
```

### 3.4 New Package: `@rosetta-analyzer`

Static analysis pre-pass that generates a component map from source code.

```
packages/@rosetta-analyzer/
├── lib/
│   ├── index.ts                  # Public API
│   ├── component-map.ts          # Component map generation/loading
│   └── source-analyzer.ts        # Wraps determine-react-component output
├── package.json
└── build.ts
```

### 3.5 Type Extensions

```typescript
// In @rosetta-types

/** React component metadata attached to a NodeData node */
export interface ReactComponentMetadata {
  /** Full displayName (e.g., "ordering/src/components/OrderCard") */
  displayName: string;
  /** Short component name (e.g., "OrderCard") */
  componentName: string;
  /** Package origin (e.g., "ordering") */
  packageName: string;
  /** All current props */
  props: Record<string, unknown>;
  /** All current state (from hooks/setState) */
  state: Record<string, unknown>;
  /** Whether this is a design system (fidget) component */
  isFidgetComponent: boolean;
  /** Fidget component identifier if applicable */
  fidgetComponentId?: string;
  /** Whether the DOM subtree should be collapsed in Figma */
  collapseSubtree: boolean;
}

/** Static analysis data from determine-react-component */
export interface StaticComponentInfo {
  exportNames: string[];
  reactImports: string[];
  isComponent: boolean;
  isHook: boolean;
  jsxUsages: JsxUsage[];
  propTypes: string[];
}

export interface JsxUsage {
  identifier: string;
  startLine: number;
  endLine: number;
  inlineStyling: InlineStyling[];
}

export interface InlineStyling {
  name: string;
  value: string;
}

/** Component mapping registry entry */
export interface ComponentMapping {
  /** displayName pattern (string or regex) */
  pattern: string;
  /** Figma Component key from the Fidget library */
  figmaComponentKey: string;
  /** Props-to-variant mapping */
  variantMap?: Record<string, string>;
  /** Whether to collapse the DOM subtree */
  collapse: boolean;
}

// Extended NodeData (additions only)
export interface NodeData {
  // ... existing properties ...

  /** React component metadata (present when node is a component boundary) */
  reactComponent?: ReactComponentMetadata;
  /** Whether this node was generated from a collapsed component */
  isCollapsedComponent?: boolean;
}
```

### 3.6 Component Mapping Registry

A JSON configuration file that maps displayName patterns to Figma Component keys. This is the configurable layer that accommodates whatever naming conventions the design team establishes.

```json
{
  "version": "1.0",
  "mappings": [
    {
      "pattern": "fidget/Button",
      "figmaComponentKey": "FIGMA_KEY_BUTTON",
      "variantMap": {
        "variant": "Type",
        "size": "Size",
        "disabled": "State=Disabled"
      },
      "collapse": true
    },
    {
      "pattern": "fidget/Input",
      "figmaComponentKey": "FIGMA_KEY_INPUT",
      "variantMap": {
        "type": "Input Type",
        "error": "State=Error"
      },
      "collapse": true
    },
    {
      "pattern": "fidget/Modal",
      "figmaComponentKey": "FIGMA_KEY_MODAL",
      "collapse": true
    }
  ],
  "fallbackBehavior": "render-layers"
}
```

### 3.7 React-Aware Extractor Script

The enhanced extractor script augments the existing DOM extraction with fiber tree data:

```javascript
// extractor-react.js (conceptual — key additions to existing extractor)

function extractReactMetadata(element) {
  const fa = window.__REACT_FIBER_ASSISTANT__;
  if (!fa) return null;

  // Get fiber node for this DOM element
  const fiberKey = Object.keys(element).find(k =>
    k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')
  );
  if (!fiberKey) return null;

  const fiber = element[fiberKey];
  if (!fiber) return null;

  // Walk up to find nearest component fiber (skip HostComponent fibers)
  let componentFiber = fiber;
  while (componentFiber && typeof componentFiber.type === 'string') {
    componentFiber = componentFiber.return;
  }
  if (!componentFiber || !componentFiber.type) return null;

  const displayName = getDisplayName(componentFiber.type);
  if (!displayName) return null;

  return {
    displayName,
    componentName: displayName.split('/').pop(),
    packageName: displayName.split('/')[0],
    props: serializeProps(componentFiber.memoizedProps),
    state: serializeState(componentFiber.memoizedState),
    isFidgetComponent: displayName.includes('fidget'),
    collapseSubtree: false // resolved by plugin using mapping registry
  };
}
```

### 3.8 Component Boundary Detection

The critical algorithm: determining where component boundaries are and which subtrees to collapse.

```
DOM Tree:                          React Component Tree:
┌─────────────┐                    ┌─────────────────┐
│ div.app      │                    │ App              │
│  ├─ div.card │ ◄── boundary ──── │  ├─ OrderCard    │
│  │  ├─ h2   │                    │  │  ├─ Heading   │
│  │  ├─ p    │                    │  │  ├─ Text      │
│  │  └─ btn  │ ◄── boundary ──── │  │  └─ Button    │ (fidget)
│  └─ div.nav │ ◄── boundary ──── │  └─ NavBar       │
│     └─ a    │                    │     └─ Link      │
└─────────────┘                    └─────────────────┘
```

**Boundary detection rules:**
1. A DOM element is a component boundary if its fiber's nearest component ancestor has a different displayName than its parent element's nearest component ancestor
2. Fidget components are always boundaries (they map to Figma Components)
3. Non-fidget components are boundaries and are rendered as design-system-aware layers generated from their DOM subtree, annotated with component metadata

**Subtree collapsing:**
- When a component is in the mapping registry with `collapse: true`, its entire DOM subtree is replaced with a single Figma Component instance
- The component's props determine which Figma variant is selected via `variantMap`
- Children of collapsed components are not extracted (the Figma Component provides the visual)

**Unmapped component fallback (design-system-aware layer generation):**
- When a recognized React component has no 1:1 Figma Component mapping, the plugin generates layers from the DOM subtree using the existing HTML pipeline
- The generated layers are annotated with the component's displayName, props, and state as Figma node metadata
- Design system values (spacing, colors, typography tokens) from the component's props and computed styles are applied to the generated layers where possible
- This produces a best-effort visual representation that respects design system conventions rather than a generic empty frame

### 3.9 Figma Component Instantiation

```typescript
// In core processor — component-aware node creation

async function createNodeForData(data: NodeData): Promise<SceneNode> {
  if (data.reactComponent?.collapseSubtree) {
    return await createComponentInstance(data);
  }
  return await createFrameNode(data); // existing pipeline
}

async function createComponentInstance(data: NodeData): Promise<InstanceNode> {
  const mapping = componentRegistry.resolve(data.reactComponent!.displayName);
  if (!mapping) {
    // Fallback: generate layers from DOM subtree using existing pipeline,
    // annotated with React component metadata
    return await createDesignSystemLayers(data);
  }

  const component = await figma.importComponentByKeyAsync(mapping.figmaComponentKey);
  const instance = component.createInstance();

  // Apply variant selections from props
  if (mapping.variantMap) {
    for (const [propKey, variantProperty] of Object.entries(mapping.variantMap)) {
      const propValue = data.reactComponent!.props[propKey];
      if (propValue !== undefined) {
        instance.setProperties({ [variantProperty]: String(propValue) });
      }
    }
  }

  // Position and size from extracted DOM data
  instance.x = Number(data.x) || 0;
  instance.y = Number(data.y) || 0;
  instance.resize(Number(data.width) || 100, Number(data.height) || 40);

  return instance;
}
```

---

## 4. Implementation Plan

**Total Estimated Duration:** 12–16 days  
**Team Size:** 1 developer

### Phase 1: Foundation — Types & React Extractor (Days 1–4)

**Task 1.1: Extend NodeData types** (Day 1)
- Add `ReactComponentMetadata`, `StaticComponentInfo`, `ComponentMapping` interfaces to `@rosetta-types`
- Add `reactComponent` and `isCollapsedComponent` fields to `NodeData`
- Add `ExtractionMode = 'html' | 'jsx'` type
- Extend `UIMessage` union with `mode` field on existing messages and `set-mode` message
- File: `packages/@rosetta-types/lib/index.ts`

**Task 1.2: Create `@rosetta-react` package scaffold** (Day 1)
- Package setup with build config
- Files: `packages/@rosetta-react/package.json`, `build.ts`, `lib/index.ts`

**Task 1.3: Implement fiber-extractor module** (Days 2–3)
- `extractReactMetadata(element)` — get component info from DOM element via fiber internals
- `getDisplayName(fiberType)` — resolve displayName from fiber type (handles ForwardRef, Memo, etc.)
- `serializeProps(memoizedProps)` — safe serialization of props (handle functions, circular refs, React elements)
- `serializeState(memoizedState)` — walk hook linked list to extract state values
- File: `packages/@rosetta-react/lib/fiber-extractor.ts`

**Task 1.4: Implement component-detector module** (Days 3–4)
- `detectComponentBoundary(element, parentComponentName)` — determine if element is a component boundary
- `buildComponentTree(rootElement)` — walk DOM tree annotating component boundaries
- `shouldCollapseSubtree(displayName, registry)` — check mapping registry
- File: `packages/@rosetta-react/lib/component-detector.ts`

**Task 1.5: Build React-aware extractor script** (Day 4)
- Extend existing `extractStyles()` with React metadata injection
- Add component boundary detection during DOM walk
- Skip children for collapsed components
- Produce extended JSON with `reactComponent` fields
- File: `extractor/extractor-react.js`

### Phase 2: Static Analysis & Component Registry (Days 5–7)

**Task 2.1: Create `@rosetta-analyzer` package** (Day 5)
- Package scaffold
- `parseComponentMap(rcOutput)` — parse `determine-react-component` JSON output into internal format
- `mergeStaticAndRuntime(staticMap, runtimeData)` — enrich runtime extraction with static analysis data (PropTypes, export names)
- Files: `packages/@rosetta-analyzer/lib/index.ts`, `source-analyzer.ts`, `component-map.ts`

**Task 2.2: Implement component mapping registry** (Days 5–6)
- `ComponentRegistry` class — load/validate mapping JSON, resolve displayName to Figma Component key
- Pattern matching: exact string match, glob patterns, regex
- Variant map resolution: props → Figma variant properties
- Default mapping file with common fidget components
- File: `packages/@rosetta-react/lib/component-resolver.ts`

**Task 2.3: Create default mapping configuration** (Day 6)
- Initial `component-mappings.json` with placeholder Figma keys for common fidget components
- Documentation for how to populate real Figma Component keys
- File: `config/component-mappings.json`

**Task 2.4: Plugin UI mode toggle & message routing** (Day 7)
- Add HTML/JSX toggle switch to plugin UI (HTML is default, persisted in plugin state)
- "Show Extractor Script" serves `extractor.js` (HTML) or `extractor-react.js` (JSX) based on active mode
- "Create Layers" sends `mode` field with `draw-json` message
- JSX mode shows additional component mapping paste area
- JSX mode results include component detection summary (components found, collapsed, unmapped)
- Core message handler branches on `mode`: existing pipeline for `'html'`, React pipeline for `'jsx'`
- Files: `plugin/ui.html`, `core/plugin/src/ui-controller.ts`, `core/plugin/src/main.ts`

### Phase 3: Figma Component Instantiation (Days 8–11)

**Task 3.1: Extend core processor for component-aware creation** (Days 8–9)
- Modify `createNodeByType()` to check for `reactComponent` metadata
- Implement `createComponentInstance()` — import Figma Component by key, create instance, apply variants
- Implement `createDesignSystemLayers()` — fallback for unmapped components: generate layers from DOM subtree via existing HTML pipeline, annotate with component displayName/props/state metadata
- Handle collapsed subtree logic (skip children processing)
- File: `core/plugin/src/core-processor.ts`

**Task 3.2: Implement props-to-variant resolution** (Day 9)
- Map React props to Figma Component variant properties using `variantMap` config
- Handle type coercion (boolean → "True"/"False", enum → variant name)
- Handle missing/unknown variants gracefully (use default variant)
- File: `packages/@rosetta-react/lib/props-extractor.ts`

**Task 3.3: Add component metadata to Figma node descriptions** (Day 10)
- Write React component info (displayName, props, state) to Figma node description field
- Add `data-component` plugin data to Figma nodes for programmatic access
- File: `packages/@rosetta-node-factory/lib/index.ts`

**Task 3.4: Post-processing commands for component instances** (Days 10–11)
- `ComponentInstanceCommand` — adjust component instance sizing/positioning after creation
- Handle component instances within flex/grid parent layouts
- File: `packages/@rosetta-commands/lib/component-instance-command.ts`

### Phase 4: Integration, Polish & Documentation (Days 12–16)

**Task 4.1: End-to-end integration testing** (Days 12–13)
- Test full pipeline: React app → extractor → JSON → plugin → Figma Components
- Test against live MUI platform MFE pages
- Verify component collapsing produces correct Figma output
- Verify fallback behavior for unmapped components

**Task 4.2: Props serialization edge cases** (Day 13)
- Handle circular references in props/state
- Handle React element props (children, render props)
- Handle function props (serialize as `"[Function: onClick]"`)
- Handle large state objects (truncation strategy)

**Task 4.3: Performance optimization** (Day 14)
- Profile extraction time on large component trees (>500 components)
- Optimize fiber traversal (avoid redundant walks)
- Cache FiberAssistant queries during extraction
- Batch Figma Component imports

**Task 4.4: Documentation** (Days 15–16)
- Update Rosetta README with React mode documentation
- Document component mapping configuration format
- Document extractor-react.js usage
- Create guide for adding new component mappings
- Update `src/README.md` with new package descriptions

---

## 5. Testing & Validation

### 5.1 Unit Tests

| Module | Test Focus | File |
|---|---|---|
| `fiber-extractor` | displayName resolution, props serialization, state extraction, ForwardRef/Memo handling | `packages/@rosetta-react/test/fiber-extractor.test.ts` |
| `component-detector` | Boundary detection, subtree collapsing decisions, nested component handling | `packages/@rosetta-react/test/component-detector.test.ts` |
| `component-resolver` | Pattern matching, variant resolution, fallback behavior, invalid config handling | `packages/@rosetta-react/test/component-resolver.test.ts` |
| `props-extractor` | Type coercion, circular ref handling, function serialization, large object truncation | `packages/@rosetta-react/test/props-extractor.test.ts` |
| `source-analyzer` | RC output parsing, static/runtime merge | `packages/@rosetta-analyzer/test/source-analyzer.test.ts` |

### 5.2 Integration Tests

| Scenario | Expected Result |
|---|---|
| HTML mode with standard JSON | Identical output to current plugin (regression test) |
| JSX mode with HTML-only JSON (no reactComponent) | Falls back to existing pipeline, produces same output as HTML mode |
| Fidget Button with `variant="primary"` | Figma Button instance with Primary variant selected |
| Fidget Input with `type="text"` + `error={true}` | Figma Input instance with Error state |
| Unmapped custom component | Layers generated from DOM subtree with design system values applied, annotated with component metadata |
| Nested components (Card containing Button) | Card frame with Button as Figma Component instance child |
| Component with no displayName | Falls through to existing DOM-only extraction |
| Large page (50+ components) | Completes in <5s, all components correctly identified |

### 5.3 Validation Approach

1. **Fixture-based testing:** Create test fixtures from real MUI platform pages using the React extractor
2. **Snapshot testing:** Snapshot the extracted JSON (with React metadata) for regression detection
3. **Visual comparison:** Side-by-side comparison of React app screenshot vs Figma output
4. **Component inventory validation:** Verify extracted component list matches React DevTools component tree

---

## 6. Risk Assessment

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| Fiber internals API changes between React versions | Medium | High | Abstract fiber access behind version-detection layer; MUI platform pins React 18.3.1 |
| FiberAssistant not available on `window.__REACT_FIBER_ASSISTANT__` in all environments | Low | High | Graceful fallback to DOM-only extraction; clear error messaging |
| Props contain non-serializable values (functions, Symbols, circular refs) | High | Medium | Safe serialization with type-aware fallbacks; truncation for large objects |
| Figma Component key mismatch (library updates) | Medium | Medium | Validation on import; fallback to design-system-aware layer generation; mapping file versioning |
| Performance degradation on large pages (fiber traversal overhead) | Medium | Medium | Lazy fiber queries (only at component boundaries); extraction caching; progress reporting |
| displayName not present on all components | Low | Low | MUI platform uses babel plugin universally; fallback to `function.name` or `"Unknown"` |
| Collapsed component sizing mismatch (Figma Component size ≠ DOM size) | Medium | Medium | Apply DOM-extracted dimensions to component instance; allow manual override |

---

## 7. Success Criteria

### Functional Requirements
- [ ] Plugin UI has HTML/JSX mode toggle with HTML as default
- [ ] "Show Extractor Script" serves the correct extractor for the active mode
- [ ] "Create Layers" routes through the correct pipeline based on active mode
- [ ] HTML mode behavior is identical to current behavior (zero changes to existing code paths)
- [ ] Extractor detects React component boundaries using fiber tree traversal
- [ ] All React props and state are captured for detected components
- [ ] Fidget components are instantiated as Figma Component instances from the library
- [ ] Unmapped components generate layers from DOM subtree with design system values, annotated with component metadata
- [ ] Collapsed components skip DOM subtree extraction
- [ ] Component mapping registry is configurable via JSON
- [ ] Props drive Figma variant selection via configurable variantMap
- [ ] Fallback to existing DOM-only pipeline when React metadata unavailable
- [ ] Static analysis data enriches runtime extraction (PropTypes, export names)

### Non-Functional Requirements
- [ ] Extraction of a 50-component page completes in <5s
- [ ] No regression in existing DOM-only extraction pipeline
- [ ] New packages maintain >85% test coverage
- [ ] Plugin bundle size increase <20KB
- [ ] Works with React 18.3.1 (MUI platform pinned version)

---

## Document History

| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0 | 2026-02-10 | Agent Tools Design Technology Team | Initial draft |
| 1.1 | 2026-02-11 | Agent Tools Design Technology Team | Added HTML/JSX mode toggle architecture, purely additive design, mode-aware message routing, updated success criteria |
| 1.2 | 2026-02-11 | Agent Tools Design Technology Team | Updated fallback behavior: unmapped components generate design-system-aware layers from DOM subtree instead of empty annotated frames |
| 1.3 | 2026-02-11 | Agent Tools Design Technology Team | Corrected FiberAssistant access path from `window._fiberAssistant` to `window.__REACT_FIBER_ASSISTANT__` per Agent OS host app source |
