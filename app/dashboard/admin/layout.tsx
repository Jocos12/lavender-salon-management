'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const role = user?.role?.toLowerCase();
    if (!user || (role !== 'admin' && role !== 'manager')) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  if (loading || !user) return <LoadingScreen />;
  const role = user?.role?.toLowerCase();
  if (role !== 'admin' && role !== 'manager') return null;

  return <div className="admin-content">{children}</div>;
}
