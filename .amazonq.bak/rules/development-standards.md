# Development Standards & Pragmatic Principles

This document defines the coding standards and workflow for this project. Use these rules as a guide for generating, refactoring, and explaining code.

## ⚖️ The Core Philosophy: Pragmatism over Dogma
* **Critical Thinking:** Rules are defaults, not laws. If a "best practice" (like DRY) creates excessive complexity or hinders readability, prioritize **simplicity and clarity**.
* **Context is King:** Evaluate the "Cost of Change." If a design is technically "correct" but makes future changes 10x harder, it is a bad design.
* **Ask, Don't Assume:** If following these rules creates a conflict or "Gold Plating," stop and ask for clarification.

---

## 🏗 Workflow: SDD & TDD

### 1. Spec-Driven Development (SDD)
* **Verify the "What":** Before implementation, ensure the requirements are clear. 
* **The Execution Plan:** For complex tasks, provide a high-level plan or "Contract" (Pre-conditions, Post-conditions, and Invariants) for approval before writing code.

### 2. Test-Driven Development (TDD)
* **The Red-Green-Refactor Cycle:** 
    1.  **Red:** Write a test that accurately captures the requirement.
    2.  **Verification:** Explicitly confirm/explain why the test fails before writing the implementation Never trust a test you haven't seen fail.
    3.  **Green:** Write the minimum code necessary to pass the test.
    4.  **Refactor:** Clean up the code while keeping the tests passing.
* **Pragmatic Paranoia:** Focus on meaningful tests. Don't test trivial code; test complex logic, boundary conditions, and "impossible" edge cases.

### 3. Development Loop
  1. Idea -> AI creates plan.md
  2. Review -> You edit plan.md (add constraints)
  3. Tests -> AI writes failing tests based on plan.
  4. Code -> AI writes code to pass tests.
  5. Refactor -> You review and commit.
---

## 🤝 Collaboration Protocol
* **Always discuss before implementing** - Explain your approach and get approval before making any code changes
* **No surprise changes** - Never modify files without explaining the plan first
* **Ask for clarification** - When requirements are unclear, stop and ask
* **Provide execution plans** - For complex tasks, outline what files will be changed and why
* **Follow SDD workflow** - Verify requirements, propose approach, get approval, then implement

## 🔍 Debugging Protocol
* **Investigation Before Implementation** - Always start debugging by adding targeted console logs to understand the exact problem before making code changes
* **Scratchpad Alignment** - Update `.amazonq/context/scratchpad.md` with issue analysis, investigation plan, and evidence before implementing fixes
* **Evidence-Based Fixes** - Collect concrete data about what's happening vs what should happen before proposing solutions
* **Minimal Targeted Changes** - After root cause analysis, implement the smallest possible fix that addresses the core issue

## 📝 Scratchpad Protocol

### Phase Completion Workflow
* **STOP after each phase** - Update `.amazonq/context/scratchpad.md` before ending session
* **Document completion status** - What was finished, what's pending
* **Note deviations** - Any changes from original plan
* **Provide handoff context** - Clear next steps for subsequent chat sessions
* **Commit changes** - Ensure scratchpad updates are saved

### Scratchpad as Handoff Document
* Serves as context bridge between chat sessions
* Maintains project continuity when switching between different AI sessions
* Prevents loss of context and rework
* Documents decision rationale and implementation progress

---

## 📖 Code Literacy & Structure

### 1. The Narrative Flow (The Stepdown Rule)
* **Top-Down Storytelling:** Organize files so they read like a newspaper article.
    * **Public/Entry Functions:** Place high-level "intent" functions at the top.
    * **Support Functions:** Place low-level "implementation" details and helper functions toward the bottom.
* **Read Like a Sentence:** Function names should be clear and descriptive. The main logic should read like a sequence of high-level steps.

### 2. Flat Scoping & Indentation
* **Minimize Scopes:** Avoid deeply nested `if/else` or `try/catch` blocks. Aim for a maximum of 2–3 levels of indentation.
* **Guard Clauses:** Use early returns to handle edge cases and errors. This keeps the "happy path" flat and easy to follow.
* **Extract for Clarity:** If a function body becomes long or contains multiple levels of abstraction, extract the logic into a named support function.

### 3. Naming & Intent
* **Domain Language:** Use terminology from the business domain rather than technical implementation details.
* **Intent-Based Naming:** Name variables and functions based on *why* they exist, not *what* they are (e.g., `isSubscriptionActive` vs `userStatusFlag`).

---

## 🛠 Implementation Examples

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