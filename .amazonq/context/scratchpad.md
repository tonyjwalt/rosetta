# Scratchpad: Semantic Type Enhancement for HTML Elements

## 🎯 Current Phase: HTML Element Type Detection

### **Objective**
Add semantic `type` property to extractor for enhanced HTML element categorization, focusing on input controls, buttons, and list elements.

### **Requirements Analysis**
Based on user specification, we need to capture semantic type information for:

- **`<input>`**: Control type (text, checkbox, radio, submit, button, date, color, etc.)
- **`<button>`**: Button behavior (submit, reset, button)  
- **`<ol>`**: Numbering style (decimal, lower-alpha, upper-alpha, lower-roman, upper-roman)
- **`<ul>`**: List style type (disc, circle, square, none)
- **`<li>`**: Inherited list style type

### **Implementation Plan** (30 minutes total)

#### **Step 1: Extractor Enhancement** (15 min)
- Add `getSemanticType(element)` function to extractor
- Implement type detection logic for target elements
- Integrate with existing element processing

#### **Step 2: Type System Integration** (10 min)
- Update NodeData interface if needed
- Ensure compatibility with existing `tag` property
- Test type detection accuracy

#### **Step 3: Validation & Testing** (5 min)
- Test with demo app HTML elements
- Verify type information captured correctly
- Validate no regressions in existing functionality

### **Technical Approach**

#### **Type Detection Logic**
```javascript
function getSemanticType(element) {
  const tagName = element.tagName.toLowerCase();
  
  switch (tagName) {
    case 'input':
      return element.type || 'text';
    case 'button':
      return element.type || 'button';
    case 'ol':
      return getComputedStyle(element).listStyleType || 'decimal';
    case 'ul':
      return getComputedStyle(element).listStyleType || 'disc';
    case 'li':
      return getComputedStyle(element).listStyleType || 'inherit';
    default:
      return null;
  }
}
```

#### **Integration Strategy**
- Add `type` property alongside existing `tag` property
- Preserve backward compatibility
- Only add type for elements that have meaningful semantic types

### **Files to Modify**
- **Primary**: `extractor/extractor.js` - Add semantic type detection
- **Possible**: `src/types.ts` - Update NodeData interface if needed
- **Testing**: Demo app - Verify type capture works

### **Success Criteria**
- ✅ Input elements capture control type (text, checkbox, radio, etc.)
- ✅ Button elements capture behavior type (submit, reset, button)
- ✅ Ordered lists capture numbering style (decimal, lower-alpha, etc.)
- ✅ Unordered lists capture list style type (disc, circle, square, none)
- ✅ List items capture inherited list style type
- ✅ Other elements unaffected (no type property added)
- ✅ Existing functionality preserved
- ✅ No build or test regressions

### **Current Status**: Ready to Begin
**Next Action**: Implement Step 1 - Extractor Enhancement

---

## 🔍 Investigation Notes

### **Element Type Mapping**
- **Input Types**: text, password, email, number, tel, url, search, checkbox, radio, submit, button, reset, file, hidden, date, datetime-local, month, week, time, color, range
- **Button Types**: button (default), submit, reset
- **Ordered List Styles**: decimal, lower-alpha, upper-alpha, lower-roman, upper-roman
- **Unordered List Styles**: disc, circle, square, none
- **List Item Styles**: inherit (from parent list)

### **Implementation Considerations**
- Use element.type for input/button (native HTML attribute)
- Use getComputedStyle() for list-style-type (CSS property)
- Handle missing/default values gracefully (text, button, decimal, disc, inherit)
- Maintain minimal code approach per development standards

### **Potential Extensions** (Future)
- Form element types (select, textarea, fieldset)
- Media element types (audio, video, img)
- Semantic HTML5 elements (article, section, nav, aside)

---

## 📝 Phase Completion Checklist

- [ ] Step 1: Extractor enhancement complete
- [ ] Step 2: Type system integration complete  
- [ ] Step 3: Validation and testing complete
- [ ] Build verification passed
- [ ] Demo app testing completed
- [ ] Documentation updated
- [ ] Handoff context prepared

**Estimated Completion**: 30 minutes
**Risk Level**: Low (isolated extractor changes)
**Dependencies**: None