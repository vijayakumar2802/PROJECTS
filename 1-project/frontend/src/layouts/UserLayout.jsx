import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, User, Bike, Car, Route, CalendarCheck, Heart,
  Star, Calculator, Bell, LogOut, Menu, X, Compass, ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const menuItems = [
  { to: '/user/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/user/profile', label: 'My Profile', icon: User },
  { to: '/user/trips', label: 'My Trips', icon: Route },
  { to: '/user/bike-planner', label: 'Bike Trip Planner', icon: Bike },
  { to: '/user/car-planner', label: 'Car Trip Planner', icon: Car },
  { to: '/user/bookings', label: 'Hotel Bookings', icon: CalendarCheck },
  { to: '/user/wishlist', label: 'My Wishlist', icon: Heart },
  { to: '/user/reviews', label: 'My Reviews', icon: Star },
  { to: '/user/budgets', label: 'Trip Budgets', icon: Calculator },
  { to: '/user/notifications', label: 'Notifications', icon: Bell },
];

export default function UserLayout() {
  const { user, logoutUser } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <Link to="/" className="mb-6 flex items-center gap-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-base font-extrabold text-ink-900">
              ROUTE<span className="text-brand-500">VIBE</span>
            </span>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">User Portal</p>
          </div>
        </Link>

        <nav className="space-y-1">
          {menuItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-500 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-ink-900'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-6 space-y-2 border-t border-slate-100 pt-4">
        <Link to="/" className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100">
          <ArrowLeft className="h-4 w-4" /> Back to Explore
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block sticky top-0 h-screen overflow-y-auto">
        {SidebarContent}
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 bg-white shadow-2xl overflow-y-auto">{SidebarContent}</div>
          <div className="flex-1 bg-ink-900/40" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setDrawerOpen((v) => !v)} className="rounded-lg p-2 hover:bg-slate-100 lg:hidden">
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div>
              <p className="text-xs font-semibold text-slate-400">Traveler Account</p>
              <h1 className="font-display text-sm font-bold text-ink-900 sm:text-base">
                Welcome, {user?.full_name}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/user/notifications" className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50">
              <Bell className="h-4.5 w-4.5" />
            </Link>
            <Link to="/hotels" className="btn-primary !py-1.5 !px-3.5 text-xs hidden sm:inline-flex">
              Book Stay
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
