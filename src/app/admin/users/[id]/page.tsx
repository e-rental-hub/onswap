'use client';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import ModerateButton from '@/components/admin/ModerateButton';
import { useAdmin } from '@/hooks/useAdmin';
import { adminApi } from '@/lib/api';
import { getCurrencySymbol } from '@/lib/constants';
import { logger } from '@/lib/logger';
import { AdminAd, AdminUserResponse } from '@/types';

const errorMessage = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? fallback;

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <span className="text-right break-all" style={{ color: 'var(--text-primary)' }}>{value}</span>
    </div>
  );
}

export default function AdminUserPage() {
  const isAdmin = useAdmin();
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<AdminUserResponse | null>(null);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async () => {
    setLoadError('');
    try {
      setData((await adminApi.getUser(id)).data);
    } catch (err) {
      logger.error('Failed to load user:', err);
      setData(null);
      setLoadError(errorMessage(err, 'Could not load this user.'));
    }
  }, [id]);

  useEffect(() => { if (isAdmin) load(); }, [isAdmin, load]);

  const run = async (request: () => ReturnType<typeof adminApi.getUser>): Promise<string | void> => {
    try {
      setData((await request()).data);
    } catch (err) {
      logger.error('Suspension change failed:', err);
      return errorMessage(err, 'No answer from the server. Refresh to see whether it went through.');
    }
  };

  if (!isAdmin) return null;

  const user = data?.user;

  const renderAd = (ad: AdminAd) => (
    <div key={ad._id} className="rounded-xl p-4" style={{ background: 'var(--bg-elevated)' }}>
      <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
        {ad.type === 'sell' ? 'Selling' : 'Buying'} π{ad.piAmount} at {getCurrencySymbol(ad.currency)}{ad.pricePerPi.toLocaleString()}
      </p>
      <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
        π{ad.availableAmount} left · {ad.status} · posted {new Date(ad.createdAt).toLocaleDateString()}
      </p>
      {ad.suspendedAt && (
        <p className="text-xs mb-3 break-words" style={{ color: '#f87171' }}>Suspended: {ad.suspendReason}</p>
      )}
      <ModerateButton what="ad" suspended={!!ad.suspendedAt}
        note={ad.suspendedAt
          ? 'The ad goes back to how it was, and the owner is told.'
          : 'The ad is hidden and takes no new orders. Open orders carry on, and the owner can still cancel it.'}
        onSubmit={(reason) => run(() => ad.suspendedAt ? adminApi.restoreAd(ad._id) : adminApi.suspendAd(ad._id, reason))} />
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 pt-8 pb-28 space-y-4">
        <Link href="/admin/users" className="text-sm inline-block" style={{ color: 'var(--text-secondary)' }}>← All users</Link>

        {!data || !user ? (
          <div className="card p-10 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            {loadError ? (
              <div role="alert">
                <p className="mb-4" style={{ color: '#f87171' }}>{loadError}</p>
                <button onClick={load} className="btn-ghost px-5 py-2 text-sm rounded-lg">Try again</button>
              </div>
            ) : 'Loading user…'}
          </div>
        ) : (
          <>
            <div>
              <h1 className="text-2xl font-bold break-words" style={{ fontFamily: 'var(--font-display)' }}>{user.displayName}</h1>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>@{user.username}</p>
            </div>

            <section className="card p-5">
              <h2 className="text-sm font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Account</h2>
              <Row label="Status" value={user.suspendedAt ? <span style={{ color: '#f87171' }}>Suspended</span> : 'Active'} />
              {user.suspendedAt && <Row label="Reason" value={user.suspendReason} />}
              <Row label="Joined" value={new Date(user.createdAt).toLocaleDateString()} />
              <Row label="Pi ID" value={<span className="font-mono text-xs">{user.piUid}</span>} />
              <Row label="Pi balance" value={`π${user.piBalance}`} />
              <Row label="Locked in ads and orders" value={`π${user.lockedBalance}`} />
              <div className="mt-4">
                {data.isAdmin ? (
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>This person is an admin, so the account can’t be suspended.</p>
                ) : (
                  <ModerateButton what="account" suspended={!!user.suspendedAt}
                    note={user.suspendedAt
                      ? 'They can trade again, their ads reappear, and they are told.'
                      : 'They can’t post ads, start orders or deposit, and their ads are hidden. They can still finish open orders. They are told the reason.'}
                    onSubmit={(reason) => run(() => user.suspendedAt ? adminApi.restoreUser(id) : adminApi.suspendUser(id, reason))} />
                )}
              </div>
            </section>

            <section className="card p-5">
              <h2 className="text-sm font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Trading history</h2>
              <Row label="Orders" value={data.history.orders} />
              <Row label="Completed" value={data.history.completed} />
              <Row label="Cancelled" value={data.history.cancelled} />
              <Row label="Refunded after dispute" value={data.history.refunded} />
              <Row label="Open disputes" value={data.history.openDisputes} />
              <Row label="Disputes raised" value={data.history.disputesRaised} />
            </section>

            <section className="card p-5">
              <h2 className="text-sm font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Ads</h2>
              {data.ads.length === 0
                ? <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No ads.</p>
                : <div className="space-y-3">{data.ads.map(renderAd)}</div>}
            </section>

            {!!user.moderation?.length && (
              <section className="card p-5">
                <h2 className="text-sm font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Suspension record</h2>
                <div className="space-y-3">
                  {user.moderation.map((m, i) => (
                    <div key={i} className="text-sm" style={{ color: 'var(--text-primary)' }}>
                      <p className="font-semibold">{m.action === 'suspend' ? 'Suspended' : 'Suspension lifted'}</p>
                      {m.reason && <p className="break-words">{m.reason}</p>}
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>@{m.adminUsername} · {new Date(m.at).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
      <BottomNav />
    </div>
  );
}
