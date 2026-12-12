import { CATEGORIES, styleFor } from '../lib/format';
import { hasActiveFilters, emptyFilters, type EventFilters } from '../lib/filters';
import { Field, SelectField } from './ui';

export function EventFiltersPanel({ filters, onChange }: { filters: EventFilters; onChange: (next: EventFilters) => void }) {
  const set = (key: keyof EventFilters) => (event: { target: { value: string } }) =>
    onChange({ ...filters, [key]: event.target.value });

  return (
    <section aria-label="Search and filter events" className="rounded-3xl bg-ink-800/70 p-4 ring-1 ring-white/5 backdrop-blur sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Event name" placeholder="Search by name" value={filters.name} onChange={set('name')} type="search" />
        <Field label="Venue" placeholder="Any venue" value={filters.venue} onChange={set('venue')} type="search" />
        <SelectField label="Category" value={filters.category} onChange={set('category')}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{styleFor(c).label}</option>
          ))}
        </SelectField>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Min price (₹)" type="number" min={0} inputMode="numeric" value={filters.minPrice} onChange={set('minPrice')} />
          <Field label="Max price (₹)" type="number" min={0} inputMode="numeric" value={filters.maxPrice} onChange={set('maxPrice')} />
        </div>
        <Field label="From date" type="date" value={filters.from} onChange={set('from')} />
        <Field label="To date" type="date" value={filters.to} onChange={set('to')} />
        <div className="flex items-end sm:col-span-2">
          {hasActiveFilters(filters) && (
            <button onClick={() => onChange(emptyFilters)} className="rounded-xl px-4 py-2.5 text-sm font-medium text-ticket ring-1 ring-ticket/40 hover:bg-ticket/10">
              Clear all filters
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
