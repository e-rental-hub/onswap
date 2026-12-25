'use client';
import { useRouter } from 'next/navigation';

export default function BackButton() {
  const router = useRouter();

  // Opened directly (e.g. from a store listing) there is no history to go back to
  const handleClick = () => {
    if (window.history.length > 1) router.back();
    else router.push('/');
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Go back"
      className="w-11 h-11 -ml-2 rounded-lg flex items-center justify-center flex-shrink-0"
      style={{ color: 'var(--text-primary)' }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="15 18 9 12 15 6" />
      </svg>
    </button>
  );
}
