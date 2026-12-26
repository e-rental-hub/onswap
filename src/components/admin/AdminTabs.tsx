import Link from 'next/link';

const TABS = [
  { key: 'disputes', label: 'Disputes', href: '/admin' },
  { key: 'users',    label: 'Users',    href: '/admin/users' },
] as const;

export default function AdminTabs({ current }: { current: (typeof TABS)[number]['key'] }) {
  return (
    <nav aria-label="Admin" className="flex gap-6 mb-6 border-b" style={{ borderColor: 'var(--border)' }}>
      {TABS.map((tab) => (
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
