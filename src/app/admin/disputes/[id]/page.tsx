'use client';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import OrderStatusBadge from '@/components/p2p/OrderStatusBadge';
import { useAdmin } from '@/hooks/useAdmin';
import { adminApi } from '@/lib/api';
import { getCurrencySymbol } from '@/lib/constants';
import { logger } from '@/lib/logger';
import { Dispute, DisputeDecision, DisputeResponse, PAYMENT_METHOD_LABELS, TradeHistory } from '@/types';

const MIN_REASON = 10;

const DECISIONS: Record<DisputeDecision, { label: string; desc: string; done: string }> = {
  release_to_buyer: {
    label: 'Release to buyer',
    desc:  'Sends the Pi to the buyer’s wallet on the blockchain. This can’t be reversed.',
    done:  'Released to buyer',
  },
  refund_to_seller: {
    label: 'Return to seller',
    desc:  'Puts the Pi back in the seller’s onSwap balance.',
    done:  'Returned to seller',
  },
};

/** Keeps the confirm buttons clear of the fixed bottom menu. */
const scrollToCenter = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'center' });

const errorMessage = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? fallback;

/** Image links are typed by traders, so only open ordinary web addresses. */
const isWebLink = (url?: string) => !!url && /^https?:\/\//i.test(url);

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card p-5">
      <h2 className="text-sm font-bold mb-3" style={{ color: 'var(--text-primary)' }}>{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <span className="text-right break-all" style={{ color: 'var(--text-primary)' }}>{value}</span>
    </div>
  );
}

function Trader({ role, person, history, raised }: {
  role: string; person: Dispute['buyer']; history: TradeHistory | null; raised: boolean;
}) {
  return (
    <div className="rounded-xl p-4" style={{ background: 'var(--bg-elevated)' }}>
      <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>{role}{raised && ' · raised this dispute'}</p>
      <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{person?.displayName ?? 'Deleted user'}</p>
      {person && (
        <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>
          @{person.username} · joined {new Date(person.createdAt).toLocaleDateString()}
        </p>
      )}
      {history && (
        <>
          <Row label="Orders" value={history.orders} />
          <Row label="Completed" value={history.completed} />
          <Row label="Cancelled" value={history.cancelled} />
          <Row label="Refunded after dispute" value={history.refunded} />
          <Row label="Disputes raised" value={history.disputesRaised} />
        </>
      )}
      {person && (
        <Link href={`/admin/users/${person._id}`} className="text-sm underline inline-block mt-2" style={{ color: 'var(--pi-gold)' }}>
          View account
        </Link>
      )}
    </div>
  );
}

