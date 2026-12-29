import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Trash2 } from 'lucide-react';
import api, { formatINR, formatDate } from '../services/api';
import { LoadingSpinner, EmptyState } from '../components/UI';

export default function MyBudgets() {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/user/budgets').then((res) => setBudgets(res.data.budgets || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    await api.delete(`/user/budgets/${id}`);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">Saved Trip Budgets</h2>
          <p className="text-sm text-slate-500">All your estimated fuel, hotel, food, toll, and entry expenses.</p>
        </div>
        <Link to="/budget-calculator" className="btn-primary">+ New Budget</Link>
      </div>

      {budgets.length === 0 ? (
        <EmptyState icon={Calculator} title="No saved budgets" description="Use the Trip Budget Calculator to save your first estimate." action={<Link to="/budget-calculator" className="btn-primary">Open Calculator</Link>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {budgets.map((b) => (
            <div key={b.id} className="card p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="badge bg-indigo-50 text-indigo-700">{b.trip_type}</span>
                  <h3 className="mt-1 font-display text-base font-bold text-ink-900">{b.title}</h3>
                  <p className="text-xs text-slate-400">{formatDate(b.created_at)}</p>
                </div>
                <button onClick={() => remove(b.id)} className="text-rose-500 hover:text-rose-700"><Trash2 className="h-4 w-4" /></button>
              </div>
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                <div><span className="text-slate-400">Fuel</span><p className="font-mono font-semibold">{formatINR(b.fuel_cost)}</p></div>
                <div><span className="text-slate-400">Hotel</span><p className="font-mono font-semibold">{formatINR(b.hotel_cost)}</p></div>
                <div><span className="text-slate-400">Food</span><p className="font-mono font-semibold">{formatINR(b.food_cost)}</p></div>
                <div><span className="text-slate-400">Toll</span><p className="font-mono font-semibold">{formatINR(b.toll_cost)}</p></div>
                <div><span className="text-slate-400">Entry</span><p className="font-mono font-semibold">{formatINR(b.entry_fee_cost)}</p></div>
                <div><span className="text-slate-400">Other</span><p className="font-mono font-semibold">{formatINR(b.other_cost)}</p></div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-semibold text-slate-500">Total Trip Cost</span>
                <span className="font-mono text-lg font-extrabold text-brand-600">{formatINR(b.total_cost)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
