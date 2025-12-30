# Scratchpad - Current Work Session
<!-- We use this file to align on the current work before implementing. -->
<!-- Only edit below this comment. -->

### original HTML
<div class="quote-box">::before This is a quote with decorative quotation marks using ::before and ::after pseudo elements. ::after</div>

### extracted JSON
``` javascript
 {
    "type": "DIV",
    "x": 104,
    "y": 340.296875,
    "width": 663,
    "height": 87,
    "widthCSS": "auto",
    "heightCSS": "auto",
    "backgroundColor": "rgb(255, 255, 255)",
    "borderRadius": 8,
    "opacity": 1,
    "borderWidth": 0,
    "borderColor": "rgb(0, 0, 0)",
    "borderStyle": "none",
    "padding": {
        "top": 24,
        "right": 24,
        "bottom": 24,
        "left": 24
    },
    "margin": {
        "top": 16,
        "right": 0,
        "bottom": 16,
        "left": 0
    },
    "display": "block",
    "position": "relative",
    "zIndex": 0,
    "flexGrow": 0,
    "flexShrink": 1,
    "boxSizing": "content-box",
    "overflow": "visible",
    "textAlign": "start",
    "children": [],
    "text": "This is a quote with decorative quotation marks using ::before and ::after pseudo elements.",
    "color": "rgb(0, 0, 0)",
    "fontSize": 16,
    "fontFamily": "Inter, sans-serif",
    "fontWeight": "400",
    "fontStyle": "italic",
    "lineHeight": "normal",
    "letterSpacing": 0,
    "textDecoration": "none",
    "textTransform": "none",
    "pseudoElements": [
        {
            "type": "PSEUDO_BEFORE",
            "content": "\\\"",
            "color": "rgb(0, 122, 255)",
            "fontSize": 48,
            "fontFamily": "Inter, sans-serif",
            "fontWeight": "400",
            "backgroundColor": "rgba(0, 0, 0, 0)",
            "width": 22.3594,
            "height": 58,
            "widthCSS": "22.3594px",
            "heightCSS": "58px",
            "position": "absolute",
            "display": "block",
            "top": -10,
            "left": 10
        },
        {
            "type": "PSEUDO_AFTER",
            "content": "\\\"",
            "color": "rgb(0, 122, 255)",
            "fontSize": 48,
            "fontFamily": "Inter, sans-serif",
            "fontWeight": "400",
            "backgroundColor": "rgba(0, 0, 0, 0)",
            "width": 22.3594,
            "height": 58,
            "widthCSS": "22.3594px",
            "heightCSS": "58px",
            "position": "absolute",
            "display": "block",
            "right": 10,
            "bottom": -30
        }
    ]
}
```

### CSS of after
.quote-box::after {
    content: '"';
    font-size: 3rem;
    color: #007AFF;
    position: absolute;
    bottom: -30px;
    right: 10px;

### css of before
.quote-box::before {
    content: '"';
    font-size: 3rem;
    color: #007AFF;
    position: absolute;
    top: -10px;
    left: 10px;

### Processed JSON
``` javascript
 {
    "type": "DIV",
    "x": 0,
    "y": 0,
    "width": 663,
    "height": 87,
    "widthCSS": "auto",
    "heightCSS": "auto",
    "backgroundColor": "rgb(255, 255, 255)",
    "borderRadius": 8,
    "padding": {
    "top": 24,
    "right": 24,
    "bottom": 24,
    "left": 24
    },
    "display": "block",
    "position": "static",
    "boxSizing": "content-box",
    "textAlign": "start",
    "children": [
    {
        "type": "PSEUDO_BEFORE",
        "text": "\"",
        "color": "rgb(0, 122, 255)",
        "fontSize": 48,
        "fontFamily": "Inter, sans-serif",
        "fontWeight": "400",
        "backgroundColor": "rgba(0, 0, 0, 0)",
        "width": 22.3594,
        "height": 58,
        "widthCSS": "22.3594px",
        "heightCSS": "58px",
        "display": "block",
        "position": "absolute",
        "isPositioned": true,
        "positioningContext": "absolute",
        "top": -10,
        "left": 10,
        "x": 0,
        "y": 0,
        "cssTop": -10,
        "cssLeft": 10,
        "name": "\""
    },
    {
        "type": "PSEUDO_AFTER",
        "text": "\"",
        "color": "rgb(0, 122, 255)",
        "fontSize": 48,
        "fontFamily": "Inter, sans-serif",
        "fontWeight": "400",
        "backgroundColor": "rgba(0, 0, 0, 0)",
        "width": 22.3594,
        "height": 58,
        "widthCSS": "22.3594px",
        "heightCSS": "58px",
        "display": "block",
        "position": "absolute",
        "isPositioned": true,
        "positioningContext": "absolute",
        "right": 10,
        "bottom": -30,
        "x": 0,
        "y": 0,
        "cssRight": 10,
        "cssBottom": -30,
        "name": "\""
    }
    ],
    "text": "This is a quote with decorative quotation marks using ::before and ::after pseudo elements.",
    "color": "rgb(0, 0, 0)",
    "fontSize": 16,
    "fontFamily": "Inter, sans-serif",
    "fontWeight": "400",
    "fontStyle": "italic",
    "parentDisplay": "block",
    "figmaLayoutMode": "VERTICAL",
    "figmaPrimaryAxisSizingMode": "AUTO",
    "figmaCounterAxisSizingMode": "AUTO",
    "figmaItemSpacing": 0,
    "figmaCounterAxisSpacing": 0,
    "figmaLayoutSizingVertical": "HUG",
    "figmaLayoutSizingHorizontal": "FILL",
    "fontFallbackChain": [
    "Inter",
    "Inter"
    ],
    "textAlignFigma": "LEFT",
    "isPositioned": false,
    "positioningContext": "static",
    "clipsContent": false,
    "name": "This is a quote with..."
}
```

### issues when renderd in Figma
- the text node doesn't wrap.
  - it should be set to "fill" the wdith
  - it should be set to auto height
  - the text node is ending up with absolute positioning
- the first psuedo element is absolute positioning
- the second psuedo element is just a regular frame with no absolute positioning