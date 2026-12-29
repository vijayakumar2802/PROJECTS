import React, { useEffect, useState, useCallback } from 'react';
import { Search, Eye, Edit3, ShieldBan, ShieldCheck, Trash2 } from 'lucide-react';
import api, { formatDate, formatINR, extractError } from '../services/api';
import { StatusBadge, Modal, LoadingSpinner } from '../components/UI';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('created_at');
  const [order, setOrder] = useState('DESC');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [viewUser, setViewUser] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [toast, setToast] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    api
      .get('/admin/users', { params: { search, status, sort, order, page, limit: 12 } })
      .then((res) => {
        setUsers(res.data.users || []);
        setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
      })
      .finally(() => setLoading(false));
  }, [search, status, sort, order, page]);

  useEffect(() => {
    load();
  }, [load]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const openDetail = async (id) => {
    const res = await api.get(`/admin/users/${id}`);
    setViewUser(res.data);
  };

  const toggleStatus = async (u) => {
    const nextStatus = u.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    if (!window.confirm(`${nextStatus === 'BLOCKED' ? 'Block' : 'Unblock'} ${u.full_name}?`)) return;
    try {
      await api.patch(`/admin/users/${u.id}/status`, { status: nextStatus });
      notify(`User ${nextStatus.toLowerCase()}.`);
      load();
    } catch (err) {
      notify(extractError(err));
    }
  };

  const removeUser = async (u) => {
    if (!window.confirm(`Permanently delete user ${u.full_name}?`)) return;
    await api.delete(`/admin/users/${u.id}`);
    notify('User deleted.');
    load();
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/users/${editUser.id}`, editUser);
      setEditUser(null);
      notify('User updated.');
      load();
    } catch (err) {
      notify(extractError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink-900">User Management</h2>
          <p className="text-sm text-slate-500">
            {pagination.total} registered user(s). Passwords are never exposed — hashes only.
          </p>
        </div>
        {toast && <span className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white">{toast}</span>}
      </div>

      {/* Filters */}
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            className="input-field !pl-10"
            placeholder="Search name, email, phone..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select className="input-field" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active Users</option>
          <option value="BLOCKED">Blocked Users</option>
        </select>
        <select className="input-field" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="created_at">Sort: Registration Date</option>
          <option value="full_name">Sort: Full Name</option>
          <option value="last_login">Sort: Last Login</option>
          <option value="id">Sort: User ID</option>
        </select>
        <select className="input-field" value={order} onChange={(e) => setOrder(e.target.value)}>
          <option value="DESC">Newest / Z–A</option>
          <option value="ASC">Oldest / A–Z</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3">Last Login</th>
                  <th className="px-4 py-3 text-center">Trips</th>
                  <th className="px-4 py-3 text-center">Bookings</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-slate-500">#{u.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-ink-900">{u.full_name}</p>
                      <p className="text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono">{u.phone}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(u.created_at)}</td>
                    <td className="px-4 py-3 text-slate-500">{u.last_login ? formatDate(u.last_login) : 'Never'}</td>
                    <td className="px-4 py-3 text-center font-mono font-semibold">{u.total_trips}</td>
                    <td className="px-4 py-3 text-center font-mono font-semibold">{u.total_bookings}</td>
                    <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => openDetail(u.id)} className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200" title="View"><Eye className="h-4 w-4" /></button>
                        <button onClick={() => setEditUser({ ...u })} className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50" title="Edit"><Edit3 className="h-4 w-4" /></button>
                        <button onClick={() => toggleStatus(u)} className={`rounded-lg p-1.5 ${u.status === 'ACTIVE' ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'}`} title={u.status === 'ACTIVE' ? 'Block' : 'Unblock'}>
                          {u.status === 'ACTIVE' ? <ShieldBan className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                        </button>
                        <button onClick={() => removeUser(u)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50" title="Delete"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs">
              <span className="text-slate-500">Page {pagination.page} of {pagination.pages}</span>
              <div className="flex gap-2">
                <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary !py-1 !px-3 text-xs">Prev</button>
                <button disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)} className="btn-secondary !py-1 !px-3 text-xs">Next</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* View User Modal */}
      <Modal open={Boolean(viewUser)} onClose={() => setViewUser(null)} title={`User Details — ${viewUser?.user?.full_name || ''}`} maxWidth="max-w-2xl">
        {viewUser && (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
              <div><span className="text-slate-400">Email:</span> <p className="font-semibold">{viewUser.user.email}</p></div>
              <div><span className="text-slate-400">Phone:</span> <p className="font-semibold font-mono">{viewUser.user.phone}</p></div>
              <div><span className="text-slate-400">City:</span> <p className="font-semibold">{viewUser.user.city || '—'}</p></div>
              <div><span className="text-slate-400">Status:</span> <div className="mt-0.5"><StatusBadge status={viewUser.user.status} /></div></div>
            </div>

            <div>
              <h4 className="font-bold text-xs uppercase text-slate-400">Trip History ({viewUser.bikeTrips.length + viewUser.carTrips.length})</h4>
              <div className="mt-2 space-y-2 text-xs">
                {viewUser.bikeTrips.map((t) => (
                  <div key={`b-${t.id}`} className="flex justify-between rounded-lg border border-slate-100 p-2.5">
                    <span><strong>[BIKE]</strong> {t.title} ({t.start_location} → {t.destination})</span>
                    <span className="font-mono">{formatINR(t.total_cost)}</span>
                  </div>
                ))}
                {viewUser.carTrips.map((t) => (
                  <div key={`c-${t.id}`} className="flex justify-between rounded-lg border border-slate-100 p-2.5">
                    <span><strong>[CAR]</strong> {t.title} ({t.start_location} → {t.destination})</span>
                    <span className="font-mono">{formatINR(t.total_cost)}</span>
                  </div>
                ))}
                {!viewUser.bikeTrips.length && !viewUser.carTrips.length && <p className="text-slate-400">No trips recorded.</p>}
              </div>
            </div>

            <div>
              <h4 className="font-bold text-xs uppercase text-slate-400">Booking History ({viewUser.bookings.length})</h4>
              <div className="mt-2 space-y-2 text-xs">
                {viewUser.bookings.map((b) => (
                  <div key={b.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5">
                    <span><strong className="font-mono">{b.booking_ref}</strong> — {b.hotel_name} ({b.room_type})</span>
                    <StatusBadge status={b.status} />
                  </div>
                ))}
                {!viewUser.bookings.length && <p className="text-slate-400">No bookings recorded.</p>}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit User Modal */}
      <Modal open={Boolean(editUser)} onClose={() => setEditUser(null)} title="Edit User Details">
        {editUser && (
          <form onSubmit={saveEdit} className="space-y-4">
            <div><label className="label-text">Full Name</label><input className="input-field" required value={editUser.full_name} onChange={(e) => setEditUser((u) => ({ ...u, full_name: e.target.value }))} /></div>
            <div><label className="label-text">Email</label><input type="email" className="input-field" required value={editUser.email} onChange={(e) => setEditUser((u) => ({ ...u, email: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-text">Phone</label><input className="input-field" required value={editUser.phone} onChange={(e) => setEditUser((u) => ({ ...u, phone: e.target.value }))} /></div>
              <div><label className="label-text">City</label><input className="input-field" value={editUser.city || ''} onChange={(e) => setEditUser((u) => ({ ...u, city: e.target.value }))} /></div>
            </div>
            <div>
              <label className="label-text">Account Status</label>
              <select className="input-field" value={editUser.status} onChange={(e) => setEditUser((u) => ({ ...u, status: e.target.value }))}>
                <option value="ACTIVE">ACTIVE</option>
                <option value="BLOCKED">BLOCKED</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditUser(null)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Save Changes</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
