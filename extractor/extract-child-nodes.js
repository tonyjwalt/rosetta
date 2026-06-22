/**
 * Extracts child nodes from a DOM element's childNodes list,
 * handling both element nodes and text nodes for mixed content.
 *
 * Returns an array of:
 *   { type: 'element', node } — for element children (caller recurses)
 *   { type: 'text', tag, text, display, ... } — for non-empty text nodes
 */
export function extractChildNodes(childNodes, parentStyle, cssVariables) {
  const results = [];

  for (const child of childNodes) {
    if (child.nodeType === 1) {
      results.push({ type: 'element', node: child });
    } else if (child.nodeType === 3) {
      // Collapse whitespace like browser (white-space: normal)
      const collapsed = child.textContent.replace(/\s+/g, ' ');
      if (!collapsed.trim()) continue;
      // Single text node is handled by parent optimization — skip
      if (childNodes.length === 1) continue;
      results.push({
        type: 'text',
        tag: 'TEXT_NODE',
        text: collapsed,
        display: 'inline',
        color: parentStyle.color,
        fontSize: parseFloat(parentStyle.fontSize),
        fontFamily: parentStyle.fontFamily,
        fontWeight: parentStyle.fontWeight,
        fontStyle: parentStyle.fontStyle,
        textAlign: parentStyle.textAlign,
        lineHeight: parentStyle.lineHeight,
        letterSpacing: parseFloat(parentStyle.letterSpacing) || 0,
        textDecoration: parentStyle.textDecoration,
        textTransform: parentStyle.textTransform,
        cssVariables: cssVariables || {},
        children: [],
      });
    }
  }

  return results;
}
