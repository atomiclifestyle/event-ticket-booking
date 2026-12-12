const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
export const formatPrice = (amount: number): string => (amount === 0 ? 'Free' : currency.format(amount));

export const formatDate = (iso: string): string =>
  new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));

export const formatTime = (iso: string): string =>
  new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

export const formatDateTime = (iso: string): string => `${formatDate(iso)} · ${formatTime(iso)}`;

/** Value for <input type="datetime-local"> in the viewer's local zone. */
export const toLocalInputValue = (iso: string): string => {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;

export const categoryStyle: Record<string, { label: string; chip: string; glyph: string }> = {
  concert: { label: 'Concert', chip: 'bg-pulse/15 text-pulse ring-pulse/30', glyph: '🎸' },
  conference: { label: 'Conference', chip: 'bg-sky-400/15 text-sky-300 ring-sky-400/30', glyph: '🎤' },
  sports: { label: 'Sports', chip: 'bg-mint/15 text-mint ring-mint/30', glyph: '🏟️' },
  theatre: { label: 'Theatre', chip: 'bg-violet-400/15 text-violet-300 ring-violet-400/30', glyph: '🎭' },
};
export const styleFor = (category: string) =>
  categoryStyle[category] ?? { label: category, chip: 'bg-ink-700 text-ink-300 ring-ink-500/40', glyph: '🎟️' };
