# 04 — Figma REST export and full loop

**What to build:** After receiving the node ID from the plugin (ticket 03), the CLI calls the Figma REST API to export that frame as a PNG and saves it to `debug/diagnose/figma.png`. This completes the full diagnostic loop — one command produces the source screenshot, capture JSON, preprocessed JSON, and Figma output screenshot.

**Blocked by:** 03 (CLI sends capture to Figma via WebSocket)

**Status:** ready-for-agent

- [ ] CLI reads `FIGMA_TOKEN` from environment (or `.env` file in repo root)
- [ ] CLI reads Figma file key from `tools/diagnose/config.ts` (or `FIGMA_FILE_KEY` env var)
- [ ] After receiving node ID from WebSocket, calls `GET https://api.figma.com/v1/images/:file_key?ids=:node_id&format=png&scale=2`
- [ ] Downloads the PNG from the returned URL and saves to `debug/diagnose/figma.png`
- [ ] If `FIGMA_TOKEN` is not set, skips export with a helpful message (doesn't fail the whole run)
- [ ] If the API call fails (invalid token, node not found), logs the error and continues (local artifacts still available)
- [ ] Final console output shows a summary: which files were produced, where they are
- [ ] Full demo: `bun run diagnose path/to/file.html` with plugin open → all 4 files in `debug/diagnose/`
