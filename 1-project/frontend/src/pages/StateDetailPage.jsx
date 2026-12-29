import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Star, Building2 } from 'lucide-react';
import api, { formatINR } from '../services/api';
import SafeImage from '../components/SafeImage';
import { LoadingSpinner } from '../components/UI';

export default function StateDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/public/states/${id}`)
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!data?.state) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="font-display text-2xl font-bold">State not found</h2>
        <Link to="/states" className="btn-primary mt-4">Back to All States</Link>
      </div>
    );
  }

  const { state, districts, destinations, hotels, packages } = data;

  return (
    <div>
      <div className="relative h-72 overflow-hidden bg-ink-900 sm:h-80">
        <SafeImage src={state.image_url} alt={state.name} className="h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8 text-white">
          <Link to="/states" className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> All States &amp; UTs
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-500 px-3 py-0.5 text-[11px] font-bold uppercase">
              {state.type === 'UNION_TERRITORY' ? 'Union Territory' : state.region + ' India'}
            </span>
            <span className="rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-semibold backdrop-blur">
              Code: {state.code}
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">{state.name}</h1>
          <div className="mt-2 flex flex-wrap gap-5 text-sm text-slate-200">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-brand-400" /> Capital: {state.capital}</span>
            <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4 text-brand-400" /> Best Season: {state.best_season || 'Year-round'}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-ink-900">About {state.name}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{state.description}</p>
          {districts.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Featured Districts</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {districts.map((dt) => (
                  <span key={dt.id} className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-semibold text-ink-800">
                    {dt.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Destinations */}
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">Tourist Destinations</h2>
          {destinations.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No destinations published yet for {state.name}. Admins can add them anytime from Admin Portal.</p>
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.map((d) => (
                <Link key={d.id} to={`/destinations/${d.id}`} className="card group overflow-hidden hover:shadow-card transition">
                  <div className="h-48 overflow-hidden">
                    <SafeImage src={d.image_url} alt={d.name} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-brand-600">{d.category}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {Number(d.rating_avg).toFixed(1)}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold text-ink-900">{d.name}</h3>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">{d.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Hotels */}
        {hotels.length > 0 && (
          <div>
            <h2 className="font-display text-2xl font-extrabold text-ink-900 flex items-center gap-2">
              <Building2 className="h-6 w-6 text-brand-500" /> Recommended Stays
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {hotels.map((h) => (
                <Link key={h.id} to={`/hotels/${h.id}`} className="card overflow-hidden hover:shadow-card transition">
                  <div className="h-44 overflow-hidden">
                    <SafeImage src={h.image_url} alt={h.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-base font-bold text-ink-900">{h.name}</h3>
                    <p className="text-xs text-slate-500">{h.city}</p>
                    <p className="mt-2 font-mono text-sm font-bold text-brand-600">From {formatINR(h.price_min)}/night</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Packages */}
        {packages.length > 0 && (
          <div>
            <h2 className="font-display text-2xl font-extrabold text-ink-900">Travel Packages</h2>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {packages.map((p) => (
                <div key={p.id} className="card flex flex-col gap-4 p-5 sm:flex-row">
                  <SafeImage src={p.image_url} alt={p.title} className="h-36 w-full rounded-xl object-cover sm:w-40 shrink-0" />
                  <div>
                    <span className="badge bg-brand-50 text-brand-600">{p.category} · {p.duration_days} Days</span>
                    <h3 className="mt-2 font-display text-base font-bold">{p.title}</h3>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">{p.description}</p>
                    <p className="mt-3 font-mono text-base font-bold text-ink-900">{formatINR(p.price_per_person)} <span className="text-xs font-normal text-slate-400">/person</span></p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
