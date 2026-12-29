import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import api, { formatINR, extractError } from '../services/api';
import { Modal, StatusBadge, LoadingSpinner } from '../components/UI';

const emptyHotel = {
  state_id: '', name: '', address: '', city: '', description: '', image_url: '',
  facilities: 'Free WiFi, Parking, Restaurant', contact_phone: '', contact_email: '',
  rating: 4.5, price_min: 3000, is_featured: 0, is_published: 1,
};

export default function AdminHotels() {
  const [hotels, setHotels] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/admin/hotels'), api.get('/admin/states')])
      .then(([h, s]) => {
        setHotels(h.data.hotels || []);
        setStates(s.data.states || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const notify = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (form.id) await api.put(`/admin/hotels/${form.id}`, form);
      else await api.post('/admin/hotels', form);
      setForm(null);
      notify('Hotel saved!');
      load();
    } catch (err) {
      notify(extractError(err));
    }
  };

  const remove = async (id, name) => {
    if (!window.confirm(`Delete ${name}?`)) return;
    await api.delete(`/admin/hotels/${id}`);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">Hotel Management</h2>
          <p className="text-sm text-slate-500">{hotels.length} hotel(s) &amp; resort(s).</p>
        </div>
        <div className="flex items-center gap-3">
          {msg && <span className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">{msg}</span>}
          <button onClick={() => setForm({ ...emptyHotel, state_id: states[0]?.id || '' })} className="btn-primary"><Plus className="h-4 w-4" /> Add Hotel</button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Hotel</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Min Price</th>
                <th className="px-4 py-3 text-center">Rooms</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hotels.map((h) => (
                <tr key={h.id}>
                  <td className="px-4 py-2.5 font-bold text-ink-900">{h.name}</td>
                  <td className="px-4 py-2.5">{h.city}, {h.state_name}</td>
                  <td className="px-4 py-2.5 font-mono text-amber-600">★ {Number(h.rating).toFixed(1)}</td>
                  <td className="px-4 py-2.5 font-mono font-semibold">{formatINR(h.price_min)}</td>
                  <td className="px-4 py-2.5 text-center font-mono">{h.room_count}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={h.is_published ? 'PUBLISHED' : 'HIDDEN'} /></td>
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => setForm({ ...h, facilities: (h.facilities || []).join(', ') })} className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50"><Edit3 className="h-4 w-4" /></button>
                      <button onClick={() => remove(h.id, h.name)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={Boolean(form)} onClose={() => setForm(null)} title={form?.id ? 'Edit Hotel' : 'Add Hotel'} maxWidth="max-w-2xl">
        {form && (
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-text">Hotel Name</label><input required className="input-field" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
              <div>
                <label className="label-text">State</label>
                <select required className="input-field" value={form.state_id} onChange={(e) => setForm((f) => ({ ...f, state_id: e.target.value }))}>
                  {states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-text">City</label><input required className="input-field" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} /></div>
              <div><label className="label-text">Address</label><input required className="input-field" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="label-text">Min Price ₹</label><input type="number" className="input-field font-mono" value={form.price_min} onChange={(e) => setForm((f) => ({ ...f, price_min: e.target.value }))} /></div>
              <div><label className="label-text">Rating</label><input type="number" step="0.1" max="5" min="1" className="input-field font-mono" value={form.rating} onChange={(e) => setForm((f) => ({ ...f, rating: e.target.value }))} /></div>
              <div><label className="label-text">Phone</label><input className="input-field" value={form.contact_phone || ''} onChange={(e) => setForm((f) => ({ ...f, contact_phone: e.target.value }))} /></div>
            </div>
            <div><label className="label-text">Facilities (comma-separated)</label><input className="input-field" value={form.facilities} onChange={(e) => setForm((f) => ({ ...f, facilities: e.target.value }))} /></div>
            <div><label className="label-text">Image URL</label><input className="input-field" value={form.image_url || ''} onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))} /></div>
            <div><label className="label-text">Description</label><textarea rows={2} className="input-field" value={form.description || ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} /></div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Save Hotel</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
