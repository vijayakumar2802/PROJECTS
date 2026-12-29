import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement,
  PointElement, LineElement, Tooltip, Legend,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Download } from 'lucide-react';
import api, { formatINR } from '../services/api';
import { LoadingSpinner, StatCard } from '../components/UI';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Tooltip, Legend);

export default function AdminReports() {
  const [data, setData] = useState(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/admin/reports', { params: { from: from || undefined, to: to || undefined } })
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const exportCsv = async (type) => {
    const token = localStorage.getItem('rv_admin_token');
    const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/admin/reports/export?type=${type}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `routevibe-${type}-report.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading && !data) return <LoadingSpinner />;

  const userChart = {
    labels: (data?.monthlyUsers || []).map((m) => m.month),
    datasets: [{ label: 'New Users', data: (data?.monthlyUsers || []).map((m) => m.count), borderColor: '#e85d04', backgroundColor: 'rgba(232,93,4,0.2)', tension: 0.35 }],
  };

  const bookingStatusChart = {
    labels: (data?.bookingsByStatus || []).map((b) => b.status),
    datasets: [{ data: (data?.bookingsByStatus || []).map((b) => b.count), backgroundColor: ['#f59e0b', '#0d9488', '#e11d48', '#64748b', '#4f46e5'] }],
  };

  const stateChart = {
    labels: (data?.topStates || []).map((s) => s.code),
    datasets: [{ label: 'Destinations', data: (data?.topStates || []).map((s) => s.destinations), backgroundColor: '#3730a3' }, { label: 'Bookings', data: (data?.topStates || []).map((s) => s.bookings), backgroundColor: '#e85d04' }],
  };

  const ts = data?.tripStats || {};

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">Reports &amp; Analytics</h2>
          <p className="text-sm text-slate-500">Growth metrics, trip statistics, popular destinations, and CSV exports.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => exportCsv('users')} className="btn-secondary text-xs"><Download className="h-3.5 w-3.5" /> Users CSV</button>
          <button onClick={() => exportCsv('bookings')} className="btn-secondary text-xs"><Download className="h-3.5 w-3.5" /> Bookings CSV</button>
          <button onClick={() => exportCsv('trips')} className="btn-secondary text-xs"><Download className="h-3.5 w-3.5" /> Trips CSV</button>
        </div>
      </div>

      {/* Date filter */}
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <div><label className="label-text">From Date</label><input type="date" className="input-field" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div><label className="label-text">To Date</label><input type="date" className="input-field" value={to} onChange={(e) => setTo(e.target.value)} /></div>
        <button onClick={load} className="btn-primary">Apply Filter</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Bike Trips" value={ts.bike_count || 0} sub={`${ts.bike_total_km || 0} total km`} color="teal" />
        <StatCard label="Avg Bike Fuel" value={formatINR(ts.bike_avg_fuel || 0)} color="brand" />
        <StatCard label="Car Trips" value={ts.car_count || 0} sub={`${ts.car_total_km || 0} total km`} color="indigo" />
        <StatCard label="Avg Car Budget" value={formatINR(ts.car_avg_budget || 0)} color="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="mb-4 font-display text-base font-bold">Monthly User Registrations</h3>
          <Line data={userChart} options={{ responsive: true, plugins: { legend: { display: false } } }} />
        </div>
        <div className="card p-5">
          <h3 className="mb-4 font-display text-base font-bold">Bookings by Status</h3>
          <div className="mx-auto max-w-xs">
            <Doughnut data={bookingStatusChart} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="mb-4 font-display text-base font-bold">Top States (Destinations &amp; Bookings)</h3>
          <Bar data={stateChart} options={{ responsive: true }} />
        </div>

        <div className="card p-5">
          <h3 className="mb-3 font-display text-base font-bold">Popular Destinations</h3>
          <div className="divide-y divide-slate-100 text-xs">
            {(data?.popularDestinations || []).map((d) => (
              <div key={d.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-bold text-ink-900">{d.name}</p>
                  <p className="text-slate-400">{d.state_name} · {d.category}</p>
                </div>
                <span className="font-mono text-amber-600 font-semibold">★ {Number(d.rating_avg).toFixed(1)} · {d.wishlist_saves} saves</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
