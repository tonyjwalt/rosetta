import { PostProcessingQueue, Command, CommandPriority, CommandType, generateCommandId } from '../src/commands/index';

describe('Command Pattern Infrastructure', () => {
  let queue: PostProcessingQueue;

  beforeEach(() => {
    queue = new PostProcessingQueue();
  });

  describe('PostProcessingQueue', () => {
    it('should enqueue and execute commands in priority order', async () => {
      const executionOrder: string[] = [];

      // Create commands with different priorities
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

      // Enqueue in random order
      queue.enqueue(lowPriorityCommand);
      queue.enqueue(highPriorityCommand);
      queue.enqueue(mediumPriorityCommand);

      await queue.executeAll();

      // Should execute in priority order (lower numbers first)
      expect(executionOrder).toEqual(['high', 'medium', 'low']);
    });

    it('should track execution statistics', async () => {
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

    it('should skip commands that cannot execute', async () => {
      const executionOrder: string[] = [];

      const validCommand: Command = {
        id: generateCommandId('test'),
        type: 'test',
        priority: 10,
        execute: () => { executionOrder.push('valid'); },
        getDescription: () => 'Valid command'
      };

      const invalidCommand: Command = {
        id: generateCommandId('test'),
        type: 'test',
        priority: 20,
        execute: () => { executionOrder.push('invalid'); },
        canExecute: () => false,
        getDescription: () => 'Invalid command'
      };

      queue.enqueue(validCommand);
      queue.enqueue(invalidCommand);

      await queue.executeAll();

      expect(executionOrder).toEqual(['valid']);
    });

    it('should handle command execution errors gracefully', async () => {
      const executionOrder: string[] = [];

      const failingCommand: Command = {
        id: generateCommandId('test'),
        type: 'test',
        priority: 10,
        execute: () => { throw new Error('Command failed'); },
        getDescription: () => 'Failing command'
      };

      const successCommand: Command = {
        id: generateCommandId('test'),
        type: 'test',
        priority: 20,
        execute: () => { executionOrder.push('success'); },
        getDescription: () => 'Success command'
      };

      queue.enqueue(failingCommand);
      queue.enqueue(successCommand);

      // Should not throw, should continue executing other commands
      await expect(queue.executeAll()).resolves.not.toThrow();
      expect(executionOrder).toEqual(['success']);
    });

    it('should resolve command dependencies correctly', async () => {
      const executionOrder: string[] = [];

      // Command that depends on another
      const dependentCommand: Command = {
        id: generateCommandId('dependent'),
        type: 'DEPENDENT',
        priority: 10, // Higher priority but should execute after dependency
        dependencies: ['DEPENDENCY'],
        execute: () => { executionOrder.push('dependent'); },
        getDescription: () => 'Dependent command'
      };

      // Command that is depended upon
      const dependencyCommand: Command = {
        id: generateCommandId('dependency'),
        type: 'DEPENDENCY',
        priority: 20, // Lower priority but should execute first due to dependency
        execute: () => { executionOrder.push('dependency'); },
        getDescription: () => 'Dependency command'
      };

      // Enqueue in reverse order to test dependency resolution
      queue.enqueue(dependentCommand);
      queue.enqueue(dependencyCommand);

      await queue.executeAll();

      // Should execute dependency first, then dependent
      expect(executionOrder).toEqual(['dependency', 'dependent']);
    });

    it('should detect circular dependencies', async () => {
      const commandA: Command = {
        id: generateCommandId('a'),
        type: 'A',
        priority: 10,
        dependencies: ['B'],
        execute: () => {},
        getDescription: () => 'Command A'
      };

      const commandB: Command = {
        id: generateCommandId('b'),
        type: 'B',
        priority: 20,
        dependencies: ['A'],
        execute: () => {},
        getDescription: () => 'Command B'
      };

      queue.enqueue(commandA);
      queue.enqueue(commandB);

      // Should throw error about circular dependency
      await expect(queue.executeAll()).rejects.toThrow('Circular dependency detected');
    });

    it('should track executed command types', async () => {
      const command: Command = {
        id: generateCommandId('test'),
        type: 'TEST_TYPE',
        priority: 10,
        execute: () => {},
        getDescription: () => 'Test command'
      };

      queue.enqueue(command);
      
      expect(queue.hasExecuted('TEST_TYPE')).toBe(false);
      
      await queue.executeAll();
      
      expect(queue.hasExecuted('TEST_TYPE')).toBe(true);
    });

    it('should clear queue correctly', () => {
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
      expect(queue.getStats().executed).toBe(0);
    });
  });

  describe('generateCommandId', () => {
    it('should generate unique IDs', () => {
      const id1 = generateCommandId('test');
      const id2 = generateCommandId('test');
      
      expect(id1).not.toBe(id2);
      expect(id1).toMatch(/^test-\d+$/);
      expect(id2).toMatch(/^test-\d+$/);
    });
  });

  describe('CommandType', () => {
    it('should have correct command type constants', () => {
      expect(CommandType.SIZING_CONSTRAINTS).toBe('SIZING_CONSTRAINTS');
      expect(CommandType.GRID_ROW_SIZING).toBe('GRID_ROW_SIZING');
      expect(CommandType.FLEX_SIZING).toBe('FLEX_SIZING');
      expect(CommandType.POSITIONING).toBe('POSITIONING');
    });
  });

  describe('CommandPriority', () => {
    it('should have correct priority order', () => {
      expect(CommandPriority.SIZING_CONSTRAINTS).toBeLessThan(CommandPriority.GRID_ROW_SIZING);
      expect(CommandPriority.GRID_ROW_SIZING).toBeLessThan(CommandPriority.FLEX_SIZING);
      expect(CommandPriority.FLEX_SIZING).toBeLessThan(CommandPriority.POSITIONING);
    });
  });
});