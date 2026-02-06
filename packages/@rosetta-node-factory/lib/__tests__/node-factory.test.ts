/**
 * Node Factory Tests
 * 
 * Note: Most node-factory functions require Figma API (figma.createFrame, etc.)
 * which is only available in the Figma plugin runtime. These tests focus on
 * the pure utility functions that don't require Figma API.
 */

import { describe, test, expect } from 'bun:test';
import { getFontCacheStats } from '../index';

describe('Node Factory', () => {
  describe('getFontCacheStats', () => {
    test('returns cache statistics', () => {
      const stats = getFontCacheStats();
      expect(stats).toHaveProperty('hits');
      expect(stats).toHaveProperty('misses');
      expect(stats).toHaveProperty('size');
      expect(stats).toHaveProperty('hitRate');
      expect(typeof stats.hits).toBe('number');
      expect(typeof stats.misses).toBe('number');
      expect(typeof stats.size).toBe('number');
      expect(typeof stats.hitRate).toBe('number');
    });
  });
});
