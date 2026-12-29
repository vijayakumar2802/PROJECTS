import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bike, Car, CalendarCheck, Heart, Star, Calculator, Bell, ArrowRight } from 'lucide-react';
import api, { formatINR, formatDate } from '../services/api';
import { StatCard, StatusBadge, LoadingSpinner } from '../components/UI';
import { useAuth } from '../context/AuthContext';

export default function UserDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/user/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  const s = data?.stats || {};

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-ink-900 to-slate-800 p-6 text-white sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-400">Traveler Dashboard</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
            Welcome back, {user?.full_name}!
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Ready to map your next ride across India?
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/user/bike-planner" className="btn-primary">
            <Bike className="h-4 w-4" /> Plan Bike Trip
          </Link>
          <Link to="/user/car-planner" className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25">
            <Car className="h-4 w-4" /> Plan Car Trip
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="My Bike Trips" value={s.bike_trips || 0} icon={Bike} color="teal" />
        <StatCard label="My Car Trips" value={s.car_trips || 0} icon={Car} color="indigo" />
        <StatCard label="Hotel Bookings" value={s.total_bookings || 0} sub={`${s.confirmed_bookings || 0} confirmed`} icon={CalendarCheck} color="brand" />
        <StatCard label="Unread Alerts" value={s.unread_notifications || 0} icon={Bell} color="amber" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link to="/user/wishlist" className="card flex items-center justify-between p-4 hover:shadow-card transition">
          <div className="flex items-center gap-3">
            <Heart className="h-5 w-5 text-rose-500" />
            <div>
              <p className="text-xs text-slate-500">My Wishlist</p>
              <p className="font-mono text-lg font-bold">{s.wishlist_count || 0}</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>
        <Link to="/user/reviews" className="card flex items-center justify-between p-4 hover:shadow-card transition">
          <div className="flex items-center gap-3">
            <Star className="h-5 w-5 text-amber-500" />
            <div>
              <p className="text-xs text-slate-500">My Reviews</p>
              <p className="font-mono text-lg font-bold">{s.review_count || 0}</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>
        <Link to="/user/budgets" className="card flex items-center justify-between p-4 hover:shadow-card transition">
          <div className="flex items-center gap-3">
            <Calculator className="h-5 w-5 text-teal-600" />
            <div>
              <p className="text-xs text-slate-500">Saved Budgets</p>
              <p className="font-mono text-lg font-bold">{s.budget_count || 0}</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>
      </div>

      {/* Recent Bookings */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-ink-900">Recent Hotel Bookings</h3>
          <Link to="/user/bookings" className="text-xs font-semibold text-brand-600 hover:underline">View All →</Link>
        </div>
        {(data?.recentBookings || []).length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No bookings yet. <Link to="/hotels" className="font-semibold text-brand-600 underline">Explore hotels &amp; resorts</Link></p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 text-xs uppercase text-slate-400">
                <tr>
                  <th className="py-2 pr-4">Ref</th>
                  <th className="py-2 pr-4">Hotel</th>
                  <th className="py-2 pr-4">Dates</th>
                  <th className="py-2 pr-4">Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold">{b.booking_ref}</td>
                    <td className="py-3 pr-4 font-medium">{b.hotel_name} <span className="text-xs text-slate-400">({b.room_type})</span></td>
                    <td className="py-3 pr-4 text-xs text-slate-500">{formatDate(b.check_in)} → {formatDate(b.check_out)}</td>
                    <td className="py-3 pr-4 font-mono font-semibold">{formatINR(b.total_amount)}</td>
                    <td className="py-3"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Trips */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold flex items-center gap-2"><Bike className="h-4 w-4 text-teal-600" /> Recent Bike Trips</h3>
            <Link to="/user/bike-planner" className="text-xs font-semibold text-teal-600 hover:underline">New Ride</Link>
          </div>
          <div className="mt-3 space-y-2.5">
            {(data?.recentBikeTrips || []).map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <p className="font-bold text-ink-900">{t.title}</p>
                  <p className="text-slate-500">{t.start_location} → {t.destination} · {t.distance_km} km</p>
                </div>
                <span className="font-mono font-bold text-teal-700">{formatINR(t.total_cost)}</span>
              </div>
            ))}
            {!(data?.recentBikeTrips || []).length && <p className="text-xs text-slate-400">No saved bike trips yet.</p>}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold flex items-center gap-2"><Car className="h-4 w-4 text-indigo-600" /> Recent Car Trips</h3>
            <Link to="/user/car-planner" className="text-xs font-semibold text-indigo-600 hover:underline">New Drive</Link>
          </div>
          <div className="mt-3 space-y-2.5">
            {(data?.recentCarTrips || []).map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <p className="font-bold text-ink-900">{t.title}</p>
                  <p className="text-slate-500">{t.start_location} → {t.destination} · {t.distance_km} km</p>
                </div>
                <span className="font-mono font-bold text-indigo-700">{formatINR(t.total_cost)}</span>
              </div>
            ))}
            {!(data?.recentCarTrips || []).length && <p className="text-xs text-slate-400">No saved car trips yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