export default function AdminDisputePage() {
  const isAdmin = useAdmin();
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<DisputeResponse | null>(null);
  const [loadError, setLoadError] = useState('');
  const [decision, setDecision] = useState<DisputeDecision | null>(null);
  const [reason, setReason] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState('');

  const load = useCallback(async () => {
    setLoadError('');
    try {
      setData((await adminApi.getDispute(id)).data);
    } catch (err) {
      logger.error('Failed to load dispute:', err);
      setData(null); // never leave a decision open on details that may be out of date
      setLoadError(errorMessage(err, 'Could not load this dispute.'));
    }
  }, [id]);

  useEffect(() => { if (isAdmin) load(); }, [isAdmin, load]);

  const resolve = async () => {
    if (!decision || saving) return;
    setSaving(true);
    setError('');
    try {
      setData((await adminApi.resolveDispute(id, { decision, reason: reason.trim() })).data);
    } catch (err) {
      logger.error('Failed to resolve dispute:', err);
      setError(errorMessage(err, 'No answer from the server. The decision may have gone through, so check the status before trying again.'));
      await load(); // the order may have changed even though the request failed
    } finally {
      setConfirming(false);
      setSaving(false);
    }
  };

  const sendMessage = async () => {
    const content = message.trim();
    if (!content || sending) return;
    setSending(true);
    setChatError('');
    try {
      setData((await adminApi.messageTraders(id, content)).data);
      setMessage('');
    } catch (err) {
      logger.error('Failed to message traders:', err);
      setChatError(errorMessage(err, 'No answer from the server. Check the chat before sending again.'));
      await load(); // the message may have been saved, or the dispute settled
    } finally {
      setSending(false);
    }
  };

  if (!isAdmin) return null;

  const order = data?.order;
  const symbol = order ? getCurrencySymbol(order.currency) : '';
  const releasing = order?.escrow.status === 'releasing';
  const canDecide = order?.status === 'disputed' && !releasing;
  const senderName = (sender?: string) =>
    !sender ? 'Unknown'
      : sender === order?.buyer?._id ? `Buyer · ${order.buyer.displayName}`
      : sender === order?.seller?._id ? `Seller · ${order.seller.displayName}` : 'Unknown';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        <Link href="/admin" className="text-sm inline-block" style={{ color: 'var(--text-secondary)' }}>← All disputes</Link>

        {!order ? (
          <div className="card p-10 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            {loadError ? (
              <div role="alert">
                {error && <p className="mb-2" style={{ color: '#f87171' }}>{error}</p>}
                <p className="mb-4" style={{ color: '#f87171' }}>{loadError}</p>
                <button onClick={load} className="btn-ghost px-5 py-2 text-sm rounded-lg">Try again</button>
              </div>
            ) : 'Loading dispute…'}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                Dispute <span className="pi-text">#{order._id.slice(-6).toUpperCase()}</span>
              </h1>
              <OrderStatusBadge status={order.status} />
            </div>

            <Section title="Reason given">
              <p className="text-sm break-words" style={{ color: 'var(--text-primary)' }}>{order.disputeReason || 'No reason given'}</p>
              {order.disputedAt && (
                <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
                  Raised {new Date(order.disputedAt).toLocaleString()}
                </p>
              )}
            </Section>

            <Section title="Order">
              <Row label="Pi" value={`π${order.piAmount}`} />
              <Row label="Payment" value={`${symbol}${order.nairaAmount.toLocaleString()} ${order.currency}`} />
              <Row label="Rate" value={`${symbol}${order.pricePerPi.toLocaleString()} per π`} />
              <Row label="Opened" value={new Date(order.createdAt).toLocaleString()} />
              <Row label="Buyer’s Pi wallet" value={<span className="font-mono text-xs">{order.buyerWalletAddress}</span>} />
              {order.escrow.txId && <Row label="Transaction" value={<span className="font-mono text-xs">{order.escrow.txId}</span>} />}
            </Section>

            <Section title="Account the buyer had to pay">
              <Row label="Method" value={PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod} />
              {order.sellerAccountDetail.bankName && <Row label="Bank" value={order.sellerAccountDetail.bankName} />}
              <Row label="Name" value={order.sellerAccountDetail.accountName} />
              <Row label="Number" value={order.sellerAccountDetail.accountNumber} />
            </Section>

            <Section title="Traders">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Trader role="Buyer" person={order.buyer} history={data.history.buyer} raised={!!order.disputedBy && order.disputedBy === order.buyer?._id} />
                <Trader role="Seller" person={order.seller} history={data.history.seller} raised={!!order.disputedBy && order.disputedBy === order.seller?._id} />
              </div>
            </Section>

            <Section title={`Chat (${order.messages.length})`}>
              <div className="space-y-2 overflow-y-auto" style={{ maxHeight: '420px' }}>
                {order.messages.length === 0 && <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No messages.</p>}
                {order.messages.map((msg, i) => (
                  <div key={i} className="text-sm p-3 rounded-lg break-words"
                    style={{ background: msg.type === 'system' ? 'transparent' : 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
                    <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                      {msg.type === 'system' ? 'onSwap' : msg.type === 'admin' ? 'onSwap Admin' : senderName(msg.sender)} · {new Date(msg.timestamp).toLocaleString()}
                    </p>
                    <span className="whitespace-pre-wrap">{msg.content}</span>
                    {isWebLink(msg.imageUrl) && (
                      <a href={msg.imageUrl} target="_blank" rel="noopener noreferrer" className="block mt-1 underline" style={{ color: 'var(--pi-gold)' }}>
                        Open attached image
                      </a>
                    )}
                  </div>
                ))}
              </div>
              {order.status === 'disputed' && (
                <div className="mt-4">
                  <label className="block text-sm" style={{ color: 'var(--text-primary)' }}>
                    Message both traders
                    <textarea className="input-dark text-sm w-full mt-2" rows={3} maxLength={1000} value={message} disabled={sending}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="For example: Buyer, please send the bank transfer reference and time." />
                  </label>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    Shown as “onSwap Admin” in the order chat and emailed to both.
                  </p>
                  {chatError && <p role="alert" className="text-sm mt-2" style={{ color: '#f87171' }}>{chatError}</p>}
                  <div className="flex gap-3 mt-3">
                    <button onClick={load} disabled={sending} className="btn-ghost flex-1 py-2.5 rounded-xl text-sm">Check for replies</button>
                    <button onClick={sendMessage} disabled={sending || !message.trim()} className="btn-pi flex-1 py-2.5 rounded-xl text-sm">
                      {sending ? 'Sending…' : 'Send message'}
                    </button>
                  </div>
                </div>
              )}
            </Section>

            {!!order.disputeDecisions?.length && (
              <Section title="Decision record">
                <div className="space-y-3">
                  {order.disputeDecisions.map((d, i) => {
                    // Only the last decision can have settled the order; earlier ones failed to send
                    const failed = i < order.disputeDecisions!.length - 1 || canDecide;
                    return (
                      <div key={i} className="text-sm" style={{ color: 'var(--text-primary)' }}>
                        <p className="font-semibold">
                          {DECISIONS[d.decision].done}{failed ? ' (did not go through)' : releasing ? ' (confirming)' : ''}
                        </p>
                        <p className="break-words">{d.reason}</p>
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          @{d.adminUsername} · {new Date(d.decidedAt).toLocaleString()}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </Section>
            )}

            {error && (
              <div role="alert" className="card p-4 text-sm" style={{ color: '#f87171', borderColor: 'rgba(239,68,68,0.3)' }}>{error}</div>
            )}

            {releasing && (
              <div className="card p-4 text-sm" style={{ color: 'var(--text-primary)' }}>
                <p className="mb-3">The Pi transfer is being confirmed. This usually takes a few minutes.</p>
                <button onClick={load} className="btn-ghost px-5 py-2 text-sm rounded-lg">Refresh</button>
              </div>
            )}

            {canDecide && (
              <Section title="Your decision">
                <fieldset disabled={saving || confirming} className="space-y-3">
                  {(Object.keys(DECISIONS) as DisputeDecision[]).map((key) => (
                    <label key={key} className="flex gap-3 rounded-xl p-3 cursor-pointer"
                      style={{
                        background: decision === key ? 'rgba(240,160,60,0.1)' : 'var(--bg-elevated)',
                        border: `1px solid ${decision === key ? 'rgba(240,160,60,0.4)' : 'var(--border)'}`,
                      }}>
                      <input type="radio" name="decision" checked={decision === key} onChange={() => setDecision(key)} />
                      <span>
                        <span className="block text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{DECISIONS[key].label}</span>
                        <span className="block text-xs" style={{ color: 'var(--text-secondary)' }}>{DECISIONS[key].desc}</span>
                      </span>
                    </label>
                  ))}
                  <label className="block text-sm" style={{ color: 'var(--text-primary)' }}>
                    Reason (both traders will see this)
                    <textarea className="input-dark text-sm w-full mt-2" rows={3} maxLength={500} value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="For example: the bank receipt matches the amount and account." />
                  </label>
                </fieldset>

                {!confirming ? (
                  <button onClick={() => { setError(''); setConfirming(true); }}
                    disabled={!decision || reason.trim().length < MIN_REASON}
                    className="btn-pi w-full py-3 mt-3 rounded-xl text-sm">
                    Review decision
                  </button>
                ) : decision && (
                  <div ref={scrollToCenter} className="mt-4 rounded-xl p-4" style={{ border: '1px solid rgba(239,68,68,0.4)' }}>
                    <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                      {decision === 'release_to_buyer'
                        ? `Send π${order.piAmount} to ${order.buyer?.displayName ?? 'the buyer'}?`
                        : `Return π${order.piAmount} to ${order.seller?.displayName ?? 'the seller'}?`}
                    </p>
                    <p className="text-xs mb-4" style={{ color: 'var(--text-secondary)' }}>
                      This closes the dispute and tells both traders. You can’t undo it.
                    </p>
                    <div className="flex gap-3">
                      <button onClick={() => setConfirming(false)} disabled={saving} className="btn-ghost flex-1 py-3 rounded-xl text-sm">Go back</button>
                      <button onClick={resolve} disabled={saving} className="btn-pi flex-1 py-3 rounded-xl text-sm">
                        {saving ? 'Working…' : decision === 'release_to_buyer' ? 'Send Pi' : 'Return Pi'}
                      </button>
                    </div>
                  </div>
                )}
              </Section>
            )}
          </>
        )}
      </div>
      <BottomNav />
    </div>
  );
}
