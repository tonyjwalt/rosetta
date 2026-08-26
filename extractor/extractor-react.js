// CSS Variable Detection — tested in css-variables.test.js, keep in sync
const VARIABLE_PROPERTIES = [
  'color', 'backgroundColor', 'borderColor', 'gap',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
  'fontSize', 'fontFamily', 'borderRadius', 'opacity',
  'boxShadow', 'fill', 'stroke',
];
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
const POSITIONAL_SHORTHANDS = {
  padding: ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'],
  margin: ['marginTop', 'marginRight', 'marginBottom', 'marginLeft'],
};
const VAR_REGEX = /var\((--[^,)]+)/;
const VAR_REGEX_GLOBAL = /var\((--[^,)]+)\)/g;
const ALL_SHORTHANDS = Object.keys(RESOLVE_SHORTHANDS).concat(Object.keys(POSITIONAL_SHORTHANDS));

function camelToKebab(str) { return str.replace(/[A-Z]/g, m => '-' + m.toLowerCase()); }
function normalizeValue(val) {
  if (!val) return '';
  val = val.trim().toLowerCase();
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

function resolveShorthandVars(vars, value, longhands, computed) {
  const matches = [...value.matchAll(VAR_REGEX_GLOBAL)];
  for (const match of matches) {
    const varName = match[1];
    const resolved = normalizeValue(computed.getPropertyValue(varName));
    if (!resolved) continue;
    for (const longhand of longhands) {
      if (vars[longhand]) continue;
      const computedVal = normalizeValue(computed.getPropertyValue(camelToKebab(longhand)));
      if (computedVal && computedVal.includes(resolved)) { vars[longhand] = varName; break; }
    }
  }
}

function expandPositionalShorthand(vars, value, longhands) {
  const tokens = value.trim().split(/\s+/);
  const varTokens = tokens.map(t => { const m = t.match(VAR_REGEX); return m ? m[1] : null; });
  const mapping = varTokens.length === 1 ? [0,0,0,0] : varTokens.length === 2 ? [0,1,0,1] : varTokens.length === 3 ? [0,1,2,1] : [0,1,2,3];
  for (let i = 0; i < 4; i++) {
    const varName = varTokens[mapping[i]];
    if (varName && !vars[longhands[i]]) vars[longhands[i]] = varName;
  }
}

function processShorthand(vars, prop, value, computed) {
  if (!value || !VAR_REGEX.test(value)) return;
  if (RESOLVE_SHORTHANDS[prop]) resolveShorthandVars(vars, value, RESOLVE_SHORTHANDS[prop], computed);
  else if (POSITIONAL_SHORTHANDS[prop]) expandPositionalShorthand(vars, value, POSITIONAL_SHORTHANDS[prop]);
}

function extractCssVariables(element, styleSheets) {
  const vars = {};
  const computed = getComputedStyle(element);
  for (const prop of VARIABLE_PROPERTIES) {
    const val = element.style[prop];
    if (val) { const m = val.match(VAR_REGEX); if (m) vars[prop] = m[1]; }
  }
  for (const prop of ALL_SHORTHANDS) {
    const val = element.style[prop];
    if (val) processShorthand(vars, prop, val, computed);
  }
  for (const sheet of styleSheets) {
    try {
      for (const rule of sheet.cssRules || []) {
        if (!rule.selectorText || !element.matches(rule.selectorText)) continue;
        for (const prop of VARIABLE_PROPERTIES) {
          if (vars[prop]) continue;
          const val = rule.style[prop];
          if (!val) continue;
          const m = val.match(VAR_REGEX);
          if (m) vars[prop] = m[1];
        }
        for (const prop of ALL_SHORTHANDS) {
          const val = rule.style[prop];
          if (val) processShorthand(vars, prop, val, computed);
        }
      }
    } catch (e) { /* cross-origin */ }
  }
  return Object.keys(vars).length > 0 ? vars : undefined;
}

// Node ID counter for traceability
let nodeIdCounter = 0;
function generateNodeId() {
  return `node-${++nodeIdCounter}`;
}

// React Fiber Metadata Extraction
function getReactFiber(element) {
  const fiberKey = Object.keys(element).find(k =>
    k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')
  );
  return fiberKey ? element[fiberKey] : null;
}

function getDisplayName(fiberType) {
  if (!fiberType) return null;
  if (fiberType.displayName) return fiberType.displayName;
  if (fiberType.name) return fiberType.name;
  if (fiberType.render) return getDisplayName(fiberType.render);
  if (fiberType.type) return getDisplayName(fiberType.type);
  return null;
}

function safeSerialize(value, seen, depth) {
  if (depth <= 0) return '[Max Depth]';
  if (value === null || value === undefined) return value;
  if (typeof value === 'function') return '[Function: ' + (value.name || 'anonymous') + ']';
  if (typeof value === 'symbol') return value.toString();
  if (typeof value !== 'object') return value;
  if (seen.has(value)) return '[Circular]';
  seen.add(value);
  if (Array.isArray(value)) return value.slice(0, 20).map(v => safeSerialize(v, seen, depth - 1));
  if (value.$$typeof) return '[ReactElement: ' + (getDisplayName(value.type) || 'Unknown') + ']';
  var result = {};
  Object.keys(value).forEach(function(k) { result[k] = safeSerialize(value[k], seen, depth - 1); });
  return result;
}

function serializeProps(memoizedProps) {
  if (!memoizedProps || typeof memoizedProps !== 'object') return {};
  var result = {};
  var seen = new WeakSet();
  Object.keys(memoizedProps).forEach(function(key) {
    if (key === 'children') return;
    result[key] = safeSerialize(memoizedProps[key], seen, 3);
  });
  return result;
}

function serializeState(memoizedState) {
  if (!memoizedState) return {};
  var result = {};
  var seen = new WeakSet();
  var hook = memoizedState;
  var index = 0;
  while (hook) {
    if (hook.memoizedState !== undefined && hook.queue !== null) {
      result['state_' + index] = safeSerialize(hook.memoizedState, seen, 3);
    }
    hook = hook.next;
    index++;
  }
  return result;
}

function extractReactMetadata(element) {
  var fiber = getReactFiber(element);
  if (!fiber) return null;

  // Walk past host fibers (string types like 'div', 'button')
  var componentFiber = fiber;
  while (componentFiber && typeof componentFiber.type === 'string') {
    componentFiber = componentFiber.return;
  }
  if (!componentFiber || !componentFiber.type) return null;

  // Collect candidate component fibers up to the next DOM element boundary
  var candidates = [];
  var walker = componentFiber;
  for (var i = 0; i < 15 && walker; i++) {
    if (typeof walker.type === 'string') break;
    var name = getDisplayName(walker.type);
    if (name) {
      candidates.push({ fiber: walker, name: name });
    }
    walker = walker.return;
  }

  if (candidates.length === 0) return null;

  // Select best: prefer fidget, then packaged names, then nearest
  var best = null;
  for (var c = 0; c < candidates.length; c++) {
    if (candidates[c].name.toLowerCase().includes('fidget')) { best = candidates[c]; break; }
  }
  if (!best) {
    for (var c = 0; c < candidates.length; c++) {
      if (candidates[c].name.includes('/')) { best = candidates[c]; break; }
    }
  }
  if (!best) best = candidates[0];

  return {
    displayName: best.name,
    componentName: best.name.split('/').pop() || best.name,
    packageName: best.name.split('/')[0] || '',
    props: serializeProps(best.fiber.memoizedProps),
    state: serializeState(best.fiber.memoizedState),
    isFidgetComponent: best.name.toLowerCase().includes('fidget'),
    collapseSubtree: false
  };
}

function extractStyles(element) {
  const rect = element.getBoundingClientRect();
  const style = window.getComputedStyle(element);
  
  // Function to get original CSS values for pseudo-elements from stylesheets
  function getPseudoElementCSSValue(element, pseudoType, property) {
    // Check applied stylesheets for pseudo-element rules
    for (let sheet of document.styleSheets) {
      try {
        for (let rule of sheet.cssRules || sheet.rules) {
          if (rule.selectorText && rule.selectorText.includes(`::${pseudoType}`)) {
            // Check if this rule applies to our element
            const baseSelector = rule.selectorText.replace(`::${pseudoType}`, '');
            if (element.matches(baseSelector)) {
              if (rule.style[property]) {
                return rule.style[property];
              }
            }
          }
        }
      } catch (e) {
        // Cross-origin stylesheets may throw errors
      }
    }
    return null;
  }
  
  // Get original CSS values from inline styles or stylesheets
  function getOriginalCSSValue(property) {
    // Check inline styles first
    if (element.style[property]) {
      return element.style[property];
    }
    
    // Check applied stylesheets
    for (let sheet of document.styleSheets) {
      try {
        for (let rule of sheet.cssRules || sheet.rules) {
          if (rule.selectorText && element.matches(rule.selectorText)) {
            if (rule.style[property]) {
              return rule.style[property];
            }
          }
        }
      } catch (e) {
        // Cross-origin stylesheets may throw errors
      }
    }
    
    // For display property, return null if not explicitly set (allows semantic defaults)
    if (property === 'display') {
      return null;
    }
    
    // Default to 'auto' for width and height if no explicit value found
    if (property === 'width' || property === 'height') {
      return 'auto';
    }
    
    // For position properties, return null if not explicitly set
    if (['top', 'right', 'bottom', 'left'].includes(property)) {
      return null;
    }
    
    // For grid template properties, return null if not explicitly set
    if (['gridTemplateColumns', 'gridTemplateRows', 'gridTemplateAreas'].includes(property)) {
      return null;
    }
    
    // Fallback to computed value for other properties
    return style[property];
  }
  
  // Get semantic HTML default display values
  function getSemanticDefault(tagName) {
    const semanticDefaults = {
      // Original elements
      'BUTTON': 'inline-block',
      'INPUT': 'inline-block',
      'SELECT': 'inline-block',
      'TEXTAREA': 'inline-block',
      'IMG': 'inline-block',
      'SPAN': 'inline',
      'A': 'inline',
      'STRONG': 'inline',
      'EM': 'inline',
      'CODE': 'inline',
      
      // Added elements organized by display type
      // inline-block
      'SVG': 'inline-block',

      // block
      'DIV': 'block',
      'P': 'block',
      'H1': 'block',
      'H2': 'block',
      'H3': 'block',
      'H4': 'block',
      'H5': 'block',
      'H6': 'block',
      'HEADER': 'block',
      'FOOTER': 'block',
      'SECTION': 'block',
      'ARTICLE': 'block',
      'NAV': 'block',
      'MAIN': 'block',
      'ASIDE': 'block',
      'UL': 'block',
      'OL': 'block',
      'DL': 'block',
      'FORM': 'block',
      'ADDRESS': 'block',
      'BLOCKQUOTE': 'block',
      'FIGURE': 'block',

      // inline
      'B': 'inline',
      'I': 'inline',
      'Q': 'inline',
      'CITE': 'inline',
      'SAMP': 'inline',
      'KBD': 'inline',
      'SMALL': 'inline',
      'SUB': 'inline',
      'SUP': 'inline',
      'U': 'inline',

      // other display types
      'LI': 'list-item',
      'TABLE': 'table',
      'THEAD': 'table-header-group',
      'TBODY': 'table-row-group',
      'TFOOT': 'table-footer-group',
      'TR': 'table-row',
      'TH': 'table-cell',
      'TD': 'table-cell',
      'CAPTION': 'table-caption',

      // none (elements typically not rendered)
      'SCRIPT': 'none',
      'STYLE': 'none',
      'HEAD': 'none',
      'META': 'none',
      'LINK': 'none'
    };
    return semanticDefaults[tagName] || 'block';
  }
  
  // Get the display value using semantic defaults with explicit CSS overrides
  function getDisplayValue() {
    const explicitDisplay = getOriginalCSSValue('display');
    const semanticDefault = getSemanticDefault(element.tagName.toUpperCase());
    
    // If display was explicitly set, use that value
    if (explicitDisplay && explicitDisplay !== 'initial' && explicitDisplay !== 'unset') {
      return explicitDisplay;
    }
    
    // Use semantic default when no explicit CSS found
    return semanticDefault;
  }
  
  // Basic data structure
  const nodeData = {
    nodeId: generateNodeId(),
    tag: element.tagName.toUpperCase(),
    x: rect.left,
    y: rect.top,
    width: rect.width,
    height: rect.height,
    // Original CSS width/height values
    widthCSS: getOriginalCSSValue('width'),
    heightCSS: getOriginalCSSValue('height'),
    backgroundColor: style.backgroundColor,
    borderRadius: parseFloat(style.borderRadius) || 0,
    opacity: parseFloat(style.opacity) || 1,
    
    // Border properties
    borderWidth: parseFloat(style.borderWidth) || 0,
    borderColor: style.borderColor,
    borderStyle: style.borderStyle,
    
    // Box model
    padding: {
      top: parseFloat(style.paddingTop) || 0,
      right: parseFloat(style.paddingRight) || 0,
      bottom: parseFloat(style.paddingBottom) || 0,
      left: parseFloat(style.paddingLeft) || 0
    },
    margin: {
      top: parseFloat(style.marginTop) || 0,
      right: parseFloat(style.marginRight) || 0,
      bottom: parseFloat(style.marginBottom) || 0,
      left: parseFloat(style.marginLeft) || 0
    },
    
    // Width constraints (skip if null)
    ...(parseFloat(style.minWidth) ? { minWidth: parseFloat(style.minWidth) } : {}),
    ...(parseFloat(style.maxWidth) ? { maxWidth: parseFloat(style.maxWidth) } : {}),
    
    // Layout properties - use corrected display value
    display: getDisplayValue(),
    position: style.position,
    zIndex: style.zIndex !== 'auto' ? parseInt(style.zIndex) : 0,
    
    // Position offsets (for positioned elements) - only capture explicitly set values
    top: getOriginalCSSValue('top') ? parseFloat(getOriginalCSSValue('top')) : undefined,
    right: getOriginalCSSValue('right') ? parseFloat(getOriginalCSSValue('right')) : undefined,
    bottom: getOriginalCSSValue('bottom') ? parseFloat(getOriginalCSSValue('bottom')) : undefined,
    left: getOriginalCSSValue('left') ? parseFloat(getOriginalCSSValue('left')) : undefined,
    
    // Flexbox properties (only if display is flex)
    ...(style.display === 'flex' || style.display === 'inline-flex' ? {
      flexDirection: style.flexDirection,
      justifyContent: style.justifyContent,
      alignItems: style.alignItems,
      flexWrap: style.flexWrap,
      gap: parseFloat(style.gap) || 0
    } : {}),
    
    // Flex item properties (always include as elements can be flex items)
    flexGrow: parseFloat(style.flexGrow) || 0,
    flexShrink: parseFloat(style.flexShrink) || 1,
    flexBasis: style.flexBasis !== 'auto' ? style.flexBasis : undefined,
    
    // Grid properties (only if display is grid, skip null values)
    ...(style.display === 'grid' || style.display === 'inline-grid' ? {
      ...(getOriginalCSSValue('gridTemplateColumns') ? { gridTemplateColumns: getOriginalCSSValue('gridTemplateColumns') } : {}),
      ...(getOriginalCSSValue('gridTemplateRows') ? { gridTemplateRows: getOriginalCSSValue('gridTemplateRows') } : {}),
      ...(getOriginalCSSValue('gridTemplateAreas') ? { gridTemplateAreas: getOriginalCSSValue('gridTemplateAreas') } : {}),
      ...(getOriginalCSSValue('gridGap') || style.gridGap !== 'normal' ? { gridGap: getOriginalCSSValue('gridGap') || style.gridGap } : {}),
      ...(getOriginalCSSValue('gridColumnGap') || style.gridColumnGap !== 'normal' ? { gridColumnGap: getOriginalCSSValue('gridColumnGap') || style.gridColumnGap } : {}),
      ...(getOriginalCSSValue('gridRowGap') || style.gridRowGap !== 'normal' ? { gridRowGap: getOriginalCSSValue('gridRowGap') || style.gridRowGap } : {}),
      gap: parseFloat(style.gap) || 0
    } : {}),
    
    // Box sizing
    boxSizing: style.boxSizing,
    
    // Overflow
    overflow: style.overflow,
    
    // Shadow effects (skip if null)
    ...(style.boxShadow !== 'none' ? { boxShadow: style.boxShadow } : {}),
    ...(style.textShadow !== 'none' ? { textShadow: style.textShadow } : {}),
    
    // Transform (skip if null)
    ...(style.transform !== 'none' ? { transform: style.transform } : {}),
    
    // Background image (skip if null)
    ...(style.backgroundImage !== 'none' ? { backgroundImage: style.backgroundImage } : {}),
    
    // Text alignment (for all elements, not just text nodes)
    textAlign: style.textAlign,
    
    children: []
  };

  // CSS Variable references
  const cssVars = extractCssVariables(element, document.styleSheets);
  if (cssVars) nodeData.cssVariables = cssVars;

  // Handle IMG elements
  if (element.tagName.toUpperCase() === 'IMG') {
    nodeData.imageData = {
      src: element.src,
      alt: element.alt || '',
      naturalWidth: element.naturalWidth,
      naturalHeight: element.naturalHeight,
      loading: element.complete ? 'loaded' : 'loading'
    };
  }
  
  // Handle SVG elements - don't process children
  if (element.tagName.toUpperCase() === 'SVG') {
    // React metadata injection
    var reactMeta = extractReactMetadata(element);
    if (reactMeta) {
      nodeData.reactComponent = reactMeta;
    }
    return nodeData;
  }

  // Handle Text
  if (element.childNodes.length === 1 && element.childNodes[0].nodeType === Node.TEXT_NODE) {
    nodeData.text = element.innerText;
    nodeData.color = style.color;
    nodeData.fontSize = parseFloat(style.fontSize);
    nodeData.fontFamily = style.fontFamily;
    nodeData.fontWeight = style.fontWeight;
    nodeData.fontStyle = style.fontStyle;
    nodeData.textAlign = style.textAlign;
    nodeData.lineHeight = style.lineHeight;
    nodeData.letterSpacing = parseFloat(style.letterSpacing) || 0;
    nodeData.textDecoration = style.textDecoration;
    nodeData.textTransform = style.textTransform;
  }

  // Extract pseudo-elements
  const pseudoElements = [];
  
  // Add grid item properties if parent is grid
  const parent = element.parentElement;
  if (parent && (window.getComputedStyle(parent).display === 'grid' || window.getComputedStyle(parent).display === 'inline-grid')) {
    if (style.gridColumn !== 'auto') nodeData.gridColumn = style.gridColumn;
    if (style.gridRow !== 'auto') nodeData.gridRow = style.gridRow;
    if (style.gridArea !== 'auto') nodeData.gridArea = style.gridArea;
  }
  
  // Check for ::before pseudo-element
  const beforeStyle = window.getComputedStyle(element, '::before');
  if (beforeStyle.content && beforeStyle.content !== 'none') {
    const pseudoElement = {
      nodeId: generateNodeId(),
      tag: 'PSEUDO_BEFORE',
      content: beforeStyle.content.replace(/^["']|["']$/g, ''), // Remove outer quotes only
      color: beforeStyle.color,
      fontSize: parseFloat(beforeStyle.fontSize),
      fontFamily: beforeStyle.fontFamily,
      fontWeight: beforeStyle.fontWeight,
      backgroundColor: beforeStyle.backgroundColor,
      width: parseFloat(beforeStyle.width) || 0,
      height: parseFloat(beforeStyle.height) || 0,
      widthCSS: getPseudoElementCSSValue(element, 'before', 'width') || 'auto',
      heightCSS: getPseudoElementCSSValue(element, 'before', 'height') || 'auto',
      borderRadius: parseFloat(beforeStyle.borderRadius) || 0,
      position: beforeStyle.position,
      display: beforeStyle.display
    };
    
    // Add flex properties if display is flex
    if (beforeStyle.display === 'flex' || beforeStyle.display === 'inline-flex') {
      pseudoElement.justifyContent = getPseudoElementCSSValue(element, 'before', 'justify-content') || beforeStyle.justifyContent;
      pseudoElement.alignItems = getPseudoElementCSSValue(element, 'before', 'align-items') || beforeStyle.alignItems;
    }
    
    // Only add positioning properties if they were explicitly set in CSS
    const topValue = getPseudoElementCSSValue(element, 'before', 'top');
    if (topValue) pseudoElement.top = topValue;
    
    const leftValue = getPseudoElementCSSValue(element, 'before', 'left');
    if (leftValue) pseudoElement.left = leftValue;
    
    const rightValue = getPseudoElementCSSValue(element, 'before', 'right');
    if (rightValue) pseudoElement.right = rightValue;
    
    const bottomValue = getPseudoElementCSSValue(element, 'before', 'bottom');
    if (bottomValue) pseudoElement.bottom = bottomValue;
    
    pseudoElements.push(pseudoElement);
  }
  
  // Check for ::after pseudo-element
  const afterStyle = window.getComputedStyle(element, '::after');
  if (afterStyle.content && afterStyle.content !== 'none') {
    const pseudoElement = {
      nodeId: generateNodeId(),
      tag: 'PSEUDO_AFTER',
      content: afterStyle.content.replace(/^["']|["']$/g, ''), // Remove outer quotes only
      color: afterStyle.color,
      fontSize: parseFloat(afterStyle.fontSize),
      fontFamily: afterStyle.fontFamily,
      fontWeight: afterStyle.fontWeight,
      backgroundColor: afterStyle.backgroundColor,
      width: parseFloat(afterStyle.width) || 0,
      height: parseFloat(afterStyle.height) || 0,
      widthCSS: getPseudoElementCSSValue(element, 'after', 'width') || 'auto',
      heightCSS: getPseudoElementCSSValue(element, 'after', 'height') || 'auto',
      borderRadius: parseFloat(afterStyle.borderRadius) || 0,
      position: afterStyle.position,
      display: afterStyle.display
    };
    
    // Add flex properties if display is flex
    if (afterStyle.display === 'flex' || afterStyle.display === 'inline-flex') {
      pseudoElement.justifyContent = getPseudoElementCSSValue(element, 'after', 'justify-content') || afterStyle.justifyContent;
      pseudoElement.alignItems = getPseudoElementCSSValue(element, 'after', 'align-items') || afterStyle.alignItems;
    }
    
    // Only add positioning properties if they were explicitly set in CSS
    const topValue = getPseudoElementCSSValue(element, 'after', 'top');
    if (topValue) pseudoElement.top = topValue;
    
    const leftValue = getPseudoElementCSSValue(element, 'after', 'left');
    if (leftValue) pseudoElement.left = leftValue;
    
    const rightValue = getPseudoElementCSSValue(element, 'after', 'right');
    if (rightValue) pseudoElement.right = rightValue;
    
    const bottomValue = getPseudoElementCSSValue(element, 'after', 'bottom');
    if (bottomValue) pseudoElement.bottom = bottomValue;
    
    pseudoElements.push(pseudoElement);
  }
  
  if (pseudoElements.length > 0) {
    nodeData.pseudoElements = pseudoElements;
  }

  // Recursively get children
  Array.from(element.children).forEach(child => {
    nodeData.children.push(extractStyles(child));
  });

  // React metadata injection
  var reactMeta = extractReactMetadata(element);
  if (reactMeta) {
    nodeData.reactComponent = reactMeta;
  }

  return nodeData;
}

// Export for use in the demo app, the diagnose CLI, and manual console use.
window.extractStyles = extractStyles;

/* ==========================================================================
 * On-page element picker
 *
 * $0 is the DevTools Elements-panel selection. Requiring it meant that pasting
 * this script with nothing selected did nothing at all, and there was no way to
 * choose an element from the rendered page. So when $0 is empty we start a
 * picker: hover to highlight, click to capture, Esc to cancel.
 *
 * Ported from the browser extension's content-script picker
 * (apps/extension/src/content/picker.ts on the chrome-extension branch) so this
 * standalone script stays self-contained.
 *
 * Only runs when the DevTools command-line API is present. The demo app and the
 * diagnose CLI load this file as a page <script> and call window.extractStyles
 * themselves — they must not get a picker or any console output.
 * ========================================================================== */

// `copy` belongs to the DevTools command-line API and is only in scope while the
// console is evaluating. Capture it now; a bare reference from inside a later
// event handler can throw ReferenceError.
var ROSETTA_COPY = (typeof copy !== 'undefined') ? copy : null;
var ROSETTA_OVERLAY_ID = 'rosetta-picker-overlay';

function rosettaTeardownPicker() {
  var existing = document.getElementById(ROSETTA_OVERLAY_ID);
  if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  if (window.__rosettaPickerCleanup) {
    window.__rosettaPickerCleanup();
    window.__rosettaPickerCleanup = null;
  }
}

/** "div.card 320x180" — enough to confirm you grabbed the right node. */
function rosettaDescribe(el) {
  var name = el.tagName.toLowerCase();
  if (el.id) name += '#' + el.id;
  else if (el.classList && el.classList.length) name += '.' + el.classList[0];
  var r = el.getBoundingClientRect();
  return name + ' ' + Math.round(r.width) + 'x' + Math.round(r.height);
}

/**
 * Clipboard, most-reliable first. A pick is a click, so it runs inside a user
 * gesture and navigator.clipboard is permitted; DevTools `copy` is the fallback,
 * and the raw JSON is always parked on window.__rosettaCapture regardless.
 */
function rosettaDeliver(json, label, description) {
  window.__rosettaCapture = json;

  function announce(via) {
    console.log(
      '%c' + label + ': captured ' + description,
      'color:#4ec57f;font-weight:600',
      '\nCopied to clipboard via ' + via + '. Paste into the plugin, then click "Create Layers".'
    );
  }
  function manual(why) {
    console.warn(
      label + ': captured ' + description + ', but could not write to the clipboard (' + why + ').\n' +
      'Run this to copy it:  copy(window.__rosettaCapture)'
    );
  }

  var wroteViaClipboardApi = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      wroteViaClipboardApi = true;
      navigator.clipboard.writeText(json).then(
        function () { announce('navigator.clipboard'); },
        function (err) {
          if (ROSETTA_COPY) {
            try { ROSETTA_COPY(json); announce('DevTools copy()'); return; } catch (e) { /* fall through */ }
          }
          manual(String((err && err.message) || err));
        }
      );
    }
  } catch (e) {
    wroteViaClipboardApi = false;
  }

  if (wroteViaClipboardApi) return;

  if (ROSETTA_COPY) {
    try { ROSETTA_COPY(json); announce('DevTools copy()'); return; } catch (e) { /* fall through */ }
  }
  manual('no clipboard API available');
}

function rosettaCapture(element, label) {
  // Tear down first so the overlay can never end up inside the capture.
  rosettaTeardownPicker();
  var description = rosettaDescribe(element);
  try {
    rosettaDeliver(JSON.stringify(extractStyles(element)), label, description);
  } catch (err) {
    console.error(label + ': extraction failed on ' + description, err);
  }
}

function rosettaStartPicker(label) {
  label = label || 'Rosetta';
  rosettaTeardownPicker();

  var overlay = document.createElement('div');
  overlay.id = ROSETTA_OVERLAY_ID;
  overlay.setAttribute('style', [
    'position:fixed', 'top:0', 'left:0', 'width:0', 'height:0',
    'box-sizing:border-box',          // border draws inside, so the box == the element rect
    'pointer-events:none',            // never intercept hover or clicks
    'z-index:2147483647',
    'border:2px solid #4ec57f',
    'background:rgba(78,197,127,0.12)',
    'box-shadow:0 0 0 1px rgba(0,0,0,0.25)',
    'transition:all 40ms ease'
  ].join(';'));
  document.body.appendChild(overlay);

  var current = null;

  function resolveTarget(node) {
    if (!node || node.nodeType !== 1) return null;
    if (node === overlay || overlay.contains(node)) return null;
    return node;
  }

  function onMove(event) {
    var el = resolveTarget(event.target);
    if (!el) return;
    current = el;
    var r = el.getBoundingClientRect();
    overlay.style.top = r.top + 'px';
    overlay.style.left = r.left + 'px';
    overlay.style.width = r.width + 'px';
    overlay.style.height = r.height + 'px';
  }

  function onClick(event) {
    // Capture phase + suppression, so picking never activates the page.
    event.preventDefault();
    event.stopPropagation();
    var el = resolveTarget(event.target) || current;
    if (el) rosettaCapture(el, label);
    else { rosettaTeardownPicker(); console.warn(label + ': nothing under the cursor — picker cancelled.'); }
  }

  function onKey(event) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    rosettaTeardownPicker();
    console.log(label + ': picker cancelled.');
  }

  document.addEventListener('mousemove', onMove, true);
  document.addEventListener('click', onClick, true);
  document.addEventListener('keydown', onKey, true);

  window.__rosettaPickerCleanup = function () {
    document.removeEventListener('mousemove', onMove, true);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('keydown', onKey, true);
  };
}

// Re-runnable by hand at any time, whatever $0 happens to be.
window.rosettaPick = function () { rosettaStartPicker('Rosetta (JSX)'); };

if (ROSETTA_COPY) {
  var rosettaSelected = (typeof $0 !== 'undefined') ? $0 : null;

  if (rosettaSelected && rosettaSelected.nodeType === 1) {
    // Elements panel already has a selection — honour it, no picker needed.
    rosettaCapture(rosettaSelected, 'Rosetta (JSX)');
  } else {
    console.log(
      '%cRosetta (JSX): pick an element',
      'color:#4ec57f;font-weight:600',
      '\nHover the page to highlight, click to capture, Esc to cancel.' +
      '\n(Re-run anytime with rosettaPick(). If you prefer the Elements panel,' +
      ' select a node there and re-paste.)'
    );
    rosettaStartPicker('Rosetta (JSX)');
  }
}
