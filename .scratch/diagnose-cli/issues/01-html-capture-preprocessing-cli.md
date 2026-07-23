# 01 — HTML capture and preprocessing CLI

**What to build:** A Bun script that takes an HTML file path, opens it in a headless browser, screenshots the rendered page, injects the DOM extractor, captures the JSON output, runs it through `@rosetta/preprocessor`, and saves all artifacts to `debug/diagnose/`. This is the local-only diagnostic loop — no Figma needed.

**Blocked by:** None — can start immediately

**Status:** ready-for-agent

- [ ] `tools/diagnose/index.ts` exists and is runnable via `bun run diagnose <path>`
- [ ] Puppeteer (or Playwright) added as a dev dependency
- [ ] Given an HTML file, produces `debug/diagnose/source.png` (screenshot of rendered page)
- [ ] Given an HTML file, produces `debug/diagnose/capture.json` (extractor output)
- [ ] Given an HTML file, produces `debug/diagnose/preprocessed.json` (preprocessor output)
- [ ] Extractor script (`extractor/extractor.js`) is injected into the page and run against `document.body`
- [ ] `@rosetta/preprocessor` is imported and called on the capture data
- [ ] Script exits cleanly with a summary of what was produced
- [ ] Re-running overwrites previous outputs (no accumulation)
- [ ] `debug/diagnose/` is gitignored
- [ ] `package.json` has a `"diagnose"` script entry pointing to the tool
