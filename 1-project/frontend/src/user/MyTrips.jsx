import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bike, Car } from 'lucide-react';
import api, { formatINR, formatDuration } from '../services/api';
import { LoadingSpinner, StatusBadge, EmptyState } from '../components/UI';

export default function MyTrips() {
  const [bikeTrips, setBikeTrips] = useState([]);
  const [carTrips, setCarTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/trips/bike'), api.get('/trips/car')])
      .then(([b, c]) => {
        setBikeTrips(b.data.trips || []);
        setCarTrips(c.data.trips || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">All My Trips</h2>
          <p className="text-sm text-slate-500">Overview of all your saved motorcycle and car journeys.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/user/bike-planner" className="btn-primary !bg-teal-600"><Bike className="h-4 w-4" /> Bike Planner</Link>
          <Link to="/user/car-planner" className="btn-primary !bg-indigo-600"><Car className="h-4 w-4" /> Car Planner</Link>
        </div>
      </div>

      {bikeTrips.length === 0 && carTrips.length === 0 ? (
        <EmptyState icon={Bike} title="No trips saved yet" description="Use the Bike or Car Trip Planner to create your first route." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {bikeTrips.map((t) => (
            <div key={`b-${t.id}`} className="card p-5 space-y-2 border-l-4 border-l-teal-500">
              <div className="flex items-start justify-between">
                <span className="badge bg-teal-50 text-teal-700"><Bike className="mr-1 h-3 w-3" /> Bike</span>
                <StatusBadge status={t.status} />
              </div>
              <h3 className="font-display text-base font-bold">{t.title}</h3>
              <p className="text-xs text-slate-500">{t.start_location} → {t.destination} · {t.bike_model}</p>
              <div className="flex justify-between pt-2 text-xs font-mono">
                <span>{t.distance_km} km · {formatDuration(t.estimated_duration_min)}</span>
                <span className="font-bold text-teal-700">{formatINR(t.total_cost)}</span>
              </div>
            </div>
          ))}
          {carTrips.map((t) => (
            <div key={`c-${t.id}`} className="card p-5 space-y-2 border-l-4 border-l-indigo-500">
              <div className="flex items-start justify-between">
                <span className="badge bg-indigo-50 text-indigo-700"><Car className="mr-1 h-3 w-3" /> Car</span>
                <StatusBadge status={t.status} />
              </div>
              <h3 className="font-display text-base font-bold">{t.title}</h3>
              <p className="text-xs text-slate-500">{t.start_location} → {t.destination} · {t.car_model}</p>
              <div className="flex justify-between pt-2 text-xs font-mono">
                <span>{t.distance_km} km · {formatDuration(t.estimated_duration_min)}</span>
                <span className="font-bold text-indigo-700">{formatINR(t.total_cost)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
