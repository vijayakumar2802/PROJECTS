import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck, Send } from 'lucide-react';
import api, { formatDate } from '../services/api';
import { LoadingSpinner } from '../components/UI';

export default function AdminNotifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [broadcast, setBroadcast] = useState({ title: '', message: '', link: '/destinations' });
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/admin/notifications').then((res) => setItems(res.data.notifications || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    await api.patch('/admin/notifications/all/read');
    load();
  };

  const sendBroadcast = async (e) => {
    e.preventDefault();
    const res = await api.post('/admin/notifications/broadcast', broadcast);
    setMsg(res.data.message);
    setBroadcast({ title: '', message: '', link: '/destinations' });
    setTimeout(() => setMsg(''), 3000);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <div className="xl:col-span-2 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-ink-900 flex items-center gap-2">
              <Bell className="h-6 w-6 text-brand-500" /> Admin Notifications
            </h2>
            <p className="text-sm text-slate-500">{items.filter((i) => !i.is_read).length} unread alert(s)</p>
          </div>
          <button onClick={markAllRead} className="btn-secondary text-xs"><CheckCheck className="h-4 w-4" /> Mark All Read</button>
        </div>

        <div className="space-y-2.5">
          {items.map((n) => (
            <div key={n.id} className={`card p-4 ${!n.is_read ? 'border-l-4 border-l-brand-500 bg-brand-50/30' : ''}`}>
              <div className="flex justify-between gap-2">
                <span className="badge bg-slate-100 text-slate-600">{n.type}</span>
                <span className="text-[11px] text-slate-400">{formatDate(n.created_at)}</span>
              </div>
              <h4 className="mt-1.5 text-sm font-bold text-ink-900">{n.title}</h4>
              <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <form onSubmit={sendBroadcast} className="card p-5 space-y-4">
          <h3 className="font-display text-base font-bold text-ink-900">Send Announcement</h3>
          <p className="text-xs text-slate-500">Broadcast a notification to all active registered users.</p>
          {msg && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">{msg}</p>}
          <div><label className="label-text">Title</label><input required className="input-field" value={broadcast.title} onChange={(e) => setBroadcast((b) => ({ ...b, title: e.target.value }))} /></div>
          <div><label className="label-text">Message</label><textarea required rows={3} className="input-field" value={broadcast.message} onChange={(e) => setBroadcast((b) => ({ ...b, message: e.target.value }))} /></div>
          <div><label className="label-text">Link (optional)</label><input className="input-field" value={broadcast.link} onChange={(e) => setBroadcast((b) => ({ ...b, link: e.target.value }))} /></div>
          <button type="submit" className="btn-primary w-full"><Send className="h-4 w-4" /> Send to All Users</button>
        </form>
      </div>
    </div>
  );
}
