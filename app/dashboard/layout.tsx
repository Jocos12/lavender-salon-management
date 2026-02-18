'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { usePathname, useRouter } from 'next/navigation';
import AdminSidebar from '@/components/layout/sidebar/AdminSidebar';
import DashboardHeader from '@/components/layout/DashboardHeader';
import CashierSidebar from '@/components/layout/sidebar/Cashier';
import StylistSidebar from '@/components/layout/sidebar/StylistSidebar';
import CustomerSidebar from '@/components/layout/sidebar/Customer';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { useTheme } from '@/lib/context/ThemeContext';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useTheme();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [pathname]);

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    router.push('/auth/login');
    return null;
  }

  // Protect admin routes: only ADMIN and MANAGER can access /dashboard/admin/*
  const role = (user.role || '').toLowerCase();
  const isAdminOrManager = role === 'admin' || role === 'manager';
  if (pathname?.startsWith('/dashboard/admin') && !isAdminOrManager) {
    router.replace('/dashboard');
    return null;
  }

  const renderSidebar = () => {
    const role = (user.role || '').toLowerCase();
    if (pathname?.startsWith('/dashboard/admin') || role === 'admin' || role === 'manager') {
      return (
        <AdminSidebar
          userEmail={user.email}
          userName={user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : undefined}
          userImage={user.photo}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((c) => !c)}
        />
      );
    }
    switch (role) {
      case 'cashier':
        return <CashierSidebar userEmail={user.email} />;
      case 'stylist':
        return <StylistSidebar userEmail={user.email} />;
      case 'customer':
        return <CustomerSidebar userEmail={user.email} />;
      default:
        return null;
    }
  };

  const sidebar = renderSidebar();
  const mainBg = theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50';

  return (
    <div className={`flex min-h-screen w-full ${mainBg} transition-colors duration-500`}>
      {/* Mobile overlay when sidebar open */}
      {sidebar && mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden animate-fade-in"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar - FIXED on desktop (always visible), overlay on mobile (toggle) */}
      {sidebar && (
        <div className={`fixed left-0 top-0 z-30 transform transition-transform duration-300 ease-out ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          {sidebar}
        </div>
      )}
      
      {/* Main area: header + content - offset for fixed sidebar */}
      <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${sidebar ? (sidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-64') : ''}`}>
        <DashboardHeader onMenuClick={() => setMobileSidebarOpen(true)} showMenuButton={!!sidebar} />
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
