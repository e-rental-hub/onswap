'use client';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import AdminTabs from '@/components/admin/AdminTabs';
import { useAdmin } from '@/hooks/useAdmin';
import { useAuth } from '@/hooks/useAuth';
import { expressApi } from '@/lib/api';
import { CURRENCIES, getCurrencySymbol } from '@/lib/constants';
import { apiError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { CurrencyEnum, ExpressAdminMarket, ExpressAdminResponse, ExpressAdminTrader } from '@/types';

type Save = (request: Promise<{ data: ExpressAdminResponse }>) => Promise<string>;

const FIELDS = [
  { key: 'buyMargin',  label: 'Added when users buy (%)' },
  { key: 'sellMargin', label: 'Taken off when users sell (%)' },
  { key: 'minPi',      label: 'Smallest order (Pi)' },
  { key: 'maxPi',      label: 'Biggest order (Pi)' },
] as const;

/** Shown while a price jump keeps Express closed */
function PriceJump({ market, save }: { market: ExpressAdminMarket; save: Save }) {
  const [error, setError] = useState('');
  const [busy, setBusy]   = useState(false);
  const symbol = getCurrencySymbol(market.currency);
  const price  = market.marketPrice;
  const accept = async () => {
    if (price === null) return;
    setBusy(true);
    setError(await save(expressApi.acceptPrice(market.currency, price)));
    setBusy(false);
  };
  return (
    <div className="rounded-xl p-4 mb-4 text-sm" style={{ background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.25)', color: 'var(--text-primary)' }}>
      <p className="font-semibold mb-1" style={{ color: '#facc15' }}>Paused by a price jump</p>
      <p className="mb-3">
        The last trusted price is {symbol}{market.basePrice?.toLocaleString()}. {price === null ? 'There is no current price.' : `The price is now ${symbol}${price.toLocaleString()}.`} Check it
        on another site before you accept it. If it is wrong, do nothing: Express resumes about 10 minutes after the price is back to normal.
      </p>
      {price !== null && <button type="button" onClick={accept} disabled={busy} className="btn-ghost px-4 py-2 rounded-lg">{busy ? 'Saving…' : `Accept ${symbol}${price.toLocaleString()} and resume`}</button>}
      {error && <p role="alert" className="mt-2" style={{ color: '#f87171' }}>{error}</p>}
    </div>
  );
}

function MarketForm({ market, save }: { market: ExpressAdminMarket; save: Save }) {
  const [draft, setDraft] = useState(() => Object.fromEntries(FIELDS.map((f) => [f.key, String(market[f.key])])) as Record<(typeof FIELDS)[number]['key'], string>);
  const [enabled, setEnabled] = useState(market.enabled);
  const [busy, setBusy]       = useState(false);
  const [result, setResult]   = useState<{ ok: boolean; text: string } | null>(null);
  const symbol = getCurrencySymbol(market.currency);
  const show = (percent: number) => market.marketPrice === null ? '—' : `${symbol}${(Math.round(market.marketPrice * (100 + percent)) / 100).toLocaleString()}`;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    const error = await save(expressApi.updateMarket(market.currency, {
      enabled, buyMargin: Number(draft.buyMargin), sellMargin: Number(draft.sellMargin), minPi: Number(draft.minPi), maxPi: Number(draft.maxPi),
    }));
    setResult({ ok: !error, text: error || 'Saved' });
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="card p-5">
      <div className="flex items-center justify-between gap-3 mb-1">
        <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>{market.currency}</h3>
        <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-primary)' }}>
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} /> Express on
        </label>
      </div>
      <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
        {market.marketPrice === null ? 'No current market price, so Express is paused here.'
          : `Market ${show(0)} · users buy at ${show(Number(draft.buyMargin) || 0)} · users sell at ${show(-(Number(draft.sellMargin) || 0))}`}
      </p>
      {market.pausedAt && <PriceJump market={market} save={save} />}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        {FIELDS.map((f) => (
          <label key={f.key} className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {f.label}
            <input type="number" step="any" min={0} required className="input-dark w-full text-sm mt-1" value={draft[f.key]}
              onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))} />
          </label>
        ))}
      </div>
      <div className="flex items-center gap-4">
        <button type="submit" disabled={busy} className="btn-pi px-5 py-2 text-sm rounded-xl">{busy ? 'Saving…' : `Save ${market.currency}`}</button>
        {result && <span role="status" className="text-sm" style={{ color: result.ok ? '#4ade80' : '#f87171' }}>{result.text}</span>}
      </div>
    </form>
  );
}

