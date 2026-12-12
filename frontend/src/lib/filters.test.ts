import { describe, expect, it } from 'vitest';
import { buildSearchQuery, emptyFilters, hasActiveFilters } from './filters';

describe('buildSearchQuery', () => {
  it('is empty when no filter is set', () => {
    expect(buildSearchQuery(emptyFilters)).toBe('');
  });

  it('includes only the filters that have values, trimmed', () => {
    const query = buildSearchQuery({ ...emptyFilters, name: '  rock ', category: 'concert', maxPrice: '500' });
    const params = new URLSearchParams(query);

    expect(params.get('name')).toBe('rock');
    expect(params.get('category')).toBe('concert');
    expect(params.get('maxPrice')).toBe('500');
    expect(params.has('venue')).toBe(false);
  });

  it('passes date bounds through unchanged', () => {
    const params = new URLSearchParams(buildSearchQuery({ ...emptyFilters, from: '2030-01-01', to: '2030-01-31' }));

    expect(params.get('from')).toBe('2030-01-01');
    expect(params.get('to')).toBe('2030-01-31');
  });
});

describe('hasActiveFilters', () => {
  it('is false for blank or whitespace-only values', () => {
    expect(hasActiveFilters(emptyFilters)).toBe(false);
    expect(hasActiveFilters({ ...emptyFilters, name: '   ' })).toBe(false);
  });

  it('is true when any filter has a value', () => {
    expect(hasActiveFilters({ ...emptyFilters, minPrice: '10' })).toBe(true);
  });
});
