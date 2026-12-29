import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import api from '../services/api';
import { LoadingSpinner } from '../components/UI';

const FIELD_LABELS = [
  ['site_name', 'Website Brand Name'],
  ['tagline', 'Tagline'],
  ['contact_email', 'Contact Email'],
  ['contact_phone', 'Contact Phone'],
  ['default_petrol_price', 'Default Petrol Price (₹/L)'],
  ['default_diesel_price', 'Default Diesel Price (₹/L)'],
  ['default_cng_price', 'Default CNG Price (₹/kg)'],
  ['default_ev_price', 'Default EV Charge (₹/unit)'],
  ['booking_disclaimer', 'Hotel Booking Disclaimer'],
  ['routing_disclaimer', 'Map Routing Disclaimer'],
];

export default function AdminSettings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/admin/settings').then((res) => setSettings(res.data.settings || {})).finally(() => setLoading(false));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    await api.put('/admin/settings', settings);
    setMsg('Website settings saved!');
    setTimeout(() => setMsg(''), 3000);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">Website Settings</h2>
          <p className="text-sm text-slate-500">Global configuration for RouteVibe branding, defaults, and disclaimers.</p>
        </div>
        {msg && <span className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white">{msg}</span>}
      </div>

      <form onSubmit={save} className="card space-y-4 p-6">
        {FIELD_LABELS.map(([key, label]) => (
          <div key={key}>
            <label className="label-text">{label}</label>
            {key.includes('disclaimer') ? (
              <textarea
                rows={2}
                className="input-field"
                value={settings[key] || ''}
                onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.value }))}
              />
            ) : (
              <input
                className="input-field"
                value={settings[key] || ''}
                onChange={(e) => setSettings((s) => ({ ...s, [key]: e.target.value }))}
              />
            )}
          </div>
        ))}
        <div className="flex justify-end pt-2">
          <button type="submit" className="btn-primary"><Save className="h-4 w-4" /> Save Settings</button>
        </div>
      </form>
    </div>
  );
}
