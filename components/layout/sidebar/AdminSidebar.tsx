'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { removeToken } from '@/lib/auth';
import { adminNavItems } from '@/lib/routes';
import { FaSignOutAlt } from 'react-icons/fa';
import { useTheme } from '@/lib/context/ThemeContext';
import { useCurrentUserProfile } from '@/lib/hooks/useCurrentUserProfile';

function ProfileAvatar({ src, alt, initials }: { src: string; alt: string; initials: string }) {
  const [imgError, setImgError] = useState(false);
  if (imgError) {
    return (
      <div className="w-12 h-12 bg-gradient-to-br from-[#c9a961] to-[#8b5e3c] rounded-full flex items-center justify-center ring-2 ring-[#c9a961]/50 flex-shrink-0">
        <span className="text-white font-bold">{initials}</span>
      </div>
    );
  }
  return (
    <div className="relative w-12 h-12 rounded-full overflow-hidden ring-2 ring-[#c9a961] flex-shrink-0 animate-fade-in">
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        onError={() => setImgError(true)}
      />
    </div>
  );
}

interface AdminSidebarProps {
  userEmail?: string;
  userName?: string;
  userImage?: string;
  collapsed?: boolean;
  onToggle?: () => void;
}

export default function AdminSidebar({ userEmail, userName, userImage, collapsed, onToggle }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useTheme();

  const displayName = userName || 'Admin';

  const handleLogout = () => {
    removeToken();
    router.push('/auth/login');
  };

  return (
    <aside
      className={`
        h-screen flex flex-col
        fixed left-0 top-0 z-30
        overflow-y-auto overflow-x-hidden
        transition-all duration-300 ease-in-out
        ${theme === 'dark' ? 'bg-gray-900' : 'bg-gradient-to-b from-[#2a1a0f] via-[#3d2817] to-[#2a1a0f]'}
        shadow-2xl border-r border-[#c9a961]/20
      `}
      style={{ width: collapsed ? 72 : 256 }}
    >
      {/* Logo + Toggle */}
      <div className={`flex items-center border-b ${theme === 'dark' ? 'border-gray-700' : 'border-white/10'} ${collapsed ? 'flex-col py-4 gap-3' : 'px-6 py-6 gap-3'}`}>
        <Link href="/" className={`flex items-center gap-3 group ${collapsed ? 'flex-col' : ''}`}>
          <div className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 ring-2 ring-[#c9a961]/50 group-hover:scale-105 transition-transform">
            <Image src="/pictures/logo.png" alt="Lavender" fill className="object-contain p-1" />
          </div>
          {!collapsed && (
            <div>
              <h2 className="text-xl font-bold text-white">Lavender</h2>
              <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-white/60'}`}>
                Admin Panel
              </p>
            </div>
          )}
        </Link>
        {onToggle && (
          <button
            onClick={onToggle}
            className={`p-2 rounded-lg ${theme === 'dark' ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-white/10 text-white'} transition-colors`}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <svg className={`w-5 h-5 transition-transform ${collapsed ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        )}
      </div>

      {/* Navigation - hide when collapsed */}
      {!collapsed && (
      <nav className="flex-1 py-6 overflow-y-auto scrollbar-thin">
        {adminNavItems.map((item, idx) => {
          // Only highlight the most specific matching route (longest href that matches)
          const matchingHrefs = adminNavItems
            .filter((i) => pathname === i.href || (i.href !== '/' && pathname.startsWith(i.href + '/')))
            .map((i) => i.href)
            .sort((a, b) => b.length - a.length);
          const bestMatch = matchingHrefs[0] ?? '';
          const isActive = Boolean(bestMatch && bestMatch === item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{ animationDelay: `${idx * 50}ms` }}
              className={`
                flex items-start gap-4 px-6 py-3 mb-1 rounded-r-xl
                transition-all duration-300 group animate-slide-in
                ${isActive ? 'bg-gradient-to-r from-[#c9a961] to-[#a67c52] text-white shadow-lg shadow-[#c9a961]/30' : theme === 'dark' ? 'text-gray-300 hover:bg-gray-700/80' : 'text-white/85 hover:bg-[#c9a961]/20'}
                ${isActive ? 'border-l-4 border-white' : 'border-l-4 border-transparent'}
              `}
            >
              <Icon
                className={`text-xl transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}
              />
              <div className="flex-1">
                <div className={`font-semibold ${isActive ? 'text-white' : ''}`}>{item.label}</div>
                <div
                  className={`text-xs ${isActive ? 'text-white/90' : theme === 'dark' ? 'text-gray-500' : 'text-white/50'}`}
                >
                  {item.description}
                </div>
              </div>
            </Link>
          );
        })}
      </nav>
      )}

      {/* Logout */}
      <div className={`border-t ${theme === 'dark' ? 'border-gray-700' : 'border-white/10'} ${collapsed ? 'p-2' : 'p-6'}`}>
        <button
          onClick={handleLogout}
          className={`w-full flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-300 hover:scale-[1.02] ${
            collapsed ? 'p-2' : 'px-4 py-3'
          } ${
            theme === 'dark' ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-[#c9a961]/30 text-white hover:bg-[#c9a961]/50 border border-[#c9a961]/40'
          }`}
          title="Logout"
        >
          <FaSignOutAlt className="text-lg" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
