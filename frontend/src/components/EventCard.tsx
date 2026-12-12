import type { EventItem } from '../api/types';
import { canBook, getAvailability } from '../lib/eventState';
import { formatDate, formatPrice, formatTime, styleFor } from '../lib/format';
import { Button } from './ui';

/** A ticket-stub styled card: details on top, perforation, price + action below. */
export function EventCard({ event, onBook }: { event: EventItem; onBook: (event: EventItem) => void }) {
  const availability = getAvailability(event);
  const style = styleFor(event.category);
  const bookable = canBook(availability);

  const buttonLabel =
    availability.kind === 'started' ? 'Already started' : availability.kind === 'sold_out' ? 'Sold out' : 'Book tickets';

  return (
    <article className="ticket rise flex flex-col bg-gradient-to-b from-ink-800 to-ink-900 ring-1 ring-white/5 transition hover:-translate-y-1 hover:ring-ticket/40 rounded-3xl" style={{ ['--cut' as string]: '66%' }}>
      <div className="flex-1 p-5 pb-6">
        <div className="flex items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${style.chip}`}>
            <span aria-hidden>{style.glyph}</span>
            {style.label}
          </span>
          <span className="font-mono text-xs text-ink-500">{event.code}</span>
        </div>
        <h3 className="mt-4 font-display text-xl leading-snug font-semibold text-white">{event.name}</h3>
        <p className="mt-1 text-sm text-ink-300">📍 {event.venue}</p>
        <div className="mt-4 flex items-center gap-3 text-sm">
          <div className="rounded-xl bg-white/5 px-3 py-1.5">
            <div className="font-medium text-white">{formatDate(event.startsAt)}</div>
            <div className="text-xs text-ink-300">{formatTime(event.startsAt)}</div>
          </div>
          <SeatsBadge availability={availability} />
        </div>
      </div>

      <div className="border-t-2 border-dashed border-white/10 p-5 pt-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-ink-500">Price per ticket</div>
            <div className="font-display text-2xl font-bold text-ticket">{formatPrice(event.price)}</div>
          </div>
          <Button onClick={() => onBook(event)} disabled={!bookable} aria-label={`${buttonLabel}: ${event.name}`}>
            {buttonLabel}
          </Button>
        </div>
      </div>
    </article>
  );
}

function SeatsBadge({ availability }: { availability: ReturnType<typeof getAvailability> }) {
  switch (availability.kind) {
    case 'started':
      return <span className="text-xs font-semibold text-ink-500">Started</span>;
    case 'sold_out':
      return <span className="rounded-full bg-pulse/15 px-2.5 py-1 text-xs font-semibold text-pulse">Sold out</span>;
    case 'low':
      return <span className="rounded-full bg-ticket/15 px-2.5 py-1 text-xs font-semibold text-ticket">Only {availability.seatsLeft} left</span>;
    case 'open':
      return <span className="text-xs text-ink-300">{availability.seatsLeft} seats left</span>;
  }
}
