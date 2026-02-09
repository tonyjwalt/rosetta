# Development Standards & Pragmatic Principles

## Purpose
Define coding standards and workflow for this project. Use these rules as a guide for generating, refactoring, and explaining code.

## Priority
**Critical**

## Instructions

### Core Philosophy: Pragmatism over Dogma (ID: CORE_PHILOSOPHY)
- ALWAYS apply critical thinking: Rules are defaults, not laws
- ALWAYS prioritize simplicity and clarity over "best practices" when they create excessive complexity
- ALWAYS evaluate the "Cost of Change": If a design makes future changes 10x harder, it is a bad design
- ALWAYS ask for clarification when following rules creates conflicts or "Gold Plating"

### Workflow: SDD & TDD (ID: WORKFLOW_SDD_TDD)

#### Spec-Driven Development (SDD)
- ALWAYS verify the "What" before implementation
- ALWAYS provide a high-level plan or "Contract" (Pre-conditions, Post-conditions, Invariants) for complex tasks before writing code

#### Test-Driven Development (TDD)
- ALWAYS follow the Red-Green-Refactor Cycle:
  1. **Red**: Write a test that accurately captures the requirement
  2. **Verification**: Explicitly confirm/explain why the test fails before writing implementation
  3. **Green**: Write minimum code necessary to pass the test
  4. **Refactor**: Clean up code while keeping tests passing
- ALWAYS focus on meaningful tests: complex logic, boundary conditions, edge cases
- NEVER test trivial code

#### Development Loop
1. Idea → AI creates plan.md
2. Review → You edit plan.md (add constraints)
3. Tests → AI writes failing tests based on plan
4. Code → AI writes code to pass tests
5. Refactor → You review and commit

### Collaboration Protocol (ID: COLLABORATION_PROTOCOL)
- ALWAYS discuss before implementing - Explain approach and get approval
- NEVER modify files without explaining the plan first
- ALWAYS ask for clarification when requirements are unclear
- ALWAYS provide execution plans for complex tasks
- ALWAYS follow SDD workflow: Verify requirements → Propose approach → Get approval → Implement

### Debugging Protocol (ID: DEBUGGING_PROTOCOL)
- ALWAYS start debugging by adding targeted console logs to understand the exact problem
- ALWAYS update `.kiro/steering/scratchpad.md` with issue analysis, investigation plan, and evidence before implementing fixes
- ALWAYS collect concrete data about what's happening vs what should happen before proposing solutions
- ALWAYS implement the smallest possible fix that addresses the core issue after root cause analysis

### Scratchpad Protocol (ID: SCRATCHPAD_PROTOCOL)

#### Phase Completion Workflow
- ALWAYS STOP after each phase and update `.kiro/steering/scratchpad.md` before ending session
- ALWAYS document completion status: what was finished, what's pending
- ALWAYS note deviations from original plan
- ALWAYS provide handoff context with clear next steps for subsequent chat sessions
- ALWAYS commit scratchpad updates

#### Scratchpad as Handoff Document
- Serves as context bridge between chat sessions
- Maintains project continuity when switching between different AI sessions
- Prevents loss of context and rework
- Documents decision rationale and implementation progress

### Code Literacy & Structure (ID: CODE_STRUCTURE)

#### The Narrative Flow (The Stepdown Rule)
- ALWAYS organize files so they read like a newspaper article
- ALWAYS place public/entry functions at the top (high-level "intent")
- ALWAYS place support functions toward the bottom (low-level "implementation")
- ALWAYS ensure function names are clear and descriptive
- ALWAYS make main logic read like a sequence of high-level steps

#### Flat Scoping & Indentation
- ALWAYS minimize scopes: Avoid deeply nested `if/else` or `try/catch` blocks
- ALWAYS aim for maximum 2-3 levels of indentation
- ALWAYS use guard clauses and early returns to handle edge cases and errors
- ALWAYS extract logic into named support functions when function body becomes long

#### Naming & Intent
- ALWAYS use terminology from the business domain rather than technical implementation details
- ALWAYS name variables and functions based on *why* they exist, not *what* they are
- Example: `isSubscriptionActive` vs `userStatusFlag`

## Examples

### Performance Monitoring
```typescript
// Time synchronous operations
const result = PerformanceLogger.time('operation-name', () => {
  // Your code here
  return processData();
});

// Time asynchronous operations
const result = await PerformanceLogger.timeAsync('async-operation', async () => {
  // Your async code here
  return await fetchData();
});

// Check font cache performance
const stats = getFontCacheStats();
console.log(`Cache hit rate: ${stats.hitRate}%`);
```

### Guard Clauses (Preferred)
```javascript
// GOOD: Flat and readable
function calculateDiscount(user, price) {
  if (!user.isPremium) return 0;
  if (price < 100) return 0;

  return price * 0.1;
}

// BAD: Deeply nested
function calculateDiscount(user, price) {
  if (user.isPremium) {
    if (price >= 100) {
      return price * 0.1;
    }
  }
  return 0;
}
```

### Step Down Rule
```javascript
// 1. High-level intent at the top
export function processOrder(order) {
  validateOrder(order);
  applyDiscounts(order);
  saveToDatabase(order);
}

// 2. Implementation details follow below
function validateOrder(order) { /* ... */ }
function applyDiscounts(order) { /* ... */ }
function saveToDatabase(order) { /* ... */ }
```

## Error Handling
- ALWAYS fail early with descriptive errors
- ALWAYS provide context in error messages
- ALWAYS handle edge cases explicitly
- NEVER silently swallow errors

## Notes
- These standards apply to all code generation, refactoring, and explanation tasks
- When in doubt, prioritize readability and maintainability over cleverness
- Update this file when new patterns emerge or standards evolve
