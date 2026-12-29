import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api, { extractError } from '../services/api';
import SafeImage from '../components/SafeImage';
import { Modal, LoadingSpinner } from '../components/UI';

export default function AdminGallery() {
  const [items, setItems] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/admin/gallery'), api.get('/admin/states')])
      .then(([g, s]) => {
        setItems(g.data.items || []);
        setStates(s.data.states || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const uploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    const res = await api.post('/admin/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setForm((f) => ({ ...f, image_url: res.data.url }));
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/gallery', form);
      setForm(null);
      setMsg('Photo added to gallery!');
      setTimeout(() => setMsg(''), 2500);
      load();
    } catch (err) {
      setMsg(extractError(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete photo?')) return;
    await api.delete(`/admin/gallery/${id}`);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">Gallery Management</h2>
          <p className="text-sm text-slate-500">{items.length} photo(s) published.</p>
        </div>
        <div className="flex items-center gap-3">
          {msg && <span className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">{msg}</span>}
          <button onClick={() => setForm({ title: '', category: 'Mountains', state_id: '', image_url: '', caption: '' })} className="btn-primary">
            <Plus className="h-4 w-4" /> Add Photo
          </button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="card overflow-hidden">
            <SafeImage src={item.image_url} alt={item.title} className="h-48 w-full object-cover" />
            <div className="flex items-center justify-between p-4">
              <div>
                <p className="text-xs font-semibold text-brand-600">{item.category} · {item.state_name || 'India'}</p>
                <h4 className="font-display text-sm font-bold text-ink-900">{item.title}</h4>
              </div>
              <button onClick={() => remove(item.id)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={Boolean(form)} onClose={() => setForm(null)} title="Add Gallery Photo">
        {form && (
          <form onSubmit={save} className="space-y-4">
            <div><label className="label-text">Title</label><input required className="input-field" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-text">Category</label><input className="input-field" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} /></div>
              <div><label className="label-text">State</label><select className="input-field" value={form.state_id} onChange={(e) => setForm((f) => ({ ...f, state_id: e.target.value }))}><option value="">All India</option>{states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
            </div>
            <div>
              <label className="label-text">Image URL or Upload</label>
              <div className="flex gap-2">
                <input required className="input-field" value={form.image_url} onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))} />
                <label className="btn-secondary shrink-0 cursor-pointer text-xs">Upload<input type="file" accept="image/*" className="hidden" onChange={uploadPhoto} /></label>
              </div>
            </div>
            <div><label className="label-text">Caption</label><input className="input-field" value={form.caption} onChange={(e) => setForm((f) => ({ ...f, caption: e.target.value }))} /></div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Publish Photo</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
