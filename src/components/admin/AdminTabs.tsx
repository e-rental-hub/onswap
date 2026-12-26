'use client';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

const TABS = [
  { key: 'disputes', label: 'Disputes', href: '/admin' },
  { key: 'users',    label: 'Users',    href: '/admin/users' },
  { key: 'express',  label: 'Express',  href: '/admin/express' }, // superadmin only
] as const;

export default function AdminTabs({ current }: { current: (typeof TABS)[number]['key'] }) {
  const { user } = useAuth();
  return (
    <nav aria-label="Admin" className="flex gap-6 mb-6 border-b" style={{ borderColor: 'var(--border)' }}>
      {TABS.filter((tab) => tab.key !== 'express' || user?.isSuperAdmin).map((tab) => (
        <Link key={tab.key} href={tab.href} aria-current={current === tab.key ? 'page' : undefined}
          className="text-sm font-semibold pb-3"
          style={{
            color:        current === tab.key ? 'var(--pi-gold)' : 'var(--text-secondary)',
            borderBottom: `2px solid ${current === tab.key ? 'var(--pi-gold)' : 'transparent'}`,
          }}>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
