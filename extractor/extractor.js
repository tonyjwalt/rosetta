function extractStyles(element) {
  const rect = element.getBoundingClientRect();
  const style = window.getComputedStyle(element);
  
  // Basic data structure
  const nodeData = {
    type: element.tagName,
    x: rect.left,
    y: rect.top,
    width: rect.width,
    height: rect.height,
    backgroundColor: style.backgroundColor,
    borderRadius: parseFloat(style.borderRadius) || 0,
    opacity: parseFloat(style.opacity) || 1,
    children: []
  };

  // Handle Text
  if (element.childNodes.length === 1 && element.childNodes[0].nodeType === Node.TEXT_NODE) {
    nodeData.text = element.innerText;
    nodeData.color = style.color;
    nodeData.fontSize = parseFloat(style.fontSize);
    nodeData.fontFamily = style.fontFamily;
    nodeData.fontWeight = style.fontWeight;
    nodeData.textAlign = style.textAlign;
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