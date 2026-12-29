import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, XCircle } from 'lucide-react';
import api, { formatINR, formatDate, extractError } from '../services/api';
import { LoadingSpinner, StatusBadge, EmptyState } from '../components/UI';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/bookings/my').then((res) => setBookings(res.data.bookings || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const cancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await api.patch(`/bookings/${id}/cancel`);
      setMsg('Booking cancelled.');
      load();
    } catch (err) {
      setMsg(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">My Hotel Bookings</h2>
          <p className="text-sm text-slate-500">Track status and booking history (demo inventory — no live payment).</p>
        </div>
        <Link to="/hotels" className="btn-primary">Browse Hotels</Link>
      </div>

      {msg && <div className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white">{msg}</div>}

      {bookings.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="No hotel bookings yet" description="Explore hotels across India and submit your first booking request." action={<Link to="/hotels" className="btn-primary">Find Stays</Link>} />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">{b.booking_ref}</span>
                  <StatusBadge status={b.status} />
                </div>
                <h3 className="font-display text-lg font-bold text-ink-900">{b.hotel_name}</h3>
                <p className="text-xs text-slate-500">{b.room_type} · {b.city} · {b.guests} guest(s)</p>
                <p className="text-xs font-medium text-slate-700">{formatDate(b.check_in)} → {formatDate(b.check_out)} ({b.nights} nights)</p>
                {b.admin_note && <p className="text-xs text-amber-700">Admin note: {b.admin_note}</p>}
              </div>
              <div className="flex flex-col items-start gap-2 sm:items-end">
                <p className="font-mono text-xl font-bold text-ink-900">{formatINR(b.total_amount)}</p>
                {['PENDING', 'CONFIRMED'].includes(b.status) && (
                  <button onClick={() => cancelBooking(b.id)} className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50">
                    <XCircle className="h-3.5 w-3.5" /> Cancel Booking
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
