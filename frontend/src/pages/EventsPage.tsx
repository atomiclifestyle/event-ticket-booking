import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import type { EventItem } from '../api/types';
import { BookDialog } from '../components/BookDialog';
import { EventCard } from '../components/EventCard';
import { EventFiltersPanel } from '../components/EventFilters';
import { EmptyState, ErrorNote, Spinner } from '../components/ui';
import { buildSearchQuery, emptyFilters, hasActiveFilters, type EventFilters } from '../lib/filters';

/** Dashboard: all upcoming events, with live search/filtering and the booking dialog. */
export function EventsPage() {
  const [filters, setFilters] = useState<EventFilters>(emptyFilters);
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<EventItem | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    // Debounce typing so we don't query on every keystroke.
    const timer = setTimeout(async () => {
      try {
        const query = buildSearchQuery(filters);
        const result = hasActiveFilters(filters) ? await api.searchEvents(query) : await api.listEvents();
        if (!cancelled) {
          setEvents(result);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Could not load events');
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filters, reloadKey]);

  const refresh = useCallback(() => setReloadKey((k) => k + 1), []);

  return (
    <div className="space-y-8">
      <section className="pt-4 sm:pt-8">
        <h1 className="font-display text-4xl leading-tight font-bold text-white sm:text-5xl">
          Find your next <span className="bg-gradient-to-r from-ticket to-pulse bg-clip-text text-transparent">live moment</span>
        </h1>
        <p className="mt-3 max-w-xl text-ink-300">Browse upcoming concerts, conferences, sports and theatre. Pick your seats in seconds.</p>
      </section>

      <EventFiltersPanel filters={filters} onChange={setFilters} />
      <ErrorNote message={error} />

      {events === null && !error ? (
        <Spinner label="Loading events" />
      ) : events && events.length === 0 ? (
        <EmptyState
          title={hasActiveFilters(filters) ? 'No events match your filters' : 'No upcoming events yet'}
          body={hasActiveFilters(filters) ? 'Try widening the price range or dates, or clear the filters.' : 'Check back soon — new events are added all the time.'}
        />
      ) : (
        <>
          <p className="text-sm text-ink-300" aria-live="polite">{events?.length} upcoming event{events?.length === 1 ? '' : 's'}</p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events?.map((event) => <EventCard key={event.id} event={event} onBook={setBooking} />)}
          </div>
        </>
      )}

      {booking && <BookDialog event={booking} onClose={() => setBooking(null)} onBooked={refresh} />}
    </div>
  );
}
