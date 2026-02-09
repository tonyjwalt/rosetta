import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('Pseudo-element Processing', () => {
  it('should convert ::before pseudo-element to child node', () => {
    const input: NodeData = {
      type: 'DIV',
      text: 'Main content',
      pseudoElements: [
        {
          type: 'PSEUDO_BEFORE',
          content: '→ ',
          color: '#666666',
          fontSize: 14
        }
      ]
    };

    const result = preprocessData(input);
    
    expect(result.children).toHaveLength(1);
    expect(result.children![0].type).toBe('PSEUDO_BEFORE');
    expect(result.children![0].text).toBe('→ ');
    expect(result.children![0].color).toBe('#666666');
    expect(result.pseudoElements).toBeUndefined();
  });

  it('should convert ::after pseudo-element to child node', () => {
    const input: NodeData = {
      type: 'DIV',
      text: 'Main content',
      pseudoElements: [
        {
          type: 'PSEUDO_AFTER',
          content: ' ←',
          color: '#999999',
          fontSize: 12
        }
      ]
    };

    const result = preprocessData(input);
    
    expect(result.children).toHaveLength(1);
    expect(result.children![0].type).toBe('PSEUDO_AFTER');
    expect(result.children![0].text).toBe(' ←');
  });

  it('should order pseudo-elements correctly (before, existing children, after)', () => {
    const input: NodeData = {
      type: 'DIV',
      children: [
        { type: 'SPAN', text: 'Middle' }
      ],
      pseudoElements: [
        {
          type: 'PSEUDO_BEFORE',
          content: 'Before',
          color: '#000000'
        },
        {
          type: 'PSEUDO_AFTER',
          content: 'After',
          color: '#000000'
        }
      ]
    };

    const result = preprocessData(input);
    
    expect(result.children).toHaveLength(3);
    expect(result.children![0].type).toBe('PSEUDO_BEFORE');
    expect(result.children![0].text).toBe('Before');
    expect(result.children![1].type).toBe('SPAN');
    expect(result.children![1].text).toBe('Middle');
    expect(result.children![2].type).toBe('PSEUDO_AFTER');
    expect(result.children![2].text).toBe('After');
  });

  it('should handle nodes without pseudo-elements', () => {
    const input: NodeData = {
      type: 'DIV',
      text: 'No pseudo-elements'
    };

    const result = preprocessData(input);
    
    expect(result.pseudoElements).toBeUndefined();
    expect(result.text).toBe('No pseudo-elements');
  });

  it('should recursively process pseudo-elements in children', () => {
    const input: NodeData = {
      type: 'DIV',
      children: [
        {
          type: 'SPAN',
          text: 'Child with pseudo',
          pseudoElements: [
            {
              type: 'PSEUDO_BEFORE',
              content: '• ',
              color: '#ff0000'
            }
          ]
        }
      ]
    };

    const result = preprocessData(input);
    
    expect(result.children).toHaveLength(1);
    expect(result.children![0].children).toHaveLength(1);
    expect(result.children![0].children![0].type).toBe('PSEUDO_BEFORE');
    expect(result.children![0].children![0].text).toBe('• ');
  });
});