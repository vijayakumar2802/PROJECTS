import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import api, { formatINR, formatDuration } from '../services/api';
import { StatusBadge, LoadingSpinner } from '../components/UI';

export default function AdminBikeTrips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/admin/bike-trips').then((res) => setTrips(res.data.trips || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this bike trip?')) return;
    await api.delete(`/admin/bike-trips/${id}`);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-ink-900">Bike Trip Management</h2>
        <p className="text-sm text-slate-500">{trips.length} rider-planned motorcycle trip(s).</p>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Trip &amp; Route</th>
                <th className="px-4 py-3">Rider</th>
                <th className="px-4 py-3">Bike Model</th>
                <th className="px-4 py-3">Distance / Time</th>
                <th className="px-4 py-3">Fuel Cost</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {trips.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-ink-900">{t.title}</p>
                    <p className="text-slate-500">{t.start_location} → {t.destination}</p>
                    {t.stops?.length > 0 && <p className="text-[11px] text-indigo-600">Stops: {t.stops.map((s) => s.location_name).join(', ')}</p>}
                  </td>
                  <td className="px-4 py-3">{t.user_name}<p className="text-slate-400">{t.user_email}</p></td>
                  <td className="px-4 py-3">{t.bike_model}</td>
                  <td className="px-4 py-3 font-mono">{t.distance_km} km / {formatDuration(t.estimated_duration_min)}</td>
                  <td className="px-4 py-3 font-mono font-bold text-teal-700">{formatINR(t.fuel_cost)}</td>
                  <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => remove(t.id)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
