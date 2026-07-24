import { describe, test, expect } from 'bun:test';
import { preprocessData } from '../index';
import type { NodeData } from '@rosetta/types';

/**
 * Tests for flex child sizing — specifically the rule that assigns FILL vs HUG
 * to non-growing flex children with auto width.
 * 
 * Regression from commit 1b260e7 which introduced blanket FILL for all
 * non-growing flex children, causing buttons and content-sized elements
 * to stretch when they should hug.
 */

describe('flex child sizing: sibling has flexGrow', () => {
  test('non-growing flex child should HUG when a sibling has flexGrow > 0', () => {
    // Scenario: suggestion card with [icon, text(flex:1), actions]
    // The actions div should HUG, not FILL, because the text has flexGrow
    const input: NodeData = {
      nodeId: 'card',
      tag: 'DIV',
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      width: 347,
      height: 50,
      children: [
        {
          nodeId: 'icon',
          tag: 'SPAN',
          display: 'inline',
          flexGrow: 0,
          flexShrink: 0,
          width: 14,
          height: 14,
          widthCSS: 'auto',
          text: '⚡',
        },
        {
          nodeId: 'text',
          tag: 'SPAN',
          display: 'inline',
          flexGrow: 1,
          flexShrink: 1,
          width: 220,
          height: 40,
          widthCSS: 'auto',
          text: 'Offer a service credit for the repeated issues',
        },
        {
          nodeId: 'actions',
          tag: 'DIV',
          display: 'flex',
          flexDirection: 'row',
          flexGrow: 0,
          flexShrink: 0,
          width: 66,
          height: 22,
          widthCSS: 'auto',
          gap: 4,
          children: [
            {
              nodeId: 'btn-use',
              tag: 'BUTTON',
              display: 'inline-block',
              flexGrow: 0,
              flexShrink: 1,
              width: 37,
              height: 22,
              widthCSS: 'auto',
              text: 'Use',
              padding: { top: 4, right: 8, bottom: 4, left: 8 },
            },
            {
              nodeId: 'btn-dismiss',
              tag: 'BUTTON',
              display: 'inline-block',
              flexGrow: 0,
              flexShrink: 1,
              width: 25,
              height: 22,
              widthCSS: 'auto',
              text: '✕',
              padding: { top: 4, right: 8, bottom: 4, left: 8 },
            },
          ],
        },
      ],
    };

    const result = preprocessData(input);
    // Navigate into the neutral wrapper that gets added for flex containers
    const card = result.children![0];
    const actions = card.children!.find(c => c.nodeId === 'actions');

    expect(actions).toBeDefined();
    // Actions div should HUG (content-sized) since the text sibling has flexGrow
    expect(actions!.figmaLayoutSizingHorizontal).toBe('HUG');
  });

  test('buttons inside actions should HUG, not FILL', () => {
    // Same structure — the buttons inside the actions div also shouldn't fill
    const input: NodeData = {
      nodeId: 'actions',
      tag: 'DIV',
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      width: 66,
      height: 22,
      children: [
        {
          nodeId: 'btn-use',
          tag: 'BUTTON',
          display: 'inline-block',
          flexGrow: 0,
          flexShrink: 1,
          width: 37,
          height: 22,
          widthCSS: 'auto',
          text: 'Use',
          padding: { top: 4, right: 8, bottom: 4, left: 8 },
        },
        {
          nodeId: 'btn-dismiss',
          tag: 'BUTTON',
          display: 'inline-block',
          flexGrow: 0,
          flexShrink: 1,
          width: 25,
          height: 22,
          widthCSS: 'auto',
          text: '✕',
          padding: { top: 4, right: 8, bottom: 4, left: 8 },
        },
      ],
    };

    const result = preprocessData(input);
    const container = result.children![0];
    const btnUse = container.children!.find(c => c.nodeId === 'btn-use');
    const btnDismiss = container.children!.find(c => c.nodeId === 'btn-dismiss');

    // Neither button has flexGrow, but with no growing sibling they're in a HUG container
    // The buttons themselves should be HUG (content-sized)
    expect(btnUse!.figmaLayoutSizingHorizontal).toBe('HUG');
    expect(btnDismiss!.figmaLayoutSizingHorizontal).toBe('HUG');
  });
});

