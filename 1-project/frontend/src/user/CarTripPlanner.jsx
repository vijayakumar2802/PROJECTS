import React, { useEffect, useState } from 'react';
import { Car, Plus, Trash2, Edit3, Save, X } from 'lucide-react';
import api, { formatINR, formatDuration, extractError } from '../services/api';
import RouteMap from '../components/RouteMap';
import { INDIA_LOCATIONS, CAR_MODELS, findCityCoords, haversineRoadEstimate } from '../assets/data/indiaCities';
import { StatusBadge } from '../components/UI';

const FUEL_PRICES = { PETROL: 104.5, DIESEL: 91.2, CNG: 76.5, ELECTRIC: 12.0 };

const emptyForm = {
  id: null,
  title: 'Mumbai to Goa Coastal Drive',
  start_location: 'Mumbai',
  destination: 'Goa (Panaji)',
  car_model: 'Hyundai Creta',
  fuel_type: 'PETROL',
  mileage_kmpl: 16.5,
  fuel_price: 104.5,
  distance_km: 0,
  estimated_duration_min: 0,
  toll_cost: 900,
  other_cost: 1500,
  notes: '',
  stops: [{ location_name: 'Lonavala', notes: 'Breakfast stop' }],
};

export default function CarTripPlanner() {
  const [form, setForm] = useState(emptyForm);
  const [trips, setTrips] = useState([]);
  const [routeSource, setRouteSource] = useState('Estimated');
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const loadTrips = () => {
    api.get('/trips/car').then((res) => setTrips(res.data.trips || []));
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
      const est = haversineRoadEstimate([startCoord, ...stopCoords, destCoord], 'CAR');
      setForm((f) => ({
        ...f,
        distance_km: est.distanceKm,
        estimated_duration_min: est.durationMin,
        toll_cost: est.tollEstimate,
      }));
      setRouteSource('Estimated Road Factor');
    }
  }, [form.start_location, form.destination, JSON.stringify(form.stops.map((s) => s.location_name))]);

  const fuelCost = Math.round(((Number(form.distance_km) || 0) / Math.max(1, Number(form.mileage_kmpl) || 1)) * (Number(form.fuel_price) || 0));
  const totalBudget = fuelCost + (Number(form.toll_cost) || 0) + (Number(form.other_cost) || 0);

  const handleModel = (val) => {
    const found = CAR_MODELS.find((m) => m.model === val);
    setForm((f) => ({
      ...f,
      car_model: val,
      mileage_kmpl: found ? found.mileage : f.mileage_kmpl,
      fuel_type: found ? found.fuel : f.fuel_type,
      fuel_price: found ? FUEL_PRICES[found.fuel] : f.fuel_price,
    }));
  };

  const handleFuelType = (ft) => {
    setForm((f) => ({ ...f, fuel_type: ft, fuel_price: FUEL_PRICES[ft] || f.fuel_price }));
  };

  const addStop = () => setForm((f) => ({ ...f, stops: [...f.stops, { location_name: '', notes: '' }] }));
  const removeStop = (idx) => setForm((f) => ({ ...f, stops: f.stops.filter((_, i) => i !== idx) }));
  const updateStop = (idx, val) =>
    setForm((f) => ({ ...f, stops: f.stops.map((s, i) => (i === idx ? { ...s, location_name: val } : s)) }));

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
        await api.put(`/trips/car/${form.id}`, payload);
        setMsg('Car trip updated!');
      } else {
        await api.post('/trips/car', payload);
        setMsg('Car trip saved to your dashboard!');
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
      car_model: t.car_model,
      fuel_type: t.fuel_type,
      mileage_kmpl: t.mileage_kmpl,
      fuel_price: t.fuel_price,
      distance_km: t.distance_km,
      estimated_duration_min: t.estimated_duration_min,
      toll_cost: t.toll_cost,
      other_cost: t.other_cost,
      notes: t.notes || '',
      stops: (t.stops || []).map((s) => ({ location_name: s.location_name, notes: s.notes || '' })),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteTrip = async (id) => {
    if (!window.confirm('Delete this car trip?')) return;
    await api.delete(`/trips/car/${id}`);
    loadTrips();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900 flex items-center gap-2">
            <Car className="h-6 w-6 text-indigo-600" /> Car Trip Planner
          </h2>
          <p className="text-sm text-slate-500">Calculate fuel, highway tolls, stops, and complete road trip budget.</p>
        </div>
        {msg && <span className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white">{msg}</span>}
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
              <input list="rv-car-cities" required className="input-field" value={form.start_location} onChange={(e) => setForm((f) => ({ ...f, start_location: e.target.value }))} />
            </div>
            <div>
              <label className="label-text">Destination</label>
              <input list="rv-car-cities" required className="input-field" value={form.destination} onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))} />
            </div>
          </div>
          <datalist id="rv-car-cities">
            {INDIA_LOCATIONS.map((c) => <option key={c.name} value={c.name}>{c.state}</option>)}
          </datalist>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="label-text !mb-0">Stops</label>
              <button type="button" onClick={addStop} className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline">
                <Plus className="h-3.5 w-3.5" /> Add Stop
              </button>
            </div>
            <div className="space-y-2">
              {form.stops.map((st, idx) => (
                <div key={idx} className="flex gap-2">
                  <input list="rv-car-cities" className="input-field !py-2" placeholder={`Stop ${idx + 1}`} value={st.location_name} onChange={(e) => updateStop(idx, e.target.value)} />
                  <button type="button" onClick={() => removeStop(idx)} className="rounded-xl border border-slate-200 px-2.5 text-rose-500 hover:bg-rose-50"><X className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-text">Car Model</label>
              <input list="rv-car-models" className="input-field" value={form.car_model} onChange={(e) => handleModel(e.target.value)} />
              <datalist id="rv-car-models">
                {CAR_MODELS.map((m) => <option key={m.model} value={m.model} />)}
              </datalist>
            </div>
            <div>
              <label className="label-text">Fuel Type</label>
              <select className="input-field" value={form.fuel_type} onChange={(e) => handleFuelType(e.target.value)}>
                <option value="PETROL">Petrol</option>
                <option value="DIESEL">Diesel</option>
                <option value="CNG">CNG</option>
                <option value="ELECTRIC">Electric</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="label-text">Mileage</label>
              <input type="number" step="0.5" min="1" className="input-field font-mono" value={form.mileage_kmpl} onChange={(e) => setForm((f) => ({ ...f, mileage_kmpl: e.target.value }))} />
            </div>
            <div>
              <label className="label-text">Price ₹</label>
              <input type="number" step="0.5" min="1" className="input-field font-mono" value={form.fuel_price} onChange={(e) => setForm((f) => ({ ...f, fuel_price: e.target.value }))} />
            </div>
            <div>
              <label className="label-text">Toll (₹)</label>
              <input type="number" min="0" className="input-field font-mono" value={form.toll_cost} onChange={(e) => setForm((f) => ({ ...f, toll_cost: e.target.value }))} />
            </div>
            <div>
              <label className="label-text">Other (₹)</label>
              <input type="number" min="0" className="input-field font-mono" value={form.other_cost} onChange={(e) => setForm((f) => ({ ...f, other_cost: e.target.value }))} />
            </div>
          </div>

          <div className="rounded-2xl bg-indigo-50 p-4 border border-indigo-200 grid grid-cols-2 gap-3 text-xs">
            <div><span className="text-indigo-700">Distance</span><p className="font-mono text-base font-bold text-ink-900">{form.distance_km} km</p></div>
            <div><span className="text-indigo-700">Travel Time</span><p className="font-mono text-base font-bold text-ink-900">{formatDuration(form.estimated_duration_min)}</p></div>
            <div><span className="text-indigo-700">Fuel Cost</span><p className="font-mono text-base font-bold text-indigo-800">{formatINR(fuelCost)}</p></div>
            <div><span className="text-indigo-700">Total Budget</span><p className="font-mono text-base font-bold text-ink-900">{formatINR(totalBudget)}</p></div>
            <p className="col-span-full text-[10px] text-indigo-700/80">Est. Toll included: {formatINR(form.toll_cost)} · {routeSource}</p>
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="btn-primary flex-1 !bg-indigo-600 hover:!bg-indigo-700">
              <Save className="h-4 w-4" /> {form.id ? 'Update Car Trip' : 'Save Car Trip'}
            </button>
            {form.id && <button type="button" onClick={() => setForm(emptyForm)} className="btn-secondary">Cancel</button>}
          </div>
        </form>

        <div className="xl:col-span-3">
          <RouteMap
            height="470px"
            mode="CAR"
            start={startCoord}
            destination={destCoord}
            stops={stopCoords}
            onRouteComputed={({ distanceKm, durationMin, source }) => {
              setForm((f) => ({ ...f, distance_km: distanceKm, estimated_duration_min: durationMin, toll_cost: Math.round(distanceKm * 1.65) }));
              setRouteSource(source);
            }}
          />
        </div>
      </div>

      <div>
        <h3 className="font-display text-lg font-bold text-ink-900">Saved Car Trips ({trips.length})</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {trips.map((t) => (
            <div key={t.id} className="card p-5 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-display text-base font-bold text-ink-900">{t.title}</h4>
                  <p className="text-xs text-slate-500">{t.start_location} → {t.destination} · {t.car_model} ({t.fuel_type})</p>
                </div>
                <StatusBadge status={t.status} />
              </div>
              <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-2.5 text-xs">
                <span className="font-mono font-semibold">{t.distance_km} km</span>
                <span className="font-mono">Fuel: {formatINR(t.fuel_cost)}</span>
                <span className="font-mono">Toll: {formatINR(t.toll_cost)}</span>
                <span className="font-mono font-bold text-indigo-700">Total: {formatINR(t.total_cost)}</span>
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
