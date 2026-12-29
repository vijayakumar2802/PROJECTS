import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, MapPin, Heart } from 'lucide-react';
import api, { formatINR } from '../services/api';
import SafeImage from '../components/SafeImage';
import { LoadingSpinner, EmptyState } from '../components/UI';
import { useAuth } from '../context/AuthContext';

export default function HotelsPage() {
  const [hotels, setHotels] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stateId, setStateId] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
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
    if (stateId) params.state_id = stateId;
    if (maxPrice) params.max_price = maxPrice;
    api
      .get('/public/hotels', { params })
      .then((res) => setHotels(res.data.hotels || []))
      .finally(() => setLoading(false));
  }, [search, stateId, maxPrice, sort]);

  const handleSave = async (e, id) => {
    e.preventDefault();
    if (!user) {
      setMsg('Sign in to save hotels to your wishlist.');
      setTimeout(() => setMsg(''), 2500);
      return;
    }
    await api.post('/user/wishlist', { item_type: 'HOTEL', item_id: id });
    setMsg('Hotel saved to wishlist!');
    setTimeout(() => setMsg(''), 2500);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-500">Curated Stays</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
            Hotels &amp; Resorts Across India
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Note: Sample hotel inventory is used for demonstration. No live hotel payment or external booking API is charged.
          </p>
        </div>
        {msg && <span className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white">{msg}</span>}
      </div>

      <div className="card mt-7 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Hotel name or city..."
            className="input-field !pl-10"
          />
        </div>
        <select value={stateId} onChange={(e) => setStateId(e.target.value)} className="input-field">
          <option value="">All States</option>
          {states.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="input-field">
          <option value="">Any Price / Night</option>
          <option value="3000">Under ₹3,000</option>
          <option value="4500">Under ₹4,500</option>
          <option value="6000">Under ₹6,000</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-field">
          <option value="rating">Highest Rated</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Searching stays..." />
      ) : hotels.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No hotels found" description="Try increasing your price range or choosing another location." />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {hotels.map((h) => (
            <Link key={h.id} to={`/hotels/${h.id}`} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-card">
              <div className="relative h-52 overflow-hidden">
                <SafeImage src={h.image_url} alt={h.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <button
                  onClick={(e) => handleSave(e, h.id)}
                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-rose-500 shadow hover:bg-rose-500 hover:text-white"
                >
                  <Heart className="h-4 w-4" />
                </button>
                <div className="absolute bottom-3 left-3 rounded-xl bg-ink-900/80 px-3 py-1 font-mono text-xs font-bold text-white backdrop-blur">
                  From {formatINR(h.price_min)}/night
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-brand-500" /> {h.city}, {h.state_name}</span>
                  <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {Number(h.rating).toFixed(1)}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-lg font-bold text-ink-900">{h.name}</h3>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">{h.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(h.facilities || []).slice(0, 4).map((f) => (
                    <span key={f} className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{f}</span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
