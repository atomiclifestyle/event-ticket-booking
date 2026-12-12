import { useEffect, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-45';
const variants = {
  primary: 'bg-ticket text-ink-950 hover:bg-ticket-dark shadow-lg shadow-ticket/20',
  secondary: 'bg-ink-700 text-ink-100 hover:bg-ink-500/60 ring-1 ring-white/10',
  danger: 'bg-pulse/15 text-pulse ring-1 ring-pulse/40 hover:bg-pulse/25',
  ghost: 'text-ink-300 hover:bg-white/5 hover:text-white',
} as const;

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return <button className={`${buttonBase} ${variants[variant]} ${className}`} {...props} />;
}

const fieldBase =
  'w-full rounded-xl bg-ink-900 px-3.5 py-2.5 text-sm text-ink-100 ring-1 ring-white/10 placeholder:text-ink-500 focus:ring-2 focus:ring-ticket focus:outline-none';

export function Field({ label, hint, className = '', ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1.5 block font-medium text-ink-300">{label}</span>
      <input className={fieldBase} {...props} />
      {hint && <span className="mt-1 block text-xs text-ink-500">{hint}</span>}
    </label>
  );
}

export function SelectField({
  label,
  children,
  className = '',
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string; children: ReactNode }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1.5 block font-medium text-ink-300">{label}</span>
      <select className={fieldBase} {...props}>
        {children}
      </select>
    </label>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    panel.current?.querySelector<HTMLElement>('input, select, button')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
        className="rise max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-ink-800 p-6 shadow-2xl ring-1 ring-white/10 sm:max-w-lg sm:rounded-3xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-white">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-ink-300 hover:bg-white/10 hover:text-white">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl bg-pulse/10 px-3.5 py-2.5 text-sm text-pulse ring-1 ring-pulse/30">
      {message}
    </p>
  );
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-ink-300">
      <span className="size-5 animate-spin rounded-full border-2 border-ticket border-t-transparent" />
      {label}…
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-white/15 px-6 py-16 text-center">
      <p className="text-4xl" aria-hidden>🎟️</p>
      <h3 className="mt-3 font-display text-lg font-semibold text-white">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-ink-300">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
