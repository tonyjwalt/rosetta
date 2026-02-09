import { preprocessData } from '../src/preprocessor/index';
import { NodeData } from '../src/types';

describe('Circular Reference Detection', () => {
  test('should detect direct circular reference', () => {
    const node: NodeData = {
      type: 'DIV',
      name: 'Parent',
      children: []
    };
    
    // Create direct circular reference
    node.children!.push(node);
    
    expect(() => preprocessData(node)).toThrow('Circular reference detected: "Parent" -> "Parent"');
  });

  test('should detect indirect circular reference', () => {
    const nodeA: NodeData = {
      type: 'DIV',
      name: 'NodeA',
      children: []
    };
    
    const nodeB: NodeData = {
      type: 'DIV',
      name: 'NodeB',
      children: []
    };
    
    // Create indirect circular reference: A -> B -> A
    nodeA.children!.push(nodeB);
    nodeB.children!.push(nodeA);
    
    expect(() => preprocessData(nodeA)).toThrow('Circular reference detected: "NodeA" -> "NodeB" -> "NodeA"');
  });

  test('should allow valid tree structures', () => {
    const root: NodeData = {
      type: 'DIV',
      name: 'Root',
      children: [
        {
          type: 'DIV',
          name: 'Child1',
          children: [
            { type: 'TEXT', text: 'Hello' }
          ]
        },
        {
          type: 'DIV',
          name: 'Child2',
          children: [
            { type: 'TEXT', text: 'World' }
          ]
        }
      ]
    };
    
    expect(() => preprocessData(root)).not.toThrow();
  });

  test('should handle nodes without names in error messages', () => {
    const nodeA: NodeData = {
      type: 'DIV',
      children: []
    };
    
    const nodeB: NodeData = {
      text: 'Some text content here',
      children: []
    };
    
    nodeA.children!.push(nodeB);
    nodeB.children!.push(nodeA);
    
    expect(() => preprocessData(nodeA)).toThrow(/Circular reference detected: DIV -> Text\("Some text content he\.\.\."\) -> DIV/);
  });
});