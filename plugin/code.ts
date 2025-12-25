(function () {
    'use strict';

    /******************************************************************************
    Copyright (c) Microsoft Corporation.

    Permission to use, copy, modify, and/or distribute this software for any
    purpose with or without fee is hereby granted.

    THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
    REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
    AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
    INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
    LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
    OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
    PERFORMANCE OF THIS SOFTWARE.
    ***************************************************************************** */
    /* global Reflect, Promise, SuppressedError, Symbol, Iterator */


    function __awaiter(thisArg, _arguments, P, generator) {
        function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
        return new (P || (P = Promise))(function (resolve, reject) {
            function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
            function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
            function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
            step((generator = generator.apply(thisArg, _arguments || [])).next());
        });
    }

    typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
        var e = new Error(message);
        return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
    };

    // Helper to check if color is transparent
    function isTransparent(colorString) {
        if (!colorString)
            return true;
        return colorString === 'transparent' ||
            colorString === 'rgba(0, 0, 0, 0)' ||
            colorString.includes('rgba') && colorString.includes(', 0)');
    }
    // Helper to convert color strings to Figma RGB {r:1, g:0, b:0}
    function parseColor(colorString) {
        // Handle hex colors
        if (colorString.startsWith('#')) {
            const hex = colorString.slice(1);
            const r = parseInt(hex.slice(0, 2), 16) / 255;
            const g = parseInt(hex.slice(2, 4), 16) / 255;
            const b = parseInt(hex.slice(4, 6), 16) / 255;
            return { r, g, b };
        }
        // Handle rgb/rgba
        const match = colorString.match(/\d+/g);
        if (!match || match.length < 3)
            return { r: 1, g: 1, b: 1 }; // Default white
        return {
            r: parseInt(match[0]) / 255,
            g: parseInt(match[1]) / 255,
            b: parseInt(match[2]) / 255
        };
    }
    // Map font weights to Figma font styles with proper fallback logic
    function getFontStyle(fontWeight) {
        const weight = parseInt(fontWeight) || 400;
        const availableWeights = [100, 200, 300, 400, 500, 600, 700, 800, 900];
        const weightMap = {
            100: 'Thin',
            200: 'Extra Light',
            300: 'Light',
            400: 'Regular',
            500: 'Medium',
            600: 'Semi Bold',
            700: 'Bold',
            800: 'Extra Bold',
            900: 'Black'
        };
        // If exact match exists, return it
        if (weightMap[weight]) {
            return weightMap[weight];
        }
        let fallbackWeight;
        if (weight < 400) {
            // Look for lighter weights first (descending)
            const lighterWeights = availableWeights.filter(w => w < weight).sort((a, b) => b - a);
            const heavierWeights = availableWeights.filter(w => w > weight).sort((a, b) => a - b);
            fallbackWeight = lighterWeights[0] || heavierWeights[0] || 400;
        }
        else if (weight <= 500) {
            // Look between target and 500 (ascending), then lighter (descending), then heavier
            const rangeWeights = availableWeights.filter(w => w >= weight && w <= 500).sort((a, b) => a - b);
            const lighterWeights = availableWeights.filter(w => w < weight).sort((a, b) => b - a);
            const heavierWeights = availableWeights.filter(w => w > 500).sort((a, b) => a - b);
            fallbackWeight = rangeWeights[0] || lighterWeights[0] || heavierWeights[0] || 400;
        }
        else {
            // Look for heavier weights first (ascending), then lighter (descending)
            const heavierWeights = availableWeights.filter(w => w > weight).sort((a, b) => a - b);
            const lighterWeights = availableWeights.filter(w => w < weight).sort((a, b) => b - a);
            fallbackWeight = heavierWeights[0] || lighterWeights[0] || 400;
        }
        return weightMap[fallbackWeight] || 'Regular';
    }
    // Parse CSS box-shadow to Figma effects
    function parseBoxShadow(boxShadow) {
        if (!boxShadow || boxShadow === 'none')
            return [];
        // Simple parser for basic box-shadow: "rgba(0, 0, 0, 0.1) 0px 4px 16px 0px"
        const match = boxShadow.match(/(rgba?\([^)]+\))\s+([\d.-]+)px\s+([\d.-]+)px\s+([\d.-]+)px(?:\s+([\d.-]+)px)?/);
        if (!match)
            return [];
        const [, colorStr, offsetX, offsetY, blur, spread] = match;
        const color = parseColor(colorStr);
        // Extract alpha from rgba if present
        let alpha = 1;
        const alphaMatch = colorStr.match(/rgba?\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/);
        if (alphaMatch) {
            alpha = parseFloat(alphaMatch[1]);
        }
        return [{
                type: 'DROP_SHADOW',
                color: Object.assign(Object.assign({}, color), { a: alpha }),
                offset: { x: parseFloat(offsetX), y: parseFloat(offsetY) },
                radius: parseFloat(blur),
                spread: spread ? parseFloat(spread) : 0,
                visible: true,
                blendMode: 'NORMAL'
            }];
    }
    /**
     * Checks if a value is a positive number (after conversion if it's a string)
     */
    function isPositiveNumber(value) {
        if (value === undefined || value === null)
            return false;
        if (typeof value === 'number')
            return value > 0;
        if (typeof value === 'string') {
            const num = parseFloat(value);
            return !isNaN(num) && num > 0;
        }
        return false;
    }
    /**
     * Converts a value to number (handling string conversion)
     */
    function toNumber(value) {
        if (value === undefined || value === null)
            return 0;
        if (typeof value === 'number')
            return value;
        if (typeof value === 'string') {
            const num = parseFloat(value);
            return isNaN(num) ? 0 : num;
        }
        return 0;
    }

    /// <reference types="@figma/plugin-typings" />
    function createFrame(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const frame = figma.createFrame();
            frame.name = data.name || data.type || "Frame";
            frame.fills = [];
            // Background
            if (!isTransparent(data.backgroundColor || '')) {
                const bgColor = parseColor(data.backgroundColor || '#ffffff');
                frame.fills = [{ type: 'SOLID', color: bgColor }];
            }
            // Border/Stroke
            if (isPositiveNumber(data.borderWidth)) {
                const borderColor = parseColor(data.borderColor || '#000000');
                frame.strokes = [{ type: 'SOLID', color: borderColor }];
                frame.strokeWeight = toNumber(data.borderWidth);
                // Handle border style if needed (Figma has limited support)
                if (data.borderStyle === 'dashed') {
                    frame.dashPattern = [5, 5]; // Simple dashed pattern
                }
            }
            frame.cornerRadius = toNumber(data.borderRadius);
            frame.resize(toNumber(data.width) || 100, toNumber(data.height) || 100);
            // Opacity
            if (data.opacity !== undefined && data.opacity < 1) {
                frame.opacity = data.opacity;
            }
            // Box Shadow
            if (data.boxShadow) {
                frame.effects = parseBoxShadow(data.boxShadow);
            }
            return frame;
        });
    }
    function applyLayout(frame, data) {
        const display = data.display || 'block';
        if (display === 'block') {
            frame = applyBlockLayout(frame, data);
        }
        else if (display === 'flex') {
            frame = applyFlexLayout(frame, data);
        }
        // Set sizing mode after layout mode is established
        frame.primaryAxisAlignItems = "MIN";
        frame.counterAxisAlignItems = "MIN";
        // Center align button content regardless of layout type
        if (data.type === "BUTTON") {
            frame.primaryAxisAlignItems = "CENTER";
            frame.counterAxisAlignItems = "CENTER";
        }
        // Apply padding
        const padding = data.padding || { top: 0, right: 0, bottom: 0, left: 0 };
        if (padding.top || padding.right || padding.bottom || padding.left) {
            frame.paddingTop = toNumber(padding.top);
            frame.paddingRight = toNumber(padding.right);
            frame.paddingBottom = toNumber(padding.bottom);
            frame.paddingLeft = toNumber(padding.left);
        }
        return frame;
    }
    function applyBlockLayout(frame, data) {
        frame.layoutMode = "VERTICAL";
        frame.itemSpacing = 0;
        frame.primaryAxisSizingMode = (data.heightCSS === 'auto') ? "AUTO" : "FIXED";
        frame.counterAxisSizingMode = "AUTO";
        return frame;
    }
    function applyFlexLayout(frame, data) {
        const flexDirection = data.flexDirection || 'row';
        frame.layoutMode = flexDirection === 'column' ? "VERTICAL" : "HORIZONTAL";
        frame.itemSpacing = toNumber(data.gap);
        // Flex containers: stretch width, hug height by default
        frame.primaryAxisSizingMode = "AUTO"; // Hug contents along main axis
        frame.counterAxisSizingMode = "AUTO"; // Will be overridden by external layout
        // Apply flex wrap
        if (data.flexWrap === 'wrap' || data.flexWrap === 'wrap-reverse') {
            frame.layoutWrap = "WRAP";
            frame.counterAxisSpacing = toNumber(data.gap); // Set vertical gap for wrapping
        }
        // Apply justify-content (primary axis alignment)
        if (data.justifyContent) {
            switch (data.justifyContent) {
                case 'flex-start':
                case 'start':
                    frame.primaryAxisAlignItems = "MIN";
                    break;
                case 'center':
                    frame.primaryAxisAlignItems = "CENTER";
                    break;
                case 'flex-end':
                case 'end':
                    frame.primaryAxisAlignItems = "MAX";
                    break;
                case 'space-between':
                    frame.primaryAxisAlignItems = "SPACE_BETWEEN";
                    break;
            }
        }
        // Apply align-items (counter axis alignment)
        if (data.alignItems) {
            switch (data.alignItems) {
                case 'flex-start':
                case 'start':
                    frame.counterAxisAlignItems = "MIN";
                    break;
                case 'center':
                    frame.counterAxisAlignItems = "CENTER";
                    break;
                case 'flex-end':
                case 'end':
                    frame.counterAxisAlignItems = "MAX";
                    break;
                case 'stretch':
                    frame.counterAxisAlignItems = "MIN"; // Figma handles stretch differently
                    break;
            }
        }
        return frame;
    }
    function addTextNode(frame, data) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!data.text)
                return frame;
            const textNode = figma.createText();
            try {
                const fontFamily = (data.fontFamily || "Inter").split(',')[0].trim();
                const fontStyle = getFontStyle(data.fontWeight || "400");
                yield figma.loadFontAsync({ family: fontFamily, style: fontStyle });
                textNode.fontName = { family: fontFamily, style: fontStyle };
                textNode.characters = data.text;
            }
            catch (error) {
                // Fallback to Inter Regular
                try {
                    const fontFamily = (data.fontFamily || "Inter").split(',')[0].trim();
                    yield figma.loadFontAsync({ family: fontFamily, style: "Regular" });
                    textNode.fontName = { family: fontFamily, style: "Regular" };
                    textNode.characters = data.text;
                }
                catch (_a) {
                    yield figma.loadFontAsync({ family: "Inter", style: "Regular" });
                    textNode.fontName = { family: "Inter", style: "Regular" };
                    textNode.characters = data.text;
                }
            }
            textNode.fontSize = toNumber(data.fontSize) || 16;
            // Letter spacing
            if (data.letterSpacing !== undefined) {
                textNode.letterSpacing = { value: toNumber(data.letterSpacing), unit: "PIXELS" };
            }
            // Line height
            if (data.lineHeight && data.lineHeight !== "normal") {
                if (typeof data.lineHeight === "string" && data.lineHeight.includes("px")) {
                    const pixels = parseFloat(data.lineHeight);
                    textNode.lineHeight = { value: pixels, unit: "PIXELS" };
                }
                else if (typeof data.lineHeight === "number") {
                    textNode.lineHeight = { value: data.lineHeight * 100, unit: "PERCENT" };
                }
            }
            // Text color
            const textColor = parseColor(data.color || '#000000');
            textNode.fills = [{ type: 'SOLID', color: textColor }];
            // Text alignment
            const textAlign = data.textAlign || "center";
            if (textAlign === "start" || textAlign === "left") {
                textNode.textAlignHorizontal = "LEFT";
            }
            else if (textAlign === "center") {
                textNode.textAlignHorizontal = "CENTER";
            }
            else if (textAlign === "end" || textAlign === "right") {
                textNode.textAlignHorizontal = "RIGHT";
            }
            textNode.textAlignVertical = "CENTER";
            textNode.textAutoResize = "WIDTH_AND_HEIGHT";
            // Text decoration
            if (data.textDecoration) {
                if (data.textDecoration.includes("underline")) {
                    textNode.textDecoration = "UNDERLINE";
                }
                else if (data.textDecoration.includes("line-through")) {
                    textNode.textDecoration = "STRIKETHROUGH";
                }
            }
            frame.appendChild(textNode);
            return frame;
        });
    }
    function applyExternalLayout(frame, data) {
        // Block elements should stretch to fill their container if width isn't explicitly set
        if (data.display === "block" && data.widthCSS === "auto") {
            frame.layoutAlign = "STRETCH";
        }
        // Flex containers should stretch width to fill parent by default
        if (data.display === "flex") {
            frame.layoutAlign = "STRETCH";
        }
        // direct flex children should stretch to fill their container
        if (data.parentDisplay === "flex" && data.heightCSS === "auto") {
            frame.layoutAlign = "STRETCH";
            frame.primaryAxisSizingMode = "FIXED";
        }
        // Flex items with flex-grow should fill available space
        if (data.parentDisplay === "flex" && data.flexGrow && data.flexGrow > 0) {
            frame.layoutGrow = data.flexGrow;
        }
        // Handle absolute positioning if needed
        if (data.position === 'absolute') ;
        return frame;
    }

    /**
     * Normalizes the root data before processing
     * @param rootData - The raw root node data from JSON
     * @returns Normalized root data ready for processing
     */
    function preprocessData(data) {
        console.log('Starting preprocessing...');
        // Step 1: Add parent display context
        let processed = addParentDisplayStyle(data);
        // Step 2: Convert CSS units to pixels
        processed = convertUnits(processed);
        // Step 3: Resolve conflicting layouts
        processed = resolveLayoutConflicts(processed);
        // Step 4: Normalize positioning
        processed = normalizePositioning(processed);
        // Step 5: Handle overflow
        processed = handleOverflow(processed);
        // Step 6: Collapse adjacent margins
        processed = collapseMargins(processed);
        // Step 7: Normalize margins to wrappers
        processed = normalizeNode(processed);
        // Step 8: Generate meaningful layer names
        processed = generateLayerNames(processed);
        // Step 9: Optimize layout (flatten unnecessary nesting)
        processed = optimizeLayout(processed, true);
        // Step 10: Remove invisible nodes
        processed = pruneInvisibleNodes(processed);
        // Step 11: Clean up redundant defaults
        processed = cleanupDefaults(processed);
        console.log('Preprocessing complete');
        return processed;
    }
    /**
     * Resolves conflicting layout systems to ensure Figma compatibility
     * @param node - The node to process
     * @returns Node with resolved layout conflicts
     */
    function resolveLayoutConflicts(node) {
        const resolved = Object.assign({}, node);
        // Resolve flex vs float conflicts - flex wins
        if (resolved.display === 'flex' && resolved.float) {
            delete resolved.float;
        }
        // Normalize positioning - relative with no offsets becomes static
        if (resolved.position === 'relative' && !hasPositionOffsets(resolved)) {
            resolved.position = 'static';
        }
        // Convert inline-block to block for Figma compatibility
        if (resolved.display === 'inline-block') {
            resolved.display = 'block';
        }
        // Recursively process children
        if (resolved.children) {
            resolved.children = resolved.children.map(child => resolveLayoutConflicts(child));
        }
        return resolved;
    }
    /**
     * Checks if a node has position offsets (top, right, bottom, left)
     * @param node - The node to check
     * @returns True if node has any position offsets
     */
    function hasPositionOffsets(node) {
        return !!(node.top || node.right || node.bottom || node.left);
    }
    /**
     * Normalizes positioning by converting relative with no offsets to static
     * @param node - The node to process
     * @returns Node with normalized positioning
     */
    function normalizePositioning(node) {
        const normalized = Object.assign({}, node);
        // Convert relative positioning with no offsets to static
        if (normalized.position === 'relative' && !hasPositionOffsets(normalized)) {
            normalized.position = 'static';
        }
        // Recursively process children
        if (normalized.children) {
            normalized.children = normalized.children.map(child => normalizePositioning(child));
        }
        return normalized;
    }
    /**
     * Handles overflow by converting overflow: hidden to clipping
     * @param node - The node to process
     * @returns Node with overflow handling applied
     */
    function handleOverflow(node) {
        const processed = Object.assign({}, node);
        // Convert overflow: hidden to clipping for Figma
        if (processed.overflow === 'hidden') {
            processed.clipsContent = true;
            delete processed.overflow; // Remove CSS property
        }
        // Recursively process children
        if (processed.children) {
            processed.children = processed.children.map(child => handleOverflow(child));
        }
        return processed;
    }
    /**
     * Generates meaningful layer names based on node properties and content
     * @param node - The node to process
     * @returns Node with generated layer name
     */
    function generateLayerNames(node) {
        const named = Object.assign({}, node);
        // Generate name based on content and properties
        if (!named.name) {
            named.name = generateNodeName(named);
        }
        // Recursively process children
        if (named.children) {
            named.children = named.children.map(child => generateLayerNames(child));
        }
        return named;
    }
    /**
     * Generates a meaningful name for a node based on its properties
     * @param node - The node to name
     * @returns Generated name string
     */
    function generateNodeName(node) {
        var _a;
        // Text nodes - use truncated text content
        if (node.text) {
            const text = node.text.trim();
            if (text.length > 20) {
                return text.substring(0, 20) + '...';
            }
            return text || 'Text';
        }
        // Flex containers first (before button check)
        if (node.display === 'flex') {
            const direction = node.flexDirection === 'column' ? 'Column' : 'Row';
            return `${direction} Container`;
        }
        // Button-like elements (actual BUTTON type or has button characteristics)
        if (node.type === 'BUTTON') {
            return 'Button';
        }
        // Wrapper nodes
        if ((_a = node.type) === null || _a === void 0 ? void 0 : _a.includes('_WRAPPER')) {
            return 'Wrapper';
        }
        // Nodes with background
        if (node.backgroundColor && !isTransparent(node.backgroundColor)) {
            return 'Background';
        }
        // Nodes with borders
        if (isPositiveNumber(node.borderWidth)) {
            return 'Border Box';
        }
        // Default based on HTML type or generic
        return node.type || 'Container';
    }
    /**
     * Converts CSS units to pixels for consistent Figma rendering
     * @param node - The node to process
     * @param viewportWidth - Viewport width for vw calculations (default: 1920)
     * @param viewportHeight - Viewport height for vh calculations (default: 1080)
     * @param baseFontSize - Base font size for rem calculations (default: 16)
     * @returns Node with units converted to pixels
     */
    function convertUnits(node, viewportWidth = 1920, viewportHeight = 1080, baseFontSize = 16, parentWidth, parentHeight) {
        const converted = Object.assign({}, node);
        // Convert dimensional properties
        converted.width = convertToPixels(node.width, viewportWidth, viewportHeight, baseFontSize, node.fontSize, 'width', parentWidth, parentHeight);
        converted.height = convertToPixels(node.height, viewportWidth, viewportHeight, baseFontSize, node.fontSize, 'height', parentWidth, parentHeight);
        converted.x = convertToPixels(node.x, viewportWidth, viewportHeight, baseFontSize, node.fontSize, 'width', parentWidth, parentHeight);
        converted.y = convertToPixels(node.y, viewportWidth, viewportHeight, baseFontSize, node.fontSize, 'height', parentWidth, parentHeight);
        // Convert font size
        if (node.fontSize) {
            converted.fontSize = convertToPixels(node.fontSize, viewportWidth, viewportHeight, baseFontSize, node.fontSize);
        }
        // Convert letter spacing
        if (node.letterSpacing) {
            converted.letterSpacing = convertToPixels(node.letterSpacing, viewportWidth, viewportHeight, baseFontSize, node.fontSize);
        }
        // Convert line height (if it's a string with units)
        if (node.lineHeight && typeof node.lineHeight === 'string') {
            const convertedValue = convertToPixels(node.lineHeight, viewportWidth, viewportHeight, baseFontSize, node.fontSize);
            converted.lineHeight = convertedValue.toString();
        }
        // Convert border properties
        if (node.borderWidth) {
            converted.borderWidth = convertToPixels(node.borderWidth, viewportWidth, viewportHeight, baseFontSize, node.fontSize);
        }
        if (node.borderRadius) {
            converted.borderRadius = convertToPixels(node.borderRadius, viewportWidth, viewportHeight, baseFontSize, node.fontSize);
        }
        // Convert padding
        if (node.padding) {
            converted.padding = {
                top: convertToPixels(node.padding.top, viewportWidth, viewportHeight, baseFontSize, node.fontSize),
                right: convertToPixels(node.padding.right, viewportWidth, viewportHeight, baseFontSize, node.fontSize),
                bottom: convertToPixels(node.padding.bottom, viewportWidth, viewportHeight, baseFontSize, node.fontSize),
                left: convertToPixels(node.padding.left, viewportWidth, viewportHeight, baseFontSize, node.fontSize)
            };
        }
        // Convert margin
        if (node.margin) {
            converted.margin = {
                top: convertToPixels(node.margin.top, viewportWidth, viewportHeight, baseFontSize, node.fontSize),
                right: convertToPixels(node.margin.right, viewportWidth, viewportHeight, baseFontSize, node.fontSize),
                bottom: convertToPixels(node.margin.bottom, viewportWidth, viewportHeight, baseFontSize, node.fontSize),
                left: convertToPixels(node.margin.left, viewportWidth, viewportHeight, baseFontSize, node.fontSize)
            };
        }
        // Convert gap
        if (node.gap) {
            converted.gap = convertToPixels(node.gap, viewportWidth, viewportHeight, baseFontSize, node.fontSize);
        }
        // Recursively convert children
        if (node.children) {
            converted.children = node.children.map(child => convertUnits(child, viewportWidth, viewportHeight, baseFontSize, toNumber(converted.width), toNumber(converted.height)));
        }
        return converted;
    }
    /**
     * Converts a CSS value to pixels
     * @param value - The value to convert (number or string with units)
     * @param viewportWidth - Viewport width for vw calculations
     * @param viewportHeight - Viewport height for vh calculations
     * @param baseFontSize - Base font size for rem calculations
     * @param elementFontSize - Element font size for em calculations
     * @returns Value in pixels
     */
    function convertToPixels(value, viewportWidth, viewportHeight, baseFontSize, elementFontSize, property, parentWidth, parentHeight) {
        if (value === undefined || value === null)
            return 0;
        if (typeof value === 'number')
            return value;
        const stringValue = String(value).trim();
        if (!stringValue)
            return 0;
        // Extract number and unit
        const match = stringValue.match(/^([+-]?\d*\.?\d+)(.*)$/);
        if (!match)
            return 0;
        const numValue = parseFloat(match[1]);
        const unit = match[2].trim().toLowerCase();
        if (!unit || unit === 'px')
            return numValue;
        switch (unit) {
            case '%':
                // Use parent context for percentages, fallback to viewport
                if (property === 'width' && parentWidth !== undefined) {
                    return (numValue / 100) * parentWidth;
                }
                else if (property === 'height' && parentHeight !== undefined) {
                    return (numValue / 100) * parentHeight;
                }
                else {
                    // Fallback to viewport width for root elements or when parent context unavailable
                    return (numValue / 100) * viewportWidth;
                }
            case 'em':
                const elementSize = typeof elementFontSize === 'string'
                    ? convertToPixels(elementFontSize, viewportWidth, viewportHeight, baseFontSize)
                    : (elementFontSize || baseFontSize);
                return numValue * elementSize;
            case 'rem':
                return numValue * baseFontSize;
            case 'vw':
                return (numValue / 100) * viewportWidth;
            case 'vh':
                return (numValue / 100) * viewportHeight;
            case 'vmin':
                return (numValue / 100) * Math.min(viewportWidth, viewportHeight);
            case 'vmax':
                return (numValue / 100) * Math.max(viewportWidth, viewportHeight);
            case 'pt':
                return numValue * (96 / 72); // 1pt = 1/72 inch, 96 DPI
            case 'pc':
                return numValue * 16; // 1pc = 12pt = 16px
            case 'in':
                return numValue * 96; // 1in = 96px at 96 DPI
            case 'cm':
                return numValue * (96 / 2.54); // 1cm = 1/2.54 inch
            case 'mm':
                return numValue * (96 / 25.4); // 1mm = 1/25.4 inch
            default:
                return numValue; // Fallback to numeric value
        }
    }
    /**
     * Adds parent display style to each node
     * @param node - The node to process
     * @param parentDisplay - The parent's display style
     * @returns Node with parentDisplay field added
     */
    function addParentDisplayStyle(node, parentDisplay) {
        const nodeWithParent = Object.assign(Object.assign({}, node), { parentDisplay });
        if (node.children) {
            nodeWithParent.children = node.children.map(child => addParentDisplayStyle(child, node.display || 'block'));
        }
        return nodeWithParent;
    }
    /**
     * Optimizes layout by flattening unnecessary nesting
     * @param node - The node to optimize
     * @returns Optimized node with flattened structure
     */
    function optimizeLayout(node, isRoot = false) {
        // Don't flatten the root node
        if (isRoot) {
            // Only recursively optimize children for root
            if (node.children) {
                node.children = node.children.map(child => optimizeLayout(child, false));
            }
            return node;
        }
        // First, recursively optimize children
        if (node.children) {
            node.children = node.children.map(child => optimizeLayout(child, false));
        }
        // Check if this node can be flattened
        if (canFlattenNode(node)) {
            const child = node.children[0];
            // Merge parent properties into child where appropriate
            return Object.assign(Object.assign({}, child), { x: toNumber(child.x) + toNumber(node.x), y: toNumber(child.y) + toNumber(node.y), parentDisplay: node.parentDisplay // Preserve parent context
             });
        }
        return node;
    }
    /**
     * Determines if a node can be safely flattened
     * @param node - The node to check
     * @returns True if node can be flattened
     */
    function canFlattenNode(node) {
        var _a;
        // Must have exactly one child
        if (!node.children || node.children.length !== 1) {
            return false;
        }
        // Don't flatten if parent is flex (this node is a flex item)
        if (node.parentDisplay === 'flex')
            return false;
        // Don't flatten if node creates layout context
        if (node.display === 'flex')
            return false;
        // Don't flatten if has positioning
        if (node.position === 'absolute' || node.position === 'relative')
            return false;
        // Don't flatten if has visual properties
        if (hasVisualProperties(node))
            return false;
        // Don't flatten wrapper nodes (they handle margins)
        if ((_a = node.type) === null || _a === void 0 ? void 0 : _a.includes('_WRAPPER'))
            return false;
        // Don't flatten if node has text content
        if (node.text)
            return false;
        return true;
    }
    /**
     * Checks if a node has visual properties that make it meaningful
     * @param node - The node to check
     * @returns True if node has visual properties
     */
    function hasVisualProperties(node) {
        return !!(node.backgroundColor && !isTransparent(node.backgroundColor)) ||
            isPositiveNumber(node.borderWidth) ||
            !!(node.boxShadow) ||
            !!(node.opacity && node.opacity < 1) ||
            isPositiveNumber(node.borderRadius) ||
            !!(node.padding && (node.padding.top || node.padding.right || node.padding.bottom || node.padding.left));
    }
    /**
     * Removes invisible nodes that don't contribute to the layout
     * @param node - The node to process
     * @returns Node with invisible children removed
     */
    function pruneInvisibleNodes(node) {
        // Check if this node is invisible
        const isInvisible = ((node.width === 0 && node.height === 0) &&
            isTransparent(node.backgroundColor || '') &&
            (!node.borderWidth || node.borderWidth === 0) &&
            (!node.children || node.children.length === 0) &&
            !node.text &&
            !hasLayoutImpact(node));
        // If this node is invisible, return null (will be filtered out)
        if (isInvisible) {
            return null;
        }
        // Recursively process children and filter out null results
        if (node.children) {
            const processedChildren = node.children
                .map(child => pruneInvisibleNodes(child))
                .filter(child => child !== null);
            return Object.assign(Object.assign({}, node), { children: processedChildren });
        }
        return node;
    }
    /**
     * Checks if a node has properties that impact layout
     * @param node - The node to check
     * @returns True if node affects layout
     */
    function hasLayoutImpact(node) {
        return !!(node.display === 'flex') ||
            !!(node.position === 'absolute' || node.position === 'relative' || node.position === 'fixed') ||
            !!(node.margin && (node.margin.top || node.margin.right || node.margin.bottom || node.margin.left)) ||
            !!(node.padding && (node.padding.top || node.padding.right || node.padding.bottom || node.padding.left)) ||
            isPositiveNumber(node.gap) ||
            !!(node.flexGrow && node.flexGrow > 0) ||
            !!(node.flexShrink && node.flexShrink !== 1) ||
            !!(node.zIndex && node.zIndex !== 0);
    }
    /**
     * Handles margin collapse between adjacent elements
     * @param node - The node to process for margin collapse
     * @returns Node with collapsed margins
     */
    function collapseMargins(node) {
        if (!node.children || node.children.length < 2) {
            // Recursively process children
            if (node.children) {
                node.children = node.children.map(child => collapseMargins(child));
            }
            return node;
        }
        const processedChildren = [...node.children];
        // Process adjacent pairs for vertical margin collapse
        for (let i = 0; i < processedChildren.length - 1; i++) {
            const current = processedChildren[i];
            const next = processedChildren[i + 1];
            if (current.margin && next.margin) {
                const currentBottom = toNumber(current.margin.bottom);
                const nextTop = toNumber(next.margin.top);
                if (currentBottom > 0 && nextTop > 0) {
                    // Collapse margins - use larger value
                    const collapsedMargin = Math.max(currentBottom, nextTop);
                    // Set the larger margin and zero out the smaller one
                    if (currentBottom >= nextTop) {
                        current.margin.bottom = collapsedMargin;
                        next.margin.top = 0;
                    }
                    else {
                        current.margin.bottom = 0;
                        next.margin.top = collapsedMargin;
                    }
                }
            }
        }
        // Recursively process children
        processedChildren.forEach(child => collapseMargins(child));
        return Object.assign(Object.assign({}, node), { children: processedChildren });
    }
    /**
     * Recursively normalizes a node and its children
     * @param node - The node to normalize
     * @returns Normalized node
     */
    function normalizeNode(node) {
        let normalizedNode = Object.assign({}, node);
        // Check if node has margins that need to be wrapped
        const margin = node.margin;
        const hasMargin = margin && (margin.top || margin.right || margin.bottom || margin.left);
        if (hasMargin) {
            // Create wrapper node for margins
            const wrapper = {
                type: `${node.type || 'DIV'}_WRAPPER`,
                x: node.x,
                y: node.y,
                width: node.width,
                height: node.height,
                backgroundColor: 'rgba(0, 0, 0, 0)', // Transparent
                display: 'block',
                padding: margin, // Convert margin to wrapper padding
                parentDisplay: node.parentDisplay,
                heightCSS: 'auto',
                widthCSS: 'auto',
                children: [normalizedNode]
            };
            // Remove margin from original node and adjust positioning
            normalizedNode = Object.assign(Object.assign({}, normalizedNode), { margin: { top: 0, right: 0, bottom: 0, left: 0 }, x: 0, y: 0 });
            // Recursively normalize children
            if (normalizedNode.children) {
                normalizedNode.children = normalizedNode.children.map(child => normalizeNode(child));
            }
            return wrapper;
        }
        // Recursively normalize children if no wrapper needed
        if (normalizedNode.children) {
            normalizedNode.children = normalizedNode.children.map(child => normalizeNode(child));
        }
        return normalizedNode;
    }
    /**
     * Removes redundant default values that don't affect layout or rendering
     * @param node - The node to clean up
     * @returns Node with redundant defaults removed
     */
    function cleanupDefaults(node) {
        const cleaned = Object.assign({}, node);
        // Remove zero margins
        // Temporarily disabled to debug margin wrapper issue
        // if (cleaned.margin && isZeroBoxModel(cleaned.margin)) {
        //   delete cleaned.margin;
        // }
        // Remove zero padding
        if (cleaned.padding && isZeroBoxModel(cleaned.padding)) {
            delete cleaned.padding;
        }
        // Remove zero border width
        if (cleaned.borderWidth === 0) {
            delete cleaned.borderWidth;
            delete cleaned.borderColor;
            delete cleaned.borderStyle;
        }
        // Remove full opacity
        if (cleaned.opacity === 1) {
            delete cleaned.opacity;
        }
        // Remove zero letter spacing
        if (cleaned.letterSpacing === 0) {
            delete cleaned.letterSpacing;
        }
        // Remove default text decoration
        if (cleaned.textDecoration === 'none') {
            delete cleaned.textDecoration;
        }
        // Remove default text transform
        if (cleaned.textTransform === 'none') {
            delete cleaned.textTransform;
        }
        // Remove zero z-index for static positioning
        if (cleaned.zIndex === 0 && (!cleaned.position || cleaned.position === 'static')) {
            delete cleaned.zIndex;
        }
        // Remove default flex values when not in flex context
        if (cleaned.display !== 'flex' && cleaned.parentDisplay !== 'flex') {
            if (cleaned.flexGrow === 0)
                delete cleaned.flexGrow;
            if (cleaned.flexShrink === 1)
                delete cleaned.flexShrink;
        }
        // Recursively clean children
        if (cleaned.children) {
            cleaned.children = cleaned.children.map(child => cleanupDefaults(child));
        }
        return cleaned;
    }
    /**
     * Checks if a BoxModel has all zero values
     */
    function isZeroBoxModel(boxModel) {
        return boxModel.top === 0 &&
            boxModel.right === 0 &&
            boxModel.bottom === 0 &&
            boxModel.left === 0;
    }

    /// <reference types="@figma/plugin-typings" />
    // @DEBUG_DATA_INJECT - This placeholder gets replaced with sample data during build
    const debugData = {
        "type": "DIV",
        "x": 8,
        "y": -632.5,
        "width": 1191,
        "height": 2118.96875,
        "widthCSS": "auto",
        "heightCSS": "auto",
        "backgroundColor": "rgba(0, 0, 0, 0)",
        "borderRadius": 0,
        "opacity": 1,
        "borderWidth": 0,
        "borderColor": "rgb(0, 0, 0)",
        "borderStyle": "none",
        "padding": {
            "top": 0,
            "right": 0,
            "bottom": 0,
            "left": 0
        },
        "margin": {
            "top": 0,
            "right": 0,
            "bottom": 0,
            "left": 0
        },
        "minWidth": null,
        "maxWidth": null,
        "display": "block",
        "position": "static",
        "zIndex": 0,
        "flexDirection": "row",
        "justifyContent": "normal",
        "alignItems": "normal",
        "flexWrap": "nowrap",
        "flexGrow": 0,
        "flexShrink": 1,
        "gap": 0,
        "boxSizing": "content-box",
        "overflow": "visible",
        "boxShadow": null,
        "textShadow": null,
        "transform": null,
        "children": [
            {
                "type": "DIV",
                "x": 8,
                "y": -632.5,
                "width": 1191,
                "height": 2118.96875,
                "widthCSS": "auto",
                "heightCSS": "auto",
                "backgroundColor": "rgb(245, 245, 245)",
                "borderRadius": 0,
                "opacity": 1,
                "borderWidth": 0,
                "borderColor": "rgb(0, 0, 0)",
                "borderStyle": "none",
                "padding": {
                    "top": 32,
                    "right": 32,
                    "bottom": 32,
                    "left": 32
                },
                "margin": {
                    "top": 0,
                    "right": 0,
                    "bottom": 0,
                    "left": 0
                },
                "minWidth": null,
                "maxWidth": null,
                "display": "block",
                "position": "static",
                "zIndex": 0,
                "flexDirection": "row",
                "justifyContent": "normal",
                "alignItems": "normal",
                "flexWrap": "nowrap",
                "flexGrow": 0,
                "flexShrink": 1,
                "gap": 0,
                "boxSizing": "content-box",
                "overflow": "visible",
                "boxShadow": null,
                "textShadow": null,
                "transform": null,
                "children": [
                    {
                        "type": "H1",
                        "x": 40,
                        "y": -579.0625,
                        "width": 1127,
                        "height": 38.5,
                        "widthCSS": "auto",
                        "heightCSS": "auto",
                        "backgroundColor": "rgba(0, 0, 0, 0)",
                        "borderRadius": 0,
                        "opacity": 1,
                        "borderWidth": 0,
                        "borderColor": "rgb(0, 0, 0)",
                        "borderStyle": "none",
                        "padding": {
                            "top": 0,
                            "right": 0,
                            "bottom": 0,
                            "left": 0
                        },
                        "margin": {
                            "top": 21.44,
                            "right": 0,
                            "bottom": 21.44,
                            "left": 0
                        },
                        "minWidth": null,
                        "maxWidth": null,
                        "display": "block",
                        "position": "static",
                        "zIndex": 0,
                        "flexDirection": "row",
                        "justifyContent": "normal",
                        "alignItems": "normal",
                        "flexWrap": "nowrap",
                        "flexGrow": 0,
                        "flexShrink": 1,
                        "gap": 0,
                        "boxSizing": "content-box",
                        "overflow": "visible",
                        "boxShadow": null,
                        "textShadow": null,
                        "transform": null,
                        "children": [],
                        "text": "Design System Test Views",
                        "color": "rgb(0, 0, 0)",
                        "fontSize": 32,
                        "fontFamily": "Inter, sans-serif",
                        "fontWeight": "700",
                        "fontStyle": "normal",
                        "textAlign": "start",
                        "lineHeight": "normal",
                        "letterSpacing": 0,
                        "textDecoration": "none",
                        "textTransform": "none"
                    },
                    {
                        "type": "P",
                        "x": 40,
                        "y": -519.125,
                        "width": 1127,
                        "height": 19.5,
                        "widthCSS": "auto",
                        "heightCSS": "auto",
                        "backgroundColor": "rgba(0, 0, 0, 0)",
                        "borderRadius": 0,
                        "opacity": 1,
                        "borderWidth": 0,
                        "borderColor": "rgb(0, 0, 0)",
                        "borderStyle": "none",
                        "padding": {
                            "top": 0,
                            "right": 0,
                            "bottom": 0,
                            "left": 0
                        },
                        "margin": {
                            "top": 16,
                            "right": 0,
                            "bottom": 16,
                            "left": 0
                        },
                        "minWidth": null,
                        "maxWidth": null,
                        "display": "block",
                        "position": "static",
                        "zIndex": 0,
                        "flexDirection": "row",
                        "justifyContent": "normal",
                        "alignItems": "normal",
                        "flexWrap": "nowrap",
                        "flexGrow": 0,
                        "flexShrink": 1,
                        "gap": 0,
                        "boxSizing": "content-box",
                        "overflow": "visible",
                        "boxShadow": null,
                        "textShadow": null,
                        "transform": null,
                        "children": [],
                        "text": "Testing code-to-Figma workflow with various components and layouts",
                        "color": "rgb(0, 0, 0)",
                        "fontSize": 16,
                        "fontFamily": "Inter, sans-serif",
                        "fontWeight": "400",
                        "fontStyle": "normal",
                        "textAlign": "start",
                        "lineHeight": "normal",
                        "letterSpacing": 0,
                        "textDecoration": "none",
                        "textTransform": "none"
                    },
                    {
                        "type": "DIV",
                        "x": 40,
                        "y": -483.625,
                        "width": 1127,
                        "height": 224,
                        "widthCSS": "auto",
                        "heightCSS": "auto",
                        "backgroundColor": "rgb(255, 255, 255)",
                        "borderRadius": 12,
                        "opacity": 1,
                        "borderWidth": 1,
                        "borderColor": "rgb(224, 224, 224)",
                        "borderStyle": "solid",
                        "padding": {
                            "top": 24,
                            "right": 24,
                            "bottom": 24,
                            "left": 24
                        },
                        "margin": {
                            "top": 0,
                            "right": 0,
                            "bottom": 0,
                            "left": 0
                        },
                        "minWidth": null,
                        "maxWidth": null,
                        "display": "block",
                        "position": "static",
                        "zIndex": 0,
                        "flexDirection": "row",
                        "justifyContent": "normal",
                        "alignItems": "normal",
                        "flexWrap": "nowrap",
                        "flexGrow": 0,
                        "flexShrink": 1,
                        "gap": 0,
                        "boxSizing": "content-box",
                        "overflow": "visible",
                        "boxShadow": "rgba(0, 0, 0, 0.1) 0px 2px 8px 0px",
                        "textShadow": null,
                        "transform": null,
                        "children": [
                            {
                                "type": "H3",
                                "x": 65,
                                "y": -458.625,
                                "width": 1077,
                                "height": 24.5,
                                "widthCSS": "auto",
                                "heightCSS": "auto",
                                "backgroundColor": "rgba(0, 0, 0, 0)",
                                "borderRadius": 0,
                                "opacity": 1,
                                "borderWidth": 0,
                                "borderColor": "rgb(26, 26, 26)",
                                "borderStyle": "none",
                                "padding": {
                                    "top": 0,
                                    "right": 0,
                                    "bottom": 0,
                                    "left": 0
                                },
                                "margin": {
                                    "top": 0,
                                    "right": 0,
                                    "bottom": 16,
                                    "left": 0
                                },
                                "minWidth": null,
                                "maxWidth": null,
                                "display": "block",
                                "position": "static",
                                "zIndex": 0,
                                "flexDirection": "row",
                                "justifyContent": "normal",
                                "alignItems": "normal",
                                "flexWrap": "nowrap",
                                "flexGrow": 0,
                                "flexShrink": 1,
                                "gap": 0,
                                "boxSizing": "content-box",
                                "overflow": "visible",
                                "boxShadow": null,
                                "textShadow": null,
                                "transform": null,
                                "children": [],
                                "text": "Button Variants",
                                "color": "rgb(26, 26, 26)",
                                "fontSize": 20,
                                "fontFamily": "Inter, sans-serif",
                                "fontWeight": "600",
                                "fontStyle": "normal",
                                "textAlign": "start",
                                "lineHeight": "normal",
                                "letterSpacing": 0,
                                "textDecoration": "none",
                                "textTransform": "none"
                            },
                            {
                                "type": "DIV",
                                "x": 65,
                                "y": -402.125,
                                "width": 1077,
                                "height": 54,
                                "widthCSS": "auto",
                                "heightCSS": "auto",
                                "backgroundColor": "rgba(0, 0, 0, 0)",
                                "borderRadius": 0,
                                "opacity": 1,
                                "borderWidth": 0,
                                "borderColor": "rgb(0, 0, 0)",
                                "borderStyle": "none",
                                "padding": {
                                    "top": 0,
                                    "right": 0,
                                    "bottom": 0,
                                    "left": 0
                                },
                                "margin": {
                                    "top": 32,
                                    "right": 0,
                                    "bottom": 0,
                                    "left": 0
                                },
                                "minWidth": null,
                                "maxWidth": null,
                                "display": "flex",
                                "position": "static",
                                "zIndex": 0,
                                "flexDirection": "row",
                                "justifyContent": "normal",
                                "alignItems": "normal",
                                "flexWrap": "wrap",
                                "flexGrow": 0,
                                "flexShrink": 1,
                                "gap": 16,
                                "boxSizing": "content-box",
                                "overflow": "visible",
                                "boxShadow": null,
                                "textShadow": null,
                                "transform": null,
                                "children": [
                                    {
                                        "type": "BUTTON",
                                        "x": 65,
                                        "y": -402.125,
                                        "width": 124.3203125,
                                        "height": 54,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgb(0, 122, 255)",
                                        "borderRadius": 8,
                                        "opacity": 1,
                                        "borderWidth": 0,
                                        "borderColor": "rgb(255, 255, 255)",
                                        "borderStyle": "none",
                                        "padding": {
                                            "top": 8,
                                            "right": 16,
                                            "bottom": 8,
                                            "left": 16
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "block",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "nowrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 0,
                                        "boxSizing": "border-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [],
                                        "text": "Small Primary",
                                        "color": "rgb(255, 255, 255)",
                                        "fontSize": 14,
                                        "fontFamily": "Inter, sans-serif",
                                        "fontWeight": "500",
                                        "fontStyle": "normal",
                                        "textAlign": "center",
                                        "lineHeight": "normal",
                                        "letterSpacing": 0,
                                        "textDecoration": "none",
                                        "textTransform": "none"
                                    },
                                    {
                                        "type": "BUTTON",
                                        "x": 205.3203125,
                                        "y": -402.125,
                                        "width": 173.578125,
                                        "height": 54,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgb(0, 122, 255)",
                                        "borderRadius": 8,
                                        "opacity": 1,
                                        "borderWidth": 0,
                                        "borderColor": "rgb(255, 255, 255)",
                                        "borderStyle": "none",
                                        "padding": {
                                            "top": 12,
                                            "right": 24,
                                            "bottom": 12,
                                            "left": 24
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "block",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "nowrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 0,
                                        "boxSizing": "border-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [],
                                        "text": "Medium Primary",
                                        "color": "rgb(255, 255, 255)",
                                        "fontSize": 16,
                                        "fontFamily": "Inter, sans-serif",
                                        "fontWeight": "500",
                                        "fontStyle": "normal",
                                        "textAlign": "center",
                                        "lineHeight": "normal",
                                        "letterSpacing": 0,
                                        "textDecoration": "none",
                                        "textTransform": "none"
                                    },
                                    {
                                        "type": "BUTTON",
                                        "x": 394.8984375,
                                        "y": -402.125,
                                        "width": 184.53125,
                                        "height": 54,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgb(0, 122, 255)",
                                        "borderRadius": 8,
                                        "opacity": 1,
                                        "borderWidth": 0,
                                        "borderColor": "rgb(255, 255, 255)",
                                        "borderStyle": "none",
                                        "padding": {
                                            "top": 16,
                                            "right": 32,
                                            "bottom": 16,
                                            "left": 32
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "block",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "nowrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 0,
                                        "boxSizing": "border-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [],
                                        "text": "Large Primary",
                                        "color": "rgb(255, 255, 255)",
                                        "fontSize": 18,
                                        "fontFamily": "Inter, sans-serif",
                                        "fontWeight": "500",
                                        "fontStyle": "normal",
                                        "textAlign": "center",
                                        "lineHeight": "normal",
                                        "letterSpacing": 0,
                                        "textDecoration": "none",
                                        "textTransform": "none"
                                    }
                                ]
                            },
                            {
                                "type": "DIV",
                                "x": 65,
                                "y": -332.125,
                                "width": 1077,
                                "height": 47.5,
                                "widthCSS": "auto",
                                "heightCSS": "auto",
                                "backgroundColor": "rgba(0, 0, 0, 0)",
                                "borderRadius": 0,
                                "opacity": 1,
                                "borderWidth": 0,
                                "borderColor": "rgb(0, 0, 0)",
                                "borderStyle": "none",
                                "padding": {
                                    "top": 0,
                                    "right": 0,
                                    "bottom": 0,
                                    "left": 0
                                },
                                "margin": {
                                    "top": 16,
                                    "right": 0,
                                    "bottom": 0,
                                    "left": 0
                                },
                                "minWidth": null,
                                "maxWidth": null,
                                "display": "flex",
                                "position": "static",
                                "zIndex": 0,
                                "flexDirection": "row",
                                "justifyContent": "normal",
                                "alignItems": "normal",
                                "flexWrap": "wrap",
                                "flexGrow": 0,
                                "flexShrink": 1,
                                "gap": 16,
                                "boxSizing": "content-box",
                                "overflow": "visible",
                                "boxShadow": null,
                                "textShadow": null,
                                "transform": null,
                                "children": [
                                    {
                                        "type": "BUTTON",
                                        "x": 65,
                                        "y": -332.125,
                                        "width": 130.875,
                                        "height": 47.5,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgb(242, 242, 247)",
                                        "borderRadius": 8,
                                        "opacity": 1,
                                        "borderWidth": 0,
                                        "borderColor": "rgb(29, 29, 31)",
                                        "borderStyle": "none",
                                        "padding": {
                                            "top": 12,
                                            "right": 24,
                                            "bottom": 12,
                                            "left": 24
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "block",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "nowrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 0,
                                        "boxSizing": "border-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [],
                                        "text": "Secondary",
                                        "color": "rgb(29, 29, 31)",
                                        "fontSize": 16,
                                        "fontFamily": "Inter, sans-serif",
                                        "fontWeight": "500",
                                        "fontStyle": "normal",
                                        "textAlign": "center",
                                        "lineHeight": "normal",
                                        "letterSpacing": 0,
                                        "textDecoration": "none",
                                        "textTransform": "none"
                                    },
                                    {
                                        "type": "BUTTON",
                                        "x": 211.875,
                                        "y": -332.125,
                                        "width": 103.7578125,
                                        "height": 47.5,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgb(255, 59, 48)",
                                        "borderRadius": 8,
                                        "opacity": 1,
                                        "borderWidth": 0,
                                        "borderColor": "rgb(255, 255, 255)",
                                        "borderStyle": "none",
                                        "padding": {
                                            "top": 12,
                                            "right": 24,
                                            "bottom": 12,
                                            "left": 24
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "block",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "nowrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 0,
                                        "boxSizing": "border-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [],
                                        "text": "Danger",
                                        "color": "rgb(255, 255, 255)",
                                        "fontSize": 16,
                                        "fontFamily": "Inter, sans-serif",
                                        "fontWeight": "500",
                                        "fontStyle": "normal",
                                        "textAlign": "center",
                                        "lineHeight": "normal",
                                        "letterSpacing": 0,
                                        "textDecoration": "none",
                                        "textTransform": "none"
                                    },
                                    {
                                        "type": "BUTTON",
                                        "x": 331.6328125,
                                        "y": -332.125,
                                        "width": 106.4296875,
                                        "height": 47.5,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgba(0, 0, 0, 0)",
                                        "borderRadius": 8,
                                        "opacity": 1,
                                        "borderWidth": 2,
                                        "borderColor": "rgb(0, 122, 255)",
                                        "borderStyle": "solid",
                                        "padding": {
                                            "top": 12,
                                            "right": 24,
                                            "bottom": 12,
                                            "left": 24
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "block",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "nowrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 0,
                                        "boxSizing": "border-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [],
                                        "text": "Outline",
                                        "color": "rgb(0, 122, 255)",
                                        "fontSize": 16,
                                        "fontFamily": "Inter, sans-serif",
                                        "fontWeight": "500",
                                        "fontStyle": "normal",
                                        "textAlign": "center",
                                        "lineHeight": "normal",
                                        "letterSpacing": 0,
                                        "textDecoration": "none",
                                        "textTransform": "none"
                                    },
                                    {
                                        "type": "BUTTON",
                                        "x": 454.0625,
                                        "y": -332.125,
                                        "width": 114.5,
                                        "height": 47.5,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgb(0, 122, 255)",
                                        "borderRadius": 8,
                                        "opacity": 0.6,
                                        "borderWidth": 0,
                                        "borderColor": "rgb(255, 255, 255)",
                                        "borderStyle": "none",
                                        "padding": {
                                            "top": 12,
                                            "right": 24,
                                            "bottom": 12,
                                            "left": 24
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "block",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "nowrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 0,
                                        "boxSizing": "border-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [],
                                        "text": "Disabled",
                                        "color": "rgb(255, 255, 255)",
                                        "fontSize": 16,
                                        "fontFamily": "Inter, sans-serif",
                                        "fontWeight": "500",
                                        "fontStyle": "normal",
                                        "textAlign": "center",
                                        "lineHeight": "normal",
                                        "letterSpacing": 0,
                                        "textDecoration": "none",
                                        "textTransform": "none"
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        "type": "DIV",
                        "x": 40,
                        "y": -211.625,
                        "width": 1127,
                        "height": 1666.09375,
                        "widthCSS": "auto",
                        "heightCSS": "auto",
                        "backgroundColor": "rgba(0, 0, 0, 0)",
                        "borderRadius": 0,
                        "opacity": 1,
                        "borderWidth": 0,
                        "borderColor": "rgb(0, 0, 0)",
                        "borderStyle": "none",
                        "padding": {
                            "top": 0,
                            "right": 0,
                            "bottom": 0,
                            "left": 0
                        },
                        "margin": {
                            "top": 48,
                            "right": 0,
                            "bottom": 0,
                            "left": 0
                        },
                        "minWidth": null,
                        "maxWidth": null,
                        "display": "block",
                        "position": "static",
                        "zIndex": 0,
                        "flexDirection": "row",
                        "justifyContent": "normal",
                        "alignItems": "normal",
                        "flexWrap": "nowrap",
                        "flexGrow": 0,
                        "flexShrink": 1,
                        "gap": 0,
                        "boxSizing": "content-box",
                        "overflow": "visible",
                        "boxShadow": null,
                        "textShadow": null,
                        "transform": null,
                        "children": [
                            {
                                "type": "DIV",
                                "x": 40,
                                "y": -211.625,
                                "width": 1127,
                                "height": 1666.09375,
                                "widthCSS": "auto",
                                "heightCSS": "auto",
                                "backgroundColor": "rgb(248, 249, 250)",
                                "borderRadius": 0,
                                "opacity": 1,
                                "borderWidth": 0,
                                "borderColor": "rgb(0, 0, 0)",
                                "borderStyle": "none",
                                "padding": {
                                    "top": 32,
                                    "right": 32,
                                    "bottom": 32,
                                    "left": 32
                                },
                                "margin": {
                                    "top": 0,
                                    "right": 0,
                                    "bottom": 0,
                                    "left": 0
                                },
                                "minWidth": null,
                                "maxWidth": null,
                                "display": "block",
                                "position": "static",
                                "zIndex": 0,
                                "flexDirection": "row",
                                "justifyContent": "normal",
                                "alignItems": "normal",
                                "flexWrap": "nowrap",
                                "flexGrow": 0,
                                "flexShrink": 1,
                                "gap": 0,
                                "boxSizing": "content-box",
                                "overflow": "visible",
                                "boxShadow": null,
                                "textShadow": null,
                                "transform": null,
                                "children": [
                                    {
                                        "type": "SECTION",
                                        "x": 72,
                                        "y": -179.625,
                                        "width": 1063,
                                        "height": 185.59375,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgba(0, 0, 0, 0)",
                                        "borderRadius": 0,
                                        "opacity": 1,
                                        "borderWidth": 0,
                                        "borderColor": "rgb(0, 0, 0)",
                                        "borderStyle": "none",
                                        "padding": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 48,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "block",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "nowrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 0,
                                        "boxSizing": "content-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [
                                            {
                                                "type": "H1",
                                                "x": 72,
                                                "y": -179.625,
                                                "width": 1063,
                                                "height": 48,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgba(0, 0, 0, 0)",
                                                "borderRadius": 0,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(26, 26, 26)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 16,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [],
                                                "text": "Heading 1 - Font Weight 700",
                                                "color": "rgb(26, 26, 26)",
                                                "fontSize": 40,
                                                "fontFamily": "Inter, sans-serif",
                                                "fontWeight": "700",
                                                "fontStyle": "normal",
                                                "textAlign": "start",
                                                "lineHeight": "48px",
                                                "letterSpacing": -0.5,
                                                "textDecoration": "none",
                                                "textTransform": "none"
                                            },
                                            {
                                                "type": "H2",
                                                "x": 72,
                                                "y": -115.625,
                                                "width": 1063,
                                                "height": 41.59375,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgba(0, 0, 0, 0)",
                                                "borderRadius": 0,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(51, 51, 51)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 16,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [],
                                                "text": "Heading 2 - Font Weight 600",
                                                "color": "rgb(51, 51, 51)",
                                                "fontSize": 32,
                                                "fontFamily": "Inter, sans-serif",
                                                "fontWeight": "600",
                                                "fontStyle": "normal",
                                                "textAlign": "start",
                                                "lineHeight": "41.6px",
                                                "letterSpacing": 0,
                                                "textDecoration": "none",
                                                "textTransform": "none"
                                            },
                                            {
                                                "type": "P",
                                                "x": 72,
                                                "y": -58.03125,
                                                "width": 1063,
                                                "height": 24,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgba(0, 0, 0, 0)",
                                                "borderRadius": 0,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(102, 102, 102)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 16,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [],
                                                "text": "Paragraph text with line-height 1.5 and letter-spacing 0.5px",
                                                "color": "rgb(102, 102, 102)",
                                                "fontSize": 16,
                                                "fontFamily": "Inter, sans-serif",
                                                "fontWeight": "400",
                                                "fontStyle": "normal",
                                                "textAlign": "start",
                                                "lineHeight": "24px",
                                                "letterSpacing": 0.5,
                                                "textDecoration": "none",
                                                "textTransform": "none"
                                            },
                                            {
                                                "type": "P",
                                                "x": 72,
                                                "y": -18.03125,
                                                "width": 1063,
                                                "height": 24,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgba(0, 0, 0, 0)",
                                                "borderRadius": 0,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(102, 102, 102)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 16,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [],
                                                "text": "Text with underline decoration",
                                                "color": "rgb(102, 102, 102)",
                                                "fontSize": 16,
                                                "fontFamily": "Inter, sans-serif",
                                                "fontWeight": "400",
                                                "fontStyle": "normal",
                                                "textAlign": "start",
                                                "lineHeight": "24px",
                                                "letterSpacing": 0.5,
                                                "textDecoration": "underline rgb(0, 122, 255)",
                                                "textTransform": "none"
                                            }
                                        ]
                                    },
                                    {
                                        "type": "SECTION",
                                        "x": 72,
                                        "y": 53.96875,
                                        "width": 1063,
                                        "height": 250.5,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgba(0, 0, 0, 0)",
                                        "borderRadius": 0,
                                        "opacity": 1,
                                        "borderWidth": 0,
                                        "borderColor": "rgb(0, 0, 0)",
                                        "borderStyle": "none",
                                        "padding": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 48,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "block",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "nowrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 0,
                                        "boxSizing": "content-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [
                                            {
                                                "type": "DIV",
                                                "x": 72,
                                                "y": 53.96875,
                                                "width": 1063,
                                                "height": 83.5,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgb(255, 255, 255)",
                                                "borderRadius": 8,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(0, 0, 0)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 16,
                                                    "right": 16,
                                                    "bottom": 16,
                                                    "left": 16
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 16,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "flex",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "space-between",
                                                "alignItems": "center",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 16,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [
                                                    {
                                                        "type": "DIV",
                                                        "x": 88,
                                                        "y": 69.96875,
                                                        "width": 333,
                                                        "height": 51.5,
                                                        "widthCSS": "auto",
                                                        "heightCSS": "auto",
                                                        "backgroundColor": "rgb(227, 242, 253)",
                                                        "borderRadius": 4,
                                                        "opacity": 1,
                                                        "borderWidth": 0,
                                                        "borderColor": "rgb(0, 0, 0)",
                                                        "borderStyle": "none",
                                                        "padding": {
                                                            "top": 16,
                                                            "right": 16,
                                                            "bottom": 16,
                                                            "left": 16
                                                        },
                                                        "margin": {
                                                            "top": 0,
                                                            "right": 0,
                                                            "bottom": 0,
                                                            "left": 0
                                                        },
                                                        "minWidth": null,
                                                        "maxWidth": null,
                                                        "display": "block",
                                                        "position": "static",
                                                        "zIndex": 0,
                                                        "flexDirection": "row",
                                                        "justifyContent": "normal",
                                                        "alignItems": "normal",
                                                        "flexWrap": "nowrap",
                                                        "flexGrow": 1,
                                                        "flexShrink": 1,
                                                        "gap": 0,
                                                        "boxSizing": "content-box",
                                                        "overflow": "visible",
                                                        "boxShadow": null,
                                                        "textShadow": null,
                                                        "transform": null,
                                                        "children": [],
                                                        "text": "Flex Item 1",
                                                        "color": "rgb(0, 0, 0)",
                                                        "fontSize": 16,
                                                        "fontFamily": "Inter, sans-serif",
                                                        "fontWeight": "400",
                                                        "fontStyle": "normal",
                                                        "textAlign": "center",
                                                        "lineHeight": "normal",
                                                        "letterSpacing": 0,
                                                        "textDecoration": "none",
                                                        "textTransform": "none"
                                                    },
                                                    {
                                                        "type": "DIV",
                                                        "x": 437,
                                                        "y": 69.96875,
                                                        "width": 333,
                                                        "height": 51.5,
                                                        "widthCSS": "auto",
                                                        "heightCSS": "auto",
                                                        "backgroundColor": "rgb(227, 242, 253)",
                                                        "borderRadius": 4,
                                                        "opacity": 1,
                                                        "borderWidth": 0,
                                                        "borderColor": "rgb(0, 0, 0)",
                                                        "borderStyle": "none",
                                                        "padding": {
                                                            "top": 16,
                                                            "right": 16,
                                                            "bottom": 16,
                                                            "left": 16
                                                        },
                                                        "margin": {
                                                            "top": 0,
                                                            "right": 0,
                                                            "bottom": 0,
                                                            "left": 0
                                                        },
                                                        "minWidth": null,
                                                        "maxWidth": null,
                                                        "display": "block",
                                                        "position": "static",
                                                        "zIndex": 0,
                                                        "flexDirection": "row",
                                                        "justifyContent": "normal",
                                                        "alignItems": "normal",
                                                        "flexWrap": "nowrap",
                                                        "flexGrow": 1,
                                                        "flexShrink": 1,
                                                        "gap": 0,
                                                        "boxSizing": "content-box",
                                                        "overflow": "visible",
                                                        "boxShadow": null,
                                                        "textShadow": null,
                                                        "transform": null,
                                                        "children": [],
                                                        "text": "Flex Item 2",
                                                        "color": "rgb(0, 0, 0)",
                                                        "fontSize": 16,
                                                        "fontFamily": "Inter, sans-serif",
                                                        "fontWeight": "400",
                                                        "fontStyle": "normal",
                                                        "textAlign": "center",
                                                        "lineHeight": "normal",
                                                        "letterSpacing": 0,
                                                        "textDecoration": "none",
                                                        "textTransform": "none"
                                                    },
                                                    {
                                                        "type": "DIV",
                                                        "x": 786,
                                                        "y": 69.96875,
                                                        "width": 333,
                                                        "height": 51.5,
                                                        "widthCSS": "auto",
                                                        "heightCSS": "auto",
                                                        "backgroundColor": "rgb(227, 242, 253)",
                                                        "borderRadius": 4,
                                                        "opacity": 1,
                                                        "borderWidth": 0,
                                                        "borderColor": "rgb(0, 0, 0)",
                                                        "borderStyle": "none",
                                                        "padding": {
                                                            "top": 16,
                                                            "right": 16,
                                                            "bottom": 16,
                                                            "left": 16
                                                        },
                                                        "margin": {
                                                            "top": 0,
                                                            "right": 0,
                                                            "bottom": 0,
                                                            "left": 0
                                                        },
                                                        "minWidth": null,
                                                        "maxWidth": null,
                                                        "display": "block",
                                                        "position": "static",
                                                        "zIndex": 0,
                                                        "flexDirection": "row",
                                                        "justifyContent": "normal",
                                                        "alignItems": "normal",
                                                        "flexWrap": "nowrap",
                                                        "flexGrow": 1,
                                                        "flexShrink": 1,
                                                        "gap": 0,
                                                        "boxSizing": "content-box",
                                                        "overflow": "visible",
                                                        "boxShadow": null,
                                                        "textShadow": null,
                                                        "transform": null,
                                                        "children": [],
                                                        "text": "Flex Item 3",
                                                        "color": "rgb(0, 0, 0)",
                                                        "fontSize": 16,
                                                        "fontFamily": "Inter, sans-serif",
                                                        "fontWeight": "400",
                                                        "fontStyle": "normal",
                                                        "textAlign": "center",
                                                        "lineHeight": "normal",
                                                        "letterSpacing": 0,
                                                        "textDecoration": "none",
                                                        "textTransform": "none"
                                                    }
                                                ]
                                            },
                                            {
                                                "type": "DIV",
                                                "x": 72,
                                                "y": 153.46875,
                                                "width": 1063,
                                                "height": 151,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgb(255, 255, 255)",
                                                "borderRadius": 8,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(0, 0, 0)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 16,
                                                    "right": 16,
                                                    "bottom": 16,
                                                    "left": 16
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 16,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "flex",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "column",
                                                "justifyContent": "normal",
                                                "alignItems": "stretch",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 16,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [
                                                    {
                                                        "type": "DIV",
                                                        "x": 88,
                                                        "y": 169.46875,
                                                        "width": 1031,
                                                        "height": 51.5,
                                                        "widthCSS": "auto",
                                                        "heightCSS": "auto",
                                                        "backgroundColor": "rgb(227, 242, 253)",
                                                        "borderRadius": 4,
                                                        "opacity": 1,
                                                        "borderWidth": 0,
                                                        "borderColor": "rgb(0, 0, 0)",
                                                        "borderStyle": "none",
                                                        "padding": {
                                                            "top": 16,
                                                            "right": 16,
                                                            "bottom": 16,
                                                            "left": 16
                                                        },
                                                        "margin": {
                                                            "top": 0,
                                                            "right": 0,
                                                            "bottom": 0,
                                                            "left": 0
                                                        },
                                                        "minWidth": null,
                                                        "maxWidth": null,
                                                        "display": "block",
                                                        "position": "static",
                                                        "zIndex": 0,
                                                        "flexDirection": "row",
                                                        "justifyContent": "normal",
                                                        "alignItems": "normal",
                                                        "flexWrap": "nowrap",
                                                        "flexGrow": 1,
                                                        "flexShrink": 1,
                                                        "gap": 0,
                                                        "boxSizing": "content-box",
                                                        "overflow": "visible",
                                                        "boxShadow": null,
                                                        "textShadow": null,
                                                        "transform": null,
                                                        "children": [],
                                                        "text": "Vertical Item 1",
                                                        "color": "rgb(0, 0, 0)",
                                                        "fontSize": 16,
                                                        "fontFamily": "Inter, sans-serif",
                                                        "fontWeight": "400",
                                                        "fontStyle": "normal",
                                                        "textAlign": "center",
                                                        "lineHeight": "normal",
                                                        "letterSpacing": 0,
                                                        "textDecoration": "none",
                                                        "textTransform": "none"
                                                    },
                                                    {
                                                        "type": "DIV",
                                                        "x": 88,
                                                        "y": 236.96875,
                                                        "width": 1031,
                                                        "height": 51.5,
                                                        "widthCSS": "auto",
                                                        "heightCSS": "auto",
                                                        "backgroundColor": "rgb(227, 242, 253)",
                                                        "borderRadius": 4,
                                                        "opacity": 1,
                                                        "borderWidth": 0,
                                                        "borderColor": "rgb(0, 0, 0)",
                                                        "borderStyle": "none",
                                                        "padding": {
                                                            "top": 16,
                                                            "right": 16,
                                                            "bottom": 16,
                                                            "left": 16
                                                        },
                                                        "margin": {
                                                            "top": 0,
                                                            "right": 0,
                                                            "bottom": 0,
                                                            "left": 0
                                                        },
                                                        "minWidth": null,
                                                        "maxWidth": null,
                                                        "display": "block",
                                                        "position": "static",
                                                        "zIndex": 0,
                                                        "flexDirection": "row",
                                                        "justifyContent": "normal",
                                                        "alignItems": "normal",
                                                        "flexWrap": "nowrap",
                                                        "flexGrow": 1,
                                                        "flexShrink": 1,
                                                        "gap": 0,
                                                        "boxSizing": "content-box",
                                                        "overflow": "visible",
                                                        "boxShadow": null,
                                                        "textShadow": null,
                                                        "transform": null,
                                                        "children": [],
                                                        "text": "Vertical Item 2",
                                                        "color": "rgb(0, 0, 0)",
                                                        "fontSize": 16,
                                                        "fontFamily": "Inter, sans-serif",
                                                        "fontWeight": "400",
                                                        "fontStyle": "normal",
                                                        "textAlign": "center",
                                                        "lineHeight": "normal",
                                                        "letterSpacing": 0,
                                                        "textDecoration": "none",
                                                        "textTransform": "none"
                                                    }
                                                ]
                                            }
                                        ]
                                    },
                                    {
                                        "type": "SECTION",
                                        "x": 72,
                                        "y": 352.46875,
                                        "width": 1063,
                                        "height": 55.5,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgba(0, 0, 0, 0)",
                                        "borderRadius": 0,
                                        "opacity": 1,
                                        "borderWidth": 0,
                                        "borderColor": "rgb(0, 0, 0)",
                                        "borderStyle": "none",
                                        "padding": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 48,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "flex",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "wrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 16,
                                        "boxSizing": "content-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [
                                            {
                                                "type": "DIV",
                                                "x": 72,
                                                "y": 352.46875,
                                                "width": 128.875,
                                                "height": 55.5,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgb(255, 255, 255)",
                                                "borderRadius": 8,
                                                "opacity": 1,
                                                "borderWidth": 2,
                                                "borderColor": "rgb(0, 122, 255)",
                                                "borderStyle": "solid",
                                                "padding": {
                                                    "top": 16,
                                                    "right": 16,
                                                    "bottom": 16,
                                                    "left": 16
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [],
                                                "text": "Solid Border",
                                                "color": "rgb(0, 0, 0)",
                                                "fontSize": 16,
                                                "fontFamily": "Inter, sans-serif",
                                                "fontWeight": "400",
                                                "fontStyle": "normal",
                                                "textAlign": "start",
                                                "lineHeight": "normal",
                                                "letterSpacing": 0,
                                                "textDecoration": "none",
                                                "textTransform": "none"
                                            },
                                            {
                                                "type": "DIV",
                                                "x": 216.875,
                                                "y": 352.46875,
                                                "width": 149.03125,
                                                "height": 55.5,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgb(255, 255, 255)",
                                                "borderRadius": 8,
                                                "opacity": 1,
                                                "borderWidth": 2,
                                                "borderColor": "rgb(255, 59, 48)",
                                                "borderStyle": "dashed",
                                                "padding": {
                                                    "top": 16,
                                                    "right": 16,
                                                    "bottom": 16,
                                                    "left": 16
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [],
                                                "text": "Dashed Border",
                                                "color": "rgb(0, 0, 0)",
                                                "fontSize": 16,
                                                "fontFamily": "Inter, sans-serif",
                                                "fontWeight": "400",
                                                "fontStyle": "normal",
                                                "textAlign": "start",
                                                "lineHeight": "normal",
                                                "letterSpacing": 0,
                                                "textDecoration": "none",
                                                "textTransform": "none"
                                            },
                                            {
                                                "type": "DIV",
                                                "x": 381.90625,
                                                "y": 352.46875,
                                                "width": 125.84375,
                                                "height": 55.5,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgb(255, 255, 255)",
                                                "borderRadius": 8,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(0, 0, 0)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 16,
                                                    "right": 16,
                                                    "bottom": 16,
                                                    "left": 16
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": "rgba(0, 0, 0, 0.15) 0px 4px 12px 0px",
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [],
                                                "text": "Box Shadow",
                                                "color": "rgb(0, 0, 0)",
                                                "fontSize": 16,
                                                "fontFamily": "Inter, sans-serif",
                                                "fontWeight": "400",
                                                "fontStyle": "normal",
                                                "textAlign": "start",
                                                "lineHeight": "normal",
                                                "letterSpacing": 0,
                                                "textDecoration": "none",
                                                "textTransform": "none"
                                            },
                                            {
                                                "type": "DIV",
                                                "x": 523.75,
                                                "y": 352.46875,
                                                "width": 165.984375,
                                                "height": 55.5,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgb(255, 255, 255)",
                                                "borderRadius": 8,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(0, 0, 0)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 16,
                                                    "right": 16,
                                                    "bottom": 16,
                                                    "left": 16
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": "rgba(0, 0, 0, 0.1) 0px 2px 4px 0px, rgba(0, 0, 0, 0.1) 0px 8px 16px 0px",
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [],
                                                "text": "Multiple Shadows",
                                                "color": "rgb(0, 0, 0)",
                                                "fontSize": 16,
                                                "fontFamily": "Inter, sans-serif",
                                                "fontWeight": "400",
                                                "fontStyle": "normal",
                                                "textAlign": "start",
                                                "lineHeight": "normal",
                                                "letterSpacing": 0,
                                                "textDecoration": "none",
                                                "textTransform": "none"
                                            }
                                        ]
                                    },
                                    {
                                        "type": "SECTION",
                                        "x": 72,
                                        "y": 455.96875,
                                        "width": 1063,
                                        "height": 182,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgba(0, 0, 0, 0)",
                                        "borderRadius": 0,
                                        "opacity": 1,
                                        "borderWidth": 0,
                                        "borderColor": "rgb(0, 0, 0)",
                                        "borderStyle": "none",
                                        "padding": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 48,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "block",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "nowrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 0,
                                        "boxSizing": "content-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [
                                            {
                                                "type": "DIV",
                                                "x": 72,
                                                "y": 455.96875,
                                                "width": 1063,
                                                "height": 182,
                                                "widthCSS": "auto",
                                                "heightCSS": "150px",
                                                "backgroundColor": "rgb(240, 240, 240)",
                                                "borderRadius": 8,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(0, 0, 0)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 16,
                                                    "right": 16,
                                                    "bottom": 16,
                                                    "left": 16
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "relative",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [
                                                    {
                                                        "type": "DIV",
                                                        "x": 967.6796875,
                                                        "y": 475.96875,
                                                        "width": 147.3203125,
                                                        "height": 35.5,
                                                        "widthCSS": "auto",
                                                        "heightCSS": "auto",
                                                        "backgroundColor": "rgb(0, 122, 255)",
                                                        "borderRadius": 4,
                                                        "opacity": 1,
                                                        "borderWidth": 0,
                                                        "borderColor": "rgb(255, 255, 255)",
                                                        "borderStyle": "none",
                                                        "padding": {
                                                            "top": 8,
                                                            "right": 8,
                                                            "bottom": 8,
                                                            "left": 8
                                                        },
                                                        "margin": {
                                                            "top": 0,
                                                            "right": 0,
                                                            "bottom": 0,
                                                            "left": 0
                                                        },
                                                        "minWidth": null,
                                                        "maxWidth": null,
                                                        "display": "block",
                                                        "position": "absolute",
                                                        "zIndex": 10,
                                                        "flexDirection": "row",
                                                        "justifyContent": "normal",
                                                        "alignItems": "normal",
                                                        "flexWrap": "nowrap",
                                                        "flexGrow": 0,
                                                        "flexShrink": 1,
                                                        "gap": 0,
                                                        "boxSizing": "content-box",
                                                        "overflow": "visible",
                                                        "boxShadow": null,
                                                        "textShadow": null,
                                                        "transform": null,
                                                        "children": [],
                                                        "text": "Absolute Position",
                                                        "color": "rgb(255, 255, 255)",
                                                        "fontSize": 16,
                                                        "fontFamily": "Inter, sans-serif",
                                                        "fontWeight": "400",
                                                        "fontStyle": "normal",
                                                        "textAlign": "start",
                                                        "lineHeight": "normal",
                                                        "letterSpacing": 0,
                                                        "textDecoration": "none",
                                                        "textTransform": "none"
                                                    },
                                                    {
                                                        "type": "DIV",
                                                        "x": 88,
                                                        "y": 471.96875,
                                                        "width": 140.0703125,
                                                        "height": 35.5,
                                                        "widthCSS": "fit-content",
                                                        "heightCSS": "auto",
                                                        "backgroundColor": "rgb(52, 199, 89)",
                                                        "borderRadius": 4,
                                                        "opacity": 1,
                                                        "borderWidth": 0,
                                                        "borderColor": "rgb(255, 255, 255)",
                                                        "borderStyle": "none",
                                                        "padding": {
                                                            "top": 8,
                                                            "right": 8,
                                                            "bottom": 8,
                                                            "left": 8
                                                        },
                                                        "margin": {
                                                            "top": 0,
                                                            "right": 0,
                                                            "bottom": 0,
                                                            "left": 0
                                                        },
                                                        "minWidth": null,
                                                        "maxWidth": null,
                                                        "display": "block",
                                                        "position": "relative",
                                                        "zIndex": 0,
                                                        "flexDirection": "row",
                                                        "justifyContent": "normal",
                                                        "alignItems": "normal",
                                                        "flexWrap": "nowrap",
                                                        "flexGrow": 0,
                                                        "flexShrink": 1,
                                                        "gap": 0,
                                                        "boxSizing": "content-box",
                                                        "overflow": "visible",
                                                        "boxShadow": null,
                                                        "textShadow": null,
                                                        "transform": null,
                                                        "children": [],
                                                        "text": "Relative Position",
                                                        "color": "rgb(255, 255, 255)",
                                                        "fontSize": 16,
                                                        "fontFamily": "Inter, sans-serif",
                                                        "fontWeight": "400",
                                                        "fontStyle": "normal",
                                                        "textAlign": "start",
                                                        "lineHeight": "normal",
                                                        "letterSpacing": 0,
                                                        "textDecoration": "none",
                                                        "textTransform": "none"
                                                    }
                                                ]
                                            }
                                        ]
                                    },
                                    {
                                        "type": "SECTION",
                                        "x": 72,
                                        "y": 685.96875,
                                        "width": 1063,
                                        "height": 330.5,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgba(0, 0, 0, 0)",
                                        "borderRadius": 0,
                                        "opacity": 1,
                                        "borderWidth": 0,
                                        "borderColor": "rgb(0, 0, 0)",
                                        "borderStyle": "none",
                                        "padding": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 48,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "block",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "nowrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 0,
                                        "boxSizing": "content-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [
                                            {
                                                "type": "DIV",
                                                "x": 88,
                                                "y": 685.96875,
                                                "width": 1031,
                                                "height": 51.5,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgb(255, 149, 0)",
                                                "borderRadius": 8,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(255, 255, 255)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 16,
                                                    "right": 16,
                                                    "bottom": 16,
                                                    "left": 16
                                                },
                                                "margin": {
                                                    "top": 32,
                                                    "right": 16,
                                                    "bottom": 32,
                                                    "left": 16
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [],
                                                "text": "Margin Test",
                                                "color": "rgb(255, 255, 255)",
                                                "fontSize": 16,
                                                "fontFamily": "Inter, sans-serif",
                                                "fontWeight": "400",
                                                "fontStyle": "normal",
                                                "textAlign": "start",
                                                "lineHeight": "normal",
                                                "letterSpacing": 0,
                                                "textDecoration": "none",
                                                "textTransform": "none"
                                            },
                                            {
                                                "type": "DIV",
                                                "x": 72,
                                                "y": 769.46875,
                                                "width": 1063,
                                                "height": 83.5,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgb(175, 82, 222)",
                                                "borderRadius": 8,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(255, 255, 255)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 32,
                                                    "right": 48,
                                                    "bottom": 32,
                                                    "left": 48
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 16,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [],
                                                "text": "Padding Test",
                                                "color": "rgb(255, 255, 255)",
                                                "fontSize": 16,
                                                "fontFamily": "Inter, sans-serif",
                                                "fontWeight": "400",
                                                "fontStyle": "normal",
                                                "textAlign": "start",
                                                "lineHeight": "normal",
                                                "letterSpacing": 0,
                                                "textDecoration": "none",
                                                "textTransform": "none"
                                            },
                                            {
                                                "type": "DIV",
                                                "x": 72,
                                                "y": 868.96875,
                                                "width": 1063,
                                                "height": 147.5,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgb(224, 224, 224)",
                                                "borderRadius": 8,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(0, 0, 0)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 32,
                                                    "right": 32,
                                                    "bottom": 32,
                                                    "left": 32
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [
                                                    {
                                                        "type": "DIV",
                                                        "x": 120,
                                                        "y": 916.96875,
                                                        "width": 967,
                                                        "height": 51.5,
                                                        "widthCSS": "auto",
                                                        "heightCSS": "auto",
                                                        "backgroundColor": "rgb(0, 122, 255)",
                                                        "borderRadius": 4,
                                                        "opacity": 1,
                                                        "borderWidth": 0,
                                                        "borderColor": "rgb(255, 255, 255)",
                                                        "borderStyle": "none",
                                                        "padding": {
                                                            "top": 16,
                                                            "right": 16,
                                                            "bottom": 16,
                                                            "left": 16
                                                        },
                                                        "margin": {
                                                            "top": 16,
                                                            "right": 16,
                                                            "bottom": 16,
                                                            "left": 16
                                                        },
                                                        "minWidth": null,
                                                        "maxWidth": null,
                                                        "display": "block",
                                                        "position": "static",
                                                        "zIndex": 0,
                                                        "flexDirection": "row",
                                                        "justifyContent": "normal",
                                                        "alignItems": "normal",
                                                        "flexWrap": "nowrap",
                                                        "flexGrow": 0,
                                                        "flexShrink": 1,
                                                        "gap": 0,
                                                        "boxSizing": "content-box",
                                                        "overflow": "visible",
                                                        "boxShadow": null,
                                                        "textShadow": null,
                                                        "transform": null,
                                                        "children": [],
                                                        "text": "Nested Spacing",
                                                        "color": "rgb(255, 255, 255)",
                                                        "fontSize": 16,
                                                        "fontFamily": "Inter, sans-serif",
                                                        "fontWeight": "400",
                                                        "fontStyle": "normal",
                                                        "textAlign": "start",
                                                        "lineHeight": "normal",
                                                        "letterSpacing": 0,
                                                        "textDecoration": "none",
                                                        "textTransform": "none"
                                                    }
                                                ]
                                            }
                                        ]
                                    },
                                    {
                                        "type": "SECTION",
                                        "x": 72,
                                        "y": 1064.46875,
                                        "width": 1063,
                                        "height": 83.5,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgba(0, 0, 0, 0)",
                                        "borderRadius": 0,
                                        "opacity": 1,
                                        "borderWidth": 0,
                                        "borderColor": "rgb(0, 0, 0)",
                                        "borderStyle": "none",
                                        "padding": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 48,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "flex",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "nowrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 16,
                                        "boxSizing": "content-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [
                                            {
                                                "type": "DIV",
                                                "x": 72,
                                                "y": 1064.46875,
                                                "width": 523.5,
                                                "height": 83.5,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgba(0, 0, 0, 0)",
                                                "borderRadius": 8,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(255, 255, 255)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 32,
                                                    "right": 32,
                                                    "bottom": 32,
                                                    "left": 32
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 1,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [],
                                                "text": "Gradient Background",
                                                "color": "rgb(255, 255, 255)",
                                                "fontSize": 16,
                                                "fontFamily": "Inter, sans-serif",
                                                "fontWeight": "400",
                                                "fontStyle": "normal",
                                                "textAlign": "start",
                                                "lineHeight": "normal",
                                                "letterSpacing": 0,
                                                "textDecoration": "none",
                                                "textTransform": "none"
                                            },
                                            {
                                                "type": "DIV",
                                                "x": 611.5,
                                                "y": 1064.46875,
                                                "width": 523.5,
                                                "height": 83.5,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgb(255, 59, 48)",
                                                "borderRadius": 8,
                                                "opacity": 0.7,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(255, 255, 255)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 32,
                                                    "right": 32,
                                                    "bottom": 32,
                                                    "left": 32
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "block",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 1,
                                                "flexShrink": 1,
                                                "gap": 0,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [],
                                                "text": "Opacity 0.7",
                                                "color": "rgb(255, 255, 255)",
                                                "fontSize": 16,
                                                "fontFamily": "Inter, sans-serif",
                                                "fontWeight": "400",
                                                "fontStyle": "normal",
                                                "textAlign": "start",
                                                "lineHeight": "normal",
                                                "letterSpacing": 0,
                                                "textDecoration": "none",
                                                "textTransform": "none"
                                            }
                                        ]
                                    },
                                    {
                                        "type": "SECTION",
                                        "x": 72,
                                        "y": 1195.96875,
                                        "width": 1063,
                                        "height": 178.5,
                                        "widthCSS": "auto",
                                        "heightCSS": "auto",
                                        "backgroundColor": "rgba(0, 0, 0, 0)",
                                        "borderRadius": 0,
                                        "opacity": 1,
                                        "borderWidth": 0,
                                        "borderColor": "rgb(0, 0, 0)",
                                        "borderStyle": "none",
                                        "padding": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 0,
                                            "left": 0
                                        },
                                        "margin": {
                                            "top": 0,
                                            "right": 0,
                                            "bottom": 48,
                                            "left": 0
                                        },
                                        "minWidth": null,
                                        "maxWidth": null,
                                        "display": "block",
                                        "position": "static",
                                        "zIndex": 0,
                                        "flexDirection": "row",
                                        "justifyContent": "normal",
                                        "alignItems": "normal",
                                        "flexWrap": "nowrap",
                                        "flexGrow": 0,
                                        "flexShrink": 1,
                                        "gap": 0,
                                        "boxSizing": "content-box",
                                        "overflow": "visible",
                                        "boxShadow": null,
                                        "textShadow": null,
                                        "transform": null,
                                        "children": [
                                            {
                                                "type": "DIV",
                                                "x": 72,
                                                "y": 1195.96875,
                                                "width": 1063,
                                                "height": 178.5,
                                                "widthCSS": "auto",
                                                "heightCSS": "auto",
                                                "backgroundColor": "rgba(0, 0, 0, 0)",
                                                "borderRadius": 0,
                                                "opacity": 1,
                                                "borderWidth": 0,
                                                "borderColor": "rgb(0, 0, 0)",
                                                "borderStyle": "none",
                                                "padding": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "margin": {
                                                    "top": 0,
                                                    "right": 0,
                                                    "bottom": 0,
                                                    "left": 0
                                                },
                                                "minWidth": null,
                                                "maxWidth": null,
                                                "display": "grid",
                                                "position": "static",
                                                "zIndex": 0,
                                                "flexDirection": "row",
                                                "justifyContent": "normal",
                                                "alignItems": "normal",
                                                "flexWrap": "nowrap",
                                                "flexGrow": 0,
                                                "flexShrink": 1,
                                                "gap": 32,
                                                "boxSizing": "content-box",
                                                "overflow": "visible",
                                                "boxShadow": null,
                                                "textShadow": null,
                                                "transform": null,
                                                "children": [
                                                    {
                                                        "type": "DIV",
                                                        "x": 72,
                                                        "y": 1195.96875,
                                                        "width": 515.5,
                                                        "height": 178.5,
                                                        "widthCSS": "auto",
                                                        "heightCSS": "auto",
                                                        "backgroundColor": "rgb(255, 255, 255)",
                                                        "borderRadius": 12,
                                                        "opacity": 1,
                                                        "borderWidth": 1,
                                                        "borderColor": "rgb(224, 224, 224)",
                                                        "borderStyle": "solid",
                                                        "padding": {
                                                            "top": 24,
                                                            "right": 24,
                                                            "bottom": 24,
                                                            "left": 24
                                                        },
                                                        "margin": {
                                                            "top": 0,
                                                            "right": 0,
                                                            "bottom": 0,
                                                            "left": 0
                                                        },
                                                        "minWidth": null,
                                                        "maxWidth": null,
                                                        "display": "block",
                                                        "position": "static",
                                                        "zIndex": 0,
                                                        "flexDirection": "row",
                                                        "justifyContent": "normal",
                                                        "alignItems": "normal",
                                                        "flexWrap": "nowrap",
                                                        "flexGrow": 0,
                                                        "flexShrink": 1,
                                                        "gap": 0,
                                                        "boxSizing": "content-box",
                                                        "overflow": "visible",
                                                        "boxShadow": "rgba(0, 0, 0, 0.1) 0px 2px 8px 0px",
                                                        "textShadow": null,
                                                        "transform": null,
                                                        "children": [
                                                            {
                                                                "type": "H3",
                                                                "x": 97,
                                                                "y": 1220.96875,
                                                                "width": 465.5,
                                                                "height": 24.5,
                                                                "widthCSS": "auto",
                                                                "heightCSS": "auto",
                                                                "backgroundColor": "rgba(0, 0, 0, 0)",
                                                                "borderRadius": 0,
                                                                "opacity": 1,
                                                                "borderWidth": 0,
                                                                "borderColor": "rgb(26, 26, 26)",
                                                                "borderStyle": "none",
                                                                "padding": {
                                                                    "top": 0,
                                                                    "right": 0,
                                                                    "bottom": 0,
                                                                    "left": 0
                                                                },
                                                                "margin": {
                                                                    "top": 0,
                                                                    "right": 0,
                                                                    "bottom": 16,
                                                                    "left": 0
                                                                },
                                                                "minWidth": null,
                                                                "maxWidth": null,
                                                                "display": "block",
                                                                "position": "static",
                                                                "zIndex": 0,
                                                                "flexDirection": "row",
                                                                "justifyContent": "normal",
                                                                "alignItems": "normal",
                                                                "flexWrap": "nowrap",
                                                                "flexGrow": 0,
                                                                "flexShrink": 1,
                                                                "gap": 0,
                                                                "boxSizing": "content-box",
                                                                "overflow": "visible",
                                                                "boxShadow": null,
                                                                "textShadow": null,
                                                                "transform": null,
                                                                "children": [],
                                                                "text": "Card Title",
                                                                "color": "rgb(26, 26, 26)",
                                                                "fontSize": 20,
                                                                "fontFamily": "Inter, sans-serif",
                                                                "fontWeight": "600",
                                                                "fontStyle": "normal",
                                                                "textAlign": "start",
                                                                "lineHeight": "normal",
                                                                "letterSpacing": 0,
                                                                "textDecoration": "none",
                                                                "textTransform": "none"
                                                            },
                                                            {
                                                                "type": "P",
                                                                "x": 97,
                                                                "y": 1261.46875,
                                                                "width": 465.5,
                                                                "height": 24,
                                                                "widthCSS": "auto",
                                                                "heightCSS": "auto",
                                                                "backgroundColor": "rgba(0, 0, 0, 0)",
                                                                "borderRadius": 0,
                                                                "opacity": 1,
                                                                "borderWidth": 0,
                                                                "borderColor": "rgb(102, 102, 102)",
                                                                "borderStyle": "none",
                                                                "padding": {
                                                                    "top": 0,
                                                                    "right": 0,
                                                                    "bottom": 0,
                                                                    "left": 0
                                                                },
                                                                "margin": {
                                                                    "top": 0,
                                                                    "right": 0,
                                                                    "bottom": 24,
                                                                    "left": 0
                                                                },
                                                                "minWidth": null,
                                                                "maxWidth": null,
                                                                "display": "block",
                                                                "position": "static",
                                                                "zIndex": 0,
                                                                "flexDirection": "row",
                                                                "justifyContent": "normal",
                                                                "alignItems": "normal",
                                                                "flexWrap": "nowrap",
                                                                "flexGrow": 0,
                                                                "flexShrink": 1,
                                                                "gap": 0,
                                                                "boxSizing": "content-box",
                                                                "overflow": "visible",
                                                                "boxShadow": null,
                                                                "textShadow": null,
                                                                "transform": null,
                                                                "children": [],
                                                                "text": "Card content with padding and shadow",
                                                                "color": "rgb(102, 102, 102)",
                                                                "fontSize": 16,
                                                                "fontFamily": "Inter, sans-serif",
                                                                "fontWeight": "400",
                                                                "fontStyle": "normal",
                                                                "textAlign": "start",
                                                                "lineHeight": "24px",
                                                                "letterSpacing": 0,
                                                                "textDecoration": "none",
                                                                "textTransform": "none"
                                                            },
                                                            {
                                                                "type": "BUTTON",
                                                                "x": 97,
                                                                "y": 1309.46875,
                                                                "width": 89,
                                                                "height": 40,
                                                                "widthCSS": "auto",
                                                                "heightCSS": "auto",
                                                                "backgroundColor": "rgb(0, 122, 255)",
                                                                "borderRadius": 6,
                                                                "opacity": 1,
                                                                "borderWidth": 0,
                                                                "borderColor": "rgb(255, 255, 255)",
                                                                "borderStyle": "none",
                                                                "padding": {
                                                                    "top": 12,
                                                                    "right": 24,
                                                                    "bottom": 12,
                                                                    "left": 24
                                                                },
                                                                "margin": {
                                                                    "top": 0,
                                                                    "right": 0,
                                                                    "bottom": 0,
                                                                    "left": 0
                                                                },
                                                                "minWidth": null,
                                                                "maxWidth": null,
                                                                "display": "inline-block",
                                                                "position": "static",
                                                                "zIndex": 0,
                                                                "flexDirection": "row",
                                                                "justifyContent": "normal",
                                                                "alignItems": "normal",
                                                                "flexWrap": "nowrap",
                                                                "flexGrow": 0,
                                                                "flexShrink": 1,
                                                                "gap": 0,
                                                                "boxSizing": "border-box",
                                                                "overflow": "visible",
                                                                "boxShadow": null,
                                                                "textShadow": null,
                                                                "transform": null,
                                                                "children": [],
                                                                "text": "Action",
                                                                "color": "rgb(255, 255, 255)",
                                                                "fontSize": 13.3333,
                                                                "fontFamily": "Inter, sans-serif",
                                                                "fontWeight": "500",
                                                                "fontStyle": "normal",
                                                                "textAlign": "center",
                                                                "lineHeight": "normal",
                                                                "letterSpacing": 0,
                                                                "textDecoration": "none",
                                                                "textTransform": "none"
                                                            }
                                                        ]
                                                    },
                                                    {
                                                        "type": "DIV",
                                                        "x": 619.5,
                                                        "y": 1195.96875,
                                                        "width": 515.5,
                                                        "height": 178.5,
                                                        "widthCSS": "auto",
                                                        "heightCSS": "auto",
                                                        "backgroundColor": "rgb(255, 255, 255)",
                                                        "borderRadius": 12,
                                                        "opacity": 1,
                                                        "borderWidth": 1,
                                                        "borderColor": "rgb(224, 224, 224)",
                                                        "borderStyle": "solid",
                                                        "padding": {
                                                            "top": 24,
                                                            "right": 24,
                                                            "bottom": 24,
                                                            "left": 24
                                                        },
                                                        "margin": {
                                                            "top": 0,
                                                            "right": 0,
                                                            "bottom": 0,
                                                            "left": 0
                                                        },
                                                        "minWidth": null,
                                                        "maxWidth": null,
                                                        "display": "block",
                                                        "position": "static",
                                                        "zIndex": 0,
                                                        "flexDirection": "row",
                                                        "justifyContent": "normal",
                                                        "alignItems": "normal",
                                                        "flexWrap": "nowrap",
                                                        "flexGrow": 0,
                                                        "flexShrink": 1,
                                                        "gap": 0,
                                                        "boxSizing": "content-box",
                                                        "overflow": "visible",
                                                        "boxShadow": "rgba(0, 0, 0, 0.1) 0px 2px 8px 0px",
                                                        "textShadow": null,
                                                        "transform": null,
                                                        "children": [
                                                            {
                                                                "type": "H3",
                                                                "x": 644.5,
                                                                "y": 1220.96875,
                                                                "width": 465.5,
                                                                "height": 24.5,
                                                                "widthCSS": "auto",
                                                                "heightCSS": "auto",
                                                                "backgroundColor": "rgba(0, 0, 0, 0)",
                                                                "borderRadius": 0,
                                                                "opacity": 1,
                                                                "borderWidth": 0,
                                                                "borderColor": "rgb(26, 26, 26)",
                                                                "borderStyle": "none",
                                                                "padding": {
                                                                    "top": 0,
                                                                    "right": 0,
                                                                    "bottom": 0,
                                                                    "left": 0
                                                                },
                                                                "margin": {
                                                                    "top": 0,
                                                                    "right": 0,
                                                                    "bottom": 16,
                                                                    "left": 0
                                                                },
                                                                "minWidth": null,
                                                                "maxWidth": null,
                                                                "display": "block",
                                                                "position": "static",
                                                                "zIndex": 0,
                                                                "flexDirection": "row",
                                                                "justifyContent": "normal",
                                                                "alignItems": "normal",
                                                                "flexWrap": "nowrap",
                                                                "flexGrow": 0,
                                                                "flexShrink": 1,
                                                                "gap": 0,
                                                                "boxSizing": "content-box",
                                                                "overflow": "visible",
                                                                "boxShadow": null,
                                                                "textShadow": null,
                                                                "transform": null,
                                                                "children": [],
                                                                "text": "Another Card",
                                                                "color": "rgb(26, 26, 26)",
                                                                "fontSize": 20,
                                                                "fontFamily": "Inter, sans-serif",
                                                                "fontWeight": "600",
                                                                "fontStyle": "normal",
                                                                "textAlign": "start",
                                                                "lineHeight": "normal",
                                                                "letterSpacing": 0,
                                                                "textDecoration": "none",
                                                                "textTransform": "none"
                                                            },
                                                            {
                                                                "type": "P",
                                                                "x": 644.5,
                                                                "y": 1261.46875,
                                                                "width": 465.5,
                                                                "height": 24,
                                                                "widthCSS": "auto",
                                                                "heightCSS": "auto",
                                                                "backgroundColor": "rgba(0, 0, 0, 0)",
                                                                "borderRadius": 0,
                                                                "opacity": 1,
                                                                "borderWidth": 0,
                                                                "borderColor": "rgb(102, 102, 102)",
                                                                "borderStyle": "none",
                                                                "padding": {
                                                                    "top": 0,
                                                                    "right": 0,
                                                                    "bottom": 0,
                                                                    "left": 0
                                                                },
                                                                "margin": {
                                                                    "top": 0,
                                                                    "right": 0,
                                                                    "bottom": 24,
                                                                    "left": 0
                                                                },
                                                                "minWidth": null,
                                                                "maxWidth": null,
                                                                "display": "block",
                                                                "position": "static",
                                                                "zIndex": 0,
                                                                "flexDirection": "row",
                                                                "justifyContent": "normal",
                                                                "alignItems": "normal",
                                                                "flexWrap": "nowrap",
                                                                "flexGrow": 0,
                                                                "flexShrink": 1,
                                                                "gap": 0,
                                                                "boxSizing": "content-box",
                                                                "overflow": "visible",
                                                                "boxShadow": null,
                                                                "textShadow": null,
                                                                "transform": null,
                                                                "children": [],
                                                                "text": "More content to test layout",
                                                                "color": "rgb(102, 102, 102)",
                                                                "fontSize": 16,
                                                                "fontFamily": "Inter, sans-serif",
                                                                "fontWeight": "400",
                                                                "fontStyle": "normal",
                                                                "textAlign": "start",
                                                                "lineHeight": "24px",
                                                                "letterSpacing": 0,
                                                                "textDecoration": "none",
                                                                "textTransform": "none"
                                                            },
                                                            {
                                                                "type": "BUTTON",
                                                                "x": 644.5,
                                                                "y": 1309.46875,
                                                                "width": 89,
                                                                "height": 40,
                                                                "widthCSS": "auto",
                                                                "heightCSS": "auto",
                                                                "backgroundColor": "rgb(0, 122, 255)",
                                                                "borderRadius": 6,
                                                                "opacity": 1,
                                                                "borderWidth": 0,
                                                                "borderColor": "rgb(255, 255, 255)",
                                                                "borderStyle": "none",
                                                                "padding": {
                                                                    "top": 12,
                                                                    "right": 24,
                                                                    "bottom": 12,
                                                                    "left": 24
                                                                },
                                                                "margin": {
                                                                    "top": 0,
                                                                    "right": 0,
                                                                    "bottom": 0,
                                                                    "left": 0
                                                                },
                                                                "minWidth": null,
                                                                "maxWidth": null,
                                                                "display": "inline-block",
                                                                "position": "static",
                                                                "zIndex": 0,
                                                                "flexDirection": "row",
                                                                "justifyContent": "normal",
                                                                "alignItems": "normal",
                                                                "flexWrap": "nowrap",
                                                                "flexGrow": 0,
                                                                "flexShrink": 1,
                                                                "gap": 0,
                                                                "boxSizing": "border-box",
                                                                "overflow": "visible",
                                                                "boxShadow": null,
                                                                "textShadow": null,
                                                                "transform": null,
                                                                "children": [],
                                                                "text": "Action",
                                                                "color": "rgb(255, 255, 255)",
                                                                "fontSize": 13.3333,
                                                                "fontFamily": "Inter, sans-serif",
                                                                "fontWeight": "500",
                                                                "fontStyle": "normal",
                                                                "textAlign": "center",
                                                                "lineHeight": "normal",
                                                                "letterSpacing": 0,
                                                                "textDecoration": "none",
                                                                "textTransform": "none"
                                                            }
                                                        ]
                                                    }
                                                ]
                                            }
                                        ]
                                    }
                                ]
                            }
                        ]
                    }
                ]
            }
        ]
    };
    // ============================================================================
    // PLUGIN ENTRY POINT
    // ============================================================================
    {
        processData(debugData); // use debug data
    }
    /**
     * Main function to process the root JSON data and create Figma components
     * @param rootData - The root node data from JSON
     */
    function processData(rootData) {
        return __awaiter(this, void 0, void 0, function* () {
            // Normalize the data before processing
            const normalizedData = preprocessData(rootData);
            // Create main container frame on the Figma page
            const mainFrame = figma.createFrame();
            mainFrame.name = "Imported Component";
            mainFrame.resize(toNumber(normalizedData.width) || 400, toNumber(normalizedData.height) || 300);
            figma.currentPage.appendChild(mainFrame);
            // Process all top-level children
            yield processChildren(mainFrame, normalizedData);
            // Focus on the created component and close plugin
            figma.viewport.scrollAndZoomIntoView([mainFrame]);
            figma.closePlugin();
        });
    }
    /**
     * Recursively creates Figma nodes from JSON data
     * @param data - The node data to convert
     * @param parentNode - The parent Figma node to append to
     * @returns Promise<FrameNode> - The created Figma frame
     */
    function drawNode(data, parentNode) {
        return __awaiter(this, void 0, void 0, function* () {
            // 1. Create the node
            let newNode = yield createFrame(data);
            // 2. Set internal styles (color, border, radius, effects) - already done in createFrame
            // 3. Configure container rules (auto layout direction, padding, spacing)
            newNode = applyLayout(newNode, data);
            newNode = yield addTextNode(newNode, data);
            // 4. Set external layout (fill, fixed, hug) BEFORE adding to parent
            newNode = applyExternalLayout(newNode, data);
            // Add to parent after setting layout properties
            parentNode.appendChild(newNode);
            // 5. Process children
            yield processChildren(newNode, data);
            return newNode;
        });
    }
    /**
     * Processes child nodes and positions them relative to parent
     */
    function processChildren(parentNode, parentData) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!parentData.children)
                return;
            const padding = parentData.padding || { top: 0, left: 0 };
            for (const child of parentData.children) {
                // Create child node and position it
                const childNode = yield drawNode(child, parentNode);
                childNode.x = toNumber(child.x) - toNumber(parentData.x) + toNumber(padding.left);
                childNode.y = toNumber(child.y) - toNumber(parentData.y) + toNumber(padding.top);
            }
        });
    }

})();
