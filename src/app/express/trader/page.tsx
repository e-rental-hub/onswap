'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import OrderStatusBadge from '@/components/p2p/OrderStatusBadge';
import PaymentAccountPicker from '@/components/p2p/paymentAccountPicker';
import PiWalletPicker from '@/components/p2p/PiWalletAddressPicker';
import { useAuth } from '@/hooks/useAuth';
import { expressApi } from '@/lib/api';
import { getCurrencySymbol } from '@/lib/constants';
import { apiError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { ExpressDesk, ExpressDeskOrder, ExpressDeskResponse, PaymentMethodDetail } from '@/types';

const REFRESH_MS = 20_000;

function DeskCard({ desk, onSaved }: { desk: ExpressDesk; onSaved: (data: ExpressDeskResponse) => void }) {
  const { user } = useAuth();
  const [account, setAccount]   = useState<PaymentMethodDetail | null>(user?.userAccountDetails.find((a) => a._id === desk.accountId) ?? null);
  const [walletId, setWalletId] = useState<string | null>(desk.walletId ?? null);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState('');
  const changed = account?._id !== desk.accountId || walletId !== desk.walletId;

  const save = async (available: boolean) => {
    setSaving(true);
    setError('');
    try {
      const { data } = await expressApi.updateDesk({
        available, ...(account && { accountId: account._id }), ...(walletId && { walletId }),
      });
      onSaved(data);
    } catch (err) {
      logger.error('Failed to update the Express desk:', err);
      setError(apiError(err, 'Could not save. Please try again.').message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between gap-3 mb-2">
        <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>{desk.currency}</h2>
        <span className="text-sm font-semibold" style={{ color: desk.available ? '#4ade80' : 'var(--text-secondary)' }}>
          {desk.stoppedAt ? 'Switched off' : desk.available ? '● Taking orders' : '○ Not taking orders'}
        </span>
      </div>
      <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
        {desk.completed} completed · {getCurrencySymbol(desk.currency)}{desk.earned.toLocaleString()} margin earned · {desk.lateCount} late · {desk.cancelled} cancelled · {desk.lostDisputes} lost disputes
      </p>
      <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
        You trade only in {desk.currency}, your account currency. Use a bank account in {desk.currency}. To change currency, ask the onSwap team.
      </p>
      {desk.stoppedAt && (
        <p className="text-sm mb-4" style={{ color: '#f87171' }}>
          You were switched off for cancelling orders or losing disputes. Only the onSwap team can allow you again.
        </p>
      )}
      <PaymentAccountPicker selectedPaymentAccount={account} setSelectedPaymentAccount={setAccount} label="Your bank account" hint="Users who buy Pi pay you here" required />
      <PiWalletPicker selectedPiWalletId={walletId} setSelectedPiWalletId={setWalletId} />
      {error && <p role="alert" className="text-sm mb-3" style={{ color: '#f87171' }}>{error}</p>}
      <div className="flex gap-3">
        {desk.available && changed && (
          <button onClick={() => save(true)} disabled={saving} className="btn-pi flex-1 py-3 rounded-xl text-sm">Save changes</button>
        )}
        <button onClick={() => save(!desk.available)} disabled={saving || !!desk.stoppedAt} className={`${desk.available ? 'btn-ghost' : 'btn-pi'} flex-1 py-3 rounded-xl text-sm`}>
          {saving ? 'Saving…' : desk.available ? 'Stop taking orders' : 'Start taking orders'}
        </button>
      </div>
    </section>
  );
}

/** What the trader has to do on this order, and by when */
function nextStep(order: ExpressDeskOrder, userId?: string): { text: string; urgent: boolean } {
  const buying = order.buyer === userId;
  const passed = (date?: string) => !!date && new Date(date).getTime() < Date.now();
  const mine   = buying ? 'payment_pending' : 'payment_sent';
  if (order.status === 'disputed') return { text: 'In dispute. An admin is reviewing it.', urgent: false };
  if (order.status === 'payment_pending' && !buying && passed(order.paymentDeadline)) {
    return passed(order.express.payCutoff)
      ? { text: 'Not paid in time. Check your account. If no money arrived, you can cancel.', urgent: true }
      : { text: `Not paid in time. You can cancel after ${new Date(order.express.payCutoff ?? '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`, urgent: false };
  }
  if (order.status === 'payment_pending' && buying && passed(order.express.payCutoff)) {
    return { text: 'Too late to pay. Open the order to cancel it, or to raise a dispute if you already paid.', urgent: true };
  }
  if (order.status !== mine) return { text: buying ? 'Waiting for the user to release the Pi' : 'Waiting for the user to pay', urgent: false };
  const deadline = mine === 'payment_pending' ? order.paymentDeadline : order.express.releaseDeadline;
  const left = deadline ? Math.ceil((new Date(deadline).getTime() - Date.now()) / 60_000) : 0;
  const task = mine === 'payment_pending' ? 'Pay the user' : 'Check your account and release the Pi';
  return { text: left > 0 ? `${task}: ${left} min left` : `${task}: you are late`, urgent: true };
}

export default function ExpressTraderPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [data, setData]   = useState<ExpressDeskResponse | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setData((await expressApi.getDesk()).data);
      setError('');
    } catch (err) {
      logger.error('Failed to load the Express desk:', err);
      setError('Could not refresh your Express orders.');
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) { router.replace('/auth/login'); return; }
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [isAuthenticated, load, router]);

  if (!isAuthenticated) return null;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 pt-8 pb-28">
        <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-display)' }}>Express <span className="pi-text">Desk</span></h1>
        <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>Only take orders while you can pay and release within 15 minutes. You are switched off after 3 cancelled orders in a week, or 2 lost disputes in a month.</p>
        {error && (
          <div role="alert" className="card p-4 mb-5 flex items-center justify-between gap-3 text-sm" style={{ color: '#f87171' }}>
            {error}<button onClick={load} className="btn-ghost px-4 py-2 rounded-lg">Try again</button>
          </div>
        )}
        {!data ? (!error && <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Loading…</p>) : (
          <div className="space-y-6">
            <section>
              <h2 className="font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Open orders</h2>
              {data.orders.length === 0 && <div className="card p-6 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>No open orders.</div>}
              <div className="space-y-3">
                {data.orders.map((order) => {
                  const step = nextStep(order, user?.id);
                  return (
                    <Link key={order._id} href={`/p2p/orders/${order._id}`} className="card block p-4">
                      <span className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {order.buyer === user?.id ? 'Buying' : 'Selling'} π{order.piAmount} for {getCurrencySymbol(order.currency)}{order.nairaAmount.toLocaleString()}
                        </span>
                        <OrderStatusBadge status={order.status} />
                      </span>
                      <span className="block text-sm mt-1" style={{ color: step.urgent ? '#facc15' : 'var(--text-secondary)' }}>{step.text}</span>
                    </Link>
                  );
                })}
              </div>
            </section>
            {data.desk ? <DeskCard key={data.desk.currency} desk={data.desk} onSaved={setData} />
              : <div className="card p-6 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>You are not an Express trader.</div>}
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
}
