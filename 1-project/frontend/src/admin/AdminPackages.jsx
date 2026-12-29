import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import api, { formatINR, extractError } from '../services/api';
import { Modal, StatusBadge, LoadingSpinner } from '../components/UI';

const emptyPkg = {
  state_id: '', title: '', duration_days: 5, price_per_person: 18000, category: 'Adventure',
  description: '', image_url: '', highlights: '', itinerary: '', is_featured: 0, is_published: 1,
};

export default function AdminPackages() {
  const [packages, setPackages] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/admin/packages'), api.get('/admin/states')])
      .then(([p, s]) => {
        setPackages(p.data.packages || []);
        setStates(s.data.states || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (form.id) await api.put(`/admin/packages/${form.id}`, form);
      else await api.post('/admin/packages', form);
      setForm(null);
      setMsg('Package saved!');
      setTimeout(() => setMsg(''), 2500);
      load();
    } catch (err) {
      setMsg(extractError(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this package?')) return;
    await api.delete(`/admin/packages/${id}`);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">Travel Package Management</h2>
          <p className="text-sm text-slate-500">{packages.length} curated tour package(s).</p>
        </div>
        <div className="flex items-center gap-3">
          {msg && <span className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">{msg}</span>}
          <button onClick={() => setForm({ ...emptyPkg })} className="btn-primary"><Plus className="h-4 w-4" /> Add Package</button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {packages.map((p) => (
          <div key={p.id} className="card p-5 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <span className="badge bg-brand-50 text-brand-600">{p.category} · {p.duration_days}D</span>
                <h3 className="mt-1 font-display text-base font-bold">{p.title}</h3>
                <p className="text-xs text-slate-500">{p.state_name || 'Pan-India'}</p>
              </div>
              <StatusBadge status={p.is_published ? 'PUBLISHED' : 'HIDDEN'} />
            </div>
            <p className="text-xs text-slate-600 line-clamp-2">{p.description}</p>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="font-mono text-base font-bold">{formatINR(p.price_per_person)}</span>
              <div className="flex gap-1">
                <button onClick={() => setForm({ ...p, highlights: (p.highlights || []).join(', ') })} className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50"><Edit3 className="h-4 w-4" /></button>
                <button onClick={() => remove(p.id)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={Boolean(form)} onClose={() => setForm(null)} title={form?.id ? 'Edit Package' : 'Add Package'} maxWidth="max-w-2xl">
        {form && (
          <form onSubmit={save} className="space-y-4">
            <div><label className="label-text">Title</label><input required className="input-field" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="label-text">State</label><select className="input-field" value={form.state_id || ''} onChange={(e) => setForm((f) => ({ ...f, state_id: e.target.value }))}><option value="">Pan-India</option>{states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
              <div><label className="label-text">Days</label><input type="number" min="1" className="input-field font-mono" value={form.duration_days} onChange={(e) => setForm((f) => ({ ...f, duration_days: e.target.value }))} /></div>
              <div><label className="label-text">Price ₹</label><input required type="number" className="input-field font-mono" value={form.price_per_person} onChange={(e) => setForm((f) => ({ ...f, price_per_person: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-text">Category</label><input className="input-field" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} /></div>
              <div><label className="label-text">Image URL</label><input className="input-field" value={form.image_url || ''} onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))} /></div>
            </div>
            <div><label className="label-text">Highlights (comma-separated)</label><input className="input-field" value={form.highlights} onChange={(e) => setForm((f) => ({ ...f, highlights: e.target.value }))} /></div>
            <div><label className="label-text">Description</label><textarea rows={2} className="input-field" value={form.description || ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} /></div>
            <div><label className="label-text">Itinerary Summary</label><textarea rows={2} className="input-field" value={form.itinerary || ''} onChange={(e) => setForm((f) => ({ ...f, itinerary: e.target.value }))} /></div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Save Package</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
