/**
 * Extracts text content from form elements (INPUT, TEXTAREA).
 *
 * Form elements don't have child text nodes — their displayed text
 * lives in .value (user-typed) or .placeholder (hint text) attributes.
 *
 * Priority: value > placeholder > null (nothing to show)
 *
 * @param {Element} element — DOM element to inspect
 * @param {CSSStyleDeclaration} computedStyle — getComputedStyle(element)
 * @param {CSSStyleDeclaration} placeholderStyle — getComputedStyle(element, '::placeholder')
 * @returns {object|null} — text data object, or null if not a form element or no text
 */
export function extractFormText(element, computedStyle, placeholderStyle) {
  const tag = element.tagName;
  if (tag !== 'INPUT' && tag !== 'TEXTAREA') return null;

  const value = element.value;
  const placeholder = element.placeholder;

  // Determine which text to show and whether it's placeholder
  let text;
  let isPlaceholder;
  let color;

  if (value) {
    text = value;
    isPlaceholder = false;
    color = computedStyle.color;
  } else if (placeholder) {
    text = placeholder;
    isPlaceholder = true;
    color = placeholderStyle.color;
  } else {
    return null;
  }

  return {
    text,
    isPlaceholder,
    color,
    fontSize: parseFloat(computedStyle.fontSize),
    fontFamily: computedStyle.fontFamily,
    fontWeight: computedStyle.fontWeight,
    fontStyle: computedStyle.fontStyle,
    lineHeight: computedStyle.lineHeight,
    letterSpacing: parseFloat(computedStyle.letterSpacing) || 0,
    textDecoration: computedStyle.textDecoration,
    textTransform: computedStyle.textTransform,
    textAlign: computedStyle.textAlign,
  };
}
