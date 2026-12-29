import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, Ticket, Calendar, Heart, Star, Compass } from 'lucide-react';
import api, { formatINR, formatDate, extractError } from '../services/api';
import SafeImage from '../components/SafeImage';
import RouteMap from '../components/RouteMap';
import { LoadingSpinner } from '../components/UI';
import { useAuth } from '../context/AuthContext';

export default function DestinationDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [feedback, setFeedback] = useState('');

  const load = () => {
    setLoading(true);
    api
      .get(`/public/destinations/${id}`)
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const saveWishlist = async () => {
    if (!user) return setFeedback('Please sign in to add to your wishlist.');
    try {
      await api.post('/user/wishlist', { item_type: 'DESTINATION', item_id: data.destination.id });
      setFeedback('Added to your Wishlist!');
    } catch (err) {
      setFeedback(extractError(err));
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return setFeedback('Please sign in to submit a review.');
    try {
      await api.post('/user/reviews', {
        item_type: 'DESTINATION',
        item_id: data.destination.id,
        ...reviewForm,
      });
      setReviewForm({ rating: 5, title: '', comment: '' });
      setFeedback('Review submitted!');
      load();
    } catch (err) {
      setFeedback(extractError(err));
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!data?.destination) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <h2 className="font-display text-2xl font-bold">Destination not found</h2>
        <Link to="/destinations" className="btn-primary mt-4">Back to Destinations</Link>
      </div>
    );
  }

  const { destination: d, nearbyHotels, reviews } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/destinations" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" /> Back to Destinations
      </Link>

      {feedback && (
        <div className="mb-5 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800">
          {feedback}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          <div className="overflow-hidden rounded-3xl shadow-card">
            <SafeImage src={d.image_url} alt={d.name} className="h-72 w-full object-cover sm:h-96" />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="badge bg-brand-50 text-brand-600">{d.category}</span>
                <h1 className="mt-2 font-display text-3xl font-extrabold text-ink-900">{d.name}</h1>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-500">
                  <MapPin className="h-4 w-4 text-brand-500" /> {d.district_name ? `${d.district_name}, ` : ''}{d.state_name}
                </p>
              </div>
              <button onClick={saveWishlist} className="btn-secondary">
                <Heart className="h-4 w-4 text-rose-500" /> Save to Wishlist
              </button>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-700 sm:text-base">{d.description}</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="card flex items-start gap-3 p-4">
                <Clock className="h-5 w-5 text-brand-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase text-slate-400">Opening Hours</p>
                  <p className="text-sm font-semibold text-ink-900">{d.opening_hours || 'Open Daily'}</p>
                </div>
              </div>
              <div className="card flex items-start gap-3 p-4">
                <Ticket className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase text-slate-400">Entry Fee</p>
                  <p className="text-sm font-semibold text-ink-900">{d.entry_fee_label || (Number(d.entry_fee) > 0 ? formatINR(d.entry_fee) : 'Free Entry')}</p>
                </div>
              </div>
              <div className="card flex items-start gap-3 p-4">
                <Calendar className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase text-slate-400">Best Season</p>
                  <p className="text-sm font-semibold text-ink-900">{d.best_season || 'Oct – Mar'}</p>
                </div>
              </div>
              <div className="card flex items-start gap-3 p-4">
                <Compass className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase text-slate-400">Nearby Attractions</p>
                  <p className="text-sm font-semibold text-ink-900">{d.nearby_attractions || 'Explore local town'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Map */}
          <div>
            <h2 className="mb-3 font-display text-xl font-bold text-ink-900">Location on Map</h2>
            <RouteMap
              height="340px"
              destination={{ name: d.name, lat: Number(d.latitude), lng: Number(d.longitude) }}
              hotels={nearbyHotels.filter((h) => h.latitude && h.longitude)}
            />
          </div>

          {/* Reviews */}
          <div>
            <h2 className="font-display text-xl font-bold text-ink-900">
              Traveler Reviews ({reviews.length})
            </h2>
            <form onSubmit={submitReview} className="card mt-4 space-y-3 p-5">
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-bold uppercase text-slate-500">Your Rating:</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setReviewForm((f) => ({ ...f, rating: n }))}
                      className="p-0.5"
                    >
                      <Star className={`h-5 w-5 ${n <= reviewForm.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                    </button>
                  ))}
                </div>
              </div>
              <input
                className="input-field"
                placeholder="Review headline (optional)"
                value={reviewForm.title}
                onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
              />
              <textarea
                className="input-field"
                rows={3}
                required
                placeholder="Share your experience, road condition, or tips..."
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
              />
              <button type="submit" className="btn-primary">Post Review</button>
            </form>

            <div className="mt-5 space-y-3">
              {reviews.map((r) => (
                <div key={r.id} className="card p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm text-ink-900">{r.user_name}</p>
                    <span className="text-xs text-slate-400">{formatDate(r.created_at)}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-0.5">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  {r.title && <p className="mt-1.5 text-sm font-bold text-ink-900">{r.title}</p>}
                  <p className="mt-1 text-sm text-slate-600">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-400">Traveler Rating</span>
              <span className="inline-flex items-center gap-1 font-mono text-lg font-bold text-amber-600">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" /> {Number(d.rating_avg).toFixed(1)}
              </span>
            </div>
            <p className="text-xs text-slate-500">Coordinates: {Number(d.latitude).toFixed(4)}, {Number(d.longitude).toFixed(4)}</p>
            <Link to="/user/bike-planner" className="btn-primary w-full">Plan Bike Ride Here</Link>
            <Link to="/user/car-planner" className="btn-secondary w-full">Plan Car Trip Here</Link>
          </div>

          {nearbyHotels.length > 0 && (
            <div className="card p-5">
              <h3 className="font-display text-base font-bold text-ink-900">Nearby Stays</h3>
              <div className="mt-4 space-y-3">
                {nearbyHotels.map((h) => (
                  <Link key={h.id} to={`/hotels/${h.id}`} className="flex gap-3 rounded-xl p-2 transition hover:bg-slate-50">
                    <SafeImage src={h.image_url} alt={h.name} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink-900">{h.name}</p>
                      <p className="text-xs text-slate-500">{h.city}</p>
                      <p className="mt-1 font-mono text-xs font-bold text-brand-600">From {formatINR(h.price_min)}/night</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
