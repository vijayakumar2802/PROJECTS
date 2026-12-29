import React, { useEffect, useState } from 'react';
import { Plus, ShieldCheck } from 'lucide-react';
import api, { formatDate, extractError } from '../services/api';
import { Modal, StatusBadge, LoadingSpinner } from '../components/UI';
import { useAuth } from '../context/AuthContext';

export default function AdminAdmins() {
  const { admin: me } = useAuth();
  const [admins, setAdmins] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/admin/admins').then((res) => {
      setAdmins(res.data.admins || []);
      setLogs(res.data.activityLogs || []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/admins', form);
      setForm(null);
      setMsg('Admin created!');
      load();
    } catch (err) {
      setMsg(extractError(err));
    }
  };

  const toggle = async (a) => {
    try {
      await api.patch(`/admin/admins/${a.id}/status`, { status: a.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' });
      load();
    } catch (err) {
      setMsg(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">Admin Management &amp; Audit Logs</h2>
          <p className="text-sm text-slate-500">Role-based admin accounts and security activity trail.</p>
        </div>
        {me?.role === 'SUPER_ADMIN' && (
          <button onClick={() => setForm({ full_name: '', email: '', phone: '', password: '', role: 'ADMIN' })} className="btn-primary">
            <Plus className="h-4 w-4" /> Add Admin
          </button>
        )}
      </div>

      {msg && <div className="rounded-xl bg-ink-900 px-4 py-2 text-xs text-white">{msg}</div>}

      <div className="card overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Admin</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Last Login</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {admins.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3"><p className="font-bold">{a.full_name}</p><p className="text-slate-400">{a.email}</p></td>
                <td className="px-4 py-3"><span className="badge bg-indigo-50 text-indigo-700"><ShieldCheck className="mr-1 h-3 w-3" /> {a.role}</span></td>
                <td className="px-4 py-3 text-slate-500">{a.last_login ? formatDate(a.last_login) : 'Never'}</td>
                <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                <td className="px-4 py-3 text-right">
                  {me?.role === 'SUPER_ADMIN' && a.id !== me.id && (
                    <button onClick={() => toggle(a)} className="btn-secondary !py-1 !px-2.5 text-xs">
                      {a.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card p-5">
        <h3 className="font-display text-base font-bold">Audit Activity Logs</h3>
        <div className="mt-3 divide-y divide-slate-100 text-xs max-h-96 overflow-y-auto">
          {logs.map((l) => (
            <div key={l.id} className="flex flex-wrap justify-between gap-2 py-2.5">
              <div><span className="font-mono font-bold text-indigo-700">{l.action}</span> — <strong>{l.actor_name}</strong> ({l.actor_type}) {l.details && `· ${l.details}`}</div>
              <span className="text-slate-400">{formatDate(l.created_at)}</span>
            </div>
          ))}
        </div>
      </div>

      <Modal open={Boolean(form)} onClose={() => setForm(null)} title="Create Admin Account">
        {form && (
          <form onSubmit={save} className="space-y-4">
            <div><label className="label-text">Full Name</label><input required className="input-field" value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} /></div>
            <div><label className="label-text">Email</label><input required type="email" className="input-field" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-text">Phone</label><input className="input-field" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} /></div>
              <div>
                <label className="label-text">Role</label>
                <select className="input-field" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
                  <option value="ADMIN">ADMIN</option>
                  <option value="MODERATOR">MODERATOR</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </select>
              </div>
            </div>
            <div><label className="label-text">Initial Password</label><input required type="password" minLength={6} className="input-field" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} /></div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Create Admin</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
