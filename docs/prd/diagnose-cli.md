# Diagnose CLI

**Status: Ready for implementation**

## Problem Statement

When Rosetta produces incorrect output in Figma, diagnosing the bug requires a slow manual loop: open HTML in Chrome, paste extractor in DevTools, copy JSON, paste into Figma plugin, run it, visually inspect the result, then try to describe the difference to an AI assistant in text. The human becomes the bottleneck — translating visual bugs into words is slow and lossy. The assistant can read images and JSON directly, but has no way to see what Figma produced.

## Solution

A single CLI command (`bun run diagnose path/to/file.html`) that automates the full pipeline and produces artifacts an AI assistant can consume directly:

1. Screenshots the source HTML (what it should look like)
2. Extracts the DOM into Capture JSON
3. Runs the preprocessor (to inspect layout decisions)
4. Sends the capture to the running Figma plugin via a WebSocket bridge
5. Exports the created Figma frame as PNG (what it actually looks like)

The output is a set of files — two images and two JSON files — that together give full visibility into where the pipeline diverged from the source.

## User Stories

1. As a developer, I want to run a single command against any HTML file, so that I get a complete diagnostic snapshot without manual steps.
2. As a developer, I want a screenshot of the source HTML alongside a screenshot of the Figma output, so that I (or an AI assistant) can visually compare them.
3. As a developer, I want the raw Capture JSON saved, so that I can inspect what the extractor produced and spot missing or incorrect properties.
4. As a developer, I want the preprocessed JSON saved, so that I can see what layout decisions the preprocessor made (sizing, layout mode, wrappers).
5. As a developer, I want the Figma plugin to accept capture data over a WebSocket, so that I don't have to manually paste JSON into the plugin UI.
6. As a developer, I want the plugin to signal completion and return the created frame's node ID, so that the CLI can export it automatically.
7. As a developer, I want the CLI to fetch the Figma frame as a PNG via the REST API, so that the visual comparison is fully automated.
8. As a developer, I want the WebSocket bridge to be invisible when not in use — the plugin should work normally if no server is running.
9. As a developer, I want all diagnostic outputs in a single directory, so that I can hand the whole folder to an AI assistant for analysis.
10. As a developer, I want to be able to re-run the command and have it overwrite previous outputs, so that the debug directory always reflects the latest run.

## Implementation Decisions

### Directory structure

All diagnose tooling lives in `tools/diagnose/` at the repo root. Outputs go to `debug/diagnose/` (gitignored). The tool is a Bun script — no separate package, no build step.

### WebSocket protocol

- Server runs on `ws://localhost:9800`
- Plugin UI connects on load; silently fails if no server is running
- CLI→Plugin message: `{ type: "draw", payload: <capture JSON string> }`
- Plugin→CLI message: `{ type: "complete", result: <ProcessingResult>, nodeId: <string> }`
- Plugin→CLI message: `{ type: "error", message: <string> }`

### Plugin manifest change

Add `"http://localhost:9800"` to `networkAccess.allowedDomains` so the plugin UI iframe can open a WebSocket to localhost.

### Plugin UI changes

