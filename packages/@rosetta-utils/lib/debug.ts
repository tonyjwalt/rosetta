/**
 * @fileoverview Debug utilities for targeted node logging
 * @module @rosetta/utils/debug
 */

let debugTargets: Set<string> = new Set();

/** Set which node IDs to debug (clears previous targets) */
export function setDebugTargets(...nodeIds: string[]): void {
  debugTargets = new Set(nodeIds);
  console.log(`🎯 Debug targets set:`, Array.from(debugTargets));
}

/** Add node IDs to debug targets */
export function addDebugTargets(...nodeIds: string[]): void {
  nodeIds.forEach(id => debugTargets.add(id));
  console.log(`🎯 Debug targets updated:`, Array.from(debugTargets));
}

/** Clear all debug targets */
export function clearDebugTargets(): void {
  debugTargets.clear();
  console.log(`🎯 Debug targets cleared`);
}

/** Logs detailed information about a specific node during processing (only if targeted) */
export function debugNode(nodeId: string, stage: string, data: unknown, context?: string): void {
  if (!debugTargets.has(nodeId)) return;
  const prefix = `🔍 [${nodeId}] ${stage}`;
  const suffix = context ? ` (${context})` : '';
  console.log(`${prefix}${suffix}:`, data);
}

/** Logs the data flow for a node through multiple processing stages (only if targeted) */
export function debugNodeFlow(nodeId: string, stages: Record<string, unknown>): void {
  if (!debugTargets.has(nodeId)) return;
  console.log(`🔄 Node Flow: ${nodeId}`);
  for (const stage in stages) {
    if (Object.prototype.hasOwnProperty.call(stages, stage)) {
      console.log(`  ${stage}:`, stages[stage]);
    }
  }
}

/** Logs comparison between expected and actual values for debugging (only if targeted) */
export function debugComparison(nodeId: string, property: string, expected: unknown, actual: unknown): void {
  if (!debugTargets.has(nodeId)) return;
  const match = JSON.stringify(expected) === JSON.stringify(actual);
  const icon = match ? '✅' : '❌';
  console.log(`${icon} [${nodeId}] ${property}:`);
  console.log('  Expected:', expected);
  console.log('  Actual:', actual);
}
