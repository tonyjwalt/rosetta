# Current Sprint (2-4 weeks)

## Phase 2: HTML Semantic Understanding
- [x] **Semantic Element Support**: Proper handling of all HTML5 elements
  - [x] **Structural**: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`
  - [x] **Content**: `<p>`, `<h1-h6>`, `<ul>`, `<ol>`, `<li>`, `<blockquote>`, `<pre>`, `<code>`
  - [x] **Interactive**: `<button>`, `<input>`, `<select>`, `<textarea>`, `<form>`, `<label>`
  - [x] **Media**: `<img>`, `<video>`, `<audio>`, `<canvas>`, `<svg>`, `<picture>`
- [x] **Node-Specific Behaviors**: 
  - [x] **Default Styling**: Each HTML element gets appropriate default styles
  - [x] **Layout Defaults**: Proper display values (block, inline, inline-block)
  - [x] **Semantic Layer Naming**: Intelligent names based on HTML semantics
  - [ ] **Accessibility Preservation**: Maintain semantic meaning in Figma structure

## Implementation Steps

### Step 1: Semantic Element Recognition (60 min) ✅ COMPLETED
1. **HTML Element Mapping System**
   - ✅ Create comprehensive HTML5 element registry
   - ✅ Map each element to semantic category (structural, content, interactive, media)
   - ✅ Define default properties per element type
   - ✅ Implement element-specific processing rules

2. **Element Categories Implementation**
   - ✅ **Structural Elements**: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`
   - ✅ **Content Elements**: `<p>`, `<h1-h6>`, `<ul>`, `<ol>`, `<li>`, `<blockquote>`, `<pre>`, `<code>`
   - ✅ **Interactive Elements**: `<button>`, `<input>`, `<select>`, `<textarea>`, `<form>`, `<label>`
   - ✅ **Media Elements**: `<img>`, `<video>`, `<audio>`, `<canvas>`, `<svg>`, `<picture>`

### Step 2: Default Styling System (45 min) ✅ COMPLETED
1. **Browser Default Styles** ✅
   - ✅ Implement CSS user agent stylesheet defaults
   - ✅ Element-specific margin, padding, display values
   - ✅ Typography defaults (font-size, font-weight, line-height)
   - ✅ List styling (bullets, numbering, indentation)

2. **Figma Property Mapping** ✅
   - ✅ Map HTML defaults to Figma node properties
   - ✅ Handle semantic styling (headings, emphasis, code)
   - ✅ Implement list item prefixes and indentation
   - ✅ Apply form element styling

### Step 3: Semantic Layer Naming (30 min) ✅ COMPLETED
1. **Intelligent Naming System** ✅
   - ✅ Generate meaningful layer names from HTML semantics
   - ✅ Use element type + content/attributes for naming
   - ✅ Handle duplicate names with smart numbering
   - ✅ Preserve accessibility information in layer names

2. **Naming Patterns** ✅
   - ✅ Headers: "Heading 1: Page Title", "Heading 2: Section"
   - ✅ Navigation: "Navigation: Main Menu"
   - ✅ Content: "Article: Blog Post Title", "Paragraph"
   - ✅ Interactive: "Button: Submit Form", "Input: Enter email"

### Step 4: Accessibility Preservation (45 min)
1. **Semantic Structure Maintenance**
   - Preserve heading hierarchy in Figma layer structure
   - Maintain form relationships (labels, inputs, fieldsets)
   - Keep navigation structure intact
   - Preserve content flow and reading order

2. **Accessibility Metadata**
   - Extract and preserve ARIA attributes
   - Maintain alt text for images
   - Preserve form labels and descriptions
   - Keep semantic relationships visible in Figma

## Files to Create/Modify
- **✅ Created**: `src/semantic-processor.ts` - HTML semantic understanding system
- **✅ Created**: `src/html-defaults.ts` - Browser default stylesheet mapping
- **✅ Created**: `src/semantic-naming.ts` - Intelligent layer naming system
- **✅ Created**: `test/semantic-elements.test.ts` - Comprehensive semantic processing tests
- **✅ Created**: `test/html-defaults.test.ts` - HTML default styling tests
- **✅ Created**: `test/semantic-naming.test.ts` - Semantic naming tests
- **Create**: `src/accessibility-processor.ts` - Accessibility preservation system
- **Create**: `test/accessibility-processor.test.ts` - Accessibility preservation tests
- **Modify**: `src/preprocessor/index.ts` - Integrate semantic processing pipeline
- **✅ Modified**: `src/types.ts` - Add semantic element interfaces and accessibility properties