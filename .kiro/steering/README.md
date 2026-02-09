# Kiro Steering Rules for JSON to Layers Plugin

This directory contains Kiro CLI steering rules that define development standards, patterns, and best practices for the JSON to Layers Figma plugin.

## Rules Overview

### Critical Priority

- **[development-standards.md](./development-standards.md)** - Core coding standards, workflow (SDD/TDD), collaboration protocol
- **[development-context.md](./development-context.md)** - Architecture overview, project-specific patterns, implementation details

### Medium Priority

- **[scratchpad.md](./scratchpad.md)** - Current project status, migration notes, session handoff context

## Quick Reference

### Adding New Features

1. Check `src/README.md` for correct module placement
2. Verify shared functions are centralized in `src/utils.ts`
3. Add tests to `test/` directory before implementing
4. Ensure tests properly fail before making them pass
5. Run `npm run build` to verify no TypeScript errors
6. Maintain >85% test coverage

### Debugging Issues

1. Add targeted console logs to understand the problem
2. Update `scratchpad.md` with issue analysis and investigation plan
3. Collect concrete data about what's happening vs expected behavior
4. Implement minimal fix after root cause analysis
5. Verify with tests

### Testing Strategy

```bash
# Run specific test categories
npm run test:layout    # Layout algorithm tests
npm run test:visual    # Visual property tests
npm run test:structure # DOM hierarchy tests

# Update snapshots (with caution)
npm run test:layout:update    # ⚠️ High scrutiny - likely regression
npm run test:visual:update    # ✅ Expected when adding CSS properties
npm run test:structure:update # 🔍 Moderate review needed
```

### Common Patterns

#### Adding Utility Functions
1. Add to `src/utils.ts`
2. Add tests to `test/utils.test.ts`
3. Import in other modules (never duplicate)
4. Run `npm run build` to verify

#### Modifying Preprocessing Logic
1. Check appropriate module in `src/preprocessor/` directory
2. Follow module responsibilities from `src/README.md`
3. Add tests for edge cases
4. Verify CSS compliance

#### Adding Post-Processing Operations
1. Create command in `src/commands/` implementing Command interface
2. Add command type to CommandType enum with dependencies
3. Queue commands in `src/core-processor.ts` drawNode()
4. Add comprehensive tests

## Key Patterns

### Guard Clauses (Preferred)
```javascript
function calculateDiscount(user, price) {
  if (!user.isPremium) return 0;
  if (price < 100) return 0;
  return price * 0.1;
}
```

### Step Down Rule
```javascript
// High-level intent at top
export function processOrder(order) {
  validateOrder(order);
  applyDiscounts(order);
  saveToDatabase(order);
}

// Implementation details below
function validateOrder(order) { /* ... */ }
function applyDiscounts(order) { /* ... */ }
function saveToDatabase(order) { /* ... */ }
```

### Performance Monitoring
```typescript
const result = PerformanceLogger.time('operation-name', () => {
  return processData();
});

const asyncResult = await PerformanceLogger.timeAsync('async-op', async () => {
  return await fetchData();
});
```

## Development Commands

```bash
# Build
npm run build        # Production build
npm run build:dev    # Development build with debug data
npm run watch        # Watch mode

# Test
npm run test         # All tests
npm run test:coverage # With coverage report
npm run test:watch   # Watch mode

# Debug
npm run debug:capture # Capture current debug sample
npm run debug:archive <name> # Archive debug files
```

## Rule Usage with Kiro CLI

These rules are automatically loaded by Kiro CLI when working in this directory. The rules guide code generation, refactoring, and development workflows.

To reference a specific rule in your prompts:
```
"Follow the TDD workflow to add CSS transform support"
"Create a new utility function following the code standards"
"Debug this issue following the debugging protocol"
```

## Contributing

When adding new patterns or updating existing ones:

1. Update the relevant rule file
2. Add examples demonstrating the pattern
3. Update this README if adding new rules
4. Ensure rules follow the standard format:
   - Purpose section
   - Priority level
   - Instructions with unique IDs
   - Examples section
   - Error Handling section (if applicable)

## Questions?

Refer to the main project README at the workspace root for additional context and documentation.
