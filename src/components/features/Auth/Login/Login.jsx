import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Button from '../../../common/Button';
import Input from '../../../common/Input';
import { useAuth } from '../../../../hooks/useAuth';
import { isValidEmail } from '../../../../utils/validators';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(form.email)) return setError('Enter a valid email.');
    if (!form.password) return setError('Enter your password.');

    setSubmitting(true);
    try {
      await login(form);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (err) {
      // Backend isn't connected yet in this scaffold — see api/endpoints/auth.js
      setError(err.message || 'Could not sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-2">
      {/* Signature panel — the live line draws itself once, echoing a call connecting */}
      <div className="relative hidden items-center justify-center overflow-hidden border-r border-gray-100 lg:flex">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-white" />
        <svg viewBox="0 0 400 400" className="relative w-2/3 max-w-sm" aria-hidden="true">
          <circle cx="60" cy="200" r="6" className="fill-brand-500" />
          <circle cx="340" cy="200" r="6" className="fill-brand-500" />
          <path
            d="M 60 200 C 140 80, 260 320, 340 200"
            fill="none"
            stroke="#F97315"
            strokeWidth="1.5"
            strokeDasharray="1"
            pathLength="1"
            className="animate-line-draw"
            style={{ filter: 'drop-shadow(0 0 6px rgba(47,230,198,0.5))' }}
          />
        </svg>
        <div className="absolute bottom-16 left-16 right-16">
          <p className="text-mono-label mb-2">Encrypted peer connection</p>
          <p className="max-w-xs text-sm leading-relaxed text-gray-500">
            Nothing you send is stored on our servers — not the words, not the calls,
            not the files. The line exists only while you&apos;re both on it.
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <h1 className="mb-1 text-2xl font-semibold text-gray-900">Sign in</h1>
          <p className="mb-8 text-sm text-gray-500">Reconnect to your line.</p>

          <div className="space-y-4">
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </div>

          {error && <p className="mt-4 text-sm text-brand-700">{error}</p>}

          <Button type="submit" className="mt-6 w-full" disabled={submitting}>
            {submitting ? 'Connecting…' : 'Sign in'}
          </Button>

          <p className="mt-6 text-center text-sm text-gray-500">
            New here?{' '}
            <Link to="/signup" className="text-brand-600 hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
