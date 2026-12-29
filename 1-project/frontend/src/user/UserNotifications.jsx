import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import api, { formatDate } from '../services/api';
import { LoadingSpinner, EmptyState } from '../components/UI';

export default function UserNotifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/user/notifications').then((res) => setItems(res.data.notifications || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    await api.patch('/user/notifications/all/read');
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">Notifications</h2>
          <p className="text-sm text-slate-500">{items.filter((i) => !i.is_read).length} unread alert(s)</p>
        </div>
        {items.some((i) => !i.is_read) && (
          <button onClick={markAllRead} className="btn-secondary text-xs">
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState icon={Bell} title="You're all caught up" description="Booking updates and trip notifications will appear here." />
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <div key={n.id} className={`card p-4 transition ${!n.is_read ? 'border-l-4 border-l-brand-500 bg-brand-50/30' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-bold text-ink-900">{n.title}</h4>
                <span className="text-[11px] text-slate-400">{formatDate(n.created_at)}</span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
