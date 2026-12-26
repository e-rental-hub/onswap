'use client';
import { useAuth } from '@/hooks/useAuth';
import { SUPPORT_EMAIL } from '@/lib/legal';

export default function SuspendedBanner() {
  const { user } = useAuth();
  if (!user?.suspendedAt) return null;
  return (
    <div role="status" className="px-4 py-3 text-sm text-center break-words"
      style={{ background: 'rgba(239,68,68,0.12)', borderBottom: '1px solid rgba(239,68,68,0.3)', color: 'var(--text-primary)' }}>
      <strong>Your account is suspended.</strong> {user.suspendReason && <>Reason: {user.suspendReason}. </>}
      You can finish open orders, but not start new ones. Questions? Email{' '}
      <a href={`mailto:${SUPPORT_EMAIL}`} className="underline">{SUPPORT_EMAIL}</a>
    </div>
  );
}
