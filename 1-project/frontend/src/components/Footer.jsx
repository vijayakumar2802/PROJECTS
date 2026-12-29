import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, MapPin, Mail, Phone, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-ink-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
              <Compass className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-extrabold text-white">
              ROUTE<span className="text-brand-400">VIBE</span>
            </span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Explore India. Ride Your Way. Discover More. Smart road trip planning, curated stays, and route intelligence across all 28 States &amp; 8 Union Territories.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-white">Explore India</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/states" className="hover:text-brand-400">All 28 States &amp; 8 UTs</Link></li>
            <li><Link to="/destinations" className="hover:text-brand-400">Tourist Destinations</Link></li>
            <li><Link to="/hotels" className="hover:text-brand-400">Hotels &amp; Resorts</Link></li>
            <li><Link to="/packages" className="hover:text-brand-400">Travel Packages</Link></li>
            <li><Link to="/gallery" className="hover:text-brand-400">Photo Gallery</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-white">Trip Tools</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/user/bike-planner" className="hover:text-brand-400">Bike Trip Planner</Link></li>
            <li><Link to="/user/car-planner" className="hover:text-brand-400">Car Trip Planner</Link></li>
            <li><Link to="/map" className="hover:text-brand-400">Interactive India Map</Link></li>
            <li><Link to="/budget-calculator" className="hover:text-brand-400">Budget Calculator</Link></li>
            <li><Link to="/admin/login" className="inline-flex items-center gap-1 hover:text-brand-400"><ShieldCheck className="h-3.5 w-3.5" /> Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-white">Contact</h4>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-400" /> Pan-India Travel Network</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-brand-400" /> hello@routevibe.in</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-brand-400" /> +91 98765 43210</li>
          </ul>
          <p className="mt-4 rounded-xl bg-white/5 p-3 text-[11px] leading-relaxed text-slate-400">
            Sample hotel inventory is provided for demonstration. Routing figures are estimated via OpenStreetMap/OSRM.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} ROUTEVIBE — All India Smart Travel &amp; Trip Planning Platform.
      </div>
    </footer>
  );
}
