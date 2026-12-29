import React, { useState } from 'react';
import { Compass } from 'lucide-react';

const GRADIENTS = [
  'from-brand-500 to-amber-700',
  'from-teal-600 to-slate-800',
  'from-indigo-600 to-slate-900',
  'from-emerald-600 to-cyan-800',
  'from-rose-600 to-orange-700',
];

export default function SafeImage({ src, alt = 'RouteVibe', className = '', fallbackText }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const idx = Math.abs((alt || '').length) % GRADIENTS.length;
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${GRADIENTS[idx]} p-4 text-center text-white ${className}`}
      >
        <Compass className="mb-1.5 h-7 w-7 opacity-80" />
        <span className="text-xs font-semibold opacity-95 line-clamp-2">{fallbackText || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
