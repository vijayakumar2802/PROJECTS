import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { extractError } from '../services/api';

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const requestReset = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message);
      if (res.data.reset_token_preview) {
        setToken(res.data.reset_token_preview);
      }
      setStep(2);
    } catch (err) {
      setError(extractError(err));
    }
  };

  const completeReset = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await api.post('/auth/reset-password', { token, password });
      setMessage(res.data.message);
      setStep(3);
    } catch (err) {
      setError(extractError(err));
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md p-8">
        <h1 className="font-display text-2xl font-extrabold text-ink-900">Reset Password</h1>
        <p className="mt-1 text-sm text-slate-500">Recover access to your RouteVibe account.</p>

        {error && <div className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-xs text-rose-700 border border-rose-200">{error}</div>}
        {message && <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-800 border border-emerald-200">{message}</div>}

        {step === 1 && (
          <form onSubmit={requestReset} className="mt-6 space-y-4">
            <div>
              <label className="label-text">Registered Email</label>
              <input type="email" required className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <button type="submit" className="btn-primary w-full">Send Reset Token</button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={completeReset} className="mt-6 space-y-4">
            <div>
              <label className="label-text">Reset Token</label>
              <input required className="input-field font-mono text-xs" value={token} onChange={(e) => setToken(e.target.value)} />
            </div>
            <div>
              <label className="label-text">New Password</label>
              <input type="password" required minLength={6} className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <button type="submit" className="btn-primary w-full">Update Password</button>
          </form>
        )}

        {step === 3 && (
          <Link to="/login" className="btn-primary mt-6 w-full">Back to Login</Link>
        )}

        <p className="mt-5 text-center text-xs text-slate-500">
          <Link to="/login" className="hover:underline">← Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}
