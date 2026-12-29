import React, { useEffect, useState } from 'react';
import { Bike, Plus, Trash2, Edit3, Save, X } from 'lucide-react';
import api, { formatINR, formatDuration, extractError } from '../services/api';
import RouteMap from '../components/RouteMap';
import { INDIA_LOCATIONS, BIKE_MODELS, findCityCoords, haversineRoadEstimate } from '../assets/data/indiaCities';
import { StatusBadge } from '../components/UI';

const emptyForm = {
  id: null,
  title: 'Manali to Leh Expedition',
  start_location: 'Manali',
  destination: 'Leh',
  bike_model: 'Royal Enfield Himalayan 450',
  mileage_kmpl: 30,
  fuel_price: 104,
  distance_km: 0,
  estimated_duration_min: 0,
  other_cost: 1200,
  notes: '',
  stops: [{ location_name: 'Jispa', notes: 'Night halt' }],
};

export default function BikeTripPlanner() {
  const [form, setForm] = useState(emptyForm);
  const [trips, setTrips] = useState([]);
  const [routeSource, setRouteSource] = useState('Estimated');
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const loadTrips = () => {
    api.get('/trips/bike').then((res) => setTrips(res.data.trips || []));
  };

  useEffect(() => {
    loadTrips();
  }, []);

  const startCoord = findCityCoords(form.start_location);
  const destCoord = findCityCoords(form.destination);
  const stopCoords = form.stops
    .map((s) => ({ ...findCityCoords(s.location_name), name: s.location_name }))
    .filter((c) => Number.isFinite(c?.lat));

  useEffect(() => {
    if (startCoord && destCoord) {
      const est = haversineRoadEstimate([startCoord, ...stopCoords, destCoord], 'BIKE');
      setForm((f) => ({
        ...f,
        distance_km: est.distanceKm,
        estimated_duration_min: est.durationMin,
      }));
      setRouteSource('Estimated Road Factor');
    }
  }, [form.start_location, form.destination, JSON.stringify(form.stops.map((s) => s.location_name))]);

  const fuelCost = Math.round(((Number(form.distance_km) || 0) / Math.max(1, Number(form.mileage_kmpl) || 1)) * (Number(form.fuel_price) || 0));
  const totalCost = fuelCost + (Number(form.other_cost) || 0);

  const addStop = () => setForm((f) => ({ ...f, stops: [...f.stops, { location_name: '', notes: '' }] }));
  const removeStop = (idx) => setForm((f) => ({ ...f, stops: f.stops.filter((_, i) => i !== idx) }));
  const updateStop = (idx, key, val) =>
    setForm((f) => ({ ...f, stops: f.stops.map((s, i) => (i === idx ? { ...s, [key]: val } : s)) }));

  const handleModelChange = (val) => {
    const found = BIKE_MODELS.find((m) => m.model === val);
    setForm((f) => ({ ...f, bike_model: val, mileage_kmpl: found ? found.mileage : f.mileage_kmpl }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const payload = {
        ...form,
        start_lat: startCoord?.lat || null,
        start_lng: startCoord?.lng || null,
        dest_lat: destCoord?.lat || null,
        dest_lng: destCoord?.lng || null,
        stops: form.stops
          .filter((s) => s.location_name.trim())
          .map((s) => {
            const c = findCityCoords(s.location_name);
            return { ...s, latitude: c?.lat || null, longitude: c?.lng || null };
          }),
      };
      if (form.id) {
        await api.put(`/trips/bike/${form.id}`, payload);
        setMsg('Bike trip updated!');
      } else {
        await api.post('/trips/bike', payload);
        setMsg('Bike trip saved to your dashboard!');
      }
      setForm(emptyForm);
      loadTrips();
    } catch (err) {
      setMsg(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  const editTrip = (t) => {
    setForm({
      id: t.id,
      title: t.title,
      start_location: t.start_location,
      destination: t.destination,
      bike_model: t.bike_model,
      mileage_kmpl: t.mileage_kmpl,
      fuel_price: t.fuel_price,
      distance_km: t.distance_km,
      estimated_duration_min: t.estimated_duration_min,
      other_cost: t.other_cost,
      notes: t.notes || '',
      stops: (t.stops || []).map((s) => ({ location_name: s.location_name, notes: s.notes || '' })),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteTrip = async (id) => {
    if (!window.confirm('Delete this bike trip?')) return;
    await api.delete(`/trips/bike/${id}`);
    loadTrips();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900 flex items-center gap-2">
            <Bike className="h-6 w-6 text-teal-600" /> Bike Trip Planner
          </h2>
          <p className="text-sm text-slate-500">Plan multi-stop motorcycle routes with live OpenStreetMap &amp; fuel estimates.</p>
        </div>
        {msg && <span className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white">{msg}</span>}
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <form onSubmit={handleSave} className="card space-y-4 p-5 xl:col-span-2">
          <div>
            <label className="label-text">Trip Title</label>
            <input required className="input-field" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-text">Starting Location</label>
              <input list="rv-bike-cities" required className="input-field" value={form.start_location} onChange={(e) => setForm((f) => ({ ...f, start_location: e.target.value }))} />
            </div>
            <div>
              <label className="label-text">Destination</label>
              <input list="rv-bike-cities" required className="input-field" value={form.destination} onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))} />
            </div>
          </div>
          <datalist id="rv-bike-cities">
            {INDIA_LOCATIONS.map((c) => <option key={c.name} value={c.name}>{c.state}</option>)}
          </datalist>

          {/* Multiple Stops */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="label-text !mb-0">Route Stops</label>
              <button type="button" onClick={addStop} className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:underline">
                <Plus className="h-3.5 w-3.5" /> Add Stop
              </button>
            </div>
            <div className="space-y-2">
              {form.stops.map((st, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    list="rv-bike-cities"
                    className="input-field !py-2"
                    placeholder={`Stop ${idx + 1} (e.g. Jispa)`}
                    value={st.location_name}
                    onChange={(e) => updateStop(idx, 'location_name', e.target.value)}
                  />
                  <button type="button" onClick={() => removeStop(idx)} className="rounded-xl border border-slate-200 px-2.5 text-rose-500 hover:bg-rose-50">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="label-text">Bike Model</label>
            <input list="rv-bike-models" className="input-field" value={form.bike_model} onChange={(e) => handleModelChange(e.target.value)} />
            <datalist id="rv-bike-models">
              {BIKE_MODELS.map((m) => <option key={m.model} value={m.model} />)}
            </datalist>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label-text">Mileage (km/L)</label>
              <input type="number" step="0.5" min="1" className="input-field font-mono" value={form.mileage_kmpl} onChange={(e) => setForm((f) => ({ ...f, mileage_kmpl: e.target.value }))} />
            </div>
            <div>
              <label className="label-text">Fuel ₹/L</label>
              <input type="number" step="0.5" min="1" className="input-field font-mono" value={form.fuel_price} onChange={(e) => setForm((f) => ({ ...f, fuel_price: e.target.value }))} />
            </div>
            <div>
              <label className="label-text">Other (₹)</label>
              <input type="number" min="0" className="input-field font-mono" value={form.other_cost} onChange={(e) => setForm((f) => ({ ...f, other_cost: e.target.value }))} />
            </div>
          </div>

          <div>
            <label className="label-text">Riding Notes</label>
            <textarea className="input-field" rows={2} placeholder="Fuel points, permits, gear checklist..." value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
          </div>

          {/* Live Summary */}
          <div className="rounded-2xl bg-teal-50 p-4 border border-teal-200 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-teal-700">Est. Distance</span>
              <p className="font-mono text-base font-bold text-ink-900">{form.distance_km} km</p>
            </div>
            <div>
              <span className="text-teal-700">Est. Duration</span>
              <p className="font-mono text-base font-bold text-ink-900">{formatDuration(form.estimated_duration_min)}</p>
            </div>
            <div>
              <span className="text-teal-700">Fuel Cost</span>
              <p className="font-mono text-base font-bold text-teal-800">{formatINR(fuelCost)}</p>
            </div>
            <div>
              <span className="text-teal-700">Total Trip Cost</span>
              <p className="font-mono text-base font-bold text-ink-900">{formatINR(totalCost)}</p>
            </div>
            <p className="col-span-full text-[10px] text-teal-700/80">Source: {routeSource}</p>
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="btn-primary flex-1 !bg-teal-600 hover:!bg-teal-700">
              <Save className="h-4 w-4" /> {form.id ? 'Update Bike Trip' : 'Save Bike Trip'}
            </button>
            {form.id && (
              <button type="button" onClick={() => setForm(emptyForm)} className="btn-secondary">Cancel</button>
            )}
          </div>
        </form>

        <div className="xl:col-span-3 space-y-5">
          <RouteMap
            height="470px"
            mode="BIKE"
            start={startCoord}
            destination={destCoord}
            stops={stopCoords}
            onRouteComputed={({ distanceKm, durationMin, source }) => {
              setForm((f) => ({ ...f, distance_km: distanceKm, estimated_duration_min: durationMin }));
              setRouteSource(source);
            }}
          />
        </div>
      </div>

      {/* Saved Bike Trips */}
      <div>
        <h3 className="font-display text-lg font-bold text-ink-900">Saved Bike Trips ({trips.length})</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {trips.map((t) => (
            <div key={t.id} className="card p-5 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-display text-base font-bold text-ink-900">{t.title}</h4>
                  <p className="text-xs text-slate-500">{t.start_location} → {t.destination} · {t.bike_model}</p>
                </div>
                <StatusBadge status={t.status} />
              </div>
              {t.stops?.length > 0 && (
                <p className="text-xs text-indigo-700">Stops: {t.stops.map((s) => s.location_name).join(' → ')}</p>
              )}
              <div className="flex flex-wrap gap-4 border-t border-slate-100 pt-2.5 text-xs">
                <span className="font-mono font-semibold">{t.distance_km} km</span>
                <span className="font-mono">{formatDuration(t.estimated_duration_min)}</span>
                <span className="font-mono text-teal-700">Fuel: {formatINR(t.fuel_cost)}</span>
                <span className="font-mono font-bold text-ink-900">Total: {formatINR(t.total_cost)}</span>
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={() => editTrip(t)} className="btn-secondary !py-1.5 !px-3 text-xs"><Edit3 className="h-3.5 w-3.5" /> Edit</button>
                <button onClick={() => deleteTrip(t.id)} className="btn-secondary !py-1.5 !px-3 text-xs text-rose-600"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
