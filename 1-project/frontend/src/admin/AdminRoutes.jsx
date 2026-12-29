import React, { useEffect, useState } from 'react';
import api from '../services/api';
import RouteMap from '../components/RouteMap';
import { LoadingSpinner } from '../components/UI';

export default function AdminRoutes() {
  const [mapData, setMapData] = useState({ destinations: [], hotels: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/public/map-data').then((res) => setMapData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-ink-900">Map &amp; Route Management</h2>
        <p className="text-sm text-slate-500">
          Inspect all mapped destinations ({mapData.destinations.length}) and hotels ({mapData.hotels.length}) across India. Update coordinates inside Destination or Hotel Management.
        </p>
      </div>

      <RouteMap
        height="540px"
        places={mapData.destinations}
        hotels={mapData.hotels}
      />
    </div>
  );
}
