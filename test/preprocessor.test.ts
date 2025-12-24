import { preprocessData } from '../src/preprocessor';
import { NodeData } from '../src/types';

describe('preprocessData', () => {
  test('generates layer names for text nodes', () => {
    const input: NodeData = {
      type: 'DIV',
      text: 'Hello World',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.name).toBe('Hello World');
  });

  test('generates layer names for flex containers', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'flex',
      flexDirection: 'column',
      width: 200,
      height: 100
    };

    const result = preprocessData(input);
    expect(result.name).toBe('Column Container');
  });

  test('normalizes relative positioning without offsets', () => {
    const input: NodeData = {
      type: 'DIV',
      position: 'relative',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.position).toBe('static');
  });

  test('preserves relative positioning with offsets', () => {
    const input: NodeData = {
      type: 'DIV',
      position: 'relative',
      top: 10,
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.position).toBe('relative');
    expect(result.top).toBe(10);
  });

  test('converts overflow hidden to clipsContent', () => {
    const input: NodeData = {
      type: 'DIV',
      overflow: 'hidden',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.clipsContent).toBe(true);
    expect(result.overflow).toBeUndefined();
  });

  test('resolves flex vs float conflicts', () => {
    const input: NodeData = {
      type: 'DIV',
      display: 'flex',
      float: 'left',
      width: 100,
      height: 50
    };

    const result = preprocessData(input);
    expect(result.display).toBe('flex');
    expect(result.float).toBeUndefined();
  });
});