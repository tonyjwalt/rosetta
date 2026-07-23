#!/usr/bin/env bun
/**
 * Diagnose CLI — HTML capture & preprocessing pipeline
 *
 * Usage: bun run diagnose <path-to-html-file>
 *
 * Produces:
 *   debug/diagnose/source.png        — Screenshot of rendered page
 *   debug/diagnose/capture.json      — Extractor output (raw DOM capture)
 *   debug/diagnose/preprocessed.json — Preprocessor output (Figma-ready data)
 *   debug/diagnose/figma.png         — Figma frame export (requires FIGMA_TOKEN)
 */

// Allow self-signed certs (corporate proxies, VPNs)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

import { chromium } from 'playwright';
import { resolve, basename } from 'node:path';
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { preprocessData } from '@rosetta/preprocessor';
import { startBridge } from './ws-bridge';
import { exportFigmaPng } from './figma-export';
import { PROJECT_ROOT, OUTPUT_DIR, EXTRACTOR_PATH } from './config';

// === CLI Argument Parsing ===

function parseArgs(): { htmlPath: string; bridge: boolean } {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`
Usage: bun run diagnose <path-to-html-file> [options]

Captures a screenshot, extracts DOM data, and runs the preprocessor.
Optionally sends preprocessed data to Figma plugin via WebSocket and
exports the generated frame as PNG.

Options:
  --no-bridge   Skip WebSocket bridge and Figma export (local artifacts only)

Output:
  debug/diagnose/source.png         Screenshot of rendered page
  debug/diagnose/capture.json       Raw extractor output
  debug/diagnose/preprocessed.json  Preprocessor output
  debug/diagnose/figma.png          Figma frame export (requires FIGMA_TOKEN)
`);
    process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
  }

  const bridge = !args.includes('--no-bridge');
  const positional = args.filter((a) => !a.startsWith('--'));
  const htmlPath = resolve(positional[0]);

  return { htmlPath, bridge };
}

// === Directory Setup ===

async function ensureOutputDir(): Promise<void> {
  await mkdir(OUTPUT_DIR, { recursive: true });
}

// === Validation ===

async function validateInput(htmlPath: string): Promise<void> {
  try {
    const fileStat = await stat(htmlPath);
    if (!fileStat.isFile()) {
      throw new Error(`Not a file: ${htmlPath}`);
    }
  } catch (err: any) {
    if (err.code === 'ENOENT') {
      throw new Error(`File not found: ${htmlPath}`);
    }
    throw err;
  }
}

// === Capture Pipeline ===

async function runCapturePipeline(htmlPath: string): Promise<string> {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  try {
    // Navigate to the HTML file
    await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle' });

    // Take screenshot
    await page.screenshot({
      path: resolve(OUTPUT_DIR, 'source.png'),
      fullPage: true,
    });
    console.log('  ✓ source.png (screenshot)');

    // Inject extractor and capture DOM
    const extractorScript = await readFile(EXTRACTOR_PATH, 'utf-8');
    await page.evaluate(extractorScript);

    const captureData = await page.evaluate(() => {
      // @ts-expect-error — injected by extractor script
      return window.extractStyles(document.body);
    });

    if (!captureData) {
      throw new Error('Extractor returned no data — check the HTML file renders correctly');
    }

    // Write capture.json
    const captureJson = JSON.stringify(captureData, null, 2);
    await writeFile(resolve(OUTPUT_DIR, 'capture.json'), captureJson, 'utf-8');
    console.log('  ✓ capture.json (extractor output)');

    // Run preprocessor
    const preprocessed = preprocessData(captureData);
    const preprocessedJson = JSON.stringify(preprocessed, null, 2);
    await writeFile(resolve(OUTPUT_DIR, 'preprocessed.json'), preprocessedJson, 'utf-8');
    console.log('  ✓ preprocessed.json (preprocessor output)');

    return preprocessedJson;
  } finally {
    await browser.close();
  }
}

// === Summary ===

async function printSummary(htmlPath: string): Promise<void> {
  const files = ['source.png', 'capture.json', 'preprocessed.json', 'figma.png'];
  const sizes: string[] = [];

  for (const file of files) {
    try {
      const fileStat = await stat(resolve(OUTPUT_DIR, file));
      const kb = (fileStat.size / 1024).toFixed(1);
      sizes.push(`${file} (${kb} KB)`);
    } catch {
      // File doesn't exist (e.g., figma.png when export was skipped)
    }
  }

  console.log(`\n📁 Output: debug/diagnose/`);
  console.log(`   ${sizes.join('\n   ')}`);
  console.log(`\n✅ Done — diagnosed ${basename(htmlPath)}`);
}

// === WebSocket Bridge ===

async function sendToBridge(preprocessedJson: string): Promise<string | undefined> {
  console.log('\n🔌 Starting WebSocket bridge on port 9800...');
  console.log('   Waiting for Figma plugin to connect...');

  const result = await startBridge(preprocessedJson);

  if (result.success) {
    console.log(`   ✓ Figma created frame: ${result.nodeId}`);
    if (result.result) {
      console.log(`   ✓ Result: ${result.result}`);
    }
    return result.nodeId;
  } else {
    console.log(`   ✗ Bridge failed: ${result.error}`);
    process.exitCode = 1;
    return undefined;
  }
}

// === Figma Export ===

async function exportFromFigma(nodeId: string): Promise<void> {
  console.log('\n📸 Exporting Figma frame as PNG...');

  const result = await exportFigmaPng(nodeId);

  if (result.success) {
    console.log(`   ✓ figma.png (Figma export)`);
  } else if (result.skipped) {
    console.log(`   ⚠ Skipped: ${result.reason}`);
  } else {
    console.log(`   ✗ Export failed: ${result.reason}`);
  }
}

// === Main ===

async function main(): Promise<void> {
  const { htmlPath, bridge } = parseArgs();

  console.log(`\n🔍 Diagnosing: ${htmlPath}\n`);

  await validateInput(htmlPath);
  await ensureOutputDir();
  const preprocessedJson = await runCapturePipeline(htmlPath);

  if (bridge) {
    const nodeId = await sendToBridge(preprocessedJson);

    // Export PNG from Figma if we got a node ID
    if (nodeId) {
      await exportFromFigma(nodeId);
    }
  }

  await printSummary(htmlPath);
}

main().catch((err) => {
  console.error(`\n❌ Error: ${err.message}`);
  process.exit(1);
});
