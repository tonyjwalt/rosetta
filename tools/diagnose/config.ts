/**
 * Diagnose CLI — Configuration
 *
 * Figma export settings and output paths.
 * Sensitive values (tokens, file keys) are read from environment variables.
 */

import { resolve } from 'node:path';

// === Paths ===

export const PROJECT_ROOT = resolve(import.meta.dirname, '../..');
export const OUTPUT_DIR = resolve(PROJECT_ROOT, 'debug/diagnose');
export const EXTRACTOR_PATH = resolve(PROJECT_ROOT, 'extractor/extractor.js');

// === Figma Export Settings ===

export const FIGMA_EXPORT = {
  /** Figma REST API base URL */
  apiBase: 'https://api.figma.com/v1',

  /** Export format */
  format: 'png' as const,

  /** Export scale (2x for retina) */
  scale: 2,

  /** Output filename */
  outputFile: 'figma.png',
} as const;

// === Environment Helpers ===

/**
 * Read FIGMA_TOKEN from environment (or .env file loaded by Bun).
 * Returns undefined if not set — caller decides whether to skip or fail.
 */
export function getFigmaToken(): string | undefined {
  return process.env.FIGMA_TOKEN || undefined;
}

/**
 * Read FIGMA_FILE_KEY from environment.
 * This is the key from the Figma file URL: figma.com/file/<FILE_KEY>/...
 */
export function getFigmaFileKey(): string | undefined {
  return process.env.FIGMA_FILE_KEY || undefined;
}
