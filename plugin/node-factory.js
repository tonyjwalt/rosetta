"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
function createFrame(data) {
    return __awaiter(this, void 0, void 0, function* () {
        const frame = figma.createFrame();
        frame.name = data.type || "Frame";
        frame.fills = [];
        // Background
        if (!isTransparent(data.backgroundColor || '')) {
            const bgColor = parseColor(data.backgroundColor || '#ffffff');
            frame.fills = [{ type: 'SOLID', color: bgColor }];
        }
        frame.cornerRadius = data.borderRadius || 0;
        frame.resize(data.width || 100, data.height || 100);
        return frame;
    });
}
function applyAutoLayout(frame, data) {
    frame.layoutMode = "VERTICAL";
    if (data.padding) {
        frame.paddingTop = data.padding.top;
        frame.paddingRight = data.padding.right;
        frame.paddingBottom = data.padding.bottom;
        frame.paddingLeft = data.padding.left;
        frame.itemSpacing = 8;
        frame.primaryAxisAlignItems = "CENTER";
        frame.counterAxisAlignItems = "CENTER";
        frame.counterAxisSizingMode = "AUTO";
        frame.primaryAxisSizingMode = "AUTO";
    }
}
function createTextNode(data) {
    return __awaiter(this, void 0, void 0, function* () {
        const textNode = figma.createText();
        try {
            const fontFamily = (data.fontFamily || "Inter").split(',')[0].trim();
            const fontStyle = getFontStyle(data.fontWeight || "400");
            yield figma.loadFontAsync({ family: fontFamily, style: fontStyle });
            textNode.fontName = { family: fontFamily, style: fontStyle };
            textNode.characters = data.text || "";
        }
        catch (error) {
            // Fallback to Inter Regular
            try {
                const fontFamily = (data.fontFamily || "Inter").split(',')[0].trim();
                yield figma.loadFontAsync({ family: fontFamily, style: "Regular" });
                textNode.fontName = { family: fontFamily, style: "Regular" };
                textNode.characters = data.text || "";
            }
            catch (_a) {
                yield figma.loadFontAsync({ family: "Inter", style: "Regular" });
                textNode.fontName = { family: "Inter", style: "Regular" };
                textNode.characters = data.text || "";
            }
        }
        textNode.fontSize = data.fontSize || 16;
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
        return textNode;
    });
}
