'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import OrderStatusBadge from '@/components/p2p/OrderStatusBadge';
import AdminTabs from '@/components/admin/AdminTabs';
import { useAdmin } from '@/hooks/useAdmin';
import { adminApi } from '@/lib/api';
import { getCurrencySymbol } from '@/lib/constants';
import { logger } from '@/lib/logger';
import { DisputeSummary } from '@/types';

type Filter = 'open' | 'resolved';

function timeAgo(iso: string): string {
  const hours = Math.floor((Date.now() - new Date(iso).getTime()) / 3_600_000);
  if (hours < 1) return 'less than an hour ago';
  if (hours < 48) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  return `${Math.floor(hours / 24)} days ago`;
}

/** Users are told a review starts within 24 hours. */
const isOverdue = (iso: string) => Date.now() - new Date(iso).getTime() > 24 * 3_600_000;

export default function AdminPage() {
  const isAdmin = useAdmin();
  const [filter, setFilter] = useState<Filter>('open');
  const [orders, setOrders] = useState<DisputeSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await adminApi.getDisputes(filter);
      setOrders(data.orders);
      setTotal(data.total);
    } catch (err) {
      logger.error('Failed to load disputes:', err);
      setOrders([]);
      setError('Could not load disputes.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { if (isAdmin) load(); }, [isAdmin, load]);

  if (!isAdmin) return null;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <h1 className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            Dispute <span className="pi-text">Queue</span>
          </h1>
          <span className="badge-admin">ADMIN</span>
        </div>
        <AdminTabs current="disputes" />

        <div className="flex gap-2 mb-5">
          {(['open', 'resolved'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
              className="text-sm px-4 py-2 rounded-lg border capitalize"
              style={{
                background:  filter === f ? 'rgba(240,160,60,0.15)' : 'var(--bg-elevated)',
                color:       filter === f ? 'var(--pi-gold)' : 'var(--text-secondary)',
                borderColor: filter === f ? 'rgba(240,160,60,0.4)' : 'var(--border)',
              }}>
              {f}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="card p-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>Loading disputes…</div>
        ) : error ? (
          <div className="card p-10 text-center" role="alert">
            <p className="text-sm mb-4" style={{ color: '#f87171' }}>{error}</p>
            <button onClick={load} className="btn-ghost px-5 py-2 text-sm rounded-lg">Try again</button>
          </div>
        ) : orders.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="text-3xl mb-3">✅</p>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {filter === 'open' ? 'No disputes waiting for review.' : 'No resolved disputes yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const since = order.disputedAt ?? order.createdAt;
              return (
                <Link key={order._id} href={`/admin/disputes/${order._id}`} className="card block p-4">
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <span className="font-mono text-sm font-bold" style={{ color: 'var(--pi-gold)' }}>
                      #{order._id.slice(-6).toUpperCase()}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    π{order.piAmount} · {getCurrencySymbol(order.currency)}{order.nairaAmount.toLocaleString()}
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {order.buyer?.displayName ?? 'Deleted user'} buying from {order.seller?.displayName ?? 'Deleted user'}
                  </p>
                  <p className="text-xs mt-1 truncate" style={{ color: 'var(--text-secondary)' }}>
                    {order.disputeReason || 'No reason given'}
                  </p>
                  <p className="text-xs mt-2"
                    style={{ color: filter === 'open' && isOverdue(since) ? '#f87171' : 'var(--text-secondary)' }}>
                    Raised {timeAgo(since)}{filter === 'open' && isOverdue(since) ? ' · past the 24-hour promise' : ''}
                  </p>
                </Link>
              );
            })}
            {total > orders.length && (
              <p className="text-xs text-center" style={{ color: 'var(--text-secondary)' }}>
                Showing {orders.length} of {total}
              </p>
            )}
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
}
