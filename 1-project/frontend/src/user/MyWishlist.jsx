import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import api, { formatINR } from '../services/api';
import SafeImage from '../components/SafeImage';
import { LoadingSpinner, EmptyState } from '../components/UI';

export default function MyWishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/user/wishlist').then((res) => setItems(res.data.items || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    await api.delete(`/user/wishlist/${id}`);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-ink-900">My Wishlist</h2>
        <p className="text-sm text-slate-500">Saved favourite destinations and hotels.</p>
      </div>
      {items.length === 0 ? (
        <EmptyState icon={Heart} title="Your wishlist is empty" description="Tap the heart icon on any destination or hotel to save it here." action={<Link to="/destinations" className="btn-primary">Explore India</Link>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((w) => {
            const isDest = w.item_type === 'DESTINATION';
            return (
              <div key={w.id} className="card overflow-hidden">
                <div className="h-44 overflow-hidden">
                  <SafeImage src={isDest ? w.dest_image : w.hotel_image} alt={isDest ? w.dest_name : w.hotel_name} className="h-full w-full object-cover" />
                </div>
                <div className="p-4">
                  <span className={`badge ${isDest ? 'bg-brand-50 text-brand-600' : 'bg-indigo-50 text-indigo-700'}`}>
                    {w.item_type}
                  </span>
                  <h3 className="mt-2 font-display text-base font-bold text-ink-900">{isDest ? w.dest_name : w.hotel_name}</h3>
                  <p className="text-xs text-slate-500">{isDest ? w.dest_state : `${w.hotel_city}, ${w.hotel_state}`}</p>
                  {!isDest && <p className="mt-1 font-mono text-xs font-bold text-brand-600">From {formatINR(w.hotel_price)}/night</p>}
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                    <Link to={isDest ? `/destinations/${w.destination_id}` : `/hotels/${w.hotel_id}`} className="text-xs font-semibold text-brand-600 hover:underline">
                      View Details →
                    </Link>
                    <button onClick={() => remove(w.id)} className="text-rose-500 hover:text-rose-700" title="Remove">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
