'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import { CurrencyModal } from '@/components/CurrencyModal';
import { DepositModal } from '@/components/p2p/DepositModal';
import MarketTabs from '@/components/p2p/MarketTabs';
import PaymentAccountPicker from '@/components/p2p/paymentAccountPicker';
import PiWalletPicker from '@/components/p2p/PiWalletAddressPicker';
import { useAuth } from '@/hooks/useAuth';
import { expressApi, walletApi } from '@/lib/api';
import { apiError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { ExpressMarket, ExpressSide, PaymentMethodDetail } from '@/types';

const REFRESH_MS = 30_000;
const money = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <span className="font-semibold text-right" style={{ color: 'var(--text-primary)' }}>{value}</span>
    </div>
  );
}

export default function ExpressPage() {
  const router = useRouter();
  const { user, isAuthenticated, preferredCurrency } = useAuth();
  const { code, symbol } = preferredCurrency;

  const [market, setMarket]       = useState<ExpressMarket | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [side, setSide]           = useState<ExpressSide>('buy');
  const [text, setText]           = useState('');
  const [account, setAccount]     = useState<PaymentMethodDetail | null>(null);
  const [walletId, setWalletId]   = useState<string | null>(null);
  /** The price being confirmed. Held still while the user reads it. */
  const [quoted, setQuoted]       = useState<number | null>(null);
  const [sending, setSending]     = useState(false);
  const [error, setError]         = useState('');
  const [openOrder, setOpenOrder] = useState('');
  const [showDeposit, setShowDeposit]   = useState(false);
  const [showCurrency, setShowCurrency] = useState(false);
  /** Asked for fresh: the balance kept from sign-in goes stale after a trade. Null until it is known. */
  const [balance, setBalance] = useState<number | null>(null);
  const latest = useRef(0);

  const loadBalance = useCallback(async () => {
    try {
      const { data } = await walletApi.getBalance();
      setBalance(data.piBalance);
    } catch (err) {
      logger.error('Failed to load balance:', err);
    }
  }, []);

  useEffect(() => { if (isAuthenticated) loadBalance(); }, [isAuthenticated, loadBalance]);

  const load = useCallback(async (): Promise<ExpressMarket | null> => {
    const request = ++latest.current; // an answer for the previous currency must not win
    try {
      const { data } = await expressApi.getMarket(code);
      if (request !== latest.current) return null;
      setMarket(data.market);
      setLoadError(false);
      return data.market;
    } catch (err) {
      if (request !== latest.current) return null;
      logger.error('Failed to load Express prices:', err);
      setMarket(null);
      setLoadError(true);
      return null;
    }
  }, [code]);

  useEffect(() => {
    setMarket(null);
    setQuoted(null);
    setError('');
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  const open     = market?.open ? market : null;
  const priceOf  = (m: ExpressMarket | null) => (m?.open ? (side === 'buy' ? m.buyPrice : m.sellPrice) : 0);
  const price    = quoted ?? priceOf(open);
  const amount   = Number(text) || 0;
  const total    = Math.round(amount * price * 100) / 100;
  const matched  = open && (side === 'buy' ? open.canBuy : open.canSell);
  const tooLittle = side === 'sell' && isAuthenticated && balance !== null && amount > balance;

  const problem = !open || !amount ? ''
    : amount < open.minPi || amount > open.maxPi ? `Enter between π${open.minPi} and π${open.maxPi.toLocaleString()}.`
    : !/^\d*\.?\d{0,4}$/.test(text) ? 'Use at most 4 decimal places.'
    : side === 'sell' && !account ? 'Choose the bank account you want to be paid into.'
    : side === 'buy' && !walletId ? 'Choose the Pi wallet you want to receive Pi in.'
    : '';

  const choose = (next: ExpressSide) => { setSide(next); setQuoted(null); setError(''); setOpenOrder(''); };

  const confirm = async () => {
    if (quoted === null) return;
    setSending(true);
    setError('');
    setOpenOrder('');
    try {
      const { data } = await expressApi.createOrder({
        side, currency: code, piAmount: amount, expectedPrice: quoted,
        accountId: side === 'sell' ? account?._id : undefined,
        walletId:  side === 'buy' ? walletId ?? undefined : undefined,
      });
      router.push(`/p2p/orders/${data.orderId}`);
    } catch (err) {
      logger.error('Express order failed:', err);
      const { message, data } = apiError(err, 'We could not confirm the order. Check your orders before trying again.');
      setError(message);
      if (typeof data.orderId === 'string') setOpenOrder(data.orderId);
      if (data.needsDeposit) loadBalance();
      const fresh = await load();
      setQuoted(data.priceChanged && fresh?.open ? priceOf(fresh) : null);
      setSending(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      {showDeposit && (
        <DepositModal
          accessToken={user?.piUid ?? null}
          suggestedAmount={Math.ceil((amount - (balance ?? 0)) * 1.02 * 100) / 100}
          onDepositComplete={loadBalance}
          onClose={() => setShowDeposit(false)}
          showToast={() => undefined}
        />
      )}

      <div className="max-w-lg mx-auto px-4 pt-6 pb-28">
        <MarketTabs current="express" />
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <h1 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}><span className="pi-text">Express</span> Trade</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>We match you with an Express trader at the price shown.</p>
          </div>
          <button onClick={() => setShowCurrency(true)} aria-label={`Currency: ${code}. Change`} className="btn-ghost px-3 py-2 text-sm rounded-xl flex-shrink-0">
            {preferredCurrency.flag} {code} ▾
          </button>
        </div>

        {error && (
          <div role="alert" className="mb-4 px-4 py-3 rounded-lg text-sm" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
            {error}
            {openOrder && <Link href={`/p2p/orders/${openOrder}`} className="block underline mt-1">Open that order</Link>}
          </div>
        )}

        {!market ? (
          <div className="card p-10 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            {loadError ? (
              <>
                <p className="mb-4">Could not load Express prices.</p>
                <button onClick={load} className="btn-ghost px-5 py-2 rounded-lg">Try again</button>
              </>
            ) : 'Loading prices…'}
          </div>
        ) : !open ? (
          <div className="card p-8 text-center">
            <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>{!market.open && market.reason}</p>
            <Link href="/p2p" className="btn-pi inline-block px-6 py-2.5 rounded-xl text-sm">Go to the P2P Market</Link>
          </div>
        ) : quoted !== null ? (
          <div className="card p-5">
            <h2 className="font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Check your order</h2>
            <Row label="You are" value={side === 'buy' ? 'Buying Pi' : 'Selling Pi'} />
            <Row label="Amount" value={`π${amount}`} />
            <Row label="Price per Pi" value={`${symbol}${money(price)}`} />
            <Row label={side === 'buy' ? 'You pay' : 'You receive'} value={`${symbol}${money(total)}`} />
            <Row label={side === 'buy' ? 'Your time to pay' : 'Trader’s time to pay you'} value={`${open.payMinutes} minutes`} />
            <Row label={side === 'buy' ? 'Trader’s time to release' : 'Paid into'}
              value={side === 'buy' ? `${open.releaseMinutes} minutes after you pay` : `${account?.bankName ?? ''} ${account?.accountNumber ?? ''}`} />
            <p className="text-sm mt-3" style={{ color: 'var(--text-secondary)' }}>
              {side === 'buy'
                ? 'The trader’s Pi is locked first. Then you pay their bank account and tap “I’ve Paid”.'
                : `Your Pi is locked now. You can cancel only if the trader has not paid after ${open.cancelMinutes} minutes. Release the Pi only once the money is in your account.`}
            </p>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setQuoted(null)} disabled={sending} className="btn-ghost flex-1 py-3 rounded-xl text-sm">Back</button>
              <button onClick={confirm} disabled={sending} className="btn-pi flex-1 py-3 rounded-xl text-sm">
                {sending ? 'Finding a trader…' : side === 'buy' ? 'Confirm buy' : 'Confirm sell'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="card p-5">
              <div role="group" aria-label="Buy or sell" className="flex gap-2 mb-5">
                {(['buy', 'sell'] as const).map((s) => (
                  <button key={s} onClick={() => choose(s)} aria-pressed={side === s} className="flex-1 py-2.5 rounded-xl text-sm font-bold"
                    style={{
                      background: side === s ? (s === 'buy' ? 'rgba(74,222,128,0.14)' : 'rgba(239,68,68,0.14)') : 'var(--bg-elevated)',
                      color:      side === s ? (s === 'buy' ? '#4ade80' : '#f87171') : 'var(--text-secondary)',
                    }}>
                    {s === 'buy' ? 'Buy Pi' : 'Sell Pi'}
                  </button>
                ))}
              </div>
              <p className="text-2xl font-bold" style={{ color: 'var(--pi-gold)' }}>
                {symbol}{money(price)} <span className="text-sm font-normal" style={{ color: 'var(--text-secondary)' }}>per Pi</span>
              </p>
              <p className="text-xs mt-1 mb-5" style={{ color: 'var(--text-secondary)' }}>
                Market price {symbol}{money(open.marketPrice)}, updated {new Date(open.priceAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. The Express price includes the trader’s margin.
              </p>
              <label htmlFor="express-amount" className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Pi amount</label>
              <input id="express-amount" className="input-dark w-full" inputMode="decimal" placeholder={`${open.minPi} to ${open.maxPi}`} value={text}
                onChange={(e) => { if (/^\d*\.?\d*$/.test(e.target.value)) { setText(e.target.value); setError(''); } }} />
              {amount > 0 && (
                <p className="text-sm mt-3" style={{ color: 'var(--text-primary)' }}>
                  {side === 'buy' ? 'You pay' : 'You receive'} <strong>{symbol}{money(total)}</strong>
                </p>
              )}
              {side === 'sell' && isAuthenticated && balance !== null && (
                <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>Your onSwap balance: π{balance}</p>
              )}
            </div>

            {!matched ? (
              <div className="card p-5 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                No Express trader is available right now. <Link href="/p2p" className="underline" style={{ color: 'var(--pi-gold)' }}>Use the P2P Market</Link> or check back soon.
              </div>
            ) : !isAuthenticated ? (
              <button onClick={() => router.push('/auth/login')} className="btn-pi w-full py-3.5 rounded-xl">Log in to trade</button>
            ) : (
              <>
                {side === 'buy'
                  ? <PiWalletPicker selectedPiWalletId={walletId} setSelectedPiWalletId={setWalletId} />
                  : <PaymentAccountPicker selectedPaymentAccount={account} setSelectedPaymentAccount={setAccount}
                      label="Your bank account" hint="The trader pays you here" required />}
                {problem && <p className="text-sm text-center" style={{ color: '#f87171' }}>{problem}</p>}
                {tooLittle && !problem ? (
                  <button onClick={() => setShowDeposit(true)} className="btn-pi w-full py-3.5 rounded-xl">Deposit Pi to continue</button>
                ) : (
                  <button onClick={() => { setError(''); setQuoted(price); }} disabled={!amount || !!problem} className="btn-pi w-full py-3.5 rounded-xl">Continue</button>
                )}
              </>
            )}
          </div>
        )}
      </div>
      {showCurrency && <CurrencyModal onClose={() => setShowCurrency(false)} />}
      <BottomNav />
    </div>
  );
}
