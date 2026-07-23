/**
 * Figma Export — Calls Figma REST API to export a frame as PNG.
 *
 * Flow:
 *   1. Check for FIGMA_TOKEN and FIGMA_FILE_KEY env vars
 *   2. Call GET /v1/images/:file_key?ids=:node_id&format=png&scale=2
 *   3. Download the PNG from the returned URL
 *   4. Save to outputDir/figma.png
 *
 * Designed to fail gracefully — returns a result object instead of throwing.
 */

import { resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { FIGMA_EXPORT, getFigmaToken, getFigmaFileKey, OUTPUT_DIR } from './config';

// === Types ===

export interface ExportResult {
  success: boolean;
  /** True if skipped due to missing config (not a hard error) */
  skipped: boolean;
  /** File path where PNG was saved (when success=true) */
  outputPath?: string;
  /** Human-readable reason for failure/skip */
  reason?: string;
}

export interface ExportOptions {
  /** Override output directory (useful for testing) */
  outputDir?: string;
}

// === Public API ===

export async function exportFigmaPng(
  nodeId: string,
  options: ExportOptions = {},
): Promise<ExportResult> {
  const outputDir = options.outputDir ?? OUTPUT_DIR;

  // Check required env vars
  const token = getFigmaToken();
  if (!token) {
    return { success: false, skipped: true, reason: 'FIGMA_TOKEN not set — skipping Figma export' };
  }

  const fileKey = getFigmaFileKey();
  if (!fileKey) {
    return { success: false, skipped: true, reason: 'FIGMA_FILE_KEY not set — skipping Figma export' };
  }

  try {
    // Call Figma REST API for image export
    const imageUrl = await requestExportUrl(fileKey, nodeId, token);
    if (!imageUrl) {
      return { success: false, skipped: false, reason: `No image URL returned for node ${nodeId}` };
    }

    // Download the PNG
    const pngData = await downloadImage(imageUrl);

    // Save to disk
    const outputPath = resolve(outputDir, FIGMA_EXPORT.outputFile);
    await writeFile(outputPath, pngData);

    return { success: true, skipped: false, outputPath };
  } catch (err: any) {
    return { success: false, skipped: false, reason: err.message || String(err) };
  }
}

// === Internal Helpers ===

async function requestExportUrl(
  fileKey: string,
  nodeId: string,
  token: string,
): Promise<string | null> {
  const params = new URLSearchParams({
    ids: nodeId,
    format: FIGMA_EXPORT.format,
    scale: String(FIGMA_EXPORT.scale),
  });

  const url = `${FIGMA_EXPORT.apiBase}/images/${fileKey}?${params}`;

  const response = await fetch(url, {
    headers: { 'X-Figma-Token': token },
  });

  if (!response.ok) {
    throw new Error(`Figma API returned ${response.status}: ${response.statusText}`);
  }

  const data = await response.json() as { images: Record<string, string | null> };
  return data.images?.[nodeId] ?? null;
}

async function downloadImage(imageUrl: string): Promise<Uint8Array> {
  const response = await fetch(imageUrl);

  if (!response.ok) {
    throw new Error(`Image download failed (${response.status})`);
  }

  const buffer = await response.arrayBuffer();
  return new Uint8Array(buffer);
}
