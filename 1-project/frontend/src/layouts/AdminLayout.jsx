import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Map, MapPin, Bike, Car, Building2, BedDouble,
  CalendarCheck, Navigation, Package, Image, MessageSquare, Bell, BarChart3,
  ShieldCheck, Settings, LogOut, Menu, X, Compass,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// All 18 required Admin Sidebar items
const adminMenu = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/states', label: 'State Management', icon: Map },
  { to: '/admin/destinations', label: 'Destination Mgmt', icon: MapPin },
  { to: '/admin/bike-trips', label: 'Bike Trip Mgmt', icon: Bike },
  { to: '/admin/car-trips', label: 'Car Trip Mgmt', icon: Car },
  { to: '/admin/hotels', label: 'Hotel Management', icon: Building2 },
  { to: '/admin/rooms', label: 'Room Management', icon: BedDouble },
  { to: '/admin/bookings', label: 'Booking Management', icon: CalendarCheck },
  { to: '/admin/routes', label: 'Map & Route Mgmt', icon: Navigation },
  { to: '/admin/packages', label: 'Travel Packages', icon: Package },
  { to: '/admin/gallery', label: 'Gallery Management', icon: Image },
  { to: '/admin/reviews', label: 'Review Management', icon: MessageSquare },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/admin/admins', label: 'Admin Management', icon: ShieldCheck },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
];

export default function AdminLayout() {
  const { admin, logoutAdmin } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  const SidebarBody = (
    <div className="flex h-full flex-col bg-ink-900 text-slate-300">
      <div className="flex items-center gap-2.5 border-b border-white/10 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
          <Compass className="h-5 w-5" />
        </div>
        <div>
          <p className="font-display text-base font-extrabold text-white">
            ROUTE<span className="text-brand-400">VIBE</span>
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-teal-400">
            Admin Console
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {adminMenu.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
                isActive
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}

        <button
          onClick={handleLogout}
          className="mt-2 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-rose-400 transition hover:bg-rose-500/15"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Logout
        </button>
      </nav>

      <div className="border-t border-white/10 p-4 text-xs">
        <p className="font-semibold text-white truncate">{admin?.full_name}</p>
        <p className="text-slate-400 truncate">{admin?.role?.replace('_', ' ')}</p>
        <Link to="/" className="mt-2 inline-block text-brand-400 hover:underline">
          View Live Website →
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 shrink-0 lg:block sticky top-0 h-screen">{SidebarBody}</aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64">{SidebarBody}</div>
          <div className="flex-1 bg-black/50" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setDrawerOpen((v) => !v)} className="rounded-lg p-2 hover:bg-slate-100 lg:hidden">
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                RouteVibe Control Center
              </p>
              <h1 className="font-display text-sm font-bold text-ink-900 sm:text-base">
                {admin?.full_name}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="badge hidden bg-indigo-50 text-indigo-700 sm:inline-flex">
              {admin?.role?.replace('_', ' ')}
            </span>
            <Link to="/admin/notifications" className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50">
              <Bell className="h-4.5 w-4.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
