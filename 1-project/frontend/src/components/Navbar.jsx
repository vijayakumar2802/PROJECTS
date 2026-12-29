import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, Menu, X, User, ShieldCheck, LogOut, Bike, Car } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: '/states', label: 'States & UTs' },
    { to: '/destinations', label: 'Destinations' },
    { to: '/hotels', label: 'Hotels' },
    { to: '/map', label: 'Live Map' },
    { to: '/packages', label: 'Packages' },
    { to: '/budget-calculator', label: 'Budget' },
    { to: '/gallery', label: 'Gallery' },
  ];

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-amber-600 text-white shadow-sm">
            <Compass className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="font-display text-lg font-extrabold tracking-tight text-ink-900">
              ROUTE<span className="text-brand-500">VIBE</span>
            </span>
            <p className="hidden text-[10px] font-medium tracking-wider text-slate-500 sm:block">
              EXPLORE INDIA
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-ink-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <Link to="/user/bike-planner" className="rounded-lg p-2 text-teal-600 hover:bg-teal-50" title="Bike Trip Planner">
                <Bike className="h-4.5 w-4.5" />
              </Link>
              <Link to="/user/car-planner" className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50" title="Car Trip Planner">
                <Car className="h-4.5 w-4.5" />
              </Link>
              <Link to="/user/dashboard" className="btn-primary !py-2 !px-3.5 text-xs">
                <User className="h-3.5 w-3.5" />
                {user.full_name.split(' ')[0]}
              </Link>
              <button onClick={handleLogout} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-rose-600" title="Logout">
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/admin/login" className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-ink-900">
                <ShieldCheck className="h-3.5 w-3.5" /> Admin
              </Link>
              <Link to="/login" className="btn-secondary !py-2 !px-4 text-xs">Sign In</Link>
              <Link to="/register" className="btn-primary !py-2 !px-4 text-xs">Get Started</Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen((o) => !o)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 pb-5 pt-2 lg:hidden">
          <div className="flex flex-col gap-1">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
              {user ? (
                <>
                  <Link to="/user/dashboard" onClick={() => setOpen(false)} className="btn-primary w-full">
                    My Dashboard
                  </Link>
                  <button onClick={() => { setOpen(false); handleLogout(); }} className="btn-secondary w-full">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary w-full">Sign In</Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="btn-primary w-full">Create Account</Link>
                  <Link to="/admin/login" onClick={() => setOpen(false)} className="mt-1 text-center text-xs font-semibold text-slate-500">
                    Admin Portal Login →
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
