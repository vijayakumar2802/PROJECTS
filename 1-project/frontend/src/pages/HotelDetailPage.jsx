import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Star, Phone, Mail, Users, CheckCircle2, Info } from 'lucide-react';
import api, { formatINR, formatDate, extractError } from '../services/api';
import SafeImage from '../components/SafeImage';
import { LoadingSpinner, Modal } from '../components/UI';
import { useAuth } from '../context/AuthContext';

export default function HotelDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const threeDays = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

  const [checkIn, setCheckIn] = useState(tomorrow);
  const [checkOut, setCheckOut] = useState(threeDays);
  const [guests, setGuests] = useState(2);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [guestForm, setGuestForm] = useState({ guest_name: '', guest_email: '', guest_phone: '', special_requests: '' });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .get(`/public/hotels/${id}`, { params: { check_in: checkIn, check_out: checkOut } })
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id, checkIn, checkOut]);

  useEffect(() => {
    if (user) {
      setGuestForm((f) => ({
        ...f,
        guest_name: f.guest_name || user.full_name || '',
        guest_email: f.guest_email || user.email || '',
        guest_phone: f.guest_phone || user.phone || '',
      }));
    }
  }, [user]);

  const nights = Math.max(1, Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000));

  const openBookModal = (room) => {
    if (!user) {
      navigate('/login', { state: { from: `/hotels/${id}` } });
      return;
    }
    setSelectedRoom(room);
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        hotel_id: Number(id),
        room_id: selectedRoom.id,
        check_in: checkIn,
        check_out: checkOut,
        guests: Number(guests),
        ...guestForm,
      });
      setToast({ type: 'success', text: res.data.message });
      setSelectedRoom(null);
      load();
    } catch (err) {
      setToast({ type: 'error', text: extractError(err) });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !data) return <LoadingSpinner />;
  if (!data?.hotel) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <h2 className="font-display text-2xl font-bold">Hotel not found</h2>
        <Link to="/hotels" className="btn-primary mt-4">Back to Hotels</Link>
      </div>
    );
  }

  const { hotel, rooms, reviews } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/hotels" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" /> Back to Hotels
      </Link>

      {toast && (
        <div className={`mb-5 rounded-xl border px-4 py-3 text-sm font-medium ${toast.type === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>
          {toast.text}
          {toast.type === 'success' && (
            <Link to="/user/bookings" className="ml-3 font-bold underline">View My Bookings →</Link>
          )}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="overflow-hidden rounded-3xl shadow-card">
            <SafeImage src={hotel.image_url} alt={hotel.name} className="h-72 w-full object-cover sm:h-96" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge bg-amber-50 text-amber-700">
                <Star className="mr-1 h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {Number(hotel.rating).toFixed(1)}
              </span>
              <span className="text-xs font-medium text-slate-500">{hotel.city}, {hotel.state_name}</span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-ink-900">{hotel.name}</h1>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-500">
              <MapPin className="h-4 w-4 text-brand-500" /> {hotel.address}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-700">{hotel.description}</p>

            <div className="mt-5 flex flex-wrap gap-2">
              {(hotel.facilities || []).map((f) => (
                <span key={f} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-ink-800">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" /> {f}
                </span>
              ))}
            </div>
          </div>

          {/* Demo disclaimer */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
            <p>
              <strong>Demonstration Inventory:</strong> Room availability checks against our MySQL bookings table and prevents overlapping confirmed reservations. No real payment or external hotel provider is charged.
            </p>
          </div>

          {/* Available Rooms */}
          <div>
            <h2 className="font-display text-2xl font-extrabold text-ink-900">Select a Room</h2>
            <div className="mt-4 space-y-4">
              {rooms.map((room) => (
                <div key={room.id} className="card flex flex-col gap-4 overflow-hidden p-4 sm:flex-row">
                  <SafeImage src={room.image_url} alt={room.title} className="h-40 w-full rounded-xl object-cover sm:w-52 shrink-0" />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="badge bg-indigo-50 text-indigo-700">{room.room_type}</span>
                        <span className={`badge ${room.available_units > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                          {room.available_units > 0 ? `${room.available_units} unit(s) available` : 'Sold out for dates'}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-ink-900">{room.title}</h3>
                      <p className="mt-1 text-xs text-slate-500">{room.description}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-slate-600">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5">
                          <Users className="h-3 w-3" /> Max {room.capacity} guests
                        </span>
                        {(room.amenities || []).map((a) => (
                          <span key={a} className="rounded-lg bg-slate-100 px-2 py-0.5">{a}</span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <div>
                        <p className="font-mono text-xl font-bold text-ink-900">
                          {formatINR(room.price_per_night)} <span className="text-xs font-sans font-normal text-slate-500">/night</span>
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {nights} night(s): {formatINR(Number(room.price_per_night) * nights)}
                        </p>
                      </div>
                      <button
                        disabled={room.available_units <= 0 || guests > room.capacity}
                        onClick={() => openBookModal(room)}
                        className="btn-primary"
                      >
                        {guests > room.capacity ? `Max ${room.capacity} Guests` : 'Request Booking'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {reviews.length > 0 && (
            <div>
              <h2 className="font-display text-xl font-bold text-ink-900">Guest Reviews</h2>
              <div className="mt-3 space-y-3">
                {reviews.map((r) => (
                  <div key={r.id} className="card p-4">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span className="font-semibold text-ink-900">{r.user_name}</span>
                      <span>{formatDate(r.created_at)}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky date picker sidebar */}
        <aside className="space-y-5">
          <div className="card sticky top-20 p-5 space-y-4">
            <h3 className="font-display text-lg font-bold text-ink-900">Check Availability</h3>
            <div>
              <label className="label-text">Check-in Date</label>
              <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Check-out Date</label>
              <input type="date" value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Guests</label>
              <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="input-field">
                {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>)}
              </select>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              Showing availability for <strong>{nights} night(s)</strong>, <strong>{guests} guest(s)</strong>.
            </div>
            <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs text-slate-600">
              {hotel.contact_phone && <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-brand-500" /> {hotel.contact_phone}</p>}
              {hotel.contact_email && <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-brand-500" /> {hotel.contact_email}</p>}
            </div>
          </div>
        </aside>
      </div>

      {/* Booking Modal */}
      <Modal
        open={Boolean(selectedRoom)}
        onClose={() => setSelectedRoom(null)}
        title={`Request Booking — ${selectedRoom?.room_type || ''}`}
      >
        {selectedRoom && (
          <form onSubmit={handleBook} className="space-y-4">
            <div className="rounded-xl bg-brand-50 p-4 text-sm">
              <p className="font-bold text-ink-900">{hotel.name}</p>
              <p className="text-xs text-slate-600">{checkIn} → {checkOut} ({nights} night{nights > 1 ? 's' : ''}) · {guests} guest(s)</p>
              <p className="mt-2 font-mono text-lg font-bold text-brand-600">
                Total: {formatINR(Number(selectedRoom.price_per_night) * nights)}
              </p>
            </div>
            <div>
              <label className="label-text">Guest Full Name</label>
              <input className="input-field" required value={guestForm.guest_name} onChange={(e) => setGuestForm((f) => ({ ...f, guest_name: e.target.value }))} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label-text">Guest Email</label>
                <input type="email" className="input-field" required value={guestForm.guest_email} onChange={(e) => setGuestForm((f) => ({ ...f, guest_email: e.target.value }))} />
              </div>
              <div>
                <label className="label-text">Guest Phone</label>
                <input className="input-field" required value={guestForm.guest_phone} onChange={(e) => setGuestForm((f) => ({ ...f, guest_phone: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="label-text">Special Requests (Optional)</label>
              <textarea className="input-field" rows={2} value={guestForm.special_requests} onChange={(e) => setGuestForm((f) => ({ ...f, special_requests: e.target.value }))} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setSelectedRoom(null)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Submitting...' : 'Submit Booking Request'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
