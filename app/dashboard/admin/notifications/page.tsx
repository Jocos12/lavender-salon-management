'use client';

import React, { useEffect, useState } from 'react';
import { FaBell, FaCheck, FaTrash, FaEnvelopeOpen, FaSpinner, FaRefresh } from 'react-icons/fa';
import { fetchNotifications, markNotificationRead, markAllNotificationsRead, deleteNotification, NotificationDto } from '@/lib/api/notifications';
import { useNotification } from '@/lib/context/NotificationContext';

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`;
  return d.toLocaleDateString();
}

export default function AdminNotificationsPage() {
  const { showSuccess, showError } = useNotification();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = () => {
    setLoading(true);
    fetchNotifications()
      .then(setNotifications)
      .catch(() => showError('Failed to load notifications'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const filteredNotifications = filter === 'unread'
    ? notifications.filter((n) => !n.read)
    : notifications;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getNotificationIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'booking': return '📅';
      case 'user': return '👤';
      case 'system': return '⚙️';
      case 'report': return '📊';
      default: return '📢';
    }
  };

  const markAsRead = (id: number) => {
    markNotificationRead(id)
      .then(() => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n))))
      .catch(() => showError('Failed to update'));
  };

  const markAllRead = () => {
    markAllNotificationsRead()
      .then(() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))))
      .then(() => showSuccess('All marked as read'))
      .catch(() => showError('Failed to update'));
  };

  const deleteNotif = (id: number) => {
    deleteNotification(id)
      .then(() => setNotifications((prev) => prev.filter((n) => n.id !== id)))
      .then(() => showSuccess('Notification deleted'))
      .catch(() => showError('Failed to delete'));
  };

  return (
    <div className="container mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6 lg:py-8">
      <div className="mb-6 md:mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 md:gap-3 mb-2">
              <FaBell className="text-2xl md:text-3xl text-[#c9a961]" />
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">Notifications</h1>
            </div>
            <p className="text-sm md:text-base text-gray-600">System alerts and updates</p>
          </div>
          <button
            onClick={loadNotifications}
            disabled={loading}
            className="p-2 rounded-xl bg-[#c9a961]/20 text-[#8b5e3c] hover:bg-[#c9a961]/30 transition-colors disabled:opacity-60"
          >
            <FaRefresh className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-4 md:p-6 mb-4 md:mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex gap-4 md:gap-6">
            <div>
              <p className="text-xs md:text-sm text-gray-600">Total</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{notifications.length}</p>
            </div>
            <div>
              <p className="text-xs md:text-sm text-gray-600">Unread</p>
              <p className="text-xl md:text-2xl font-bold text-[#c9a961]">{unreadCount}</p>
            </div>
          </div>

          <div className="flex gap-2 md:gap-3 flex-wrap">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 md:px-4 py-2 rounded-xl font-medium transition-colors text-sm md:text-base ${
                filter === 'all' ? 'bg-gradient-to-r from-[#8b5e3c] to-[#c9a961] text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-3 md:px-4 py-2 rounded-xl font-medium transition-colors text-sm md:text-base ${
                filter === 'unread' ? 'bg-gradient-to-r from-[#8b5e3c] to-[#c9a961] text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Unread ({unreadCount})
            </button>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="px-3 md:px-4 py-2 rounded-xl font-medium bg-green-600 text-white hover:bg-green-700 transition-colors flex items-center gap-2 text-sm md:text-base"
              >
                <FaCheck />
                <span className="hidden sm:inline">Mark All as Read</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <FaSpinner className="animate-spin text-4xl text-[#c9a961]" />
        </div>
      ) : filteredNotifications.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 md:p-12 text-center">
          <FaBell className="text-5xl md:text-6xl text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg md:text-xl font-semibold text-gray-600 mb-2">No notifications</h3>
          <p className="text-sm md:text-base text-gray-500">
            {filter === 'unread' ? "You're all caught up!" : "You don't have any notifications yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((n) => (
            <div
              key={n.id}
              className={`bg-white rounded-2xl shadow-md p-4 md:p-6 transition-all hover:shadow-lg border-l-4 ${
                !n.read ? 'border-[#c9a961] bg-amber-50/30' : 'border-transparent'
              }`}
            >
              <div className="flex items-start gap-3 md:gap-4">
                <div className="text-2xl md:text-4xl flex-shrink-0">{getNotificationIcon(n.type)}</div>
                <div className="flex-1 min-w-0">
                  <h3 className={`text-base md:text-lg font-semibold ${!n.read ? 'text-gray-900' : 'text-gray-700'}`}>
                    {n.title}
                  </h3>
                  <p className="mb-3 text-sm md:text-base text-gray-600 mt-1">{n.message}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-gray-500">{formatTime(n.createdAt)}</span>
                    <div className="flex gap-2">
                      {!n.read && (
                        <button
                          onClick={() => markAsRead(n.id)}
                          className="flex items-center gap-1 px-3 py-1 text-xs bg-green-100 text-green-700 rounded-lg hover:bg-green-200"
                        >
                          <FaEnvelopeOpen /> Mark Read
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotif(n.id)}
                        className="flex items-center gap-1 px-3 py-1 text-xs bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                      >
                        <FaTrash /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
