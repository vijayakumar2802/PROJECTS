import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import api, { extractError } from '../services/api';
import { Modal, StatusBadge, LoadingSpinner } from '../components/UI';

const emptyDest = {
  state_id: '', name: '', category: 'Heritage', description: '', image_url: '',
  latitude: 20.5937, longitude: 78.9629, opening_hours: '6:00 AM – 6:00 PM',
  entry_fee: 0, entry_fee_label: '', best_season: 'Oct – Mar', nearby_attractions: '',
  is_featured: 0, is_published: 1,
};

export default function AdminDestinations() {
  const [destinations, setDestinations] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/admin/destinations'), api.get('/admin/states')])
      .then(([d, s]) => {
        setDestinations(d.data.destinations || []);
        setStates(s.data.states || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const notify = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  const uploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await api.post('/admin/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((f) => ({ ...f, image_url: res.data.url }));
      notify('Photo uploaded!');
    } catch (err) {
      notify(extractError(err));
    }
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (form.id) await api.put(`/admin/destinations/${form.id}`, form);
      else await api.post('/admin/destinations', form);
      setForm(null);
      notify('Destination saved!');
      load();
    } catch (err) {
      notify(extractError(err));
    }
  };

  const remove = async (id, name) => {
    if (!window.confirm(`Delete ${name}?`)) return;
    await api.delete(`/admin/destinations/${id}`);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">Destination Management</h2>
          <p className="text-sm text-slate-500">{destinations.length} tourist place(s) across India.</p>
        </div>
        <div className="flex items-center gap-3">
          {msg && <span className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">{msg}</span>}
          <button onClick={() => setForm({ ...emptyDest, state_id: states[0]?.id || '' })} className="btn-primary">
            <Plus className="h-4 w-4" /> Add Destination
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Destination</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Coordinates</th>
                <th className="px-4 py-3">Season</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {destinations.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-bold text-ink-900">{d.name} {d.is_featured ? <span className="ml-1 text-amber-500">★</span> : null}</td>
                  <td className="px-4 py-2.5">{d.state_name}</td>
                  <td className="px-4 py-2.5"><span className="badge bg-slate-100 text-slate-700">{d.category}</span></td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500">{Number(d.latitude).toFixed(3)}, {Number(d.longitude).toFixed(3)}</td>
                  <td className="px-4 py-2.5 text-slate-500">{d.best_season}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={d.is_published ? 'PUBLISHED' : 'HIDDEN'} /></td>
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => setForm({ ...d })} className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50"><Edit3 className="h-4 w-4" /></button>
                      <button onClick={() => remove(d.id, d.name)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={Boolean(form)} onClose={() => setForm(null)} title={form?.id ? 'Edit Destination' : 'Add Destination'} maxWidth="max-w-2xl">
        {form && (
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-text">Name</label><input required className="input-field" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
              <div>
                <label className="label-text">State / UT</label>
                <select required className="input-field" value={form.state_id} onChange={(e) => setForm((f) => ({ ...f, state_id: e.target.value }))}>
                  {states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="label-text">Category</label><input className="input-field" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} /></div>
              <div><label className="label-text">Latitude</label><input type="number" step="any" className="input-field font-mono" value={form.latitude} onChange={(e) => setForm((f) => ({ ...f, latitude: e.target.value }))} /></div>
              <div><label className="label-text">Longitude</label><input type="number" step="any" className="input-field font-mono" value={form.longitude} onChange={(e) => setForm((f) => ({ ...f, longitude: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-text">Opening Hours</label><input className="input-field" value={form.opening_hours || ''} onChange={(e) => setForm((f) => ({ ...f, opening_hours: e.target.value }))} /></div>
              <div><label className="label-text">Entry Fee Label</label><input className="input-field" placeholder="e.g. ₹50 Indian" value={form.entry_fee_label || ''} onChange={(e) => setForm((f) => ({ ...f, entry_fee_label: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-text">Best Season</label><input className="input-field" value={form.best_season || ''} onChange={(e) => setForm((f) => ({ ...f, best_season: e.target.value }))} /></div>
              <div><label className="label-text">Entry Fee (Numeric ₹)</label><input type="number" className="input-field font-mono" value={form.entry_fee} onChange={(e) => setForm((f) => ({ ...f, entry_fee: e.target.value }))} /></div>
            </div>
            <div>
              <label className="label-text">Photo URL or Upload</label>
              <div className="flex gap-2">
                <input className="input-field" value={form.image_url || ''} onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))} placeholder="https://..." />
                <label className="btn-secondary shrink-0 cursor-pointer text-xs">
                  Upload<input type="file" accept="image/*" className="hidden" onChange={uploadPhoto} />
                </label>
              </div>
            </div>
            <div><label className="label-text">Description</label><textarea required rows={3} className="input-field" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} /></div>
            <div><label className="label-text">Nearby Attractions</label><input className="input-field" value={form.nearby_attractions || ''} onChange={(e) => setForm((f) => ({ ...f, nearby_attractions: e.target.value }))} /></div>
            <div className="flex items-center gap-6 text-xs font-semibold">
              <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(form.is_featured)} onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked ? 1 : 0 }))} /> Featured on Home</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(form.is_published)} onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked ? 1 : 0 }))} /> Published</label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Save Destination</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
