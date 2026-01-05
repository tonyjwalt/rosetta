# Current Sprint: Type → Tag Migration & Future Enhancements

## 🎯 **PHASE 1: Type → Tag Property Migration** (Current Phase)

### **Objective**: 
Change NodeData `type` property to `tag` to free up `type` for future semantic typing system.

### **Implementation Steps** (40 minutes total):

#### **Step 1: Interface Migration** (5 min)
- Update `NodeData.type?: string;` → `NodeData.tag?: string;` in `src/types.ts`
- **Decision**: Keep `PseudoElement.type` unchanged (different semantic meaning)
- Verify interface changes compile

#### **Step 2: Extractor Update** (5 min)  
- Change `type: element.tagName.toUpperCase()` → `tag: element.tagName.toUpperCase()`
- Update pseudo-element creation to use `tag` property
- Test extractor in demo app

#### **Step 3: Source Code Fixes** (15 min)
- Fix `src/core-processor.ts` (12 references to `data.type`)
- Fix `src/node-factory.ts` (2 references for heading detection)
- Preserve Figma API `node.type`, `frame.type` properties (different context)

#### **Step 4: Test Updates** (10 min)
- Update test assertions expecting `.type` property
- Update test fixtures if needed
- Run full test suite to catch missed references

#### **Step 5: Build Validation** (5 min)
- Run `npm run build` to catch TypeScript errors
- Run `npm test` to ensure 100% pass rate maintained
- Verify plugin functionality unchanged

### **Files to Modify**:
- **Core**: `src/types.ts`, `extractor/extractor.js`
- **Source**: `src/core-processor.ts`, `src/node-factory.ts`
- **Tests**: Various test files with `.type` assertions
- **Fixtures**: Test fixture files if they contain `type` properties

### **Success Criteria**:
- ✅ All TypeScript compilation clean
- ✅ All 475 active tests passing
- ✅ Extractor generates `tag` property
- ✅ Plugin visual output unchanged
- ✅ Foundation ready for future `type` property use

---

## 🚀 **PHASE 2: Semantic Type System** (Next Phase)

### **Objective**: 
Implement semantic type system using the freed `type` property for enhanced node categorization.

### **Implementation Approach** (60 minutes):

#### **Step 1: Semantic Type Definitions** (15 min)
- Add `type?: 'container' | 'text' | 'image' | 'button' | 'form' | 'media'` to NodeData
- Create semantic type detection logic based on HTML tag + CSS properties
- Define type hierarchy and inheritance rules

#### **Step 2: Type Detection System** (20 min)
- Implement `detectSemanticType(nodeData: NodeData): string` function
- Logic: HTML tag + display properties + content analysis
- Integration with existing semantic processor

#### **Step 3: Type-Based Processing** (15 min)
- Enhance node factory with type-specific creation logic
- Add type-specific default properties and behaviors
- Integrate with layout rules system

#### **Step 4: Testing & Validation** (10 min)
- Add comprehensive tests for semantic type detection
- Update existing tests to verify type assignment
- Validate type-based processing logic

### **Benefits**:
- **Enhanced Semantics**: Better node categorization beyond HTML tags
- **Smarter Defaults**: Type-specific properties and behaviors
- **Future Extensibility**: Foundation for advanced features
- **Better UX**: More intuitive layer organization in Figma

---

## 🎨 **PHASE 3: Advanced Layout Intelligence** (Future Phase)

### **Objective**: 
Leverage semantic types for intelligent layout detection and optimization.

### **Key Features** (90 minutes):

#### **Smart Layout Detection** (30 min)
- Detect common UI patterns (cards, navigation, forms)
- Automatic layout mode selection based on content types
- Pattern-based spacing and alignment optimization

#### **Type-Aware Sizing** (30 min)
- Content-type specific sizing strategies
- Smart HUG/FILL decisions based on semantic type
- Responsive behavior prediction

#### **Component Recognition** (30 min)
- Identify reusable component patterns
- Automatic component creation for repeated structures
- Type-based component naming and organization

---

## 🔧 **PHASE 4: Enhanced Developer Experience** (Future Phase)

### **Objective**: 
Improve debugging, performance, and developer workflow.

### **Key Features** (75 minutes):

#### **Advanced Debugging** (25 min)
- Type-aware debug output and logging
- Visual debugging overlay in Figma
- Performance profiling by semantic type

#### **Smart Error Recovery** (25 min)
- Type-specific fallback strategies
- Intelligent error context and suggestions
- Graceful degradation with type preservation

#### **Developer Tools** (25 min)
- Type-based filtering and search
- Batch operations by semantic type
- Export/import with type metadata

---

## 📋 **Sprint Execution Strategy**

### **Phase Completion Workflow**:
1. **Start with Scratchpad Update** - Current phase context and progress
2. **Systematic Implementation** - Follow step-by-step plan
3. **Continuous Validation** - Build and test after each step
4. **Phase Completion** - Update scratchpad, mark complete
5. **Handoff Preparation** - Document next phase context

### **Quality Gates**:
- **Build Success**: `npm run build` passes
- **Test Coverage**: Maintain >82% coverage
- **Test Stability**: 100% pass rate for active tests
- **No Regressions**: Existing functionality preserved
- **Documentation**: Clear handoff context for next phase

### **Risk Mitigation**:
- **Small Steps**: Incremental changes with validation
- **Rollback Plan**: Git commits after each successful step
- **Test-First**: Update tests before implementation where possible
- **Scope Control**: Focus on current phase, defer enhancements

---

## 🎯 **Current Focus**: Phase 1 - Type → Tag Migration

**Next Action**: Begin Step 1 (Interface Migration) in scratchpad context