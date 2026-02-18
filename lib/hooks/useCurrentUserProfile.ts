'use client';

import { useState, useEffect } from 'react';
import { fetchUserById } from '@/lib/api/users';
import { useAuth } from './useAuth';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  photo?: string;
  role: string;
}

export function useCurrentUserProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = user?.user_id ?? user?.userId;
    if (!userId) {
      setProfile(user ? { id: 0, name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email, email: user.email, role: user.role } : null);
      setLoading(false);
      return;
    }
    fetchUserById(userId)
      .then((d) => setProfile({ id: d.id, name: d.name, email: d.email, photo: d.photo, role: d.role }))
      .catch(() => setProfile(user ? { id: 0, name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email, email: user.email, role: user.role } : null))
      .finally(() => setLoading(false));
  }, [user?.user_id, user?.userId, user?.email, user?.firstName, user?.lastName, user?.role]);

  return { profile, loading };
}
