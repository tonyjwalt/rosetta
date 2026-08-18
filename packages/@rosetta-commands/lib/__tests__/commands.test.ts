import { describe, test, expect, beforeEach } from 'bun:test';
import { PostProcessingQueue, CommandPriority, CommandType, generateCommandId } from '../index';
import type { Command } from '../index';

describe('Command Pattern Infrastructure', () => {
  let queue: PostProcessingQueue;

  beforeEach(() => {
    queue = new PostProcessingQueue();
  });

  describe('PostProcessingQueue', () => {
    test('should enqueue and execute commands in priority order', async () => {
      const executionOrder: string[] = [];

      const lowPriorityCommand: Command = {
        id: generateCommandId('test'),
        type: 'test',
        priority: CommandPriority.POSITIONING, // 40
        execute: () => { executionOrder.push('low'); },
        getDescription: () => 'Low priority command'
      };

      const highPriorityCommand: Command = {
        id: generateCommandId('test'),
        type: 'test', 
        priority: CommandPriority.SIZING_CONSTRAINTS, // 10
        execute: () => { executionOrder.push('high'); },
        getDescription: () => 'High priority command'
      };

      const mediumPriorityCommand: Command = {
        id: generateCommandId('test'),
        type: 'test',
        priority: CommandPriority.GRID_ROW_SIZING, // 20
        execute: () => { executionOrder.push('medium'); },
        getDescription: () => 'Medium priority command'
      };

      queue.enqueue(lowPriorityCommand);
      queue.enqueue(highPriorityCommand);
      queue.enqueue(mediumPriorityCommand);

      await queue.executeAll();

      expect(executionOrder).toEqual(['high', 'medium', 'low']);
    });

    test('should track execution statistics', async () => {
      const command: Command = {
        id: generateCommandId('test'),
        type: 'test',
        priority: 10,
        execute: () => {},
        getDescription: () => 'Test command'
      };

      queue.enqueue(command);
      
      let stats = queue.getStats();
      expect(stats.total).toBe(1);
      expect(stats.executed).toBe(0);
      expect(stats.pending).toBe(1);

      await queue.executeAll();

      stats = queue.getStats();
      expect(stats.total).toBe(1);
      expect(stats.executed).toBe(1);
      expect(stats.pending).toBe(0);
    });

    test('should skip commands that cannot execute', async () => {
      const executionOrder: string[] = [];

      const validCommand: Command = {
        id: generateCommandId('test'),
        type: 'test',
        priority: 10,
        execute: () => { executionOrder.push('valid'); },
        canExecute: () => true,
        getDescription: () => 'Valid command'
      };

      const invalidCommand: Command = {
        id: generateCommandId('test'),
        type: 'test',
        priority: 5,
        execute: () => { executionOrder.push('invalid'); },
        canExecute: () => false,
        getDescription: () => 'Invalid command'
      };

      queue.enqueue(validCommand);
      queue.enqueue(invalidCommand);

      await queue.executeAll();

      expect(executionOrder).toEqual(['valid']);
    });

    test('should clear queue', () => {
      const command: Command = {
        id: generateCommandId('test'),
        type: 'test',
        priority: 10,
        execute: () => {},
        getDescription: () => 'Test command'
      };

      queue.enqueue(command);
      expect(queue.getStats().total).toBe(1);

      queue.clear();
      expect(queue.getStats().total).toBe(0);
    });
  });

  describe('generateCommandId', () => {
    test('should generate unique IDs', () => {
      const id1 = generateCommandId('test');
      const id2 = generateCommandId('test');
      
      expect(id1).not.toBe(id2);
      expect(id1).toContain('test');
      expect(id2).toContain('test');
    });
  });

  describe('CommandPriority', () => {
    test('should have correct priority values', () => {
      expect(CommandPriority.SIZING_CONSTRAINTS).toBe(10);
      expect(CommandPriority.GRID_ROW_SIZING).toBe(20);
      expect(CommandPriority.FLEX_SIZING).toBe(30);
      expect(CommandPriority.POSITIONING).toBe(40);
    });
  });

  describe('CommandType', () => {
    test('should have correct type values', () => {
      expect(CommandType.SIZING_CONSTRAINTS).toBe('SIZING_CONSTRAINTS');
      expect(CommandType.GRID_ROW_SIZING).toBe('GRID_ROW_SIZING');
      expect(CommandType.FLEX_SIZING).toBe('FLEX_SIZING');
      expect(CommandType.POSITIONING).toBe('POSITIONING');
    });
  });
});
