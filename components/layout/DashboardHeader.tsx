'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { removeToken } from '@/lib/auth';
import { FaBell, FaSun, FaMoon, FaChevronDown, FaSearch } from 'react-icons/fa';
import { useTheme } from '@/lib/context/ThemeContext';
import { useAuth } from '@/lib/hooks/useAuth';
import { fetchNotifications, type NotificationDto } from '@/lib/api/notifications';

function formatNotifTime(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString();
}

function getNotificationsUrl(role: string): string {
  const roleLower = (role || '').toLowerCase();
  if (roleLower === 'admin' || roleLower === 'manager') return '/dashboard/admin/notifications';
  if (roleLower === 'cashier') return '/dashboard/cashier/notifications';
  if (roleLower === 'stylist') return '/dashboard/stylist/notifications';
  return '/dashboard/customer/notifications';
}

function getRoleLabel(role: string): string {
  const roleLower = (role || '').toLowerCase();
  if (roleLower === 'admin' || roleLower === 'manager') return 'Admin';
  if (roleLower === 'cashier') return 'Cashier';
  if (roleLower === 'stylist') return 'Stylist';
  return 'Customer';
}

interface DashboardHeaderProps {
  onMenuClick?: () => void;
  showMenuButton?: boolean;
}

export default function DashboardHeader({ onMenuClick, showMenuButton = false }: DashboardHeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    removeToken();
    setShowProfileMenu(false);
    router.push('/auth/login');
  };
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);

  useEffect(() => {
    if (user) {
      fetchNotifications()
        .then(setNotifications)
        .catch(() => {});
    }
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const displayNotifications = notifications.slice(0, 5).map((n) => ({
    id: n.id,
    message: n.title ? `${n.title}: ${n.message}` : n.message,
    read: n.read,
    time: formatNotifTime(n.createdAt),
  }));
  const displayName = user?.firstName && user?.lastName
    ? `${user.firstName} ${user.lastName}`
    : user?.email?.split('@')[0] || 'User';
  const displayEmail = user?.email || 'user@lavender.com';
  const getInitials = () => {
    if (displayName && displayName !== 'User') {
      return displayName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return displayEmail.split('@')[0].slice(0, 2).toUpperCase();
  };

  const pageTitle = pathname?.includes('/admin') ? 'Admin' :
    pathname?.includes('/customer') ? 'Customer' :
    pathname?.includes('/cashier') ? 'Cashier' :
    pathname?.includes('/stylist') ? 'Stylist' : 'Dashboard';

  const searchPlaceholder = pathname?.includes('/admin') ? 'Search bookings, users...' :
    pathname?.includes('/customer') ? 'Search appointments...' :
    pathname?.includes('/cashier') ? 'Search transactions...' :
    pathname?.includes('/stylist') ? 'Search appointments, clients...' : 'Search...';

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        theme === 'dark'
          ? 'bg-gray-800 border-gray-700'
          : 'bg-white border-gray-200 shadow-sm'
      }`}
    >
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Menu btn (mobile) + Page title + Search */}
          <div className="flex items-center gap-3 sm:gap-4 flex-1 max-w-xl">
            {showMenuButton && (
              <button
                onClick={onMenuClick}
                className="lg:hidden p-2.5 rounded-xl bg-[#c9a961]/20 text-[#8b5e3c] hover:bg-[#c9a961]/30 transition-all duration-300"
                aria-label="Open menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            )}
            <h1 className={`text-xl font-bold shrink-0 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {pageTitle}
            </h1>
            <div className={`hidden sm:flex flex-1 items-center gap-2 px-3 py-2 rounded-xl ${
              theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
            }`}>
              <FaSearch className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
              <input
                type="text"
                placeholder={searchPlaceholder}
                className={`flex-1 bg-transparent border-none outline-none text-sm ${
                  theme === 'dark' ? 'text-white placeholder-gray-400' : 'text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>
          </div>

          {/* Right: Toggle, Notifications, Profile */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2.5 rounded-xl transition-all duration-300 hover:scale-105 ${
                theme === 'dark'
                  ? 'bg-gray-700 text-[#c9a961] hover:bg-gray-600'
                  : 'bg-[#f5ebe0] text-[#8b5e3c] hover:bg-[#c9a961]/20'
              }`}
              title={theme === 'light' ? 'Dark mode' : 'Light mode'}
            >
              {theme === 'light' ? <FaMoon className="text-lg" /> : <FaSun className="text-lg" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileMenu(false);
                }}
                className={`relative p-2.5 rounded-xl transition-all duration-300 hover:scale-105 ${
                  theme === 'dark'
                    ? 'hover:bg-gray-700 text-gray-300'
                    : 'hover:bg-[#f5ebe0] text-[#8b5e3c]'
                }`}
              >
                <FaBell className="text-xl" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs rounded-full min-w-[20px] h-5 px-1 flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowNotifications(false)}
                  />
                  <div
                    className={`absolute right-0 mt-2 w-80 rounded-2xl shadow-2xl z-50 max-h-96 overflow-hidden border animate-fade-in ${
                      theme === 'dark'
                        ? 'bg-gray-800 border-gray-700'
                        : 'bg-white border-gray-200'
                    }`}
                  >
                    <div className={`p-4 border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
                      <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        Notifications
                      </h3>
                      <p className="text-xs text-gray-500">{unreadCount} unread</p>
                    </div>
                    <div className={`max-h-64 overflow-y-auto divide-y ${theme === 'dark' ? 'divide-gray-700' : 'divide-gray-100'}`}>
                      {displayNotifications.length === 0 ? (
                        <div className="p-6 text-center text-gray-500 text-sm">No notifications</div>
                      ) : (
                        displayNotifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`p-4 cursor-pointer ${
                              !notif.read ? (theme === 'dark' ? 'bg-blue-900/20' : 'bg-blue-50') : ''
                            }`}
                          >
                            <p className={`text-sm ${!notif.read ? 'font-semibold' : ''} ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                              {notif.message}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                          </div>
                        ))
                      )}
                    </div>
                    <div className={`p-3 border-t ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
                      <Link
                        href={getNotificationsUrl(user?.role || '')}
                        className="block w-full py-2.5 text-center rounded-xl font-medium transition-all duration-300 bg-gradient-to-r from-[#8b5e3c] to-[#c9a961] hover:shadow-lg hover:scale-[1.02] text-white"
                        onClick={() => setShowNotifications(false)}
                      >
                        View All
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile */}
            <div className="relative pl-4 border-l border-gray-300">
              <button
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-3 hover:opacity-90 transition-opacity"
              >
                {user?.photo ? (
                  <div className="relative w-10 h-10 rounded-full overflow-hidden ring-2 ring-[#c9a961] flex-shrink-0">
                    <Image src={user.photo} alt={displayName} fill className="object-cover" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-[#c9a961] to-[#a67c52] text-white font-bold text-sm ring-2 ring-[#c9a961] shadow-lg shadow-[#c9a961]/30 transition-transform duration-300 hover:scale-105">
                    {getInitials()}
                  </div>
                )}
                <div className="hidden sm:block text-left">
                  <p className={`font-semibold text-sm ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {displayName}
                  </p>
                  <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    {getRoleLabel(user?.role || '')}
                  </p>
                </div>
                <FaChevronDown className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
              </button>

              {showProfileMenu && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowProfileMenu(false)}
                  />
                  <div
                    className={`absolute right-0 mt-2 w-56 rounded-2xl shadow-2xl z-50 overflow-hidden border py-2 animate-fade-in ${
                      theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    }`}
                  >
                    <Link
                      href={
                        pathname?.includes('/admin') ? '/dashboard/admin' :
                        pathname?.includes('/customer') ? '/dashboard/customer/profile' :
                        pathname?.includes('/cashier') ? '/dashboard/cashier' :
                        '/dashboard/stylist'
                      }
                      className={`block px-4 py-3 hover:bg-opacity-80 ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}`}
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>My Profile</p>
                      <p className="text-xs text-gray-500 truncate">{displayEmail}</p>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className={`w-full text-left px-4 py-3 ${theme === 'dark' ? 'hover:bg-gray-700 text-red-400' : 'hover:bg-gray-50 text-red-600'}`}
                    >
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
