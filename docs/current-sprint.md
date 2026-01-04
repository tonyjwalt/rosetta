# Current Sprint (2-4 weeks)

## Phase 3: Component & Token System
- [ ] **Pattern Detection**: Automatic identification of repeated elements
  - [ ] **Structural Fingerprinting**: DOM hierarchy + CSS classes analysis
  - [ ] **Style Similarity Analysis**: Group elements with similar visual properties
  - [ ] **Content Variation Detection**: Same structure, different text/images
  - [ ] **Frequency Threshold**: Only componentize patterns with 3+ instances
- [ ] **Component Creation**: Generate Figma components from patterns
  - [ ] **Master Component Generation**: Create reusable component definitions
  - [ ] **Instance Replacement**: Replace repeated elements with component instances
  - [ ] **Property Overrides**: Text content, image sources, color variations
  - [ ] **Smart Component Naming**: Button/Primary, Card/Default, etc.
- [ ] **Design Token Extraction**: Automatic design system identification
  - [ ] **Color Palette Extraction**: Identify and organize color systems
  - [ ] **Typography Scale Detection**: Font size/weight hierarchies
  - [ ] **Spacing System Identification**: Consistent spacing patterns
  - [ ] **Token Application**: Apply extracted tokens to component properties

## Recently Completed: Phase 2 HTML Semantic Understanding ✅
- [x] **Semantic Element Support**: Proper handling of all HTML5 elements (26 elements across 4 categories)
- [x] **Default Styling**: CSS user agent stylesheet defaults with proper typography and spacing
- [x] **Semantic Layer Naming**: Intelligent names based on HTML semantics and content
- [x] **Element Recognition**: Complete HTML5 element registry with semantic categorization

## Implementation Steps

### Step 1: Pattern Detection System (90 min)
1. **Structural Fingerprinting**
   - Analyze DOM hierarchy patterns across elements
   - Create fingerprints based on tag structure + CSS classes
   - Identify repeated structural patterns
   - Filter patterns by frequency threshold (3+ instances)

2. **Style Similarity Analysis**
   - Group elements with similar visual properties
   - Compare computed styles (colors, typography, spacing)
   - Detect style variations within patterns
   - Create style similarity scores

### Step 2: Component Generation (75 min)
1. **Master Component Creation**
   - Generate Figma component definitions from patterns
   - Create component variants for style variations
   - Establish component naming conventions
   - Set up component property overrides

2. **Instance Replacement**
   - Replace repeated elements with component instances
   - Apply property overrides for content variations
   - Maintain original positioning and relationships
   - Preserve unique styling where appropriate

### Step 3: Design Token Extraction (60 min)
1. **Token System Identification**
   - Extract color palettes from used colors
   - Identify typography scale patterns
   - Detect consistent spacing systems
   - Create token naming conventions

2. **Token Application**
   - Apply extracted tokens to component properties
   - Create Figma variable collections
   - Link components to design tokens
   - Generate token documentation

## Files to Create/Modify
- **Create**: `src/pattern-detector.ts` - Pattern detection and analysis system
- **Create**: `src/component-generator.ts` - Figma component creation system
- **Create**: `src/token-extractor.ts` - Design token identification and extraction
- **Create**: `test/pattern-detection.test.ts` - Pattern detection tests
- **Create**: `test/component-generation.test.ts` - Component generation tests
- **Create**: `test/token-extraction.test.ts` - Token extraction tests
- **Modify**: `src/core-processor.ts` - Integrate component and token systems
- **Modify**: `src/types.ts` - Add component and token interfaces

## Recently Completed Files (Phase 2)
- **✅ Created**: `src/semantic-processor.ts` - HTML semantic understanding system (26 elements, 4 categories)
- **✅ Created**: `src/html-defaults.ts` - Browser default stylesheet mapping (typography, spacing, display)
- **✅ Created**: `src/semantic-naming.ts` - Intelligent layer naming system (semantic + content-based)
- **✅ Created**: `test/semantic-elements.test.ts` - 23 comprehensive semantic processing tests
- **✅ Created**: `test/html-defaults.test.ts` - HTML default styling tests
- **✅ Created**: `test/semantic-naming.test.ts` - Semantic naming tests
- **✅ Modified**: `src/types.ts` - Added semantic element interfaces and properties