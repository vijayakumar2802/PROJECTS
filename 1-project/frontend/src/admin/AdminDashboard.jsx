import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, UserPlus, UserCheck, UserX, Bike, Car, MapPin, Building2,
  BedDouble, CalendarCheck, Clock, CheckCircle2, XCircle, MessageSquare, Bell,
} from 'lucide-react';
import api, { formatINR, formatDate } from '../services/api';
import { StatCard, StatusBadge, LoadingSpinner } from '../components/UI';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading admin statistics..." />;
  const s = data?.stats || {};

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">Admin Dashboard Overview</h2>
          <p className="text-sm text-slate-500">Live platform metrics across RouteVibe India.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/notifications" className="btn-secondary text-xs">
            <Bell className="h-4 w-4 text-brand-500" /> {s.unread_notifications || 0} Unread Alerts
          </Link>
          <Link to="/admin/reports" className="btn-primary text-xs">Analytics &amp; Export</Link>
        </div>
      </div>

      {/* All 14 required statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        <StatCard label="Total Users" value={s.total_users || 0} icon={Users} color="brand" />
        <StatCard label="New Users (7d)" value={s.new_users || 0} icon={UserPlus} color="teal" />
        <StatCard label="Active Users" value={s.active_users || 0} icon={UserCheck} color="teal" />
        <StatCard label="Blocked Users" value={s.blocked_users || 0} icon={UserX} color="rose" />
        <StatCard label="Bike Trips" value={s.total_bike_trips || 0} icon={Bike} color="teal" />
        <StatCard label="Car Trips" value={s.total_car_trips || 0} icon={Car} color="indigo" />
        <StatCard label="Destinations" value={s.total_destinations || 0} sub={`${s.total_states || 36} States/UTs`} icon={MapPin} color="brand" />
        <StatCard label="Hotels" value={s.total_hotels || 0} icon={Building2} color="indigo" />
        <StatCard label="Rooms" value={s.total_rooms || 0} icon={BedDouble} color="slate" />
        <StatCard label="Total Bookings" value={s.total_bookings || 0} icon={CalendarCheck} color="brand" />
        <StatCard label="Pending Bookings" value={s.pending_bookings || 0} icon={Clock} color="amber" />
        <StatCard label="Confirmed" value={s.confirmed_bookings || 0} icon={CheckCircle2} color="teal" />
        <StatCard label="Cancelled" value={s.cancelled_bookings || 0} icon={XCircle} color="rose" />
        <StatCard label="Total Reviews" value={s.total_reviews || 0} icon={MessageSquare} color="amber" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Recent Users */}
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold">Latest Registered Users</h3>
            <Link to="/admin/users" className="text-xs font-semibold text-brand-600 hover:underline">Manage All →</Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 uppercase text-slate-400">
                <tr>
                  <th className="py-2 pr-3">User</th>
                  <th className="py-2 pr-3">Phone</th>
                  <th className="py-2 pr-3">Joined</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.recentUsers || []).map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-ink-900">{u.full_name}</p>
                      <p className="text-slate-400">{u.email}</p>
                    </td>
                    <td className="py-2.5 pr-3 font-mono">{u.phone}</td>
                    <td className="py-2.5 pr-3 text-slate-500">{formatDate(u.created_at)}</td>
                    <td className="py-2.5"><StatusBadge status={u.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold">Latest Booking Requests</h3>
            <Link to="/admin/bookings" className="text-xs font-semibold text-brand-600 hover:underline">Manage All →</Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 uppercase text-slate-400">
                <tr>
                  <th className="py-2 pr-3">Ref</th>
                  <th className="py-2 pr-3">Guest / Hotel</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.recentBookings || []).map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5 pr-3 font-mono font-semibold">{b.booking_ref}</td>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-ink-900">{b.guest_name}</p>
                      <p className="text-slate-400">{b.hotel_name}</p>
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-semibold">{formatINR(b.total_amount)}</td>
                    <td className="py-2.5"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recent Activity Log */}
      <div className="card p-5">
        <h3 className="font-display text-base font-bold">Recent Activity Logs</h3>
        <div className="mt-3 divide-y divide-slate-100 text-xs">
          {(data?.recentActivity || []).map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div>
                <span className="font-mono font-bold text-indigo-700">{log.action}</span>{' '}
                <span className="text-slate-700">by <strong>{log.actor_name}</strong></span>
                {log.details && <span className="text-slate-400"> — {log.details}</span>}
              </div>
              <span className="text-slate-400">{formatDate(log.created_at)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
