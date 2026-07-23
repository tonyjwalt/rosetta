#!/usr/bin/env bun
/**
 * Diagnose CLI — HTML capture & preprocessing pipeline
 *
 * Usage: bun run diagnose <path-to-html-file>
 *
 * Produces:
 *   debug/diagnose/source.png       — Screenshot of rendered page
 *   debug/diagnose/capture.json     — Extractor output (raw DOM capture)
 *   debug/diagnose/preprocessed.json — Preprocessor output (Figma-ready data)
 */

import { chromium } from 'playwright';
import { resolve, basename } from 'node:path';
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { preprocessData } from '@rosetta/preprocessor';
import { startBridge } from './ws-bridge';

// === Configuration ===

const PROJECT_ROOT = resolve(import.meta.dirname, '../..');
const OUTPUT_DIR = resolve(PROJECT_ROOT, 'debug/diagnose');
const EXTRACTOR_PATH = resolve(PROJECT_ROOT, 'extractor/extractor.js');

// === CLI Argument Parsing ===

function parseArgs(): { htmlPath: string; bridge: boolean } {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`
Usage: bun run diagnose <path-to-html-file> [options]

Captures a screenshot, extracts DOM data, and runs the preprocessor.
Optionally sends preprocessed data to Figma plugin via WebSocket.

Options:
  --no-bridge   Skip WebSocket bridge (local artifacts only)

Output:
  debug/diagnose/source.png         Screenshot of rendered page
  debug/diagnose/capture.json       Raw extractor output
  debug/diagnose/preprocessed.json  Preprocessor output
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
  const files = ['source.png', 'capture.json', 'preprocessed.json'];
  const sizes: string[] = [];

  for (const file of files) {
    const fileStat = await stat(resolve(OUTPUT_DIR, file));
    const kb = (fileStat.size / 1024).toFixed(1);
    sizes.push(`${file} (${kb} KB)`);
  }

  console.log(`\n📁 Output: debug/diagnose/`);
  console.log(`   ${sizes.join('\n   ')}`);
  console.log(`\n✅ Done — diagnosed ${basename(htmlPath)}`);
}

// === WebSocket Bridge ===

async function sendToBridge(preprocessedJson: string): Promise<void> {
  console.log('\n🔌 Starting WebSocket bridge on port 9800...');
  console.log('   Waiting for Figma plugin to connect...');

  const result = await startBridge(preprocessedJson);

  if (result.success) {
    console.log(`   ✓ Figma created frame: ${result.nodeId}`);
    if (result.result) {
      console.log(`   ✓ Result: ${result.result}`);
    }
  } else {
    console.log(`   ✗ Bridge failed: ${result.error}`);
    process.exitCode = 1;
  }
}

// === Main ===

async function main(): Promise<void> {
  const { htmlPath, bridge } = parseArgs();

  console.log(`\n🔍 Diagnosing: ${htmlPath}\n`);

  await validateInput(htmlPath);
  await ensureOutputDir();
  const preprocessedJson = await runCapturePipeline(htmlPath);
  await printSummary(htmlPath);

  if (bridge) {
    await sendToBridge(preprocessedJson);
  }
}

main().catch((err) => {
  console.error(`\n❌ Error: ${err.message}`);
  process.exit(1);
});
