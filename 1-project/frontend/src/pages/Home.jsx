import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Bike, Car, Building2, Map, Star, ArrowRight,
  Compass, ShieldCheck, Calculator, Sparkles, Clock,
} from 'lucide-react';
import api, { formatINR } from '../services/api';
import SafeImage from '../components/SafeImage';

export default function Home() {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/public/home').then((res) => setData(res.data)).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/destinations?search=${encodeURIComponent(query.trim())}`);
    else navigate('/destinations');
  };

  const stats = data?.stats || {
    total_states: 28,
    total_uts: 8,
    total_destinations: 24,
    total_hotels: 10,
    total_packages: 6,
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-45"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?w=1600&q=85')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/60 to-ink-900/40" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-amber-200 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Covering All {stats.total_states} States &amp; {stats.total_uts} Union Territories
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
              Explore India.
              <span className="block text-brand-400">Ride Your Way.</span>
              Discover More.
            </h1>
            <p className="mt-5 max-w-xl text-base text-slate-200 sm:text-lg">
              Plan unforgettable bike expeditions, scenic car road trips, discover hidden destinations, calculate real budgets, and book curated stays — all from one smart platform.
            </p>

            {/* Search bar */}
            <form
              onSubmit={handleSearch}
              className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <Search className="h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Ladakh, Goa, Taj Mahal, Munnar..."
                  className="w-full py-2 text-sm text-ink-900 placeholder-slate-400 focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-primary !rounded-xl !px-6 !py-3">
                Explore Now
              </button>
            </form>

            {/* Quick action pills */}
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link to="/user/bike-planner" className="inline-flex items-center gap-2 rounded-xl bg-teal-600/90 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-600">
                <Bike className="h-4 w-4" /> Plan Bike Trip
              </Link>
              <Link to="/user/car-planner" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600/90 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600">
                <Car className="h-4 w-4" /> Plan Car Trip
              </Link>
              <Link to="/map" className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/25">
                <Map className="h-4 w-4" /> Interactive Map
              </Link>
              <Link to="/hotels" className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/25">
                <Building2 className="h-4 w-4" /> Find Hotels
              </Link>
            </div>
          </div>

          {/* Stats strip */}
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'States & UTs', value: `${Number(stats.total_states) + Number(stats.total_uts)}` },
              { label: 'Top Destinations', value: `${stats.total_destinations}+` },
              { label: 'Curated Hotels', value: `${stats.total_hotels}+` },
              { label: 'Road Trip Packages', value: `${stats.total_packages}+` },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur">
                <p className="font-mono text-2xl font-bold text-white sm:text-3xl">{s.value}</p>
                <p className="mt-0.5 text-xs font-medium text-slate-300">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRIP PLANNING FEATURES */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          <Link to="/user/bike-planner" className="card group p-6 transition hover:-translate-y-1 hover:shadow-card">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <Bike className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink-900">Bike Trip Planner</h3>
            <p className="mt-1.5 text-sm text-slate-500">
              Multi-stop motorcycle routes, mileage &amp; fuel cost estimator, duration, and live OpenStreetMap preview.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-teal-600 group-hover:gap-2 transition-all">
              Start Riding <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link to="/user/car-planner" className="card group p-6 transition hover:-translate-y-1 hover:shadow-card">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Car className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink-900">Car Road Trip Planner</h3>
            <p className="mt-1.5 text-sm text-slate-500">
              Supports Petrol, Diesel, CNG &amp; EV, estimated toll charges, stops, fuel cost, and full trip budget breakdown.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 group-hover:gap-2 transition-all">
              Plan Drive <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link to="/budget-calculator" className="card group p-6 transition hover:-translate-y-1 hover:shadow-card">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Calculator className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink-900">Smart Budget Calculator</h3>
            <p className="mt-1.5 text-sm text-slate-500">
              Calculate fuel, hotels, food, tolls, entry fees, and misc costs. Save every trip estimate to your dashboard.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 group-hover:gap-2 transition-all">
              Estimate Trip <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* FEATURED STATES & UTs */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-500">State-Wise Discovery</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-ink-900 sm:text-3xl">
              Explore Indian States &amp; UTs
            </h2>
          </div>
          <Link to="/states" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline">
            View All 36 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(data?.featuredStates || []).map((st) => (
            <Link
              key={st.id}
              to={`/states/${st.id}`}
              className="group relative h-60 overflow-hidden rounded-2xl shadow-soft transition hover:-translate-y-1 hover:shadow-card"
            >
              <SafeImage
                src={st.image_url}
                alt={st.name}
                fallbackText={st.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/90 via-ink-900/25 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="inline-block rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide backdrop-blur">
                  {st.region} · {st.type === 'UNION_TERRITORY' ? 'UT' : 'State'}
                </span>
                <h3 className="mt-1.5 font-display text-lg font-bold">{st.name}</h3>
                <p className="text-xs text-slate-200">{st.destination_count} destination(s) · {st.best_season}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED DESTINATIONS */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-500">Top Rated</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-ink-900 sm:text-3xl">
              Popular Tourist Destinations
            </h2>
          </div>
          <Link to="/destinations" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline">
            Explore All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(data?.featuredDestinations || []).map((d) => (
            <Link
              key={d.id}
              to={`/destinations/${d.id}`}
              className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-card"
            >
              <div className="relative h-48 overflow-hidden">
                <SafeImage
                  src={d.image_url}
                  alt={d.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-ink-800 shadow">
                  {d.category}
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="h-3.5 w-3.5 text-brand-500" /> {d.state_name}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {Number(d.rating_avg).toFixed(1)}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-base font-bold text-ink-900 line-clamp-1">{d.name}</h3>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">{d.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* HOTELS & RESORTS */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-500">Handpicked Stays</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-ink-900 sm:text-3xl">
              Featured Hotels &amp; Resorts
            </h2>
          </div>
          <Link to="/hotels" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline">
            Browse All Stays <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.featuredHotels || []).map((h) => (
            <Link
              key={h.id}
              to={`/hotels/${h.id}`}
              className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-card"
            >
              <div className="relative h-52 overflow-hidden">
                <SafeImage src={h.image_url} alt={h.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute right-3 top-3 rounded-xl bg-ink-900/80 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">
                  From {formatINR(h.price_min)}/night
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">{h.city}, {h.state_name}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {Number(h.rating).toFixed(1)}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-ink-900">{h.name}</h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(h.facilities || []).slice(0, 3).map((f) => (
                    <span key={f} className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{f}</span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* PACKAGES CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-ink-900 via-slate-900 to-brand-900 p-8 text-white shadow-xl sm:p-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/20 px-3 py-1 text-xs font-semibold text-brand-300">
                <Compass className="h-3.5 w-3.5" /> Signature Circuits
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
                Ready for your next pan-India journey?
              </h2>
              <p className="mt-3 text-sm text-slate-300 sm:text-base">
                Create a free traveler account to save multi-stop bike &amp; car trips, build custom budgets, manage wishlists, and track booking requests.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/register" className="btn-primary !px-6 !py-3">Create Free Account</Link>
                <Link to="/packages" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">
                  View Packages <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:w-[440px]">
              {(data?.featuredPackages || []).slice(0, 2).map((p) => (
                <div key={p.id} className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-300">{p.category}</span>
                  <h4 className="mt-1 font-display text-sm font-bold leading-snug text-white">{p.title}</h4>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-200">
                    <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {p.duration_days}D</span>
                    <span className="font-mono font-bold text-amber-300">{formatINR(p.price_per_person)}</span>
                  </div>
                </div>
              ))}
              <div className="col-span-full flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-xs text-slate-300">
                <ShieldCheck className="h-4 w-4 text-teal-400 shrink-0" />
                Separate secure User &amp; Admin portals with JWT &amp; bcrypt authentication.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
