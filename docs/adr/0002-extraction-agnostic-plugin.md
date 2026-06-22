# Extraction-agnostic Figma plugin with Chrome extension for capture

The Figma plugin processes any Capture (JSON) without knowing or caring how it was produced. Extraction intelligence — detecting whether a page is React or plain HTML, choosing the right extraction strategy, running the script — lives in a separate Chrome extension. The plugin accepts Captures via paste (fallback) or a Chrome extension bridge (happy path).

This departs from the original spec (v1.3) which described an HTML/JSX mode toggle inside the Figma plugin UI, where the plugin would serve different extractor scripts based on user selection.

We chose the agnostic approach because: (1) the plugin shouldn't need to know about extraction — it's a rendering engine; (2) the Chrome extension has page context to make smart decisions about extraction strategy without user intervention; (3) the paste fallback means the plugin works standalone without the extension installed; (4) this cleanly separates the two concerns into independently-shippable pieces — the plugin can ship first, the extension later.

## Consequences

- The Capture format must be self-describing — it carries enough metadata (component info, variable references) for the plugin to make rendering decisions without external context.
- The Chrome extension is a separate project with its own release timeline. The plugin ships first with paste-only input.
- The plugin UI becomes simpler: paste area + create button + settings. No mode toggle.
