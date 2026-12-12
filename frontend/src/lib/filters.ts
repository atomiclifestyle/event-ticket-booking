export interface EventFilters {
  name: string;
  venue: string;
  category: string;
  from: string;
  to: string;
  minPrice: string;
  maxPrice: string;
}

export const emptyFilters: EventFilters = {
  name: '',
  venue: '',
  category: '',
  from: '',
  to: '',
  minPrice: '',
  maxPrice: '',
};

export const hasActiveFilters = (filters: EventFilters): boolean =>
  Object.values(filters).some((value) => value.trim() !== '');

/** Builds the query string for GET /api/events/search, leaving out blank filters. */
export function buildSearchQuery(filters: EventFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    const trimmed = value.trim();
    if (trimmed !== '') params.set(key, trimmed);
  }
  return params.toString();
}
