import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../api/client';
import { Button, ErrorNote, Field } from '../components/ui';
import { useAuth } from '../context/AuthContext';

/** One form component serves both /login and /register. */
export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  if (user) return <Navigate to={redirectTo} replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (isRegister) await register(form.name, form.email, form.password);
      else await login(form.email, form.password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reach the server');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl items-center gap-10 py-6 md:grid-cols-2 md:py-14">
      <div className="hidden md:block">
        <p className="font-display text-5xl leading-[1.05] font-bold text-white">
          Your next <span className="bg-gradient-to-r from-ticket to-pulse bg-clip-text text-transparent">unforgettable</span> night starts here.
        </p>
        <p className="mt-5 max-w-md text-ink-300">Concerts, conferences, big matches and stage shows — find them, book them, and keep every ticket in one place.</p>
      </div>

      <form onSubmit={submit} className="rise space-y-4 rounded-3xl bg-ink-800/80 p-6 ring-1 ring-white/10 backdrop-blur sm:p-8">
        <h1 className="font-display text-2xl font-bold text-white">{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        {isRegister && (
          <Field label="Full name" autoComplete="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        )}
        <Field label="Email" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Field
          label="Password"
          type="password"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          required
          minLength={isRegister ? 8 : undefined}
          hint={isRegister ? 'At least 8 characters' : undefined}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <ErrorNote message={error} />
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
        </Button>
        <p className="text-center text-sm text-ink-300">
          {isRegister ? 'Already have an account? ' : 'New here? '}
          <Link to={isRegister ? '/login' : '/register'} state={location.state} className="font-semibold text-ticket hover:underline">
            {isRegister ? 'Log in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </div>
  );
}
