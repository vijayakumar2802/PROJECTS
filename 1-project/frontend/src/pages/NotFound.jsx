import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <Compass className="h-14 w-14 text-brand-500" />
      <h1 className="mt-4 font-display text-5xl font-extrabold text-ink-900">404</h1>
      <p className="mt-2 text-sm text-slate-500">Looks like this route isn't on our map yet.</p>
      <Link to="/" className="btn-primary mt-6">Back to Home</Link>
    </div>
  );
}
