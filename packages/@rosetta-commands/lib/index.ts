/// <reference types="@figma/plugin-typings" />

import type { NodeData } from '@rosetta/types';
import { debugNode } from '@rosetta/utils';

/**
 * Command Pattern Infrastructure for Post-Processing
 * 
 * DESIGN PRINCIPLE: Capture operations during creation when context is clear,
 * execute during post-processing to eliminate traversal bugs.
 * 
 * This eliminates the two-map problem:
 * - JSON Data Structure: Logical hierarchy from DOM capture
 * - Figma Node Structure: Physical rendering with auto-generated content nodes
 * 
 * Commands capture the exact relationship between data and nodes during creation,
 * preventing traversal bugs in post-processing.
 */

/**
 * Base interface for all post-processing commands
 */
export interface Command {
  /** Unique identifier for debugging */
  readonly id: string;
  
  /** Command type for categorization */
  readonly type: string;
  
  /** Execution priority (lower numbers execute first) */
  readonly priority: number;
  
  /** Command types this command depends on (must execute after) */
  readonly dependencies?: readonly string[];
  
  /** Execute the command */
  execute(): void | Promise<void>;
  
  /** Optional validation before execution */
  canExecute?(): boolean;
  
  /** Description for debugging */
  getDescription(): string;
}

/**
 * Queue for managing post-processing commands
 */
export class PostProcessingQueue {
  private commands: Command[] = [];
  private executionCount = 0;
  private executedTypes = new Set<string>();

  /**
   * Add a command to the queue
   */
  enqueue(command: Command): void {
    this.commands.push(command);
  }

  /**
   * Execute all commands in dependency-resolved order
   */
  async executeAll(): Promise<void> {
    const orderedCommands = this.resolveDependencies();
    
    for (const command of orderedCommands) {
      try {
        // Check if command can execute
        if (command.canExecute && !command.canExecute()) {
          continue;
        }
        
        // Debug command execution for targeted nodes
        this.debugCommandExecution(command);
        
        // Execute command
        await command.execute();
        this.executionCount++;
        this.executedTypes.add(command.type);
        
      } catch (error) {
        console.error(`Command execution failed: ${command.id}`, error);
        console.error(`Command description: ${command.getDescription()}`);
      }
    }
  }

  /**
   * Debug command execution for targeted nodes
   */
  private debugCommandExecution(command: Command): void {
    // Extract node ID from command description or ID
    const nodeIdMatch = command.getDescription().match(/node-\d+/) || command.id.match(/node-\d+/);
    if (nodeIdMatch) {
      const nodeId = nodeIdMatch[0];
      debugNode(nodeId, 'command-execution', {
        commandType: command.type,
        commandId: command.id,
        description: command.getDescription()
      });
    }
  }

  /**
   * Resolve command dependencies and return execution order
   */
  private resolveDependencies(): Command[] {
    // First sort by priority as fallback
    const prioritySorted = [...this.commands].sort((a, b) => a.priority - b.priority);
    
    // If no dependencies, return priority-sorted list
    if (!prioritySorted.some(cmd => cmd.dependencies?.length)) {
      return prioritySorted;
    }
    
    const resolved: Command[] = [];
    const resolving = new Set<string>();
    const commandsByType = new Map<string, Command[]>();
    
    // Group commands by type
    for (const command of prioritySorted) {
      if (!commandsByType.has(command.type)) {
        commandsByType.set(command.type, []);
      }
      commandsByType.get(command.type)!.push(command);
    }
    
    const resolveType = (type: string): void => {
      if (resolving.has(type)) {
        throw new Error(`Circular dependency detected involving ${type}`);
      }
      
      const commands = commandsByType.get(type) || [];
      if (commands.length === 0 || resolved.some(cmd => cmd.type === type)) {
        return; // Already resolved or no commands of this type
      }
      
      resolving.add(type);
      
      // Resolve dependencies first
      const dependencies = commands[0].dependencies || [];
      for (const depType of dependencies) {
        resolveType(depType);
      }
      
      // Add all commands of this type (sorted by priority)
      resolved.push(...commands);
      resolving.delete(type);
    };
    
    // Resolve all command types
    for (const type of commandsByType.keys()) {
      resolveType(type);
    }
    
    return resolved;
  }

  /**
   * Get the number of commands in the queue
   */
  size(): number {
    return this.commands.length;
  }

  /**
   * Get queue statistics
   */
  getStats(): { total: number; executed: number; pending: number } {
    return {
      total: this.commands.length,
      executed: this.executionCount,
      pending: this.commands.length - this.executionCount
    };
  }

  /**
   * Clear the queue (for testing)
   */
  clear(): void {
    this.commands = [];
    this.executionCount = 0;
    this.executedTypes.clear();
  }

  /**
   * Check if a command type has been executed
   */
  hasExecuted(type: string): boolean {
    return this.executedTypes.has(type);
  }

  /**
   * Get all commands (for debugging)
   */
  getCommands(): readonly Command[] {
    return [...this.commands];
  }
}

/**
 * Command types for dependency specification
 */
export const CommandType = {
  Z_INDEX_ORDERING: 'Z_INDEX_ORDERING',
  COMPONENT_INSTANCE: 'COMPONENT_INSTANCE',
  SIZING_CONSTRAINTS: 'SIZING_CONSTRAINTS',
  GRID_ROW_SIZING: 'GRID_ROW_SIZING', 
  FLEX_SIZING: 'FLEX_SIZING',
  POSITIONING: 'POSITIONING'
} as const;

/**
 * Command priorities - lower numbers execute first
 */
export const CommandPriority = {
  Z_INDEX_ORDERING: 2,          // Layer ordering before any sizing
  COMPONENT_INSTANCE: 5,       // Component setup before sizing
  SIZING_CONSTRAINTS: 10,      // Must run first to resolve deadlocks
  GRID_ROW_SIZING: 20,         // Grid structure fixes
  FLEX_SIZING: 30,             // Flex container adjustments  
  POSITIONING: 40              // Absolute positioning
} as const;

/**
 * Generate unique command ID
 */
let commandIdCounter = 0;
export function generateCommandId(type: string): string {
  return `${type}-${++commandIdCounter}`;
}

// Re-export command implementations
export { ZIndexOrderingCommand } from './z-index-ordering-command';
export type { ZIndexChild } from './z-index-ordering-command';
export { ComponentInstanceCommand } from './component-instance-command';
export { PositioningCommand } from './positioning-command';
export { GridRowSizingCommand } from './grid-row-sizing-command';
export { FlexSizingCommand } from './flex-sizing-command';
export { SizingConstraintsCommand } from './sizing-constraints-command';