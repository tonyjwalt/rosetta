import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('Text Node Merging', () => {
  it('should merge adjacent text nodes with identical styling', () => {
    const input: NodeData = {
      type: 'DIV',
      children: [
        {
          type: 'SPAN',
          text: 'Hello ',
          color: '#000000',
          fontSize: 16,
          fontFamily: 'Arial'
        },
        {
          type: 'SPAN', 
          text: 'world!',
          color: '#000000',
          fontSize: 16,
          fontFamily: 'Arial'
        }
      ]
    };

    const result = preprocessData(input);
    
    expect(result.children).toHaveLength(1);
    expect(result.children![0].text).toBe('Hello world!');
    expect(result.children![0].color).toBe('#000000');
    expect(result.children![0].fontSize).toBe(16);
  });

  it('should not merge text nodes with different colors', () => {
    const input: NodeData = {
      type: 'DIV',
      children: [
        {
          type: 'SPAN',
          text: 'Hello ',
          color: '#000000',
          fontSize: 16
        },
        {
          type: 'SPAN',
          text: 'world!',
          color: '#ff0000',
          fontSize: 16
        }
      ]
    };

    const result = preprocessData(input);
    
    expect(result.children).toHaveLength(2);
    expect(result.children![0].text).toBe('Hello ');
    expect(result.children![1].text).toBe('world!');
  });

  it('should not merge text nodes with different font sizes', () => {
    const input: NodeData = {
      type: 'DIV',
      children: [
        {
          type: 'SPAN',
          text: 'Hello ',
          fontSize: 16
        },
        {
          type: 'SPAN',
          text: 'world!',
          fontSize: 18
        }
      ]
    };

    const result = preprocessData(input);
    
    expect(result.children).toHaveLength(2);
  });

  it('should not merge text nodes with different backgrounds', () => {
    const input: NodeData = {
      type: 'DIV',
      children: [
        {
          type: 'SPAN',
          text: 'Hello ',
          backgroundColor: 'transparent'
        },
        {
          type: 'SPAN',
          text: 'world!',
          backgroundColor: '#ffff00'
        }
      ]
    };

    const result = preprocessData(input);
    
    expect(result.children).toHaveLength(2);
  });

  it('should merge multiple consecutive text nodes', () => {
    const input: NodeData = {
      type: 'DIV',
      children: [
        {
          type: 'SPAN',
          text: 'Hello ',
          color: '#000000'
        },
        {
          type: 'SPAN',
          text: 'beautiful ',
          color: '#000000'
        },
        {
          type: 'SPAN',
          text: 'world!',
          color: '#000000'
        }
      ]
    };

    const result = preprocessData(input);
    
    expect(result.children).toHaveLength(1);
    expect(result.children![0].text).toBe('Hello beautiful world!');
  });

  it('should not merge text nodes separated by non-text nodes', () => {
    const input: NodeData = {
      type: 'DIV',
      children: [
        {
          type: 'SPAN',
          text: 'Hello ',
          color: '#000000'
        },
        {
          type: 'DIV',
          backgroundColor: '#ff0000'
        },
        {
          type: 'SPAN',
          text: 'world!',
          color: '#000000'
        }
      ]
    };

    const result = preprocessData(input);
    
    expect(result.children).toHaveLength(3);
    expect(result.children![0].text).toBe('Hello ');
    expect(result.children![2].text).toBe('world!');
  });

  it('should not merge text nodes with different positions', () => {
    const input: NodeData = {
      type: 'DIV',
      children: [
        {
          type: 'DIV',
          text: 'Vertical Item 1',
          x: 88,
          y: 169,
          width: 1031,
          height: 51,
          backgroundColor: 'rgb(227, 242, 253)',
          color: 'rgb(0, 0, 0)',
          fontSize: 16
        },
        {
          type: 'DIV',
          text: 'Vertical Item 2',
          x: 88,
          y: 237,
          width: 1031,
          height: 51,
          backgroundColor: 'rgb(227, 242, 253)',
          color: 'rgb(0, 0, 0)',
          fontSize: 16
        }
      ]
    };

    const result = preprocessData(input);
    
    expect(result.children).toHaveLength(2);
    expect(result.children![0].text).toBe('Vertical Item 1');
    expect(result.children![1].text).toBe('Vertical Item 2');
  });

  it('should not merge text nodes with children', () => {
    const input: NodeData = {
      type: 'DIV',
      children: [
        {
          type: 'SPAN',
          text: 'Hello ',
          children: [{ type: 'B', text: 'bold' }]
        },
        {
          type: 'SPAN',
          text: 'world!'
        }
      ]
    };

    const result = preprocessData(input);
    
    expect(result.children).toHaveLength(2);
  });
});