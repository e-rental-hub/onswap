import Link from 'next/link';
import { ReactNode } from 'react';
import BackButton from './BackButton';
import { LEGAL_EFFECTIVE_DATE, SUPPORT_EMAIL } from '@/lib/legal';

interface LegalPageProps {
  title: string;
  /** The few points a reader most needs before the full text */
  keyPoints: string[];
  related: { href: string; label: string };
  children: ReactNode;
}

export default function LegalPage({ title, keyPoints, related, children }: LegalPageProps) {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <header
        className="sticky top-0 z-40 border-b"
        style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
      >
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-1">
          <BackButton />
          <h1 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>{title}</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-6 pb-16">
        <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>
          Effective {LEGAL_EFFECTIVE_DATE}
        </p>

        <section className="card p-5 mb-8" aria-labelledby="key-points">
          <h2 id="key-points" className="font-bold mb-3">Key points</h2>
          <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed">
            {keyPoints.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </section>

        <div className="space-y-8">{children}</div>

        <footer className="mt-10 pt-6 border-t text-sm" style={{ borderColor: 'var(--border)' }}>
          <Link href={related.href} className="underline" style={{ color: 'var(--text-primary)' }}>
            Read our {related.label}
          </Link>
        </footer>
      </main>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-bold mb-3" style={{ color: 'var(--text-primary)' }}>{title}</h2>
      <div className="space-y-3 text-[15px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        {children}
      </div>
    </section>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc pl-5 space-y-2">
      {items.map((item, i) => <li key={i}>{item}</li>)}
    </ul>
  );
}

export function SupportContact() {
  if (!SUPPORT_EMAIL) return <strong style={{ color: '#f87171' }}>[support email not set]</strong>;
  return (
    <a href={`mailto:${SUPPORT_EMAIL}`} className="underline break-words" style={{ color: 'var(--text-primary)' }}>
      {SUPPORT_EMAIL}
    </a>
  );
}
