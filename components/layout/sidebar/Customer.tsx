'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { removeToken } from '@/lib/auth';
import { customerNavItems } from '@/lib/routes';
import { FaSignOutAlt } from 'react-icons/fa';

interface CustomerSidebarProps {
  userEmail?: string;
  userName?: string;
  userImage?: string;
}

export default function CustomerSidebar({ userEmail, userName, userImage }: CustomerSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const getInitials = (email: string) => {
    if (userName) {
      return userName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return email.split('@')[0].slice(0, 2).toUpperCase();
  };

  const initials = getInitials(userEmail || 'customer@lavender.com');

  const handleLogout = () => {
    removeToken();
    router.push('/auth/login');
  };

  return (
    <aside className="w-64 bg-gradient-to-b from-[#3d2817] to-[#2a1a0f] shadow-xl h-screen flex flex-col overflow-y-auto">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-white/10">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-[#c9a961] rounded-full flex items-center justify-center text-xl group-hover:scale-105 transition-transform">
            🌿
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Lavender</h2>
            <p className="text-xs text-white/60">Beauty & Wellness</p>
          </div>
        </Link>
      </div>

      {/* User Info - No notifications (in header) */}
      <div className="px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          {userImage ? (
            <div className="relative w-10 h-10 rounded-full overflow-hidden ring-2 ring-[#c9a961] flex-shrink-0">
              <Image src={userImage} alt="Profile" fill className="object-cover" />
            </div>
          ) : (
            <div className="w-10 h-10 bg-gradient-to-br from-[#c9a961] to-[#8b5e3c] rounded-full flex items-center justify-center ring-2 ring-[#c9a961]/50 flex-shrink-0">
              <span className="text-white font-bold text-sm">{initials}</span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-white truncate">{userName || 'My Account'}</p>
            <p className="text-xs text-white/60 truncate">{userEmail || 'customer@lavender.com'}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 overflow-y-auto">
        {customerNavItems.map((item) => {
          // Check if path matches, ignoring query parameters
          const pathWithoutQuery = item.href.split('?')[0];
          const isActive = pathname === pathWithoutQuery || pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                flex items-start gap-4 px-6 py-3 mb-1 transition-all group
                ${
                  isActive
                    ? 'bg-[#c9a961] text-white shadow-lg'
                    : 'text-white/80 hover:bg-[#8b5e3c]/20'
                }
                ${isActive ? 'border-l-4 border-white' : 'border-l-4 border-transparent'}
              `}
            >
              <Icon
                className={`text-xl ${
                  isActive ? 'scale-110' : 'group-hover:scale-110'
                } transition-transform`}
              />
              <div className="flex-1">
                <div className={`font-semibold ${isActive ? 'text-white' : ''}`}>
                  {item.label}
                </div>
                <div
                  className={`text-xs ${
                    isActive
                      ? 'text-white/90'
                      : 'text-white/50 group-hover:text-white/70'
                  }`}
                >
                  {item.description}
                </div>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-6 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-white/10 text-white hover:bg-white/20 font-semibold transition-colors"
        >
          <FaSignOutAlt className="text-lg" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}