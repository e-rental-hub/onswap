'use client';
import { useState, useEffect, useCallback } from 'react';
import Navbar from '@/components/layout/Navbar';
import AdCard from '@/components/p2p/AdCard';
import MarketTabs from '@/components/p2p/MarketTabs';
import { adsApi } from '@/lib/api';
import { Ad, AdType, PaymentMethodType } from '@/types';
import { logger } from '@/lib/logger';
import BottomNav from '@/components/layout/BottomNav';
import { PAYMENT_OPTIONS } from '@/lib/constants';
import { CurrencyModal } from '@/components/CurrencyModal';
import { useAuth } from '@/hooks/useAuth';

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function P2PMarketPage() {
  const {preferredCurrency} = useAuth()
  
  const [tab, setTab] = useState<AdType>('buy');
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentFilter, setPaymentFilter] = useState<PaymentMethodType | ''>('');
  const [amountFilter, setAmountFilter] = useState('');
  const [total, setTotal] = useState(0);
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);

  const fetchAds = useCallback(async () => {
    setLoading(true);
    try {
      const reversedTab = tab === 'buy' ? 'sell' : 'buy'; // If user is on "Buy" tab, we fetch "Sell" ads and vice versa
      const params: Record<string, string | number> = { type: reversedTab, currency: preferredCurrency.code };
      if (paymentFilter) params.paymentMethod = paymentFilter;
      if (amountFilter) params.minAmount = Number(amountFilter);
      const res = await adsApi.getAds(params);
      setAds(res.data.ads);
      setTotal(res.data.total);
    } catch (err) {
      logger.error('Failed to fetch ads:', err);
    } finally {
      setLoading(false);
    }
  }, [tab, paymentFilter, amountFilter, preferredCurrency]);

  useEffect(() => { fetchAds(); }, [fetchAds]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* ── Top bar: title + currency picker ─────────────────────────── */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 3px', fontFamily: 'var(--font-display, Georgia, serif)', color: 'var(--text-primary)' }}>
              Pi <span style={{ color: '#f4a017' }}>Exchange</span>
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
              {total} active ads · Escrow protected
            </p>
          </div>

          {/* Currency picker button */}
          <button
            onClick={() => setShowCurrencyModal(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '10px 16px', borderRadius: '14px', cursor: 'pointer',
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              transition: 'border-color 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(244,160,23,0.4)')}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
          >
            <span style={{ fontSize: '20px' }}>{preferredCurrency.flag}</span>
            <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>{preferredCurrency.code}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>▾</span>
          </button>
        </div>

        <MarketTabs current="p2p" />

        {/* Tab + Filters row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          {/* Buy / Sell tabs */}
          <div style={{
            display: 'flex', borderRadius: '14px', padding: '4px',
            background: 'var(--bg-card)', border: '1px solid var(--border)',
          }}>
            {(['buy', 'sell'] as AdType[]).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                style={{
                  padding: '8px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 700,
                  cursor: 'pointer', border: 'none', transition: 'all 0.15s',
                  background: tab === t
                    ? (t === 'buy' ? 'rgba(74,222,128,0.15)' : 'rgba(239,68,68,0.15)')
                    : 'transparent',
                  color: tab === t
                    ? (t === 'buy' ? '#4ade80' : '#f87171')
                    : 'var(--text-muted)',
                  outline: tab === t
                    ? `1px solid ${t === 'buy' ? 'rgba(74,222,128,0.3)' : 'rgba(239,68,68,0.3)'}`
                    : '1px solid transparent',
                }}>
                {t === 'buy' ? '🟢 Buy Pi' : '🔴 Sell Pi'}
              </button>
            ))}
          </div>

          {/* Filters */}
          <div style={{ display: 'flex', gap: '10px', marginLeft: 'auto', flexWrap: 'wrap' }}>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value as PaymentMethodType | '')}
              className="input-dark text-sm"
              style={{ width: 'auto', padding: '8px 12px', borderRadius: '10px' }}
            >
              {PAYMENT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <input
              value={amountFilter}
              onChange={(e) => setAmountFilter(e.target.value)}
              className="input-dark text-sm"
              placeholder={`Min (${preferredCurrency.symbol})`}
              style={{ width: '140px', padding: '8px 12px', borderRadius: '10px' }}
              type="number"
            />
          </div>
        </div>

        {/* Ad Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card p-5 animate-pulse">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full" style={{ background: 'var(--bg-elevated)' }} />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 rounded" style={{ background: 'var(--bg-elevated)', width: '60%' }} />
                    <div className="h-2 rounded" style={{ background: 'var(--bg-elevated)', width: '40%' }} />
                  </div>
                </div>
                <div className="h-8 rounded mb-3" style={{ background: 'var(--bg-elevated)' }} />
                <div className="h-4 rounded" style={{ background: 'var(--bg-elevated)', width: '70%' }} />
              </div>
            ))}
          </div>
        ) : ads.length === 0 ? (
          <div className="card p-16 text-center">
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>📭</div>
            <p className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>No ads found</p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Try adjusting your filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
            {ads.map((ad) => <AdCard key={ad._id} ad={ad} />)}
          </div>
        )}
      </div>

      {/* Currency modal */}
      {showCurrencyModal && (
        <CurrencyModal
          onClose={() => setShowCurrencyModal(false)}
        />
      )}

      <BottomNav />
    </div>
  );
}