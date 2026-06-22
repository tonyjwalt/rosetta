/**
 * Properties to scan for CSS variable usage (longhands).
 */
const VARIABLE_PROPERTIES = [
  'color', 'backgroundColor', 'borderColor', 'gap',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
  'fontSize', 'fontFamily', 'borderRadius', 'opacity',
  'boxShadow', 'fill', 'stroke',
];

/**
 * Shorthands that need resolved-value matching to identify which longhand a var() controls.
 * Maps shorthand → longhands to check against.
 */
const RESOLVE_SHORTHANDS = {
  background: ['backgroundColor'],
  border: ['borderColor', 'borderWidth'],
  borderTop: ['borderTopColor', 'borderTopWidth'],
  borderRight: ['borderRightColor', 'borderRightWidth'],
  borderBottom: ['borderBottomColor', 'borderBottomWidth'],
  borderLeft: ['borderLeftColor', 'borderLeftWidth'],
  outline: ['outlineColor', 'outlineWidth'],
  font: ['fontSize', 'fontFamily'],
};

/**
 * Shorthands with positional expansion (1/2/3/4 value pattern).
 * Maps shorthand → [top, right, bottom, left] longhands.
 */
const POSITIONAL_SHORTHANDS = {
  padding: ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'],
  margin: ['marginTop', 'marginRight', 'marginBottom', 'marginLeft'],
};

const VAR_REGEX = /var\((--[^,)]+)/;
const VAR_REGEX_GLOBAL = /var\((--[^,)]+)\)/g;

/**
 * Normalize a computed value for comparison.
 * Converts hex colors to rgb() so #FEF2F2 matches rgb(254, 242, 242).
 */
function normalizeValue(val) {
  if (!val) return '';
  val = val.trim().toLowerCase();
  // Convert hex to rgb for comparison
  const hexMatch = val.match(/^#([0-9a-f]{3,8})$/);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return `rgb(${r}, ${g}, ${b})`;
    }
  }
  return val;
}

/**
 * Resolve a CSS variable to its computed value.
 */
function resolveVariable(computed, varName) {
  return normalizeValue(computed.getPropertyValue(varName));
}

/**
 * Resolved-value matching: find which longhand a variable controls
 * by comparing the variable's resolved value to computed longhands.
 */
function resolveShorthandVars(vars, value, longhands, computed) {
  const matches = [...value.matchAll(VAR_REGEX_GLOBAL)];
  for (const match of matches) {
    const varName = match[1];
    const resolved = resolveVariable(computed, varName);
    if (!resolved) continue;

    for (const longhand of longhands) {
      if (vars[longhand]) continue;
      const computedVal = normalizeValue(computed.getPropertyValue(camelToKebab(longhand)));
      if (computedVal && computedVal.includes(resolved)) {
        vars[longhand] = varName;
        break;
      }
    }
  }
}

/**
 * Positional expansion: map var() tokens to longhands based on CSS shorthand rules.
 * 1 value: all four sides. 2 values: vertical | horizontal.
 * 3 values: top | horizontal | bottom. 4 values: top | right | bottom | left.
 */
function expandPositionalShorthand(vars, value, longhands) {
  const tokens = value.trim().split(/\s+/);
  const varTokens = tokens.map(t => {
    const m = t.match(VAR_REGEX);
    return m ? m[1] : null;
  });

  let mapping;
  if (varTokens.length === 1) {
    mapping = [0, 0, 0, 0];
  } else if (varTokens.length === 2) {
    mapping = [0, 1, 0, 1];
  } else if (varTokens.length === 3) {
    mapping = [0, 1, 2, 1];
  } else {
    mapping = [0, 1, 2, 3];
  }

  for (let i = 0; i < 4; i++) {
    const varName = varTokens[mapping[i]];
    if (varName && !vars[longhands[i]]) {
      vars[longhands[i]] = varName;
    }
  }
}

/**
 * Convert camelCase to kebab-case for getComputedStyle lookups.
 */
function camelToKebab(str) {
  return str.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
}

/**
 * Process a style value that may contain var() for a given shorthand.
 */
function processShorthand(vars, prop, value, computed) {
  if (!value || !VAR_REGEX.test(value)) return;

  if (RESOLVE_SHORTHANDS[prop]) {
    resolveShorthandVars(vars, value, RESOLVE_SHORTHANDS[prop], computed);
  } else if (POSITIONAL_SHORTHANDS[prop]) {
    expandPositionalShorthand(vars, value, POSITIONAL_SHORTHANDS[prop]);
  }
}

const ALL_SHORTHANDS = Object.keys(RESOLVE_SHORTHANDS).concat(Object.keys(POSITIONAL_SHORTHANDS));

/**
 * Extracts CSS variable references from an element's applied styles.
 * Returns a flat map of { property: '--variable-name' } or undefined if none found.
 */
export function extractCssVariables(element, styleSheets, computedStyle) {
  const vars = {};
  const computed = computedStyle || (typeof getComputedStyle !== 'undefined' ? getComputedStyle(element) : null);

  // Check inline styles — longhands first
  for (const prop of VARIABLE_PROPERTIES) {
    const val = element.style[prop];
    if (!val) continue;
    const match = val.match(VAR_REGEX);
    if (match) vars[prop] = match[1];
  }

  // Check inline styles — shorthands
  if (computed) {
    for (const prop of ALL_SHORTHANDS) {
      const val = element.style[prop];
      if (val) processShorthand(vars, prop, val, computed);
    }
  }

  // Check stylesheet rules
  for (const sheet of styleSheets) {
    try {
      for (const rule of sheet.cssRules || []) {
        if (!rule.selectorText || !element.matches(rule.selectorText)) continue;

        // Longhands
        for (const prop of VARIABLE_PROPERTIES) {
          if (vars[prop]) continue;
          const val = rule.style[prop];
          if (!val) continue;
          const match = val.match(VAR_REGEX);
          if (match) vars[prop] = match[1];
        }

        // Shorthands
        if (computed) {
          for (const prop of ALL_SHORTHANDS) {
            const val = rule.style[prop];
            if (val) processShorthand(vars, prop, val, computed);
          }
        }
      }
    } catch (e) {
      // Cross-origin stylesheets — skip
    }
  }

  return Object.keys(vars).length > 0 ? vars : undefined;
}
