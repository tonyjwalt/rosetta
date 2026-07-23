# 03 — CLI sends capture to Figma via WebSocket

**What to build:** After extraction and preprocessing (ticket 01), the CLI starts a WebSocket server on port 9800, waits for the Figma plugin to connect (ticket 02), sends the capture JSON as a "draw" message, and waits for the "complete" response containing the created frame's node ID. The plugin creates the layers in Figma as a result.

**Blocked by:** 01 (HTML capture and preprocessing CLI), 02 (WebSocket bridge in plugin UI)

**Status:** ready-for-agent

- [ ] CLI starts a WebSocket server on port 9800 after local processing is done
- [ ] Server waits up to 30 seconds for a client (plugin) to connect; times out gracefully if none connects
- [ ] On connection, sends `{ type: "draw", payload: "<capture JSON>" }` to the plugin
- [ ] Waits for `{ type: "complete", result, nodeId }` response from the plugin
- [ ] Logs the node ID and processing result summary to console
- [ ] On `{ type: "error", message }`, logs the error and exits with non-zero status
- [ ] On timeout (no response within 60s), exits gracefully with a message
- [ ] Server shuts down after receiving the response (single-shot, not persistent)
- [ ] If plugin is not open, the local artifacts (source.png, capture.json, preprocessed.json) are still produced — the WebSocket step is additive
