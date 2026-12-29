import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

function makeMarkerIcon(color, label) {
  return L.divIcon({
    className: 'custom-rv-marker',
    html: `<div style="background:${color};width:28px;height:28px;border-radius:9999px;border:3px solid white;box-shadow:0 3px 10px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:11px;">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

const START_ICON = makeMarkerIcon('#0d9488', 'S');
const DEST_ICON = makeMarkerIcon('#e85d04', 'D');
const STOP_ICON = makeMarkerIcon('#3730a3', '•');
const HOTEL_ICON = makeMarkerIcon('#0284c7', 'H');
const PLACE_ICON = makeMarkerIcon('#d97706', '★');

function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions && positions.length >= 2) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [45, 45] });
    } else if (positions && positions.length === 1) {
      map.setView(positions[0], 10);
    }
  }, [map, JSON.stringify(positions)]);
  return null;
}

/**
 * Interactive Leaflet + OpenStreetMap route component.
 * Tries public OSRM routing API for real road geometry, falls back cleanly to dashed straight-line estimates.
 */
export default function RouteMap({
  start,
  destination,
  stops = [],
  places = [],
  hotels = [],
  height = '440px',
  mode = 'CAR',
  onRouteComputed,
}) {
  const [routeLine, setRouteLine] = useState([]);
  const [isFallback, setIsFallback] = useState(false);

  const validWaypoints = [
    start && Number.isFinite(Number(start.lat)) && Number.isFinite(Number(start.lng))
      ? { ...start, lat: Number(start.lat), lng: Number(start.lng), kind: 'start' }
      : null,
    ...stops
      .filter((s) => s && Number.isFinite(Number(s.lat)) && Number.isFinite(Number(s.lng)))
      .map((s, idx) => ({ ...s, lat: Number(s.lat), lng: Number(s.lng), kind: 'stop', idx: idx + 1 })),
    destination && Number.isFinite(Number(destination.lat)) && Number.isFinite(Number(destination.lng))
      ? { ...destination, lat: Number(destination.lat), lng: Number(destination.lng), kind: 'dest' }
      : null,
  ].filter(Boolean);

  useEffect(() => {
    let cancelled = false;
    if (validWaypoints.length < 2) {
      setRouteLine([]);
      setIsFallback(false);
      return undefined;
    }

    const straightLine = validWaypoints.map((p) => [p.lat, p.lng]);
    const coordsStr = validWaypoints.map((p) => `${p.lng},${p.lat}`).join(';');
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${coordsStr}?overview=full&geometries=geojson`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    fetch(osrmUrl, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('OSRM unavailable'))))
      .then((data) => {
        if (cancelled) return;
        const route = data?.routes?.[0];
        if (!route) throw new Error('No route');
        const latlngs = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        setRouteLine(latlngs);
        setIsFallback(false);
        const distanceKm = Math.round((route.distance / 1000) * 10) / 10;
        // Adjust bike speed slightly relative to OSRM car estimate
        const rawMin = Math.round(route.duration / 60);
        const durationMin = mode === 'BIKE' ? Math.round(rawMin * 1.12) : rawMin;
        if (onRouteComputed) {
          onRouteComputed({ distanceKm, durationMin, source: 'OSRM (Estimated Road Route)' });
        }
      })
      .catch(() => {
        if (cancelled) return;
        setRouteLine(straightLine);
        setIsFallback(true);
      });

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [JSON.stringify(validWaypoints), mode]);

  const fitPositions = [
    ...validWaypoints.map((p) => [p.lat, p.lng]),
    ...(validWaypoints.length < 2 ? places.slice(0, 25).map((p) => [Number(p.latitude), Number(p.longitude)]) : []),
  ].filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 shadow-soft" style={{ height }}>
      <MapContainer center={[22.5937, 78.9629]} zoom={5} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {fitPositions.length > 0 && <FitBounds positions={fitPositions} />}

        {routeLine.length >= 2 && (
          <Polyline
            positions={routeLine}
            pathOptions={{
              color: mode === 'BIKE' ? '#0d9488' : '#e85d04',
              weight: 4.5,
              opacity: 0.9,
              dashArray: isFallback ? '8 8' : undefined,
            }}
          />
        )}

        {validWaypoints.map((pt, i) => (
          <Marker
            key={`${pt.kind}-${i}`}
            position={[pt.lat, pt.lng]}
            icon={pt.kind === 'start' ? START_ICON : pt.kind === 'dest' ? DEST_ICON : makeMarkerIcon('#3730a3', pt.idx || '•')}
          >
            <Popup>
              <div className="text-xs">
                <p className="font-bold text-ink-900">
                  {pt.kind === 'start' ? 'Start' : pt.kind === 'dest' ? 'Destination' : `Stop ${pt.idx}`}
                </p>
                <p>{pt.name || `${pt.lat.toFixed(3)}, ${pt.lng.toFixed(3)}`}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {places.map((p) => (
          <Marker
            key={`place-${p.id}`}
            position={[Number(p.latitude), Number(p.longitude)]}
            icon={PLACE_ICON}
          >
            <Popup>
              <div className="min-w-[160px] text-xs">
                <p className="font-bold text-ink-900">{p.name}</p>
                <p className="text-slate-500">{p.state_name} · {p.category}</p>
                <p className="mt-1 font-semibold text-amber-600">★ {Number(p.rating_avg || 4.5).toFixed(1)}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {hotels.map((h) => (
          <Marker
            key={`hotel-${h.id}`}
            position={[Number(h.latitude), Number(h.longitude)]}
            icon={HOTEL_ICON}
          >
            <Popup>
              <div className="min-w-[160px] text-xs">
                <p className="font-bold text-ink-900">{h.name}</p>
                <p className="text-slate-500">{h.city}, {h.state_name}</p>
                <p className="mt-1 font-semibold text-sky-700">From ₹{Number(h.price_min).toLocaleString('en-IN')}/night</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {isFallback && validWaypoints.length >= 2 && (
        <div className="absolute bottom-3 left-3 z-[400] rounded-lg bg-ink-900/85 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur">
          Showing straight-line fallback (estimated road distance used)
        </div>
      )}
    </div>
  );
}
