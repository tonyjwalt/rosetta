// Helper to check if color is transparent
export function isTransparent(colorString) {
    if (!colorString)
        return true;
    return colorString === 'transparent' ||
        colorString === 'rgba(0, 0, 0, 0)' ||
        colorString.includes('rgba') && colorString.includes(', 0)');
}
// Helper to convert color strings to Figma RGB {r:1, g:0, b:0}
export function parseColor(colorString) {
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
// Map font weights to Figma font styles
export function getFontStyle(fontWeight) {
    if (fontWeight === "700" || fontWeight === "bold") {
        return "Bold";
    }
    else if (fontWeight === "600") {
        return "SemiBold";
    }
    else if (fontWeight === "500") {
        return "Medium";
    }
    else if (fontWeight === "300") {
        return "Light";
    }
    else {
        return "Regular";
    }
}