Add a WebSocket client block at the end of `ui.html`:
- On connect: log to console, no visible UI change
- On "draw" message: inject the payload into the existing `parent.postMessage({ pluginMessage: { type: 'draw-json', jsonStr } })` flow
- On "processing-complete" from plugin: forward the result (including the created frame's node ID) back over WebSocket
- On disconnect/error: no-op, plugin works normally

### CLI orchestrator

A Bun script (`tools/diagnose/index.ts`) that:
1. Launches Puppeteer on the target HTML file
2. Screenshots the page → `debug/diagnose/source.png`
3. Injects `extractor/extractor.js` into the page, runs extraction on `document.body` (or a configurable selector)
4. Saves capture → `debug/diagnose/capture.json`
5. Imports and runs `@rosetta/preprocessor` on the capture
6. Saves preprocessed output → `debug/diagnose/preprocessed.json`
7. Starts WebSocket server on port 9800
8. Waits for plugin to connect and sends the capture
9. Waits for completion response with node ID
10. Calls Figma REST API to export the node as PNG → `debug/diagnose/figma.png`
11. Closes server, exits

### Figma REST API export

- Endpoint: `GET https://api.figma.com/v1/images/:file_key?ids=:node_id&format=png&scale=2`
- Auth: `X-Figma-Token` header with personal access token
- Token read from `FIGMA_TOKEN` env var (or `.env` file in repo root)
- File key configured in `tools/diagnose/config.ts` (or passed as CLI arg)

### Configuration

A `tools/diagnose/config.ts` file with:
- `FIGMA_FILE_KEY` — the file where the plugin creates layers
- `WS_PORT` — default 9800
- `OUTPUT_DIR` — default `debug/diagnose`

These can also be overridden via env vars or CLI flags.

### Headless browser

Use Puppeteer (via `puppeteer` npm package). Bun supports it. The HTML file is loaded as a `file://` URL. Viewport is set to a reasonable default (1280×800) to match typical captures.

## Testing Decisions

### What makes a good test

The single integration seam is the CLI command itself. A good test is: run `bun run diagnose` against a known HTML fixture → verify all 4 output files exist and are non-empty. The visual correctness is verified by a human (or AI assistant) looking at the images.

### What to test

- CLI produces `source.png`, `capture.json`, `preprocessed.json` when run without Figma (steps 1–6 work independently)
- WebSocket handshake: server starts, accepts connection, relays messages (testable with a mock client)
- Figma export: given a valid node ID, returns a PNG (testable with a real API call against a known file)

### Prior art

- `packages/@rosetta-preprocessor/lib/__tests__/smoke-realworld.test.ts` — feeds fixture JSON through the preprocessor and asserts properties
- `apps/demo/tests/e2e/real-plugin-integration.test.js` — tests the full pipeline in a browser context

### What NOT to test

- The WebSocket message format in isolation (it's trivial JSON)
- Screenshot pixel accuracy (that's what human/AI review is for)
- Plugin internals (already covered by existing tests)

## Vertical Slices

Each slice is independently demoable:

### Slice 1: HTML → Screenshots + JSON (no Figma)

Build the CLI script that takes an HTML file, screenshots it, extracts, preprocesses, and dumps all outputs. This works without the WebSocket bridge — useful on its own for preprocessor debugging.

**Demo:** `bun run diagnose sketch-ai-chat-sidebar.html` → see source.png + capture.json + preprocessed.json

### Slice 2: WebSocket bridge in plugin UI

Add the WebSocket client to ui.html, update the manifest. Plugin connects to localhost:9800 when it opens. If no server, normal operation.

**Demo:** Start a simple WS echo server → open plugin → see connection logged in console

### Slice 3: CLI sends capture to Figma, gets completion

Wire the CLI to send the capture over WebSocket after extraction, wait for the plugin to respond with the node ID.

**Demo:** `bun run diagnose file.html` with plugin open → layers created in Figma automatically

### Slice 4: Figma REST export

After getting the node ID back, fetch the frame as PNG from the REST API.

**Demo:** `bun run diagnose file.html` → all 4 files in `debug/diagnose/`, including figma.png

## Out of Scope

- Automated visual diffing (pixel comparison between source.png and figma.png) — human/AI review is sufficient
- Running the plugin headlessly without Figma open — the plugin requires the Figma environment
- Hot-reload / watch mode (re-run on file change) — run manually per diagnosis
- Multiple elements per run — one HTML file, one capture, one frame
- React fiber extraction in the diagnose loop — DOM extractor only for now
- CI integration — this is a local dev tool

## Further Notes

- The WebSocket bridge is development-only infrastructure. It should not ship in production plugin builds. Consider gating behind a `NODE_ENV=development` check or a build flag.
- Puppeteer will need to be a devDependency at the root (or in `tools/diagnose/package.json` if we give it its own package.json for isolation).
- The Figma file key is specific to the developer's working file. Each developer using this tool would configure their own.
- If the plugin isn't open when the CLI runs, the script should timeout gracefully after ~30s and still output the local artifacts (source.png, capture.json, preprocessed.json).
- The extractor script is already self-contained (`extractor/extractor.js`). Puppeteer can inject it directly into the page context.
