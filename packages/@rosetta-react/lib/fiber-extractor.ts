import type { ReactComponentMetadata } from '@rosetta/types';

export function getDisplayName(fiberType: any): string | null {
  if (!fiberType) return null;
  if (fiberType.displayName) return fiberType.displayName;
  if (fiberType.name) return fiberType.name;
  // ForwardRef
  if (fiberType.render) return getDisplayName(fiberType.render);
  // Memo
  if (fiberType.type) return getDisplayName(fiberType.type);
  return null;
}

export function serializeProps(memoizedProps: any): Record<string, unknown> {
  if (!memoizedProps || typeof memoizedProps !== 'object') return {};
  const result: Record<string, unknown> = {};
  const seen = new WeakSet();
  for (const [key, value] of Object.entries(memoizedProps)) {
    if (key === 'children') continue;
    result[key] = safeSerialize(value, seen, 3);
  }
  return result;
}

export function serializeState(memoizedState: any): Record<string, unknown> {
  if (!memoizedState) return {};
  const result: Record<string, unknown> = {};
  const seen = new WeakSet();
  let hook = memoizedState;
  let index = 0;
  while (hook) {
    if (hook.memoizedState !== undefined && hook.queue !== null) {
      result[`state_${index}`] = safeSerialize(hook.memoizedState, seen, 3);
    }
    hook = hook.next;
    index++;
  }
  return result;
}

export function extractReactMetadata(element: Element): ReactComponentMetadata | null {
  const fiberKey = Object.keys(element).find(k =>
    k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')
  );
  if (!fiberKey) return null;
  const fiber = (element as any)[fiberKey];
  if (!fiber) return null;

  // Walk up past host fibers (string types like 'div', 'button') to reach component fibers
  let componentFiber = fiber;
  while (componentFiber && typeof componentFiber.type === 'string') {
    componentFiber = componentFiber.return;
  }
  if (!componentFiber?.type) return null;

  // Collect candidate component fibers walking up the tree.
  // Stop when we hit another host fiber (a different DOM element boundary)
  // or exhaust the walk limit.
  const candidates: Array<{ fiber: any; name: string }> = [];
  let walker = componentFiber;
  const MAX_WALK = 15;
  for (let i = 0; i < MAX_WALK && walker; i++) {
    if (typeof walker.type === 'string') break; // hit next DOM element boundary
    const name = getDisplayName(walker.type);
    if (name) {
      candidates.push({ fiber: walker, name });
    }
    walker = walker.return;
  }

  if (candidates.length === 0) return null;

  const best = selectBestCandidate(candidates);
  return buildMetadata(best.fiber, best.name);
}

/** Pick the most meaningful component from the candidate chain */
function selectBestCandidate(candidates: Array<{ fiber: any; name: string }>): { fiber: any; name: string } {
  // Prefer fidget components (the design system we care about)
  const fidget = candidates.find(c => c.name.toLowerCase().includes('fidget'));
  if (fidget) return fidget;

  // Prefer components with a package path (e.g. "package/Component") over bare names
  const packaged = candidates.find(c => c.name.includes('/'));
  if (packaged) return packaged;

  // Fall back to first candidate (nearest component)
  return candidates[0];
}

function buildMetadata(fiber: any, displayName: string): ReactComponentMetadata {
  return {
    displayName,
    componentName: displayName.split('/').pop() || displayName,
    packageName: displayName.split('/')[0] || '',
    props: serializeProps(fiber.memoizedProps),
    state: serializeState(fiber.memoizedState),
    isFidgetComponent: displayName.toLowerCase().includes('fidget'),
    collapseSubtree: false,
  };
}

function safeSerialize(value: unknown, seen: WeakSet<object>, depth: number): unknown {
  if (depth <= 0) return '[Max Depth]';
  if (value === null || value === undefined) return value;
  if (typeof value === 'function') return `[Function: ${value.name || 'anonymous'}]`;
  if (typeof value === 'symbol') return value.toString();
  if (typeof value !== 'object') return value;
  if (seen.has(value as object)) return '[Circular]';
  seen.add(value as object);
  if (Array.isArray(value)) return value.slice(0, 20).map(v => safeSerialize(v, seen, depth - 1));
  // React element detection
  if ((value as any).$$typeof) return `[ReactElement: ${(value as any).type?.displayName || (value as any).type?.name || 'Unknown'}]`;
  const result: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) {
    result[k] = safeSerialize(v, seen, depth - 1);
  }
  return result;
}