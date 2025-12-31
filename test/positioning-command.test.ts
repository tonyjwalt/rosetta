/// <reference types="@figma/plugin-typings" />

import { PositioningCommand } from '../src/commands/positioning-command';
import { NodeData } from '../src/types';

// Mock Figma API
(global as any).figma = {
  createFrame: jest.fn(() => ({
    type: 'FRAME',
    name: '',
    x: 0,
    y: 0,
    width: 100,
    height: 100,
    resize: jest.fn(),
    parent: {
      layoutMode: 'NONE',
      width: 200,
      height: 200
    },
    layoutPositioning: 'AUTO',
    constraints: { horizontal: 'MIN', vertical: 'MIN' },
    layoutSizingHorizontal: 'HUG',
    layoutSizingVertical: 'HUG'
  }))
} as any;

describe('PositioningCommand', () => {
  let mockNode: any;
  let mockParent: any;

  beforeEach(() => {
    mockParent = {
      layoutMode: 'NONE',
      width: 200,
      height: 200
    };
    
    mockNode = {
      type: 'FRAME',
      x: 0,
      y: 0,
      width: 100,
      height: 100,
      parent: mockParent,
      resize: jest.fn(),
      layoutPositioning: 'AUTO',
      constraints: { horizontal: 'MIN', vertical: 'MIN' },
      layoutSizingHorizontal: 'HUG',
      layoutSizingVertical: 'HUG'
    };
  });

  it('should execute when node is positioned absolute', () => {
    const nodeData: NodeData = {
      isPositioned: true,
      positioningContext: 'absolute',
      name: 'test-node'
    };

    const command = new PositioningCommand(mockNode, nodeData);
    expect(command.canExecute()).toBe(true);
  });

  it('should not execute when node is not positioned', () => {
    const nodeData: NodeData = {
      isPositioned: false,
      positioningContext: 'static',
      name: 'test-node'
    };

    const command = new PositioningCommand(mockNode, nodeData);
    expect(command.canExecute()).toBe(false);
  });

  it('should apply absolute positioning and set parent layout mode', async () => {
    const nodeData: NodeData = {
      isPositioned: true,
      positioningContext: 'absolute',
      cssTop: 10,
      cssLeft: 20,
      name: 'test-node'
    };

    const command = new PositioningCommand(mockNode, nodeData);
    await command.execute();

    expect(mockParent.layoutMode).toBe('VERTICAL');
    expect(mockNode.layoutPositioning).toBe('ABSOLUTE');
    expect(mockNode.x).toBe(20);
    expect(mockNode.y).toBe(10);
    expect(mockNode.constraints).toEqual({
      horizontal: 'MIN',
      vertical: 'MIN'
    });
  });

  it('should handle stretch constraints when both sides are set', async () => {
    const nodeData: NodeData = {
      isPositioned: true,
      positioningContext: 'absolute',
      cssTop: 10,
      cssBottom: 10,
      cssLeft: 20,
      cssRight: 20,
      name: 'test-node'
    };

    const command = new PositioningCommand(mockNode, nodeData);
    await command.execute();

    expect(mockNode.resize).toHaveBeenCalledTimes(2);
    expect(mockNode.resize).toHaveBeenCalledWith(100, 180); // height: 200-10-10
    expect(mockNode.resize).toHaveBeenCalledWith(160, 100); // width: 200-20-20
    expect(mockNode.constraints).toEqual({
      horizontal: 'STRETCH',
      vertical: 'STRETCH'
    });
    expect(mockNode.layoutSizingHorizontal).toBe('FIXED');
    expect(mockNode.layoutSizingVertical).toBe('FIXED');
  });

  it('should provide correct description', () => {
    const nodeData: NodeData = {
      isPositioned: true,
      positioningContext: 'absolute',
      name: 'test-node'
    };

    const command = new PositioningCommand(mockNode, nodeData);
    expect(command.getDescription()).toBe('Apply absolute positioning to test-node');
  });
});