function TraderRow({ trader, save }: { trader: ExpressAdminTrader; save: Save }) {
  const [asking, setAsking] = useState(false);
  const [error, setError]   = useState('');
  const state = trader.user?.suspendedAt ? 'Suspended' : trader.stoppedAt ? 'Switched off for repeated faults' : trader.available ? 'Taking orders' : 'Not taking orders';
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>@{trader.user?.username ?? 'deleted account'} · {trader.currency}</p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {state} · π{trader.user?.piBalance ?? 0} available · {trader.completed} completed · {getCurrencySymbol(trader.currency)}{trader.earned.toLocaleString()} margin
          </p>
          <p className="text-xs mt-1" style={{ color: trader.stoppedAt ? '#f87171' : 'var(--text-secondary)' }}>
            {trader.lateCount} late · {trader.cancelled} cancelled · {trader.lostDisputes} lost disputes
          </p>
        </div>
        {!asking && <button onClick={() => setAsking(true)} className="btn-ghost px-4 py-2 text-sm rounded-lg flex-shrink-0">Remove</button>}
      </div>
      {asking && (
        <div className="mt-3">
          <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>They will get no new Express orders. Any open orders carry on.</p>
          <div className="flex gap-2">
            <button onClick={async () => setError(await save(expressApi.removeTrader(trader._id)))} className="btn-ghost px-4 py-2 text-sm rounded-lg" style={{ color: '#f87171' }}>Remove trader</button>
            <button onClick={() => setAsking(false)} className="btn-ghost px-4 py-2 text-sm rounded-lg">Keep</button>
          </div>
        </div>
      )}
      {trader.stoppedAt && !asking && (
        <button onClick={async () => setError(await save(expressApi.allowTrader(trader._id)))} className="btn-ghost px-4 py-2 mt-3 text-sm rounded-lg">Allow again</button>
      )}
      {error && <p role="alert" className="text-sm mt-2" style={{ color: '#f87171' }}>{error}</p>}
    </div>
  );
}

export default function AdminExpressPage() {
  const isAdmin = useAdmin();
  const { user } = useAuth();
  const allowed = isAdmin && !!user?.isSuperAdmin;
  const [data, setData]         = useState<ExpressAdminResponse | null>(null);
  const [error, setError]       = useState('');
  const [username, setUsername] = useState('');
  const [added, setAdded]       = useState<{ username: string; currency: CurrencyEnum } | null>(null);
  const [addError, setAddError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setData((await expressApi.getSettings()).data);
    } catch (err) {
      logger.error('Failed to load Express settings:', err);
      setError('Could not load Express settings.');
    }
  }, []);
  useEffect(() => { if (allowed) load(); }, [allowed, load]);

  /** Returns the error to show, or an empty string */
  const save: Save = async (request) => {
    try {
      setData((await request).data);
      return '';
    } catch (err) {
      logger.error('Express settings change failed:', err);
      const { message, data: details } = apiError(err, 'Could not save. Please try again.');
      const [first] = (details.errors as { message: string }[] | undefined) ?? [];
      return first?.message ?? message;
    }
  };

  const add = async (e: FormEvent) => {
    e.preventDefault();
    setAdded(null);
    const request = expressApi.addTrader(username.trim());
    const problem = await save(request);
    setAddError(problem);
    if (problem) return;
    setAdded((await request).data.added);
    setUsername('');
  };

  if (!isAdmin) return null;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 pt-8 pb-28">
        <h1 className="text-3xl font-bold mb-5" style={{ fontFamily: 'var(--font-display)' }}><span className="pi-text">Express</span> Settings</h1>
        <AdminTabs current="express" />
        {!allowed ? <div className="card p-8 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>Only a superadmin can open this page.</div>
          : error ? (
            <div role="alert" className="card p-8 text-center text-sm" style={{ color: '#f87171' }}>
              <p className="mb-4">{error}</p><button onClick={load} className="btn-ghost px-5 py-2 rounded-lg">Try again</button>
            </div>
          ) : !data ? <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Loading…</p> : (
            <>
              <h2 className="font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Traders</h2>
              <form onSubmit={add} className="flex flex-wrap gap-2 mb-3">
                <input className="input-dark flex-1 text-sm" aria-label="Pi username" placeholder="Pi username" required maxLength={60} value={username} onChange={(e) => setUsername(e.target.value)} />
                <button type="submit" className="btn-pi px-5 text-sm rounded-xl">Add trader</button>
              </form>
              <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
                Traders use the currency set on their onSwap account. New accounts start on NGN, so ask them to set their own currency in their profile first.
              </p>
              {added && data.traders.some((t) => t.user?.username === added.username) && (
                <p role="status" className="text-sm mb-3" style={{ color: '#4ade80' }}>
                  @{added.username} was added for {added.currency} ({CURRENCIES.find((c) => c.code === added.currency)?.label}). If that is not their currency, remove them, ask them to change it, then add them again.
                </p>
              )}
              {addError && <p role="alert" className="text-sm mb-3" style={{ color: '#f87171' }}>{addError}</p>}
              <div className="space-y-3 mb-8">
                {data.traders.length === 0 && <div className="card p-6 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>No Express traders yet.</div>}
                {data.traders.map((t) => <TraderRow key={t._id} trader={t} save={save} />)}
              </div>
              <h2 className="font-bold mb-3" style={{ color: 'var(--text-primary)' }}>Currencies</h2>
              <div className="space-y-4">{data.markets.map((m) => <MarketForm key={m.currency} market={m} save={save} />)}</div>
            </>
          )}
      </div>
      <BottomNav />
    </div>
  );
}
