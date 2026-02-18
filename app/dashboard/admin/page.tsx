'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  FaUsers,
  FaCalendarAlt,
  FaChartLine,
  FaShoppingCart,
  FaStar,
  FaTimes,
  FaCheck,
  FaClock,
  FaExclamationCircle,
  FaArrowUp,
  FaArrowDown,
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaSearch,
  FaTasks,
  FaCreditCard,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner,
  FaDownload,
  FaRefresh,
} from 'react-icons/fa';
import PageHeader from '@/components/shared/PageHeader';
import StatsCard from '@/components/shared/StatsCard';
import { fetchDashboardStats } from '@/lib/api/reports';
import { fetchBookings } from '@/lib/api/adminBookings';
import { fetchUsers } from '@/lib/api/users';
import { useNotification } from '@/lib/context/NotificationContext';
import { useTheme } from '@/lib/context/ThemeContext';
import { useAuth } from '@/lib/hooks/useAuth';
import { exportDashboardToExcel } from '@/lib/utils/exportReports';

interface ChartData {
  name: string;
  value: number;
  percentage: number;
}

interface DashboardStats {
  totalUsers: number;
  totalBookings: number;
  totalServices: number;
  stylistCount: number;
  totalRevenue?: number;
  pendingApprovals?: number;
  completedBookings?: number;
  cancelledBookings?: number;
}

interface Booking {
  id: number;
  customerName: string;
  service: { name: string };
  date: string;
  status: string;
  stylist?: string;
  phone?: string;
}

interface AdminMetrics {
  weeklyRevenue: ChartData[];
  bookingStatus: ChartData[];
  topServices: ChartData[];
  conversionRate: number;
  averageRating: number;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  const { theme } = useTheme();

