import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../../common/Button';
import Input from '../../../common/Input';
import { useAuth } from '../../../../hooks/useAuth';
import { isValidEmail, isValidDisplayName, getPasswordIssues } from '../../../../utils/validators';

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const passwordIssues = form.password ? getPasswordIssues(form.password) : [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isValidDisplayName(form.name)) return setError('Name must be 2–40 characters.');
    if (!isValidEmail(form.email)) return setError('Enter a valid email.');
    if (passwordIssues.length) return setError('Password does not meet the requirements below.');

    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      // Backend isn't connected yet in this scaffold — see api/endpoints/auth.js
      setError(err.message || 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-2">
      <div className="relative hidden items-center justify-center overflow-hidden border-r border-gray-100 lg:flex">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-white" />
        <svg viewBox="0 0 400 400" className="relative w-2/3 max-w-sm" aria-hidden="true">
          <circle cx="60" cy="200" r="6" className="fill-gray-300" />
          <circle cx="340" cy="200" r="6" className="fill-brand-500" />
          <path
            d="M 60 200 L 340 200"
            fill="none"
            stroke="#D1D5DB"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
        </svg>
        <div className="absolute bottom-16 left-16 right-16">
          <p className="text-mono-label mb-2">Your account, your keys</p>
          <p className="max-w-xs text-sm leading-relaxed text-gray-500">
            Registering only creates an identity so people can find and verify
            you. It never creates a record of what you say.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <h1 className="mb-1 text-2xl font-semibold text-gray-900">Create your line</h1>
          <p className="mb-8 text-sm text-gray-500">Takes about a minute.</p>

          <div className="space-y-4">
            <Input
              label="Display name"
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
            <div>
              <Input
                label="Password"
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              />
              {form.password && (
                <ul className="mt-2 space-y-1">
                  {['At least 10 characters', 'One uppercase letter', 'One lowercase letter', 'One number', 'One symbol'].map(
                    (rule) => (
                      <li
                        key={rule}
                        className={`text-xs ${
                          passwordIssues.includes(rule) ? 'text-gray-400' : 'text-brand-600'
                        }`}
                      >
                        {passwordIssues.includes(rule) ? '○' : '●'} {rule}
                      </li>
                    )
                  )}
                </ul>
              )}
            </div>
          </div>

          {error && <p className="mt-4 text-sm text-brand-700">{error}</p>}

          <Button type="submit" className="mt-6 w-full" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create account'}
          </Button>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have a line?{' '}
            <Link to="/login" className="text-brand-600 hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
