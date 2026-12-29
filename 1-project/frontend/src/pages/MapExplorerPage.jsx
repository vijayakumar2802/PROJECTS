import React, { useEffect, useState } from 'react';
import { Navigation, Bike, Car, Info, MapPin, Building2 } from 'lucide-react';
import api, { formatDuration } from '../services/api';
import RouteMap from '../components/RouteMap';
import { INDIA_LOCATIONS, findCityCoords, haversineRoadEstimate } from '../assets/data/indiaCities';

export default function MapExplorerPage() {
  const [mapData, setMapData] = useState({ destinations: [], hotels: [] });
  const [mode, setMode] = useState('BIKE');
  const [startName, setStartName] = useState('Manali');
  const [destName, setDestName] = useState('Leh');
  const [showPlaces, setShowPlaces] = useState(true);
  const [showHotels, setShowHotels] = useState(true);
  const [routeInfo, setRouteInfo] = useState(null);

  useEffect(() => {
    api.get('/public/map-data').then((res) => {
      setMapData({ destinations: res.data.destinations || [], hotels: res.data.hotels || [] });
    });
  }, []);

  const startCoord = findCityCoords(startName);
  const destCoord = findCityCoords(destName);

  useEffect(() => {
    if (startCoord && destCoord) {
      const est = haversineRoadEstimate([startCoord, destCoord], mode);
      setRouteInfo({ ...est, source: 'Estimated Road Factor (refining via OSRM...)' });
    }
  }, [startName, destName, mode]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-500">Interactive Map</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-ink-900">
            India Route &amp; Explorer Map
          </h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setMode('BIKE')} className={`btn-secondary !py-2 ${mode === 'BIKE' ? '!bg-teal-600 !text-white !border-teal-600' : ''}`}>
            <Bike className="h-4 w-4" /> Bike Mode
          </button>
          <button onClick={() => setMode('CAR')} className={`btn-secondary !py-2 ${mode === 'CAR' ? '!bg-brand-500 !text-white !border-brand-500' : ''}`}>
            <Car className="h-4 w-4" /> Car Mode
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-4">
        <div className="card space-y-4 p-5 lg:col-span-1">
          <h3 className="font-display text-base font-bold text-ink-900 flex items-center gap-2">
            <Navigation className="h-4 w-4 text-brand-500" /> Quick Route Finder
          </h3>
          <div>
            <label className="label-text">Start Location</label>
            <input list="india-cities" value={startName} onChange={(e) => setStartName(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="label-text">Destination</label>
            <input list="india-cities" value={destName} onChange={(e) => setDestName(e.target.value)} className="input-field" />
          </div>
          <datalist id="india-cities">
            {INDIA_LOCATIONS.map((c) => <option key={c.name} value={c.name}>{c.state}</option>)}
          </datalist>

          {routeInfo && (
            <div className="rounded-xl bg-slate-50 p-4 space-y-2 border border-slate-100">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Est. Distance</span>
                <span className="font-mono font-bold text-ink-900">{routeInfo.distanceKm} km</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Est. Travel Time</span>
                <span className="font-mono font-bold text-ink-900">{formatDuration(routeInfo.durationMin)}</span>
              </div>
              <p className="pt-1 text-[10px] text-slate-400">{routeInfo.source}</p>
            </div>
          )}

          <div className="space-y-2 border-t border-slate-100 pt-3">
            <p className="text-xs font-bold uppercase text-slate-400">Map Layers</p>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input type="checkbox" checked={showPlaces} onChange={(e) => setShowPlaces(e.target.checked)} className="rounded text-brand-500" />
              <MapPin className="h-3.5 w-3.5 text-amber-500" /> Tourist Destinations ({mapData.destinations.length})
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input type="checkbox" checked={showHotels} onChange={(e) => setShowHotels(e.target.checked)} className="rounded text-brand-500" />
              <Building2 className="h-3.5 w-3.5 text-sky-600" /> Hotels &amp; Resorts ({mapData.hotels.length})
            </label>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-[11px] text-amber-900">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
            <span>Route line and travel times are estimated using OpenStreetMap &amp; OSRM routing service.</span>
          </div>
        </div>

        <div className="lg:col-span-3">
          <RouteMap
            height="580px"
            mode={mode}
            start={startCoord}
            destination={destCoord}
            places={showPlaces ? mapData.destinations : []}
            hotels={showHotels ? mapData.hotels : []}
            onRouteComputed={(info) => setRouteInfo(info)}
          />
        </div>
      </div>
    </div>
  );
}
