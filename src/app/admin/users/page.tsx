'use client';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import AdminTabs from '@/components/admin/AdminTabs';
import { useAdmin } from '@/hooks/useAdmin';
import { adminApi } from '@/lib/api';
import { logger } from '@/lib/logger';
import { AdminUserSummary } from '@/types';

export default function AdminUsersPage() {
  const isAdmin = useAdmin();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [suspendedOnly, setSuspendedOnly] = useState(false);
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const latest = useRef(0);

  const load = useCallback(async () => {
    const request = ++latest.current; // a slow earlier search must not replace a newer one
    setLoading(true);
    setError('');
    try {
      const { data } = await adminApi.getUsers({ q: query || undefined, status: suspendedOnly ? 'suspended' : undefined });
      if (request !== latest.current) return;
      setUsers(data.users);
      setTotal(data.total);
    } catch (err) {
      if (request !== latest.current) return;
      logger.error('Failed to load users:', err);
      setUsers([]);
      setError('Could not load users.');
    }
    setLoading(false);
  }, [query, suspendedOnly]);

  useEffect(() => { if (isAdmin) load(); }, [isAdmin, load]);

  if (!isAdmin) return null;

  const search = (e: FormEvent) => { e.preventDefault(); setQuery(text.trim()); };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 pt-8 pb-28">
        <h1 className="text-3xl font-bold mb-5" style={{ fontFamily: 'var(--font-display)' }}>
          Find <span className="pi-text">Users</span>
        </h1>
        <AdminTabs current="users" />

        <form onSubmit={search} role="search" className="flex gap-2 mb-3">
          <input type="search" className="input-dark flex-1 text-sm" aria-label="Username, name or Pi ID" placeholder="Username, name or Pi ID"
            maxLength={60} value={text} onChange={(e) => setText(e.target.value)} />
          <button type="submit" className="btn-pi px-5 text-sm rounded-xl">Search</button>
        </form>
        <label className="flex items-center gap-2 text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>
          <input type="checkbox" checked={suspendedOnly} onChange={(e) => setSuspendedOnly(e.target.checked)} />
          Suspended only
        </label>

        {loading ? (
          <div className="card p-10 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>Loading users…</div>
        ) : error ? (
          <div className="card p-10 text-center" role="alert">
            <p className="text-sm mb-4" style={{ color: '#f87171' }}>{error}</p>
            <button onClick={load} className="btn-ghost px-5 py-2 text-sm rounded-lg">Try again</button>
          </div>
        ) : users.length === 0 ? (
          <div className="card p-10 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            {suspendedOnly && !query ? 'Nobody is suspended.' : 'No users match.'}
          </div>
        ) : (
          <div className="space-y-3">
            {users.map((u) => (
              <Link key={u._id} href={`/admin/users/${u._id}`} className="card flex items-center justify-between gap-3 p-4">
                <span className="min-w-0">
                  <span className="block text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{u.displayName}</span>
                  <span className="block text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                    @{u.username} · joined {new Date(u.createdAt).toLocaleDateString()} · {u.completedTrades} trades
                  </span>
                </span>
                {u.suspendedAt && <span className="text-xs font-semibold flex-shrink-0" style={{ color: '#f87171' }}>Suspended</span>}
              </Link>
            ))}
            {total > users.length && (
              <p className="text-xs text-center" style={{ color: 'var(--text-secondary)' }}>
                Showing {users.length} of {total}. Search to narrow it down.
              </p>
            )}
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
}
