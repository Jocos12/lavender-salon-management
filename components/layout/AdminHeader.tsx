'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaBell, FaSun, FaMoon } from 'react-icons/fa';
import { useTheme } from '@/lib/context/ThemeContext';
import { useAuth } from '@/lib/hooks/useAuth';

interface Notification {
  id: number;
  message: string;
  read: boolean;
  time: string;
}

export default function AdminHeader() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    setNotifications([
      { id: 1, message: 'New booking request received', read: false, time: '30 min ago' },
      { id: 2, message: 'User registration pending approval', read: false, time: '1 hour ago' },
      { id: 3, message: 'Monthly report ready', read: true, time: '2 hours ago' },
    ]);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const displayName = user?.firstName && user?.lastName
    ? `${user.firstName} ${user.lastName}`
    : user?.email?.split('@')[0] || 'Admin';

  const displayEmail = user?.email || 'admin@lavender.com';

  const displayImage = user?.photo;

  const getInitials = () => {
    if (displayName && displayName !== 'Admin') {
      return displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return displayEmail.split('@')[0].slice(0, 2).toUpperCase();
  };

  return (
    <header
      className={`${
        theme === 'dark'
          ? 'bg-gray-800 border-gray-700'
          : 'bg-white border-gray-200'
      } border-b sticky top-0 z-40 transition-colors duration-300`}
    >
      <div className="px-6 py-4 flex items-center justify-between">
        {/* Left: Logo/Title */}
        <div className="flex-1">
          <h1 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Lavender Admin
          </h1>
        </div>

        {/* Right: Theme Toggle, Notifications, Profile */}
        <div className="flex items-center gap-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-all duration-300 hover:scale-105 ${
              theme === 'dark'
                ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? (
              <FaMoon className="text-lg" />
            ) : (
              <FaSun className="text-lg" />
            )}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={`relative p-2 rounded-lg transition-colors ${
                theme === 'dark'
                  ? 'hover:bg-gray-700 text-gray-300'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              <FaBell className="text-xl" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div
                className={`absolute right-0 mt-2 w-80 rounded-xl shadow-2xl z-50 max-h-96 overflow-y-auto animate-fade-in ${
                  theme === 'dark'
                    ? 'bg-gray-800 border border-gray-700'
                    : 'bg-white border border-gray-200'
                }`}
              >
                <div
                  className={`p-4 border-b ${
                    theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                  }`}
                >
                  <h3
                    className={`font-semibold ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    Notifications
                  </h3>
                  <p className="text-xs text-gray-500">{unreadCount} unread</p>
                </div>
                <div
                  className={`divide-y ${
                    theme === 'dark' ? 'divide-gray-700' : 'divide-gray-100'
                  }`}
                >
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-4 hover:opacity-80 cursor-pointer ${
                        !notif.read
                          ? theme === 'dark'
                            ? 'bg-blue-900/30'
                            : 'bg-blue-50'
                          : ''
                      }`}
                    >
                      <p
                        className={`text-sm ${
                          !notif.read ? 'font-semibold' : ''
                        } ${
                          theme === 'dark'
                            ? 'text-gray-200'
                            : 'text-gray-700'
                        }`}
                      >
                        {notif.message}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                    </div>
                  ))}
                </div>
                <div
                  className={`p-3 border-t ${
                    theme === 'dark'
                      ? 'border-gray-700'
                      : 'border-gray-200'
                  }`}
                >
                  <Link
                    href="/dashboard/admin/notifications"
                    className="block w-full py-2 text-center text-white bg-[#8b5e3c] hover:bg-[#6b4630] font-medium rounded-lg transition-colors"
                    onClick={() => setShowNotifications(false)}
                  >
                    View All
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="flex items-center gap-3 pl-4 border-l border-gray-300">
            {displayImage ? (
              <div className="relative w-10 h-10 rounded-full overflow-hidden ring-2 ring-[#c9a961]">
                <Image
                  src={displayImage}
                  alt={displayName}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-10 h-10 bg-gradient-to-br from-[#c9a961] to-[#8b5e3c] rounded-full flex items-center justify-center ring-2 ring-[#c9a961]/50 text-white font-bold text-sm">
                {getInitials()}
              </div>
            )}
            <div className="hidden sm:block">
              <p
                className={`font-semibold text-sm ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}
              >
                {displayName}
              </p>
              <p
                className={`text-xs ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}
              >
                Admin
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
