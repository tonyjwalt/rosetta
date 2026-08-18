/**
 * Shared helpers for @rosetta/react tests.
 *
 * Not a test file — the filename deliberately avoids Bun's test-discovery
 * patterns (`*.test.*`, `*_test.*`, `*.spec.*`, `*_spec.*`).
 */

/** A function component carrying a `displayName`, as React and the fiber walker expect. */
export type NamedComponent = {
  (): void;
  displayName: string;
};

/**
 * Builds a mock function component with `displayName` set.
 *
 * The fiber extractor reads `displayName` off `fiber.type`, so tests need a
 * function that carries it. Assigning `.displayName` to a bare `function f() {}`
 * does not type-check — the inferred type is `() => void`, which has no such
 * property — so the property is attached via `Object.assign` and surfaced through
 * {@link NamedComponent}.
 */
export function namedComponent(displayName: string): NamedComponent {
  return Object.assign(function MockComponent(): void {}, { displayName });
}
