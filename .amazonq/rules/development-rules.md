# JSON to Layers Plugin - Development Rules

## Pragmatic Development Standards

### 1. Quality & Maintenance
- **No Broken Windows**: Fix build errors immediately - check for duplicate functions in bundled `plugin/code.ts`
- **DRY Principle**: Before adding functions, check if logic exists in `src/utils.ts`
- **Test-First**: Add tests to `test/` directory before implementing features. make sure a test properly fails, then make it pass.

### 2. Code Design
- **Centralized Utilities**: All shared functions go in `src/utils.ts` to avoid build system conflicts
- **Type Safety**: Use helper functions for string/number conversion, never assume types
- **Preprocessing Order**: Maintain the 11-step pipeline order - changes require updating both implementation and tests

### 3. Implementation Guidelines
- **Build Verification**: Always run `npm run build` after changes to catch TypeScript errors
- **Test Coverage**: Maintain >85% coverage, add edge cases for CSS parsing and unit conversion
- **Error Handling**: Fail early with descriptive errors, especially for invalid CSS values

### 4. Project-Specific Patterns

#### Adding New Utility Functions
1. Add to `src/utils.ts`
2. Add comprehensive tests to `test/utils.test.ts`
3. Import in other modules (never duplicate)
4. Run `npm run build` to verify no conflicts

#### Modifying Preprocessing
1. Update `src/preprocessor.ts`
2. Maintain step order (especially margin collapse before wrapping)
3. Add tests to `test/preprocessor.test.ts`
4. Verify with real-world CSS scenarios

#### Handling CSS Properties
- Support both string and number values
- Use `toNumber()` for arithmetic operations
- Use `isPositiveNumber()` for validation
- Convert units with parent context when available

### 5. Testing Standards
- **Edge Cases**: Test boundary conditions (zero dimensions, invalid CSS, missing properties)
- **CSS Compliance**: Test against real browser behavior for margin collapse, font weights, unit conversion
- **Build Integration**: Ensure tests don't break the custom bundler system

### 6. Known Limitations to Work Around
- **Flex Margin Conflicts**: Margin wrappers interfere with flex layout - document workarounds
- **Font Availability**: No validation before loading - handle gracefully
- **Large JSON Performance**: Optimize for structures with >1000 nodes

## Quick Decision Framework

### When Adding Features
1. Does it fit the 11-step preprocessing pipeline?
2. Are shared functions centralized in utils.ts?
3. Does it maintain CSS compliance?
4. Are there comprehensive tests?
5. Does `npm run build` pass?

### When Debugging
1. Check `plugin/code.ts` for duplicate functions
2. Verify preprocessing step order
3. Confirm type conversions use helper functions
4. Test with edge case CSS values

### When Refactoring
1. Maintain existing test coverage
2. Preserve CSS compliance behavior
3. Keep build system constraints in mind
4. Update both implementation and tests together