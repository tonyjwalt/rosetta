# Current Sprint: Section-Level JSON Extraction Bug Fix

## Bug Overview
- **Issue**: Section-level JSON extraction fails in Figma plugin
- **Working**: Full page extraction (`current-sample.json`) 
- **Failing**: Section extraction (`button-showcase.json`)
- **Root Cause Hypothesis**: Section extractions may lack proper root node structure

## Investigation Phases

### Phase 1: Root Cause Analysis
1. **Compare Extractor Function Behavior**
   - Examine demo app extractor for page-level vs section-level clicks
   - Check if page-level extraction wraps content in synthetic root container
   - Determine if section-level extraction needs root node injection
   - Analyze coordinate system differences (absolute vs relative positioning)

2. **Compare JSON Structure Differences**
   - Analyze root node properties between working vs failing cases
   - Check for missing required properties or invalid values
   - Examine hierarchy depth and complexity differences

3. **Identify Processing Failure Point**
   - Add targeted debugging to core-processor.ts
   - Focus on preprocessor validation stage
   - Check for specific error messages or exceptions

4. **Test Minimal Reproduction**
   - Create simplified version of button-showcase structure
   - Isolate which specific properties or patterns cause failure

### Phase 2: Fix Implementation
1. **Root Node Strategy Decision**
   - If root node injection needed: implement synthetic root wrapper for section extractions
   - If coordinate normalization needed: adjust positioning logic in preprocessor
   - Ensure solution works for both page-level and section-level extractions

2. **Address Root Cause**
   - Fix validation issues if found in preprocessor
   - Handle edge cases in node creation or layout processing
   - Ensure proper error handling and graceful degradation

3. **Verify Fix**
   - Test with original button-showcase.json
   - Ensure no regression with current-sample.json
   - Add test cases for section-level extraction patterns

## Success Criteria
- [ ] Section-level extractions work in Figma plugin
- [ ] No regression in page-level extractions
- [ ] Proper error handling for edge cases
- [ ] Test coverage for both extraction types

## Files to Investigate
- `extractor/extractor.js` - DOM extraction logic
- `src/preprocessor/validation.ts` - Input validation
- `src/core-processor.ts` - Main processing pipeline
- `debug/archive/button-showcase.json` - Failing case
- `debug/current-sample.json` - Working case