import React, { useState } from 'react';
import { Save } from 'lucide-react';
import api, { extractError, formatDate } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function UserProfile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    city: user?.city || '',
    bio: user?.bio || '',
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setError('');
    try {
      const res = await api.put('/user/profile', form);
      refreshUser(res.data.user);
      setMsg('Profile updated successfully!');
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-ink-900">My Profile</h2>
        <p className="text-sm text-slate-500">Manage your traveler information.</p>
      </div>

      {msg && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{msg}</div>}
      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Full Name</label>
            <input required className="input-field" value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} />
          </div>
          <div>
            <label className="label-text">Email (Read-only)</label>
            <input disabled className="input-field bg-slate-50 text-slate-500" value={user?.email || ''} />
          </div>
          <div>
            <label className="label-text">Phone Number</label>
            <input required className="input-field" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </div>
          <div>
            <label className="label-text">City</label>
            <input className="input-field" placeholder="Your home city" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
          </div>
        </div>
        <div>
          <label className="label-text">Traveler Bio</label>
          <textarea className="input-field" rows={3} placeholder="Tell us about your favorite routes..." value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} />
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-xs text-slate-400">Member since {formatDate(user?.created_at)}</span>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
