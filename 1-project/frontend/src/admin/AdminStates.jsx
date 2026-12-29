import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, MapPin } from 'lucide-react';
import api, { extractError } from '../services/api';
import { Modal, StatusBadge, LoadingSpinner } from '../components/UI';

const emptyState = { name: '', code: '', type: 'STATE', region: 'North', capital: '', best_season: '', image_url: '', description: '', is_published: 1 };

export default function AdminStates() {
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [districtModal, setDistrictModal] = useState(null);
  const [districts, setDistricts] = useState([]);
  const [newDistrict, setNewDistrict] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/admin/states').then((res) => setStates(res.data.states || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const notify = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (form.id) await api.put(`/admin/states/${form.id}`, form);
      else await api.post('/admin/states', form);
      setForm(null);
      notify('State/UT saved!');
      load();
    } catch (err) {
      notify(extractError(err));
    }
  };

  const remove = async (id, name) => {
    if (!window.confirm(`Delete ${name}?`)) return;
    await api.delete(`/admin/states/${id}`);
    load();
  };

  const openDistricts = async (st) => {
    setDistrictModal(st);
    const res = await api.get(`/admin/states/${st.id}/districts`);
    setDistricts(res.data.districts || []);
  };

  const addDistrict = async (e) => {
    e.preventDefault();
    if (!newDistrict.trim()) return;
    await api.post(`/admin/states/${districtModal.id}/districts`, { name: newDistrict.trim() });
    setNewDistrict('');
    const res = await api.get(`/admin/states/${districtModal.id}/districts`);
    setDistricts(res.data.districts || []);
    load();
  };

  const removeDistrict = async (did) => {
    await api.delete(`/admin/districts/${did}`);
    setDistricts((d) => d.filter((x) => x.id !== did));
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">All India State Management</h2>
          <p className="text-sm text-slate-500">{states.length} States &amp; Union Territories managed.</p>
        </div>
        <div className="flex items-center gap-3">
          {msg && <span className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">{msg}</span>}
          <button onClick={() => setForm({ ...emptyState })} className="btn-primary"><Plus className="h-4 w-4" /> Add State / UT</button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Region</th>
                <th className="px-4 py-3">Capital</th>
                <th className="px-4 py-3 text-center">Places</th>
                <th className="px-4 py-3 text-center">Districts</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {states.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-mono font-bold text-slate-500">{s.code}</td>
                  <td className="px-4 py-2.5 font-bold text-ink-900">{s.name}</td>
                  <td className="px-4 py-2.5">{s.type === 'UNION_TERRITORY' ? 'UT' : 'State'}</td>
                  <td className="px-4 py-2.5">{s.region}</td>
                  <td className="px-4 py-2.5">{s.capital}</td>
                  <td className="px-4 py-2.5 text-center font-mono">{s.destination_count}</td>
                  <td className="px-4 py-2.5 text-center font-mono">{s.district_count}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={s.is_published ? 'PUBLISHED' : 'HIDDEN'} /></td>
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openDistricts(s)} className="rounded-lg p-1.5 text-teal-600 hover:bg-teal-50" title="Manage Districts"><MapPin className="h-4 w-4" /></button>
                      <button onClick={() => setForm({ ...s })} className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50" title="Edit"><Edit3 className="h-4 w-4" /></button>
                      <button onClick={() => remove(s.id, s.name)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50" title="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={Boolean(form)} onClose={() => setForm(null)} title={form?.id ? 'Edit State / UT' : 'Add State / UT'}>
        {form && (
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-text">Name</label><input required className="input-field" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
              <div><label className="label-text">Code</label><input required maxLength={6} className="input-field font-mono uppercase" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label-text">Type</label>
                <select className="input-field" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                  <option value="STATE">State</option>
                  <option value="UNION_TERRITORY">Union Territory</option>
                </select>
              </div>
              <div>
                <label className="label-text">Region</label>
                <select className="input-field" value={form.region} onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}>
                  {['North', 'South', 'East', 'West', 'Central', 'North-East', 'Islands'].map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div><label className="label-text">Capital</label><input required className="input-field" value={form.capital} onChange={(e) => setForm((f) => ({ ...f, capital: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-text">Best Season</label><input className="input-field" value={form.best_season || ''} onChange={(e) => setForm((f) => ({ ...f, best_season: e.target.value }))} /></div>
              <div>
                <label className="label-text">Publish</label>
                <select className="input-field" value={form.is_published ? 1 : 0} onChange={(e) => setForm((f) => ({ ...f, is_published: Number(e.target.value) }))}>
                  <option value={1}>Published</option>
                  <option value={0}>Hidden</option>
                </select>
              </div>
            </div>
            <div><label className="label-text">Image URL</label><input className="input-field" value={form.image_url || ''} onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))} /></div>
            <div><label className="label-text">Description</label><textarea rows={3} className="input-field" value={form.description || ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} /></div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Save</button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={Boolean(districtModal)} onClose={() => setDistrictModal(null)} title={`Districts — ${districtModal?.name || ''}`}>
        <form onSubmit={addDistrict} className="flex gap-2 mb-4">
          <input className="input-field" placeholder="Add new district..." value={newDistrict} onChange={(e) => setNewDistrict(e.target.value)} />
          <button type="submit" className="btn-primary shrink-0">Add</button>
        </form>
        <div className="space-y-2">
          {districts.map((dt) => (
            <div key={dt.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2 text-sm">
              <span className="font-medium">{dt.name}</span>
              <button onClick={() => removeDistrict(dt.id)} className="text-rose-500 hover:text-rose-700"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          {!districts.length && <p className="text-xs text-slate-400">No districts added yet.</p>}
        </div>
      </Modal>
    </div>
  );
}
