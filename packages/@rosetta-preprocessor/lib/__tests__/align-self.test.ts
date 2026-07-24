import { describe, test, expect } from 'bun:test';
import { preprocessData } from '../index';
import type { NodeData } from '@rosetta/types';

/**
 * Figma Alignment Wrapper Pattern
 * 
 * CSS `align-self` doesn't map to Figma's `layoutAlign` on the child.
 * Instead, it requires a full-width wrapper with `counterAxisAlignItems` set
 * to the desired alignment, containing a fixed-width group child.
 * 
 * Pattern:
 *   align-self: flex-end (in column parent)
 *   → Container stretches full width (FILL)
 *   → Container gets counterAxisAlignItems: MAX
 *   → Original children wrapped in fixed-width group inside
 */

describe('align-self → alignment wrapper pattern', () => {
  
  function createFlexColumnParent(children: NodeData[]): NodeData {
    return {
      nodeId: 'root',
      tag: 'SECTION',
      display: 'flex',
      flexDirection: 'column',
      width: 400,
      height: 600,
      gap: 12,
      children,
    };
  }

  function createMessage(nodeId: string, alignSelf: string, text: string): NodeData {
    return {
      nodeId,
      tag: 'ARTICLE',
      display: 'flex',
      flexDirection: 'column',
      alignSelf,
      width: 250,
      height: 80,
      gap: 4,
      children: [
        { nodeId: `${nodeId}-label`, tag: 'SPAN', display: 'inline', text: alignSelf === 'flex-end' ? 'You' : 'AI', width: 250, height: 16 },
        { nodeId: `${nodeId}-text`, tag: 'DIV', display: 'block', text, width: 250, height: 48 },
      ],
    };
  }

  test('align-self: flex-end in column parent creates alignment wrapper with counterAxisAlignItems MAX', () => {
    const input = createFlexColumnParent([
      createMessage('msg-1', 'flex-end', 'Hello from user'),
    ]);

    const result = preprocessData(input);

    // Navigate into the neutral root wrapper → flex container → first child
    const flexContainer = result.children![0]; // The flex column (gets neutral wrapper)
    const messageWrapper = flexContainer.children![0];

    // The wrapper should stretch full width
    expect(messageWrapper.figmaLayoutSizingHorizontal).toBe('FILL');
    // The wrapper should right-align its children
    expect(messageWrapper.counterAxisAlignItems).toBe('MAX');
    // The wrapper should contain the original content in a fixed-width group
    expect(messageWrapper.children).toHaveLength(1);
    const innerGroup = messageWrapper.children![0];
    expect(innerGroup.width).toBe(250);
  });

  test('align-self: flex-start in column parent creates wrapper with counterAxisAlignItems MIN', () => {
    const input = createFlexColumnParent([
      createMessage('msg-1', 'flex-start', 'Hello from AI'),
    ]);

    const result = preprocessData(input);

    const flexContainer = result.children![0];
    const messageWrapper = flexContainer.children![0];

    // flex-start gets a wrapper with MIN alignment (for FIXED width sizing)
    expect(messageWrapper.counterAxisAlignItems).toBe('MIN');
    expect(messageWrapper.figmaLayoutSizingHorizontal).toBe('FILL');
    expect(messageWrapper.children).toHaveLength(1);
  });

  test('align-self: center in column parent creates alignment wrapper with counterAxisAlignItems CENTER', () => {
    const input = createFlexColumnParent([
      createMessage('msg-1', 'center', 'Centered message'),
    ]);

    const result = preprocessData(input);

    const flexContainer = result.children![0];
    const messageWrapper = flexContainer.children![0];

    expect(messageWrapper.figmaLayoutSizingHorizontal).toBe('FILL');
    expect(messageWrapper.counterAxisAlignItems).toBe('CENTER');
    expect(messageWrapper.children).toHaveLength(1);
  });

  test('mixed messages: both get wrappers with appropriate alignment', () => {
    const input = createFlexColumnParent([
      createMessage('msg-ai', 'flex-start', 'AI message'),
      createMessage('msg-user', 'flex-end', 'User message'),
    ]);

    const result = preprocessData(input);

    const flexContainer = result.children![0];
    const aiWrapper = flexContainer.children![0];
    const userWrapper = flexContainer.children![1];

    // AI message (flex-start) — wrapper with MIN
    expect(aiWrapper.counterAxisAlignItems).toBe('MIN');
    expect(aiWrapper.figmaLayoutSizingHorizontal).toBe('FILL');

    // User message (flex-end) — wrapper with MAX
    expect(userWrapper.counterAxisAlignItems).toBe('MAX');
    expect(userWrapper.figmaLayoutSizingHorizontal).toBe('FILL');
  });

  test('alignment wrapper preserves original node properties on inner group', () => {
    const input = createFlexColumnParent([
      createMessage('msg-1', 'flex-end', 'Hello'),
    ]);

    const result = preprocessData(input);

    const flexContainer = result.children![0];
    const messageWrapper = flexContainer.children![0];
    const innerGroup = messageWrapper.children![0];

    // Inner group should preserve the original node's children
    expect(innerGroup.children!.length).toBeGreaterThanOrEqual(2);
    // Should have the text content
    const hasLabel = innerGroup.children!.some(c => c.text === 'You');
    const hasText = innerGroup.children!.some(c => c.text === 'Hello');
    expect(hasLabel).toBe(true);
    expect(hasText).toBe(true);
  });

  test('align-self: stretch does NOT create wrapper', () => {
    const input = createFlexColumnParent([
      createMessage('msg-1', 'stretch', 'Stretched message'),
    ]);

    const result = preprocessData(input);

    const flexContainer = result.children![0];
    const messageNode = flexContainer.children![0];

    // stretch is the default behavior — no wrapper
    expect(messageNode.counterAxisAlignItems).not.toBe('MAX');
    expect(messageNode.counterAxisAlignItems).not.toBe('CENTER');
  });

  test('align-self: auto does NOT create wrapper', () => {
    const input = createFlexColumnParent([
      createMessage('msg-1', 'auto', 'Auto message'),
    ]);

    const result = preprocessData(input);

    const flexContainer = result.children![0];
    const messageNode = flexContainer.children![0];

    expect(messageNode.counterAxisAlignItems).not.toBe('MAX');
    expect(messageNode.counterAxisAlignItems).not.toBe('CENTER');
  });
});
