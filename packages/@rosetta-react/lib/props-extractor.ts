/**
 * Coerce a React prop value to a Figma variant string.
 */
export function coerceToFigmaVariant(value: unknown): string {
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (value === null || value === undefined) return 'Default';
  return String(value);
}

/**
 * Resolve props to Figma variant properties using a variantMap.
 */
export function serializeForVariant(
  props: Record<string, unknown>,
  variantMap: Record<string, string>
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [propKey, variantProperty] of Object.entries(variantMap)) {
    const propValue = props[propKey];
    if (propValue !== undefined) {
      result[variantProperty] = coerceToFigmaVariant(propValue);
    }
  }
  return result;
}