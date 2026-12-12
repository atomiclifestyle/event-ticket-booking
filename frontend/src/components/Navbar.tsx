import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'text-ink-300 hover:text-white'}`;

export function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const links = (
    <>
      <NavLink to="/" end className={linkClass} onClick={() => setOpen(false)}>Events</NavLink>
      {user && <NavLink to="/bookings" className={linkClass} onClick={() => setOpen(false)}>My bookings</NavLink>}
      {user?.role === 'admin' && <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>Manage</NavLink>}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-white">
          <span className="grid size-8 place-items-center rounded-lg bg-ticket text-base text-ink-950" aria-hidden>🎟</span>
          Stubly
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">{links}</nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm text-ink-300">
                {user.name}
                {user.role === 'admin' && <span className="ml-2 rounded-full bg-ticket/15 px-2 py-0.5 text-xs font-semibold text-ticket">Admin</span>}
              </span>
              <button onClick={logout} className="rounded-lg px-3 py-2 text-sm font-medium text-ink-300 ring-1 ring-white/10 hover:text-white">Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-ink-300 hover:text-white">Log in</Link>
              <Link to="/register" className="rounded-xl bg-ticket px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-ticket-dark">Sign up</Link>
            </>
          )}
        </div>

        <button className="rounded-lg p-2 text-ink-100 md:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? '✕' : '☰'}
        </button>
      </div>

      {open && (
        <div className="space-y-1 border-t border-white/5 px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">{links}</nav>
          <div className="pt-2">
            {user ? (
              <button onClick={() => { logout(); setOpen(false); }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-ink-300 ring-1 ring-white/10">Log out ({user.name})</button>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1 rounded-lg px-3 py-2 text-center text-sm text-ink-300 ring-1 ring-white/10">Log in</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="flex-1 rounded-xl bg-ticket px-3 py-2 text-center text-sm font-semibold text-ink-950">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
