import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin } from 'lucide-react';
import api from '../services/api';
import SafeImage from '../components/SafeImage';
import { LoadingSpinner } from '../components/UI';

const REGIONS = ['All', 'North', 'South', 'East', 'West', 'Central', 'North-East', 'Islands'];

export default function StatesPage() {
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('All');
  const [type, setType] = useState('ALL');

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (region !== 'All') params.region = region;
    if (type !== 'ALL') params.type = type;
    api
      .get('/public/states', { params })
      .then((res) => setStates(res.data.states || []))
      .finally(() => setLoading(false));
  }, [search, region, type]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-500">Incredible India</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
          All 28 States &amp; 8 Union Territories
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Explore India region by region — discover capitals, best visiting seasons, top attractions, and nearby stays.
        </p>
      </div>

      {/* Filters */}
      <div className="card mt-8 flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search state, capital, or code..."
            className="input-field !pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['ALL', 'STATE', 'UNION_TERRITORY'].map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                type === t ? 'bg-ink-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t === 'ALL' ? 'All (36)' : t === 'STATE' ? 'States (28)' : 'Union Territories (8)'}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {REGIONS.map((r) => (
          <button
            key={r}
            onClick={() => setRegion(r)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              region === r
                ? 'bg-brand-500 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-300'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading states and union territories..." />
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {states.map((st) => (
            <Link
              key={st.id}
              to={`/states/${st.id}`}
              className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-card"
            >
              <div className="relative h-44 overflow-hidden">
                <SafeImage
                  src={st.image_url}
                  alt={st.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-ink-900/75 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur">
                  {st.type === 'UNION_TERRITORY' ? 'Union Territory' : st.region}
                </span>
                <span className="absolute right-3 top-3 rounded-lg bg-white/95 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-900">
                  {st.code}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-display text-base font-bold text-ink-900">{st.name}</h3>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3 w-3 text-brand-500" /> Capital: {st.capital}
                </p>
                <p className="mt-2 text-xs text-slate-500 line-clamp-2">{st.description}</p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] font-semibold text-slate-600">
                  <span>{st.destination_count} place(s) · {st.hotel_count} hotel(s)</span>
                  <span className="text-brand-600">{st.best_season}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