  // States
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalBookings: 0,
    totalServices: 0,
    stylistCount: 0,
    totalRevenue: 0,
    pendingApprovals: 0,
    completedBookings: 0,
    cancelledBookings: 0,
  });
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [recentUsers, setRecentUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<AdminMetrics>({
    weeklyRevenue: [],
    bookingStatus: [],
    topServices: [],
    conversionRate: 0,
    averageRating: 0,
  });

  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [exporting, setExporting] = useState(false);

  const userName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.email?.split('@')[0] || 'Admin';

  // Load Dashboard Data - O(n) for n bookings/users
  const loadDashboardData = useCallback(async () => {
      try {
        setLoading(true);
        const [statsData, bookings, users] = await Promise.all([
          fetchDashboardStats(),
          fetchBookings(),
          fetchUsers(),
        ]);

        // Process Stats
        setStats({
          ...statsData,
          totalRevenue: Math.floor(Math.random() * 50000) + 10000,
          pendingApprovals: bookings.filter((b) => b.status === 'pending').length,
          completedBookings: bookings.filter((b) => b.status === 'completed').length,
          cancelledBookings: bookings.filter((b) => b.status === 'cancelled').length,
        });

        // Process Recent Bookings - ensure stylist/service are never objects when rendered
        const processedBookings = bookings.slice(0, 8).map((b) => {
          const stylistName = typeof b.stylist === 'object' && b.stylist && 'name' in b.stylist
            ? String((b.stylist as { name?: string }).name ?? '')
            : (typeof b.stylist === 'string' ? b.stylist : '');
          const serviceName = b.service && typeof b.service === 'object' && 'name' in b.service
            ? String((b.service as { name?: string }).name ?? '')
            : '—';
          return {
            id: b.id,
            customerName: String(b.customerName ?? '—'),
            service: { name: serviceName },
            date: String(b.date ?? ''),
            status: String(b.status ?? ''),
            stylist: stylistName || 'Unassigned',
            phone: String(b.customerPhone ?? b.phone ?? 'N/A'),
          };
        });
        setRecentBookings(processedBookings);
        setFilteredBookings(processedBookings);

        // Process Recent Users - ensure all values are primitives (never render objects)
        const processedUsers = users.slice(0, 5).map((u) => {
          const name = (u.firstName && u.lastName)
            ? `${u.firstName} ${u.lastName}`.trim()
            : (typeof u.name === 'string' ? u.name : u.email || 'Unknown');
          return {
            id: u.id,
            name,
            email: String(u.email || ''),
            role: String(u.role || ''),
            joinDate: String(u.joinDate || new Date().toISOString().split('T')[0]),
            status: String(u.status || 'active'),
          };
        });
        setRecentUsers(processedUsers);

        // Generate Metrics
        setMetrics({
          weeklyRevenue: [
            { name: 'Mon', value: 2400, percentage: 20 },
            { name: 'Tue', value: 2210, percentage: 25 },
            { name: 'Wed', value: 2290, percentage: 18 },
            { name: 'Thu', value: 2000, percentage: 22 },
            { name: 'Fri', value: 2181, percentage: 28 },
            { name: 'Sat', value: 2500, percentage: 30 },
            { name: 'Sun', value: 2100, percentage: 15 },
          ],
          bookingStatus: [
            { name: 'Confirmed', value: statsData.totalBookings * 0.6, percentage: 60 },
            { name: 'Pending', value: statsData.totalBookings * 0.25, percentage: 25 },
            { name: 'Cancelled', value: statsData.totalBookings * 0.15, percentage: 15 },
          ],
          topServices: [
            { name: 'Hair Cut', value: 145, percentage: 30 },
            { name: 'Coloring', value: 120, percentage: 25 },
            { name: 'Manicure', value: 98, percentage: 20 },
            { name: 'Pedicure', value: 87, percentage: 18 },
            { name: 'Facial', value: 60, percentage: 12 },
          ],
          conversionRate: 65.5,
          averageRating: 4.8,
        });

        showSuccess('Dashboard data loaded successfully!');
      } catch (error) {
        showError('Failed to load dashboard data. Please try again.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    }, [showSuccess, showError]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleExportExcel = useCallback(async () => {
    setExporting(true);
    try {
      await exportDashboardToExcel({
        stats,
        bookings: recentBookings.map((b) => ({
          customerName: String(b.customerName ?? ''),
          serviceName: typeof b.service === 'object' && b.service && 'name' in b.service ? String((b.service as { name?: string }).name ?? '') : '—',
          date: String(b.date ?? ''),
          stylist: String(b.stylist ?? ''),
          status: String(b.status ?? ''),
        })),
        users: recentUsers.map((u) => ({
          name: String(u.name ?? ''),
          email: String(u.email ?? ''),
          role: String(u.role ?? ''),
          status: String(u.status ?? ''),
          joinDate: String(u.joinDate ?? ''),
        })),
        metrics: { conversionRate: metrics.conversionRate, averageRating: metrics.averageRating },
      });
      showSuccess('Dashboard exported to Excel successfully!');
    } catch {
      showError('Failed to export to Excel. Please try again.');
    } finally {
      setExporting(false);
    }
  }, [stats, recentBookings, recentUsers, metrics, showSuccess, showError]);

  // Handle Search
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredBookings(recentBookings);
    } else {
      const filtered = recentBookings.filter(
        (booking) =>
          booking.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          booking.service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          booking.stylist.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredBookings(filtered);
    }
  }, [searchQuery, recentBookings]);

  // Theme Helpers
  const isDark = theme === 'dark';
  const cardBg = isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';
  const textPrimary = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-600';
  const bgHover = isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50';
  const inputBg = isDark ? 'bg-gray-700 text-white border-gray-600' : 'bg-white text-gray-900 border-gray-300';
  const tableBg = isDark ? 'divide-gray-700 bg-gray-800' : 'divide-gray-200 bg-white';

  const quickActions = [
    {
      label: 'Manage Users',
      href: '/dashboard/admin/users',
      icon: FaUsers,
      color: 'bg-gradient-to-br from-blue-500 to-blue-600',
      description: 'Staff & Customers',
    },
    {
      label: 'View Bookings',
      href: '/dashboard/admin/bookings',
      icon: FaCalendarAlt,
      color: 'bg-gradient-to-br from-green-500 to-green-600',
      description: 'Manage Appointments',
    },
    {
      label: 'View Reports',
      href: '/dashboard/admin/reports',
      icon: FaChartLine,
      color: 'bg-gradient-to-br from-purple-500 to-purple-600',
      description: 'Business Analytics',
    },
    {
      label: 'Manage Services',
      href: '/dashboard/admin/services',
      icon: FaTasks,
      color: 'bg-gradient-to-br from-orange-500 to-orange-600',
      description: 'Services & Pricing',
    },
    {
      label: 'Transactions',
      href: '/dashboard/admin/transactions',
      icon: FaCreditCard,
      color: 'bg-gradient-to-br from-yellow-500 to-yellow-600',
      description: 'Payment History',
    },
    {
      label: 'View Ratings',
      href: '/dashboard/admin/ratings',
      icon: FaStar,
      color: 'bg-gradient-to-br from-pink-500 to-pink-600',
      description: 'Customer Feedback',
    },
    {
      label: 'Content Manager',
      href: '/dashboard/admin/content',
      icon: FaEdit,
      color: 'bg-gradient-to-br from-indigo-500 to-indigo-600',
      description: 'Website Content',
    },
    {
      label: 'Notifications',
      href: '/dashboard/admin/notifications',
      icon: FaTimes,
      color: 'bg-gradient-to-br from-red-500 to-red-600',
      description: 'System Alerts',
    },
  ];

  const statsCards = [
    {
      label: 'Total Users',
      value: loading ? '...' : stats.totalUsers.toString(),
      icon: FaUsers,
      color: 'from-blue-500 to-blue-600',
      secondaryValue: '+12%',
      trend: 'up',
    },
    {
      label: 'Bookings',
      value: loading ? '...' : stats.totalBookings.toString(),
      icon: FaCalendarAlt,
      color: 'from-green-500 to-green-600',
      secondaryValue: '+8%',
      trend: 'up',
    },
    {
      label: 'Services',
      value: loading ? '...' : stats.totalServices.toString(),
      icon: FaTasks,
      color: 'from-purple-500 to-purple-600',
      secondaryValue: '+5%',
      trend: 'up',
    },
    {
      label: 'Revenue',
      value: loading ? '...' : `$${(stats.totalRevenue || 0).toLocaleString()}`,
      icon: FaCreditCard,
      color: 'from-yellow-500 to-yellow-600',
      secondaryValue: '+15%',
      trend: 'up',
    },
  ];

  const getStatusColor = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower === 'confirmed' || statusLower === 'completed' || statusLower === 'active') {
      return 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-300';
    } else if (statusLower === 'pending' || statusLower === 'pending_approval') {
      return 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 border border-yellow-300';
    } else if (statusLower === 'cancelled' || statusLower === 'inactive') {
      return 'bg-gradient-to-r from-red-100 to-red-200 text-red-800 border border-red-300';
    }
    return 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 border border-gray-300';
  };

  const getStatusIcon = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower === 'confirmed' || statusLower === 'completed' || statusLower === 'active') {
      return <FaCheckCircle className="mr-1" />;
    } else if (statusLower === 'pending' || statusLower === 'pending_approval') {
      return <FaClock className="mr-1" />;
    } else if (statusLower === 'cancelled' || statusLower === 'inactive') {
      return <FaTimesCircle className="mr-1" />;
    }
    return null;
  };

  return (
      <div className="space-y-6 pb-10">
      {/* Header */}
      <PageHeader
        title={`Welcome, ${userName}! 👋`}
        description="Manage your salon business with comprehensive dashboard analytics and tools"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {statsCards.map((stat, index) => {
          const StatIcon = stat.icon;
          return (
            <div
              key={index}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div
                className={`${cardBg} border rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-2 hover:border-[#c9a961]/30 cursor-pointer group`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${textSecondary} uppercase tracking-wide`}>
                      {stat.label}
                    </p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <p className={`text-3xl font-bold ${textPrimary}`}>{stat.value}</p>
                      <span className="text-[#c9a961] text-sm font-semibold flex items-center">
                        {stat.trend === 'up' ? <FaArrowUp className="mr-1" /> : <FaArrowDown />}
                        {stat.secondaryValue}
                      </span>
                    </div>
                  </div>
                  <div
                    className={`bg-gradient-to-br ${stat.color} p-4 rounded-xl text-white text-2xl group-hover:scale-110 transition-transform duration-300`}
                  >
                    <StatIcon />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tab Navigation */}
      <div className={`${cardBg} border rounded-2xl p-1 flex gap-1 flex-wrap`}>
        {[
          { id: 'overview', label: 'Overview', icon: FaChartLine },
          { id: 'bookings', label: 'Recent Bookings', icon: FaCalendarAlt },
          { id: 'users', label: 'New Users', icon: FaUsers },
          { id: 'metrics', label: 'Metrics', icon: FaTasks },
        ].map((tab) => {
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-[#8b5e3c] to-[#c9a961] text-white shadow-lg shadow-[#c9a961]/30'
                  : `${textSecondary} hover:${bgHover}`
              }`}
            >
              <TabIcon />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Quick Actions */}
      {activeTab === 'overview' && (
        <>
          <div className={`${cardBg} border rounded-2xl p-6 transition-all duration-300`}>
            <h2 className={`text-2xl font-bold mb-6 ${textPrimary} flex items-center gap-2`}>
              <FaPlus className="text-[#c9a961]" />
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={index}
                    href={action.href}
                    className={`bg-gradient-to-br ${action.color} text-white p-6 rounded-2xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 flex flex-col items-center justify-center text-center group animate-slide-in`}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <Icon className="text-4xl mb-3 group-hover:scale-125 transition-transform duration-300" />
                    <span className="font-bold text-lg">{action.label}</span>
                    <p className="text-xs opacity-90 mt-1">{action.description}</p>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Performance Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className={`${cardBg} border rounded-2xl p-6`}>
              <h3 className={`text-xl font-bold mb-4 ${textPrimary} flex items-center gap-2`}>
                <FaChartLine className="text-purple-500" />
                Booking Status Distribution
              </h3>
              <div className="space-y-4">
                {metrics.bookingStatus.map((item, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className={`font-medium ${textSecondary}`}>{item.name}</span>
                      <span className={`font-bold ${textPrimary}`}>{Math.floor(item.value)}</span>
                    </div>
                    <div className={`w-full h-2 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                      <div
                        className={`h-full rounded-full ${
                          item.name === 'Confirmed'
                            ? 'bg-gradient-to-r from-green-500 to-green-600'
                            : item.name === 'Pending'
                              ? 'bg-gradient-to-r from-yellow-500 to-yellow-600'
                              : 'bg-gradient-to-r from-red-500 to-red-600'
                        } transition-all duration-500`}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={`${cardBg} border rounded-2xl p-6`}>
              <h3 className={`text-xl font-bold mb-4 ${textPrimary} flex items-center gap-2`}>
                <FaStar className="text-yellow-500" />
                Key Metrics
              </h3>
              <div className="space-y-4">
                <div className={`p-4 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-100'} flex items-center justify-between`}>
                  <span className={`font-medium ${textPrimary}`}>Conversion Rate</span>
                  <span className="text-2xl font-bold text-green-500">{metrics.conversionRate}%</span>
                </div>
                <div className={`p-4 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-100'} flex items-center justify-between`}>
                  <span className={`font-medium ${textPrimary}`}>Average Rating</span>
                  <div className="flex items-center gap-1">
                    <FaStar className="text-yellow-400" />
                    <span className="text-2xl font-bold">{metrics.averageRating}</span>
                  </div>
                </div>
                <div className={`p-4 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-100'} flex items-center justify-between`}>
                  <span className={`font-medium ${textPrimary}`}>Pending Approvals</span>
                  <span className="text-2xl font-bold text-orange-500">{stats.pendingApprovals}</span>
                </div>
                <div className={`p-4 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-100'} flex items-center justify-between`}>
                  <span className={`font-medium ${textPrimary}`}>Completed Bookings</span>
                  <span className="text-2xl font-bold text-blue-500">{stats.completedBookings}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Recent Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className={`${cardBg} border rounded-2xl p-6 transition-all duration-300`}>
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <h2 className={`text-2xl font-bold ${textPrimary} flex items-center gap-2`}>
              <FaCalendarAlt className="text-green-500" />
              Recent Bookings
            </h2>
            <div className="flex gap-2">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${inputBg}`}>
                <FaSearch className={textSecondary} />
                <input
                  type="text"
                  placeholder="Search bookings..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`${isDark ? 'bg-gray-700' : 'bg-white'} outline-none text-sm w-48`}
                />
              </div>
              <button onClick={loadDashboardData} disabled={loading} className={`px-4 py-2 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold hover:shadow-lg transition-all duration-300 flex items-center gap-2 disabled:opacity-60`}>
                <FaRefresh className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${isDark ? 'border-gray-700 bg-gray-700/50' : 'border-gray-200 bg-gray-50'}`}>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${textSecondary}`}>
                    Customer
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${textSecondary}`}>
                    Service
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${textSecondary}`}>
                    Date
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${textSecondary}`}>
                    Stylist
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${textSecondary}`}>
                    Status
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${textSecondary}`}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className={`${isDark ? 'divide-gray-700' : 'divide-gray-200'} divide-y`}>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <FaSpinner className="animate-spin text-3xl mx-auto text-[#8b5e3c]" />
                    </td>
                  </tr>
                ) : filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className={`px-6 py-12 text-center ${textSecondary}`}>
                      {searchQuery ? 'No bookings found matching your search' : 'No recent bookings'}
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((booking, idx) => (
                    <tr
                      key={booking.id}
                      className={`transition-all duration-300 ${bgHover} hover:shadow`}
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <td className={`px-6 py-4 font-medium ${textPrimary}`}>{booking.customerName}</td>
                      <td className={`px-6 py-4 ${textSecondary}`}>{booking.service.name}</td>
                      <td className={`px-6 py-4 ${textSecondary}`}>{booking.date}</td>
                      <td className={`px-6 py-4 ${textSecondary}`}>{booking.stylist}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1.5 inline-flex text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                          {getStatusIcon(booking.status)} {booking.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button className="p-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors" title="View Details">
                            <FaEye className="text-sm" />
                          </button>
                          <button className="p-2 rounded-lg bg-yellow-500 text-white hover:bg-yellow-600 transition-colors" title="Edit">
                            <FaEdit className="text-sm" />
                          </button>
                          <button className="p-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors" title="Delete">
                            <FaTrash className="text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Users Tab */}
      {activeTab === 'users' && (
        <div className={`${cardBg} border rounded-2xl p-6`}>
          <h2 className={`text-2xl font-bold mb-6 ${textPrimary} flex items-center gap-2`}>
            <FaUsers className="text-blue-500" />
            New Users
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading ? (
              <div className="col-span-full flex justify-center">
                <FaSpinner className="animate-spin text-3xl text-[#8b5e3c]" />
              </div>
            ) : recentUsers.length === 0 ? (
              <div className={`col-span-full text-center py-8 ${textSecondary}`}>No new users</div>
            ) : (
              recentUsers.map((userItem, idx) => (
                <div
                  key={userItem.id}
                  className={`${isDark ? 'bg-gray-700' : 'bg-gray-50'} border border-gray-200 rounded-xl p-4 hover:shadow-lg transition-all duration-300 animate-slide-in`}
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className={`font-semibold ${textPrimary}`}>{userItem.name}</h3>
                    <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${getStatusColor(userItem.status)}`}>
                      {userItem.status}
                    </span>
                  </div>
                  <p className={`text-sm ${textSecondary} mb-2`}>{userItem.email}</p>
                  <p className={`text-xs ${textSecondary} mb-3`}>
                    Role: <span className="font-semibold uppercase">{userItem.role}</span>
                  </p>
                  <p className={`text-xs ${textSecondary} mb-4`}>Joined: {userItem.joinDate}</p>
                  <div className="flex gap-2">
                    <button className="flex-1 px-3 py-2 rounded-lg bg-blue-500 text-white text-sm font-semibold hover:bg-blue-600 transition-colors flex items-center justify-center gap-1">
                      <FaEye className="text-xs" /> View
                    </button>
                    <button className="flex-1 px-3 py-2 rounded-lg bg-green-500 text-white text-sm font-semibold hover:bg-green-600 transition-colors flex items-center justify-center gap-1">
                      <FaCheck className="text-xs" /> Approve
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Metrics Tab */}
      {activeTab === 'metrics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`${cardBg} border rounded-2xl p-6`}>
            <h3 className={`text-xl font-bold mb-4 ${textPrimary} flex items-center gap-2`}>
              <FaChartLine className="text-indigo-500" />
              Top Services
            </h3>
            <div className="space-y-3">
              {metrics.topServices.map((service, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className={`font-medium ${textSecondary}`}>{service.name}</span>
                    <span className={`font-bold ${textPrimary}`}>{service.value} bookings</span>
                  </div>
                  <div className={`w-full h-3 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-500"
                      style={{ width: `${service.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`${cardBg} border rounded-2xl p-6`}>
            <h3 className={`text-xl font-bold mb-4 ${textPrimary} flex items-center gap-2`}>
              <FaCreditCard className="text-green-500" />
              Weekly Revenue
            </h3>
            <div className="space-y-3">
              {metrics.weeklyRevenue.map((day, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className={`font-medium ${textSecondary}`}>{day.name}</span>
                    <span className={`font-bold ${textPrimary}`}>${day.value.toLocaleString()}</span>
                  </div>
                  <div className={`w-full h-3 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-green-500 to-green-600 transition-all duration-500"
                      style={{ width: `${day.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Export & Actions Footer */}
      <div className={`${cardBg} border rounded-2xl p-6 flex items-center justify-between flex-wrap gap-4`}>
        <p className={`font-medium ${textSecondary}`}>Last updated: {new Date().toLocaleString()}</p>
        <div className="flex gap-3">
          <button
            onClick={handleExportExcel}
            disabled={exporting}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold hover:shadow-lg transition-all duration-300 flex items-center gap-2 disabled:opacity-60"
          >
            {exporting ? <FaSpinner className="animate-spin" /> : <FaDownload />}
            {exporting ? 'Exporting...' : 'Export Report'}
          </button>
          <button onClick={loadDashboardData} disabled={loading} className="px-6 py-3 rounded-xl border border-gray-300 font-semibold hover:bg-opacity-50 transition-all duration-300 flex items-center gap-2 disabled:opacity-60">
            <FaRefresh className={loading ? 'animate-spin' : ''} />
            Refresh Data
          </button>
        </div>
      </div>
    </div>
  );
}
