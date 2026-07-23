# 02 — WebSocket bridge in plugin UI

**What to build:** Add a WebSocket client to the plugin UI (`plugin/ui.html`) that connects to `ws://localhost:9800` on load. When it receives a "draw" message, it triggers the existing `parent.postMessage` flow to create layers. When the plugin responds with "processing-complete", it forwards the result (including the created frame's node ID) back over the WebSocket. If no server is running, the plugin works exactly as before — no visible change, no errors.

**Blocked by:** None — can start immediately

**Status:** ready-for-agent

- [ ] `plugin/manifest.json` has `"http://localhost:9800"` in `networkAccess.allowedDomains`
- [ ] Plugin UI attempts WebSocket connection to `ws://localhost:9800` on load
- [ ] Connection failure is silent — no console errors, no UI change, plugin works normally
- [ ] When connected and a `{ type: "draw", payload: "<json>" }` message arrives, it triggers `parent.postMessage({ pluginMessage: { type: 'draw-json', jsonStr: payload } }, '*')`
- [ ] When plugin sends back `processing-complete`, the UI forwards `{ type: "complete", result, nodeId }` over WebSocket
- [ ] If processing fails, the UI forwards `{ type: "error", message }` over WebSocket
- [ ] WebSocket logic is gated behind a development check (does not run in production builds)
- [ ] Manual test: start a simple WS echo server on 9800 → open plugin → see connection in server logs
