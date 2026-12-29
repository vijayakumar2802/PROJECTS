import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Check, Sparkles } from 'lucide-react';
import api, { formatINR } from '../services/api';
import SafeImage from '../components/SafeImage';
import { LoadingSpinner } from '../components/UI';

export default function PackagesPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get('/public/packages', { params: category ? { category } : {} })
      .then((res) => setPackages(res.data.packages || []))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-500">Curated Itineraries</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
            India Travel Packages
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {['', 'Bike Tour', 'Road Trip', 'Nature', 'Adventure', 'Beach'].map((c) => (
            <button
              key={c || 'all'}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === c ? 'bg-brand-500 text-white' : 'border border-slate-200 bg-white text-slate-600'
              }`}
            >
              {c || 'All Packages'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((p) => (
            <div key={p.id} className="card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-card">
              <div className="relative h-52 overflow-hidden">
                <SafeImage src={p.image_url} alt={p.title} className="h-full w-full object-cover" />
                <span className="absolute left-3 top-3 rounded-full bg-ink-900/80 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur">
                  {p.category}
                </span>
                {p.is_featured ? (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-brand-500 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    <Sparkles className="h-3 w-3" /> Popular
                  </span>
                ) : null}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{p.state_name || 'Pan-India'}</span>
                  <span className="inline-flex items-center gap-1 font-semibold"><Clock className="h-3.5 w-3.5 text-brand-500" /> {p.duration_days} Days</span>
                </div>
                <h3 className="mt-1.5 font-display text-lg font-bold text-ink-900">{p.title}</h3>
                <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">{p.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(p.highlights || []).map((hl) => (
                    <span key={hl} className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700">
                      <Check className="h-3 w-3" /> {hl}
                    </span>
                  ))}
                </div>
                {p.itinerary && (
                  <p className="mt-3 rounded-xl bg-slate-50 p-2.5 text-[11px] text-slate-600 line-clamp-2">
                    {p.itinerary}
                  </p>
                )}
                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <span className="font-mono text-xl font-bold text-ink-900">{formatINR(p.price_per_person)}</span>
                    <span className="text-[11px] text-slate-400"> /person</span>
                  </div>
                  <Link to={p.category === 'Bike Tour' ? '/user/bike-planner' : '/user/car-planner'} className="btn-primary !py-2 !px-3.5 text-xs">
                    Customize Trip
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