describe('flex child sizing: parent justify-content center', () => {
  test('non-growing child in centered parent should HUG', () => {
    // Scenario: main content area with justify-content: center, single paragraph child
    const input: NodeData = {
      nodeId: 'main',
      tag: 'MAIN',
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      width: 900,
      height: 900,
      children: [
        {
          nodeId: 'paragraph',
          tag: 'P',
          display: 'block',
          flexGrow: 0,
          flexShrink: 1,
          width: 280,
          height: 18,
          widthCSS: 'auto',
          text: '← CRM / Agent Desktop would be here',
        },
      ],
    };

    const result = preprocessData(input);
    const container = result.children![0];
    const paragraph = container.children!.find(c => c.nodeId === 'paragraph');

    expect(paragraph).toBeDefined();
    // Child should HUG so the parent's centering takes effect
    expect(paragraph!.figmaLayoutSizingHorizontal).toBe('HUG');
  });
});

describe('flex child sizing: parent justify-content space-between', () => {
  test('non-growing children in space-between parent should HUG', () => {
    // Scenario: header with [title-group, controls] and justify-content: space-between
    const input: NodeData = {
      nodeId: 'header',
      tag: 'HEADER',
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: 380,
      height: 48,
      padding: { top: 12, right: 16, bottom: 12, left: 16 },
      children: [
        {
          nodeId: 'title-group',
          tag: 'DIV',
          display: 'flex',
          flexDirection: 'row',
          flexGrow: 0,
          flexShrink: 1,
          width: 96,
          height: 17,
          widthCSS: 'auto',
          gap: 8,
          children: [
            { nodeId: 'dot', tag: 'SPAN', display: 'inline', width: 8, height: 8, text: '' },
            { nodeId: 'h1', tag: 'H1', display: 'block', width: 80, height: 17, text: 'AI Assistant' },
          ],
        },
        {
          nodeId: 'controls',
          tag: 'DIV',
          display: 'flex',
          flexDirection: 'row',
          flexGrow: 0,
          flexShrink: 1,
          width: 45,
          height: 24,
          widthCSS: 'auto',
          gap: 4,
          children: [
            { nodeId: 'btn-min', tag: 'BUTTON', display: 'inline-block', flexGrow: 0, width: 24, height: 24, widthCSS: 'auto', text: '—', padding: { top: 4, right: 4, bottom: 4, left: 4 } },
            { nodeId: 'btn-close', tag: 'BUTTON', display: 'inline-block', flexGrow: 0, width: 17, height: 24, widthCSS: 'auto', text: '×', padding: { top: 4, right: 4, bottom: 4, left: 4 } },
          ],
        },
      ],
    };

    const result = preprocessData(input);
    const container = result.children![0];
    const titleGroup = container.children!.find(c => c.nodeId === 'title-group');
    const controls = container.children!.find(c => c.nodeId === 'controls');

    expect(titleGroup).toBeDefined();
    expect(controls).toBeDefined();
    // Both should HUG so space-between distributes space correctly
    expect(titleGroup!.figmaLayoutSizingHorizontal).toBe('HUG');
    expect(controls!.figmaLayoutSizingHorizontal).toBe('HUG');
  });
});

describe('inline element text wrapping in block parent', () => {
  test('inline element with text in multi-child block parent should FILL for wrapping', () => {
    // Scenario: message bubble with [text, BR, BR, EM] — the EM needs to wrap
    const input: NodeData = {
      nodeId: 'bubble',
      tag: 'DIV',
      display: 'block',
      width: 305,
      height: 200,
      padding: { top: 12, right: 12, bottom: 12, left: 12 },
      children: [
        {
          nodeId: 'text-node',
          tag: 'TEXT_NODE',
          display: 'inline',
          width: 100,
          height: 20,
          text: 'Here are the work order notes:',
        },
        {
          nodeId: 'br1',
          tag: 'BR',
          display: 'block',
          width: 0,
          height: 16,
        },
        {
          nodeId: 'br2',
          tag: 'BR',
          display: 'block',
          width: 0,
          height: 16,
        },
        {
          nodeId: 'em-node',
          tag: 'EM',
          display: 'inline',
          width: 280,
          height: 133,
          widthCSS: 'auto',
          text: '"Customer experiencing intermittent drops ×3 this week. Modem logs show 12 T3 timeouts/24hrs. Signal levels: downstream 2.1 dBmV, upstream 45.3 dBmV (high). Recommend line maintenance tech — suspect ingress or tap issue. Customer available M–F after 2pm."',
        },
      ],
    };

    const result = preprocessData(input);
    // The bubble should be VERTICAL layout (block parent with mixed content)
    // Find the EM node in the processed tree
    function findNode(node: NodeData, id: string): NodeData | null {
      if (node.nodeId === id) return node;
      for (const child of node.children || []) {
        const found = findNode(child, id);
        if (found) return found;
      }
      return null;
    }

    const emNode = findNode(result, 'em-node');
    expect(emNode).toBeDefined();
    // EM should get FILL to inherit parent width for text wrapping
    expect(emNode!.figmaLayoutSizingHorizontal).toBe('FILL');
  });
});
