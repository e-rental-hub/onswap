'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

/**
 * True once an admin is signed in; sends everyone else away.
 * This only tidies the UI. The server checks every admin request itself.
 */
export function useAdmin(): boolean {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const isAdmin = isAuthenticated && !!user?.isAdmin;

  useEffect(() => {
    if (!isAuthenticated) router.replace('/auth/login');
    else if (!isAdmin) router.replace('/');
  }, [isAuthenticated, isAdmin, router]);

  return isAdmin;
}
