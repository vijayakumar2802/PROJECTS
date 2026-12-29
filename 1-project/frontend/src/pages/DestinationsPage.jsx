import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Star, Heart } from 'lucide-react';
import api from '../services/api';
import SafeImage from '../components/SafeImage';
import { LoadingSpinner, EmptyState } from '../components/UI';
import { useAuth } from '../context/AuthContext';

export default function DestinationsPage() {
  const [searchParams] = useSearchParams();
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('');
  const [stateId, setStateId] = useState('');
  const [sort, setSort] = useState('rating');
  const [msg, setMsg] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    api.get('/public/states').then((res) => setStates(res.data.states || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { sort };
    if (search.trim()) params.search = search.trim();
    if (category) params.category = category;
    if (stateId) params.state_id = stateId;
    api
      .get('/public/destinations', { params })
      .then((res) => {
        setDestinations(res.data.destinations || []);
        setCategories(res.data.categories || []);
      })
      .finally(() => setLoading(false));
  }, [search, category, stateId, sort]);

  const handleSaveWishlist = async (e, id) => {
    e.preventDefault();
    if (!user) {
      setMsg('Please sign in to save destinations to your wishlist.');
      setTimeout(() => setMsg(''), 3000);
      return;
    }
    try {
      await api.post('/user/wishlist', { item_type: 'DESTINATION', item_id: id });
      setMsg('Saved to your Wishlist!');
    } catch {
      setMsg('Could not save item.');
    }
    setTimeout(() => setMsg(''), 2500);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-500">Discover India</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
            Tourist Destinations
          </h1>
        </div>
        {msg && <span className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow">{msg}</span>}
      </div>

      {/* Filters */}
      <div className="card mt-7 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search place or state..."
            className="input-field !pl-10"
          />
        </div>
        <select value={stateId} onChange={(e) => setStateId(e.target.value)} className="input-field">
          <option value="">All States &amp; UTs</option>
          {states.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-field">
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-field">
          <option value="rating">Top Rated</option>
          <option value="name">Name (A–Z)</option>
          <option value="fee_asc">Lowest Entry Fee</option>
          <option value="newest">Recently Added</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Finding destinations..." />
      ) : destinations.length === 0 ? (
        <div className="mt-8">
          <EmptyState icon={MapPin} title="No destinations match your filters" description="Try clearing the search or selecting another state." />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {destinations.map((d) => (
            <Link
              key={d.id}
              to={`/destinations/${d.id}`}
              className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-card"
            >
              <div className="relative h-48 overflow-hidden">
                <SafeImage src={d.image_url} alt={d.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-ink-800 shadow">
                  {d.category}
                </span>
                <button
                  onClick={(e) => handleSaveWishlist(e, d.id)}
                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-rose-500 shadow transition hover:bg-rose-500 hover:text-white"
                  title="Save to Wishlist"
                >
                  <Heart className="h-4 w-4" />
                </button>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="h-3.5 w-3.5 text-brand-500" /> {d.state_name}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {Number(d.rating_avg).toFixed(1)}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-base font-bold text-ink-900 line-clamp-1">{d.name}</h3>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">{d.description}</p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] font-semibold">
                  <span className="text-slate-500">{d.best_season || 'All year'}</span>
                  <span className="text-teal-600">{d.entry_fee_label || (Number(d.entry_fee) > 0 ? `₹${d.entry_fee}` : 'Free')}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
