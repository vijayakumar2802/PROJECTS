import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Compass, Mail, Lock, ArrowRight } from 'lucide-react';
import api, { extractError } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function UserLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      loginUser(res.data.token, res.data.user);
      navigate(location.state?.from || '/user/dashboard', { replace: true });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card md:grid-cols-2">
        <div className="relative hidden flex-col justify-between bg-ink-900 p-10 text-white md:flex">
          <img
            src="https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900&q=80"
            alt="Himalayan highway"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="relative">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500">
              <Compass className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight">
              Your next Indian adventure starts here.
            </h2>
            <p className="mt-3 text-sm text-slate-300">
              Save bike &amp; car trips, build custom budgets, shortlist dream destinations, and manage hotel booking requests.
            </p>
          </div>
          <div className="relative rounded-2xl bg-white/10 p-4 text-xs backdrop-blur">
            <p className="font-semibold text-amber-300">Demo Traveler Account</p>
            <p className="mt-1 font-mono text-slate-200">aarav@example.com / User@12345</p>
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <h1 className="font-display text-2xl font-extrabold text-ink-900">Sign In to RouteVibe</h1>
          <p className="mt-1 text-sm text-slate-500">Access your personal travel dashboard.</p>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-text">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="input-field !pl-10"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="label-text !mb-0">Password</label>
                <Link to="/forgot-password" className="text-xs font-semibold text-brand-600 hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="Enter your password"
                  className="input-field !pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
              {loading ? 'Signing In...' : 'Login'} <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            New to RouteVibe?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:underline">
              Register New Account
            </Link>
          </p>
          <p className="mt-3 text-center text-xs text-slate-400">
            Administrator?{' '}
            <Link to="/admin/login" className="font-semibold text-ink-700 hover:underline">
              Go to Admin Portal →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
