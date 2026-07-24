import { describe, test, expect, beforeEach } from 'bun:test';
import { reset, incrementExisting, incrementCreated, getSummary } from '../variable-binding-stats';

describe('VariableBindingStats', () => {
  beforeEach(() => {
    reset();
  });

  test('returns null when no bindings have occurred', () => {
    expect(getSummary()).toBeNull();
  });

  test('tracks existing variable reuse', () => {
    incrementExisting();
    incrementExisting();

    const summary = getSummary();
    expect(summary).toEqual({ total: 2, existing: 2, created: 0 });
  });

  test('tracks new variable creation', () => {
    incrementCreated();
    incrementCreated();
    incrementCreated();

    const summary = getSummary();
    expect(summary).toEqual({ total: 3, existing: 0, created: 3 });
  });

  test('tracks mixed existing and created', () => {
    incrementExisting();
    incrementExisting();
    incrementCreated();

    const summary = getSummary();
    expect(summary).toEqual({ total: 3, existing: 2, created: 1 });
  });

  test('reset clears all counters', () => {
    incrementExisting();
    incrementCreated();
    incrementCreated();

    reset();

    expect(getSummary()).toBeNull();
  });

  test('reset allows fresh tracking for a new run', () => {
    incrementExisting();
    incrementCreated();
    reset();

    incrementCreated();

    const summary = getSummary();
    expect(summary).toEqual({ total: 1, existing: 0, created: 1 });
  });
});
