import Link from 'next/link';

const TABS = [
  { key: 'p2p',     label: '🏪 P2P Market', href: '/p2p' },
  { key: 'express', label: '⚡ Express',    href: '/express' },
] as const;

export default function MarketTabs({ current }: { current: (typeof TABS)[number]['key'] }) {
  return (
    <nav aria-label="Ways to trade" className="inline-flex rounded-2xl p-1 mb-6"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      {TABS.map((tab) => {
        const active = tab.key === current;
        return (
          <Link key={tab.key} href={tab.href} aria-current={active ? 'page' : undefined}
            className="px-5 py-2 rounded-xl text-sm font-bold"
            style={{ background: active ? 'rgba(244,160,23,0.14)' : 'transparent', color: active ? 'var(--pi-gold)' : 'var(--text-secondary)' }}>
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
