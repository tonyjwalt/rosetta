# Phase 2 Step 4: Accessibility Preservation System

## 🎯 **Immediate Task**
Implement accessibility preservation system that maintains semantic meaning and ARIA attributes in Figma layer structure. Preserve heading hierarchy, form relationships, and accessibility metadata.

## 📋 **Current Step (Step 4 of 4 - FINAL)**

### **What We're Building Now (45 min)**
1. **Semantic Structure Maintenance**
   - Preserve heading hierarchy in Figma layer structure
   - Maintain form relationships (labels, inputs, fieldsets)
   - Keep navigation structure intact
   - Preserve content flow and reading order

2. **Accessibility Metadata Preservation**
   - Extract and preserve ARIA attributes (role, label, describedby)
   - Maintain alt text for images in layer descriptions
   - Preserve form labels and descriptions
   - Keep semantic relationships visible in Figma

## 🧪 **TDD for Step 4**

### **Red Phase - Write Failing Tests**
```javascript
// test/accessibility-processor.test.ts
describe('Accessibility Preservation', () => {
  test('preserves ARIA attributes in node metadata', () => {
    const nodeData = { 'aria-label': 'Close dialog', role: 'button' };
    const result = preserveAccessibilityMetadata(nodeData);
    expect(result.accessibilityMetadata).toEqual({
      'aria-label': 'Close dialog',
      role: 'button'
    });
  });
  
  test('maintains heading hierarchy structure', () => {
    const nodes = [{ type: 'H1' }, { type: 'H2' }, { type: 'H3' }];
    const result = preserveHeadingHierarchy(nodes);
    expect(result[0].headingLevel).toBe(1);
    expect(result[1].headingLevel).toBe(2);
  });
  
  test('preserves form label relationships', () => {
    const label = { type: 'LABEL', for: 'email-input' };
    const input = { type: 'INPUT', id: 'email-input' };
    const result = preserveFormRelationships([label, input]);
    expect(result.relationships).toContain({ type: 'label-for', from: 'LABEL', to: 'INPUT' });
  });
});
```

## 📁 **Files to Create in Step 4**
- **Create**: `src/accessibility-processor.ts` - Accessibility preservation system
- **Create**: `test/accessibility-processor.test.ts` - Accessibility preservation tests
- **Modify**: `src/types.ts` - Add accessibility metadata interfaces
- **Modify**: `src/semantic-processor.ts` - Integrate accessibility preservation

## 🎯 **Step 4 Success Criteria**
- [ ] ARIA attributes extracted and preserved in node metadata
- [ ] Heading hierarchy maintained in Figma layer structure
- [ ] Form relationships preserved (labels, inputs, fieldsets)
- [ ] Navigation structure kept intact
- [ ] Alt text for images preserved in layer descriptions
- [ ] Semantic relationships visible in Figma
- [ ] Tests passing for accessibility preservation functionality
- [ ] No regressions in existing functionality

## 📊 **Current Status**
**🎯 STEP 4 READY TO START** - Accessibility Preservation System

**Previous Steps Completed:**
- ✅ Step 1: Semantic Element Recognition (26 elements, 4 categories, 23 tests)
- ✅ Step 2: Default Styling System (26+ elements, browser defaults, 18 tests)
- ✅ Step 3: Semantic Layer Naming System (intelligent naming, 13 tests)

**Next Action:** Create failing tests for accessibility preservation, then implement preservation system.

## 🔧 **Implementation Strategy**

### **Core Functions to Build**
- `preserveAccessibilityMetadata(nodeData)` - Extract and store ARIA attributes
- `preserveHeadingHierarchy(nodes)` - Maintain heading structure
- `preserveFormRelationships(nodes)` - Keep form label/input connections
- `preserveNavigationStructure(nodes)` - Maintain nav hierarchy
- `applyAccessibilityPreservation(nodeData, tagName)` - Integration function

### **Accessibility Attributes to Preserve**
- **ARIA Attributes**: `role`, `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-expanded`, `aria-hidden`
- **Form Attributes**: `for` (labels), `id`, `name`, `required`, `disabled`
- **Image Attributes**: `alt`, `title`, `longdesc`
- **Interactive Attributes**: `tabindex`, `disabled`, `readonly`

### **Metadata Storage Strategy**
- Add `accessibilityMetadata` field to NodeData interface
- Store preserved attributes as key-value pairs
- Maintain relationships between related elements
- Include semantic context information

### **Following Development Standards**
- **TDD Approach**: Write failing tests first, implement minimal code
- **Centralized Utilities**: Add shared functions to `src/utils.ts` if needed
- **Function Extraction**: Break complex logic into focused helpers
- **Type Safety**: Use helper functions for attribute validation
- **Build Verification**: Run `npm run build` after changes

---

**Context for Next Chat:** Step 4 focuses on preserving accessibility information and semantic relationships in Figma layers. This is the final step of Phase 2 HTML Semantic Understanding.