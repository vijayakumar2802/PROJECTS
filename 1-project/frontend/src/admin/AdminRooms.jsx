import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import api, { formatINR, extractError } from '../services/api';
import { Modal, StatusBadge, LoadingSpinner } from '../components/UI';

const emptyRoom = {
  hotel_id: '', room_type: 'Deluxe Room', title: '', description: '', image_url: '',
  price_per_night: 3500, capacity: 2, total_units: 3, amenities: 'King Bed, WiFi, Breakfast', is_available: 1,
};

export default function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/admin/rooms'), api.get('/admin/hotels')])
      .then(([r, h]) => {
        setRooms(r.data.rooms || []);
        setHotels(h.data.hotels || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (form.id) await api.put(`/admin/rooms/${form.id}`, form);
      else await api.post('/admin/rooms', form);
      setForm(null);
      setMsg('Room saved!');
      setTimeout(() => setMsg(''), 2500);
      load();
    } catch (err) {
      setMsg(extractError(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this room?')) return;
    await api.delete(`/admin/rooms/${id}`);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">Room Management</h2>
          <p className="text-sm text-slate-500">{rooms.length} room types across all hotels.</p>
        </div>
        <div className="flex items-center gap-3">
          {msg && <span className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">{msg}</span>}
          <button onClick={() => setForm({ ...emptyRoom, hotel_id: hotels[0]?.id || '' })} className="btn-primary"><Plus className="h-4 w-4" /> Add Room</button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Hotel</th>
                <th className="px-4 py-3">Room Type</th>
                <th className="px-4 py-3">Price / Night</th>
                <th className="px-4 py-3 text-center">Capacity</th>
                <th className="px-4 py-3 text-center">Units</th>
                <th className="px-4 py-3">Availability</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2.5 font-semibold">{r.hotel_name}</td>
                  <td className="px-4 py-2.5"><p className="font-bold text-ink-900">{r.room_type}</p><p className="text-slate-400">{r.title}</p></td>
                  <td className="px-4 py-2.5 font-mono font-bold text-brand-600">{formatINR(r.price_per_night)}</td>
                  <td className="px-4 py-2.5 text-center font-mono">{r.capacity}</td>
                  <td className="px-4 py-2.5 text-center font-mono">{r.total_units}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={r.is_available ? 'ACTIVE' : 'HIDDEN'} /></td>
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => setForm({ ...r, amenities: (r.amenities || []).join(', ') })} className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50"><Edit3 className="h-4 w-4" /></button>
                      <button onClick={() => remove(r.id)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={Boolean(form)} onClose={() => setForm(null)} title={form?.id ? 'Edit Room' : 'Add Room'}>
        {form && (
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className="label-text">Hotel</label>
              <select required className="input-field" value={form.hotel_id} onChange={(e) => setForm((f) => ({ ...f, hotel_id: e.target.value }))}>
                {hotels.map((h) => <option key={h.id} value={h.id}>{h.name} ({h.city})</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-text">Room Type</label><input required className="input-field" value={form.room_type} onChange={(e) => setForm((f) => ({ ...f, room_type: e.target.value }))} /></div>
              <div><label className="label-text">Title</label><input required className="input-field" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="label-text">Price / Night ₹</label><input required type="number" className="input-field font-mono" value={form.price_per_night} onChange={(e) => setForm((f) => ({ ...f, price_per_night: e.target.value }))} /></div>
              <div><label className="label-text">Capacity</label><input type="number" min="1" className="input-field font-mono" value={form.capacity} onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))} /></div>
              <div><label className="label-text">Total Units</label><input type="number" min="1" className="input-field font-mono" value={form.total_units} onChange={(e) => setForm((f) => ({ ...f, total_units: e.target.value }))} /></div>
            </div>
            <div><label className="label-text">Amenities (comma-separated)</label><input className="input-field" value={form.amenities} onChange={(e) => setForm((f) => ({ ...f, amenities: e.target.value }))} /></div>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input type="checkbox" checked={Boolean(form.is_available)} onChange={(e) => setForm((f) => ({ ...f, is_available: e.target.checked ? 1 : 0 }))} /> Room Available for Booking
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Save Room</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
