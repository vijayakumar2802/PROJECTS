import React, { useEffect, useState } from 'react';
import api from '../services/api';
import SafeImage from '../components/SafeImage';
import { LoadingSpinner, Modal } from '../components/UI';

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setLoading(true);
    api
      .get('/public/gallery', { params: category ? { category } : {} })
      .then((res) => setItems(res.data.items || []))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-500">Visual Stories</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">
            India Travel Gallery
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {['', 'Mountains', 'Heritage', 'Nature', 'Road Trips', 'Beaches', 'Spiritual'].map((c) => (
            <button
              key={c || 'all'}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === c ? 'bg-ink-900 text-white' : 'border border-slate-200 bg-white text-slate-600'
              }`}
            >
              {c || 'All Photos'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelected(item)}
              className="group relative h-72 overflow-hidden rounded-2xl text-left shadow-soft transition hover:-translate-y-1 hover:shadow-card"
            >
              <SafeImage src={item.image_url} alt={item.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/85 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-300">
                  {item.category} · {item.state_name || 'India'}
                </span>
                <h3 className="font-display text-base font-bold">{item.title}</h3>
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.title || ''} maxWidth="max-w-3xl">
        {selected && (
          <div>
            <SafeImage src={selected.image_url} alt={selected.title} className="max-h-[60vh] w-full rounded-xl object-cover" />
            <p className="mt-4 text-sm text-slate-600">{selected.caption}</p>
            <p className="mt-1 text-xs font-semibold text-brand-600">{selected.category} · {selected.state_name}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
