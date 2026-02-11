import type { StaticComponentInfo, ReactComponentMetadata } from '@rosetta/types';

export interface ComponentMap {
  [displayName: string]: StaticComponentInfo;
}

export function parseComponentMap(rcOutput: Record<string, any>): ComponentMap {
  const map: ComponentMap = {};
  for (const [filePath, data] of Object.entries(rcOutput)) {
    if (!data || typeof data !== 'object') continue;
    const info: StaticComponentInfo = {
      exportNames: Array.isArray(data.exportNames) ? data.exportNames : [],
      reactImports: Array.isArray(data.reactImports) ? data.reactImports : [],
      isComponent: Boolean(data.isComponent),
      isHook: Boolean(data.isHook),
      jsxUsages: Array.isArray(data.jsxUsages) ? data.jsxUsages : [],
      propTypes: Array.isArray(data.propTypes) ? data.propTypes : [],
    };
    for (const name of info.exportNames) {
      map[name] = info;
    }
  }
  return map;
}

export function mergeStaticAndRuntime(
  staticMap: ComponentMap,
  runtimeData: ReactComponentMetadata
): ReactComponentMetadata & { staticInfo?: StaticComponentInfo } {
  const staticInfo = staticMap[runtimeData.componentName];
  if (!staticInfo) return runtimeData;
  return { ...runtimeData, staticInfo };
}