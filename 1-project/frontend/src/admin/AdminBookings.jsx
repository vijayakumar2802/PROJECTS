import React, { useEffect, useState } from 'react';
import { Check, X, Ban, CheckCheck } from 'lucide-react';
import api, { formatINR, formatDate, extractError } from '../services/api';
import { StatusBadge, LoadingSpinner } from '../components/UI';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    api
      .get('/admin/bookings', { params: statusFilter ? { status: statusFilter } : {} })
      .then((res) => setBookings(res.data.bookings || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const updateStatus = async (id, status) => {
    let admin_note = '';
    if (status === 'REJECTED') {
      admin_note = window.prompt('Optional reason for rejection:') || '';
    }
    try {
      await api.patch(`/admin/bookings/${id}/status`, { status, admin_note });
      setMsg(`Booking updated to ${status}`);
      setTimeout(() => setMsg(''), 3000);
      load();
    } catch (err) {
      setMsg(extractError(err));
      setTimeout(() => setMsg(''), 4000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">Booking Management</h2>
          <p className="text-sm text-slate-500">Overlapping confirmed reservations on the same room are automatically blocked.</p>
        </div>
        {msg && <span className="rounded-xl bg-ink-900 px-4 py-2 text-xs font-semibold text-white">{msg}</span>}
      </div>

      <div className="flex flex-wrap gap-2">
        {['', 'PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED'].map((st) => (
          <button
            key={st || 'all'}
            onClick={() => setStatusFilter(st)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              statusFilter === st ? 'bg-brand-500 text-white' : 'border border-slate-200 bg-white text-slate-600'
            }`}
          >
            {st || 'All Bookings'}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Ref</th>
                  <th className="px-4 py-3">Guest</th>
                  <th className="px-4 py-3">Hotel &amp; Room</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-mono font-bold text-slate-600">{b.booking_ref}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-ink-900">{b.guest_name}</p>
                      <p className="text-slate-400">{b.guest_email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{b.hotel_name}</p>
                      <p className="text-slate-400">{b.room_type} · {b.guests} guest(s)</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(b.check_in)} → {formatDate(b.check_out)}<p className="text-slate-400">{b.nights} night(s)</p></td>
                    <td className="px-4 py-3 font-mono font-bold">{formatINR(b.total_amount)}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        {b.status === 'PENDING' && (
                          <>
                            <button onClick={() => updateStatus(b.id, 'CONFIRMED')} className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100" title="Confirm"><Check className="h-4 w-4" /></button>
                            <button onClick={() => updateStatus(b.id, 'REJECTED')} className="rounded-lg bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100" title="Reject"><X className="h-4 w-4" /></button>
                          </>
                        )}
                        {b.status === 'CONFIRMED' && (
                          <>
                            <button onClick={() => updateStatus(b.id, 'COMPLETED')} className="rounded-lg bg-indigo-50 p-1.5 text-indigo-700 hover:bg-indigo-100" title="Complete"><CheckCheck className="h-4 w-4" /></button>
                            <button onClick={() => updateStatus(b.id, 'CANCELLED')} className="rounded-lg bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100" title="Cancel"><Ban className="h-4 w-4" /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
