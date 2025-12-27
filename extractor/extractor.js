function extractStyles(element) {
  const rect = element.getBoundingClientRect();
  const style = window.getComputedStyle(element);
  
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
  
  // Basic data structure
  const nodeData = {
    type: element.tagName.toUpperCase(),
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
    
    // Width constraints
    minWidth: parseFloat(style.minWidth) || null,
    maxWidth: parseFloat(style.maxWidth) || null,
    
    // Layout properties
    display: style.display,
    position: style.position,
    zIndex: style.zIndex !== 'auto' ? parseInt(style.zIndex) : 0,
    
    // Position offsets (for positioned elements) - only capture explicitly set values
    top: getOriginalCSSValue('top') ? parseFloat(getOriginalCSSValue('top')) : undefined,
    right: getOriginalCSSValue('right') ? parseFloat(getOriginalCSSValue('right')) : undefined,
    bottom: getOriginalCSSValue('bottom') ? parseFloat(getOriginalCSSValue('bottom')) : undefined,
    left: getOriginalCSSValue('left') ? parseFloat(getOriginalCSSValue('left')) : undefined,
    
    // Flexbox properties
    flexDirection: style.flexDirection,
    justifyContent: style.justifyContent,
    alignItems: style.alignItems,
    flexWrap: style.flexWrap,
    flexGrow: parseFloat(style.flexGrow) || 0,
    flexShrink: parseFloat(style.flexShrink) || 1,
    gap: parseFloat(style.gap) || 0,
    
    // Grid properties (only if display is grid)
    ...(style.display === 'grid' || style.display === 'inline-grid' ? {
      gridTemplateColumns: getOriginalCSSValue('gridTemplateColumns'),
      gridTemplateRows: getOriginalCSSValue('gridTemplateRows'),
      gridTemplateAreas: getOriginalCSSValue('gridTemplateAreas'),
      gridGap: getOriginalCSSValue('gridGap') || style.gridGap,
      gridColumnGap: getOriginalCSSValue('gridColumnGap') || style.gridColumnGap,
      gridRowGap: getOriginalCSSValue('gridRowGap') || style.gridRowGap
    } : {}),
    
    // Box sizing
    boxSizing: style.boxSizing,
    
    // Overflow
    overflow: style.overflow,
    
    // Shadow effects
    boxShadow: style.boxShadow !== 'none' ? style.boxShadow : null,
    textShadow: style.textShadow !== 'none' ? style.textShadow : null,
    
    // Transform
    transform: style.transform !== 'none' ? style.transform : null,
    
    // Background image
    backgroundImage: style.backgroundImage !== 'none' ? style.backgroundImage : null,
    
    // Text alignment (for all elements, not just text nodes)
    textAlign: style.textAlign,
    
    children: []
  };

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
  if (beforeStyle.content && beforeStyle.content !== 'none' && beforeStyle.content !== '""') {
    pseudoElements.push({
      type: 'PSEUDO_BEFORE',
      content: beforeStyle.content.replace(/["']/g, ''), // Remove quotes
      color: beforeStyle.color,
      fontSize: parseFloat(beforeStyle.fontSize),
      fontFamily: beforeStyle.fontFamily,
      fontWeight: beforeStyle.fontWeight,
      backgroundColor: beforeStyle.backgroundColor,
      width: parseFloat(beforeStyle.width) || 0,
      height: parseFloat(beforeStyle.height) || 0,
      position: beforeStyle.position,
      display: beforeStyle.display
    });
  }
  
  // Check for ::after pseudo-element
  const afterStyle = window.getComputedStyle(element, '::after');
  if (afterStyle.content && afterStyle.content !== 'none' && afterStyle.content !== '""') {
    pseudoElements.push({
      type: 'PSEUDO_AFTER',
      content: afterStyle.content.replace(/["']/g, ''), // Remove quotes
      color: afterStyle.color,
      fontSize: parseFloat(afterStyle.fontSize),
      fontFamily: afterStyle.fontFamily,
      fontWeight: afterStyle.fontWeight,
      backgroundColor: afterStyle.backgroundColor,
      width: parseFloat(afterStyle.width) || 0,
      height: parseFloat(afterStyle.height) || 0,
      position: afterStyle.position,
      display: afterStyle.display
    });
  }
  
  if (pseudoElements.length > 0) {
    nodeData.pseudoElements = pseudoElements;
  }

  // Recursively get children
  Array.from(element.children).forEach(child => {
    nodeData.children.push(extractStyles(child));
  });

  return nodeData;
}

// Copy to clipboard
const data = extractStyles($0); // $0 is the currently selected element in DevTools
copy(JSON.stringify(data));
console.log("Copied design data to clipboard!");