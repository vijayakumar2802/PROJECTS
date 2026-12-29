import React from 'react';

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-500">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-brand-500" />
      <p className="mt-3 text-sm font-medium">{label}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
          <Icon className="h-7 w-7" />
        </div>
      )}
      <h3 className="font-display text-lg font-bold text-ink-900">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, color = 'brand', sub }) {
  const palette = {
    brand: 'bg-brand-50 text-brand-600',
    teal: 'bg-teal-50 text-teal-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    slate: 'bg-slate-100 text-slate-700',
  };
  return (
    <div className="card flex items-start justify-between p-5 transition hover:shadow-card">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        <p className="mt-2 font-mono text-2xl font-bold text-ink-900">{value}</p>
        {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
      </div>
      {Icon && (
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${palette[color] || palette.brand}`}>
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );
}

export function StatusBadge({ status }) {
  const map = {
    ACTIVE: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    CONFIRMED: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    PUBLISHED: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    COMPLETED: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    PLANNED: 'bg-sky-50 text-sky-700 border border-sky-200',
    PENDING: 'bg-amber-50 text-amber-700 border border-amber-200',
    FLAGGED: 'bg-amber-50 text-amber-700 border border-amber-200',
    BLOCKED: 'bg-rose-50 text-rose-700 border border-rose-200',
    CANCELLED: 'bg-rose-50 text-rose-700 border border-rose-200',
    REJECTED: 'bg-rose-50 text-rose-700 border border-rose-200',
    HIDDEN: 'bg-slate-100 text-slate-600 border border-slate-200',
    INACTIVE: 'bg-slate-100 text-slate-600 border border-slate-200',
  };
  return (
    <span className={`badge ${map[status] || 'bg-slate-100 text-slate-600'}`}>
      {String(status || 'UNKNOWN').replace(/_/g, ' ')}
    </span>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-xl' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/55 p-4 backdrop-blur-sm">
      <div className={`max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-2xl bg-white shadow-2xl`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <h3 className="font-display text-lg font-bold text-ink-900">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Toast({ toast, onClose }) {
  if (!toast) return null;
  const styles =
    toast.type === 'error'
      ? 'bg-rose-600 text-white'
      : toast.type === 'info'
      ? 'bg-ink-900 text-white'
      : 'bg-emerald-600 text-white';
  return (
    <div className="fixed bottom-5 right-5 z-[100] animate-bounce-once">
      <div className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-xl ${styles}`}>
        <span>{toast.message}</span>
        <button onClick={onClose} className="opacity-80 hover:opacity-100">✕</button>
      </div>
    </div>
  );
}
