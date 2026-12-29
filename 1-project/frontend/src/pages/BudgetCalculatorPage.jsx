import React, { useState } from 'react';
import { Calculator, Save, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api, { formatINR, extractError } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BudgetCalculatorPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: 'My India Road Trip',
    trip_type: 'CAR',
    fuel_cost: 3500,
    hotel_cost: 8000,
    food_cost: 3000,
    toll_cost: 750,
    entry_fee_cost: 400,
    other_cost: 1200,
    notes: '',
  });
  const [msg, setMsg] = useState('');

  const total =
    (Number(form.fuel_cost) || 0) +
    (Number(form.hotel_cost) || 0) +
    (Number(form.food_cost) || 0) +
    (Number(form.toll_cost) || 0) +
    (Number(form.entry_fee_cost) || 0) +
    (Number(form.other_cost) || 0);

  const items = [
    { key: 'fuel_cost', label: 'Fuel Expenses', color: 'bg-brand-500' },
    { key: 'hotel_cost', label: 'Hotel / Stay Expenses', color: 'bg-indigo-600' },
    { key: 'food_cost', label: 'Food & Dining', color: 'bg-teal-500' },
    { key: 'toll_cost', label: 'Toll & Highway Fees', color: 'bg-amber-500' },
    { key: 'entry_fee_cost', label: 'Monument / Entry Fees', color: 'bg-sky-500' },
    { key: 'other_cost', label: 'Other / Misc Expenses', color: 'bg-slate-500' },
  ];

  const handleSave = async () => {
    if (!user) {
      navigate('/login', { state: { from: '/budget-calculator' } });
      return;
    }
    try {
      await api.post('/user/budgets', form);
      setMsg('Budget saved to your User Dashboard!');
    } catch (err) {
      setMsg(extractError(err));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-500">Smart Planning</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
          Trip Budget Calculator
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Estimate your complete bike, car, or family holiday expense across all categories and save it directly to your account.
        </p>
      </div>

      {msg && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {msg}
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="card space-y-5 p-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="label-text">Trip Title</label>
              <input className="input-field" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </div>
            <div>
              <label className="label-text">Trip Mode</label>
              <select className="input-field" value={form.trip_type} onChange={(e) => setForm((f) => ({ ...f, trip_type: e.target.value }))}>
                <option value="CAR">Car Trip</option>
                <option value="BIKE">Bike Trip</option>
                <option value="GENERAL">General</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((it) => (
              <div key={it.key}>
                <label className="label-text flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${it.color}`} />
                  {it.label} (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  className="input-field font-mono"
                  value={form[it.key]}
                  onChange={(e) => setForm((f) => ({ ...f, [it.key]: e.target.value }))}
                />
              </div>
            ))}
          </div>

          <div>
            <label className="label-text">Notes (Optional)</label>
            <textarea
              className="input-field"
              rows={2}
              placeholder="e.g. Split among 4 friends, includes buffer..."
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={handleSave} className="btn-primary">
              <Save className="h-4 w-4" /> Save Budget to Account
            </button>
            <button
              onClick={() => setForm({ ...form, fuel_cost: 0, hotel_cost: 0, food_cost: 0, toll_cost: 0, entry_fee_cost: 0, other_cost: 0 })}
              className="btn-secondary"
            >
              <RotateCcw className="h-4 w-4" /> Reset Values
            </button>
          </div>
        </div>

        <div className="card flex flex-col justify-between p-6 bg-ink-900 text-white">
          <div>
            <div className="flex items-center gap-2 text-brand-400">
              <Calculator className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-widest">Total Estimate</span>
            </div>
            <p className="mt-3 font-mono text-4xl font-extrabold text-white">{formatINR(total)}</p>
            <p className="mt-1 text-xs text-slate-400">{form.title}</p>

            <div className="mt-6 space-y-3">
              {items.map((it) => {
                const val = Number(form[it.key]) || 0;
                const pct = total > 0 ? Math.round((val / total) * 100) : 0;
                return (
                  <div key={it.key}>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">{it.label}</span>
                      <span className="font-mono font-semibold">{formatINR(val)} ({pct}%)</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className={`h-full rounded-full ${it.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 rounded-xl bg-white/10 p-3.5 text-xs text-slate-300">
            <p className="font-semibold text-white">Split Estimator</p>
            <div className="mt-1.5 flex justify-between font-mono">
              <span>2 travelers:</span><span>{formatINR(total / 2)} each</span>
            </div>
            <div className="flex justify-between font-mono">
              <span>4 travelers:</span><span>{formatINR(total / 4)} each</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
