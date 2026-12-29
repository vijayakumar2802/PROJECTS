import React, { useEffect, useState } from 'react';
import { Star, EyeOff, Eye, Trash2 } from 'lucide-react';
import api, { formatDate } from '../services/api';
import { StatusBadge, LoadingSpinner } from '../components/UI';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/admin/reviews').then((res) => setReviews(res.data.reviews || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id, status) => {
    await api.patch(`/admin/reviews/${id}/status`, { status });
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this review permanently?')) return;
    await api.delete(`/admin/reviews/${id}`);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-ink-900">Review Management</h2>
        <p className="text-sm text-slate-500">Moderate user reviews and remove inappropriate content.</p>
      </div>

      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="badge bg-slate-100 text-slate-700">{r.item_type}</span>
                  <StatusBadge status={r.status} />
                  <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {r.rating}/5
                  </span>
                </div>
                <h4 className="mt-1.5 font-display text-sm font-bold text-ink-900">
                  {r.destination_name || r.hotel_name} — by {r.user_name} ({r.user_email})
                </h4>
                <p className="mt-1 text-xs text-slate-600">{r.comment}</p>
                <p className="mt-1 text-[11px] text-slate-400">{formatDate(r.created_at)}</p>
              </div>
              <div className="flex gap-1.5">
                {r.status !== 'PUBLISHED' && (
                  <button onClick={() => setStatus(r.id, 'PUBLISHED')} className="btn-secondary !py-1.5 !px-3 text-xs text-emerald-700">
                    <Eye className="h-3.5 w-3.5" /> Publish
                  </button>
                )}
                {r.status === 'PUBLISHED' && (
                  <button onClick={() => setStatus(r.id, 'HIDDEN')} className="btn-secondary !py-1.5 !px-3 text-xs text-amber-700">
                    <EyeOff className="h-3.5 w-3.5" /> Hide
                  </button>
                )}
                <button onClick={() => remove(r.id)} className="btn-secondary !py-1.5 !px-3 text-xs text-rose-600">
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
