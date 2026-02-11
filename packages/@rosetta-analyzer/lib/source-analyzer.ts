import type { StaticComponentInfo } from '@rosetta/types';

/**
 * Parse raw output from `determine-react-component` (mui rc) CLI.
 */
export function parseRcOutput(raw: string): Record<string, StaticComponentInfo> {
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}