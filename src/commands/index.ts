/// <reference types="@figma/plugin-typings" />

import { NodeData } from '../types';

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

  /**
   * Add a command to the queue
   */
  enqueue(command: Command): void {
    this.commands.push(command);
  }

  /**
   * Execute all commands in priority order
   */
  async executeAll(): Promise<void> {
    // Sort by priority (lower numbers first)
    const sortedCommands = [...this.commands].sort((a, b) => a.priority - b.priority);
    
    for (const command of sortedCommands) {
      try {
        // Check if command can execute
        if (command.canExecute && !command.canExecute()) {
          console.warn(`Skipping command ${command.id}: ${command.getDescription()}`);
          continue;
        }
        
        // Execute command
        await command.execute();
        this.executionCount++;
        
      } catch (error) {
        console.error(`Command execution failed: ${command.id}`, error);
        console.error(`Command description: ${command.getDescription()}`);
      }
    }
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
  }

  /**
   * Get all commands (for debugging)
   */
  getCommands(): readonly Command[] {
    return [...this.commands];
  }
}

/**
 * Command priorities - lower numbers execute first
 */
export const CommandPriority = {
  SIZING_CONSTRAINTS: 10,  // Must run first to resolve deadlocks
  GRID_ROW_SIZING: 20,     // Grid structure fixes
  FLEX_SIZING: 30,         // Flex container adjustments  
  POSITIONING: 40          // Absolute positioning last
} as const;

/**
 * Generate unique command ID
 */
let commandIdCounter = 0;
export function generateCommandId(type: string): string {
  return `${type}-${++commandIdCounter}`;
}