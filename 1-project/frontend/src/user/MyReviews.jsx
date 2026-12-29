import React, { useEffect, useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import api, { formatDate } from '../services/api';
import { LoadingSpinner, StatusBadge, EmptyState } from '../components/UI';

export default function MyReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/user/reviews').then((res) => setReviews(res.data.reviews || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    await api.delete(`/user/reviews/${id}`);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-ink-900">My Reviews</h2>
        <p className="text-sm text-slate-500">Reviews you have shared across India.</p>
      </div>
      {reviews.length === 0 ? (
        <EmptyState icon={Star} title="No reviews yet" description="Visit any destination or hotel page to share your rating and tips." />
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="badge bg-slate-100 text-slate-600">{r.item_type}</span>
                  <h3 className="mt-1 font-display text-base font-bold">{r.destination_name || r.hotel_name}</h3>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={r.status} />
                  <button onClick={() => remove(r.id)} className="text-rose-500 hover:text-rose-700"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-0.5">
                {Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />)}
                <span className="ml-2 text-xs text-slate-400">{formatDate(r.created_at)}</span>
              </div>
              {r.title && <p className="mt-1.5 text-sm font-semibold text-ink-900">{r.title}</p>}
              <p className="mt-1 text-sm text-slate-600">{r.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
