/**
 * Test utility for handling neutral wrapper detection
 * 
 * When preprocessData creates a neutral wrapper, tests need to check the child
 * instead of the root. This utility automatically handles that logic.
 */

import { NodeData } from '../src/types';
import { needsNeutralWrapper } from '../src/utils';

/**
 * Gets the actual node data for testing, accounting for neutral wrappers
 * @param result - Result from preprocessData
 * @param originalInput - Original input to preprocessData
 * @returns The node data that should be tested
 */
export function getTestableNode(result: NodeData, originalInput: NodeData): NodeData {
  // If original input would trigger a neutral wrapper, the actual data is in children[0]
  if (needsNeutralWrapper(originalInput)) {
    if (result.children && result.children.length > 0) {
      return result.children[0];
    }
  }
  
  return result;
}

/**
 * Asserts properties on the correct node (wrapper or child)
 * @param result - Result from preprocessData  
 * @param originalInput - Original input to preprocessData
 * @param expectedProperties - Properties to check
 */
export function expectNodeProperties(
  result: NodeData, 
  originalInput: NodeData, 
  expectedProperties: Partial<NodeData>
): void {
  const nodeToTest = getTestableNode(result, originalInput);
  
  for (const [key, expectedValue] of Object.entries(expectedProperties)) {
    expect(nodeToTest[key as keyof NodeData]).toBe(expectedValue);
  }
}