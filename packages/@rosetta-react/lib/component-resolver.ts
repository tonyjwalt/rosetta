import type { ComponentMapping, ComponentMappingConfig } from '@rosetta/types';

export class ComponentRegistry {
  private mappings: ComponentMapping[] = [];
  private fallbackBehavior: 'render-layers' | 'skip' = 'render-layers';

  load(config: ComponentMappingConfig): void {
    this.mappings = config.mappings;
    this.fallbackBehavior = config.fallbackBehavior;
  }

  resolve(displayName: string): ComponentMapping | null {
    for (const mapping of this.mappings) {
      if (mapping.pattern === displayName) return mapping;
      try {
        if (new RegExp(mapping.pattern).test(displayName)) return mapping;
      } catch { continue; }
    }
    return null;
  }

  getFallbackBehavior(): 'render-layers' | 'skip' {
    return this.fallbackBehavior;
  }

  getMappings(): ComponentMapping[] {
    return [...this.mappings];
  }
}