/**
 * Properties to scan for CSS variable usage.
 */
const VARIABLE_PROPERTIES = [
  'color', 'backgroundColor', 'borderColor', 'gap',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'padding', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
  'margin', 'fontSize', 'fontFamily', 'borderRadius', 'opacity',
  'boxShadow', 'fill', 'stroke',
];

const VAR_REGEX = /var\((--[^,)]+)/;

/**
 * Extracts CSS variable references from an element's applied styles.
 * Returns a flat map of { property: '--variable-name' } or undefined if none found.
 */
export function extractCssVariables(element, styleSheets) {
  const vars = {};

  // Check inline styles first
  for (const prop of VARIABLE_PROPERTIES) {
    const val = element.style[prop];
    if (!val) continue;
    const match = val.match(VAR_REGEX);
    if (match) vars[prop] = match[1];
  }

  for (const sheet of styleSheets) {
    try {
      for (const rule of sheet.cssRules || []) {
        if (!rule.selectorText || !element.matches(rule.selectorText)) continue;
        for (const prop of VARIABLE_PROPERTIES) {
          if (vars[prop]) continue;
          const val = rule.style[prop];
          if (!val) continue;
          const match = val.match(VAR_REGEX);
          if (match) vars[prop] = match[1];
        }
      }
    } catch (e) {
      // Cross-origin stylesheets — skip
    }
  }

  return Object.keys(vars).length > 0 ? vars : undefined;
}
