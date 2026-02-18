'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaFilter,
  FaSearch,
  FaCheck,
  FaTimes,
  FaPlus,
  FaEye,
  FaEdit,
  FaTrash,
  FaSpinner,
  FaExclamationCircle,
  FaTimesCircle,
  FaDownload,
  FaRefresh,
} from 'react-icons/fa';
import PageHeader from '@/components/shared/PageHeader';
import {
  fetchBookings,
  updateBookingStatus,
  AdminBookingDto,
} from '@/lib/api/adminBookings';
import { createBooking } from '@/lib/api/booking';
import { fetchServices } from '@/lib/api/services';
import { fetchStylists } from '@/lib/api/users';
import { exportBookingsToExcel } from '@/lib/utils/exportReports';
import { useNotification } from '@/lib/context/NotificationContext';
import { useTheme } from '@/lib/context/ThemeContext';
import { getStatusConfig, formatDate, formatDateTime } from '@/lib/admin.config';

export default function AdminBookingsPage() {
  const { showSuccess, showError } = useNotification();
  const { theme } = useTheme();
  
  const isDark = theme === 'dark';
  const cardBg = isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';
  const textPrimary = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-600';
  const inputBg = isDark ? 'bg-gray-700 text-white border-gray-600' : 'bg-white text-gray-900 border-gray-300';
  const bgHover = isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50';
  
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [bookings, setBookings] = useState<AdminBookingDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [services, setServices] = useState<{ id: number; name: string; price?: number }[]>([]);
  const [stylists, setStylists] = useState<{ id: number; firstName?: string; lastName?: string; name?: string }[]>([]);
  const [formData, setFormData] = useState({
    serviceId: '',
    stylistId: '',
    date: '',
    timeSlot: '10:00 AM',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    notes: '',
  });

  const loadBookings = () => {
    setLoading(true);
    fetchBookings()
      .then((data) => {
        setBookings(data);
        showSuccess('Bookings loaded successfully!');
      })
      .catch(() => showError('Failed to load bookings. Please try again.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const filteredBookings = bookings
    .filter(
      (b) =>
        filterStatus === 'All' ||
        b.status?.toLowerCase() === filterStatus.toLowerCase()
    )
    .filter(
      (b) =>
        b.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.service?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.stylist?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const stats = [
    {
      label: 'Total',
      value: bookings.length.toString(),
      icon: FaCalendarAlt,
      color: 'from-blue-500 to-blue-600',
    },
    {
      label: 'Confirmed',
      value: bookings.filter((b) => b.status === 'confirmed').length.toString(),
      icon: FaCheckCircle,
      color: 'from-green-500 to-green-600',
    },
    {
      label: 'Pending',
      value: bookings.filter((b) => b.status === 'pending').length.toString(),
      icon: FaClock,
      color: 'from-yellow-500 to-yellow-600',
    },
    {
      label: 'Completed',
      value: bookings.filter((b) => b.status === 'completed').length.toString(),
      icon: FaCheckCircle,
      color: 'from-purple-500 to-purple-600',
    },
  ];

  const getStatusColor = (status: string) => {
    return getStatusConfig(status).color;
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      setIsSubmitting(true);
      await updateBookingStatus(id, status);
      showSuccess(status === 'confirmed' ? 'Booking confirmed! Confirmation email sent to customer.' : `Booking status updated to ${status}!`);
      loadBookings();
    } catch {
      showError('Failed to update booking status');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (showAddModal) {
      Promise.all([fetchServices(), fetchStylists()])
        .then(([svc, styl]) => {
          setServices(svc || []);
          setStylists(styl || []);
        })
        .catch(() => {
          showError('Failed to load services/stylists');
          setServices([]);
          setStylists([]);
        });
    }
  }, [showAddModal]);

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.serviceId || !formData.stylistId || !formData.date || !formData.timeSlot || !formData.customerName || !formData.customerEmail || !formData.customerPhone) {
      showError('Please fill all required fields');
      return;
    }
    try {
      setIsSubmitting(true);
      await createBooking({
        serviceId: Number(formData.serviceId),
        stylistId: Number(formData.stylistId),
        date: formData.date,
        timeSlot: formData.timeSlot,
        customerName: formData.customerName.trim(),
        customerEmail: formData.customerEmail.trim(),
        customerPhone: formData.customerPhone.trim(),
        notes: formData.notes.trim() || undefined,
      });
      showSuccess('Booking created! Confirmation email sent to customer.');
      setShowAddModal(false);
      setFormData({ serviceId: '', stylistId: '', date: '', timeSlot: '10:00 AM', customerName: '', customerEmail: '', customerPhone: '', notes: '' });
      loadBookings();
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err && err.response && typeof err.response === 'object'
        ? (err.response.data as { message?: string })?.message ?? (err.response.data as { error?: string })?.error
        : null;
      showError(msg ? String(msg) : 'Failed to create booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      await exportBookingsToExcel(
        filteredBookings.map((b) => ({
          id: b.id,
          customerName: String(b.customerName ?? ''),
          customerEmail: b.customerEmail,
          customerPhone: b.customerPhone,
          serviceName: b.service?.name ? String(b.service.name) : 'N/A',
          stylistName: typeof b.stylist === 'object' && b.stylist && 'name' in b.stylist
            ? String((b.stylist as { name?: string }).name ?? '')
            : (typeof b.stylist === 'string' ? b.stylist : 'Not assigned'),
          date: String(b.date ?? ''),
          timeSlot: String(b.timeSlot ?? ''),
          price: b.service?.price,
          status: String(b.status ?? ''),
        }))
      );
      showSuccess('Bookings exported to Excel successfully!');
    } catch {
      showError('Failed to export to Excel. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const TIME_SLOTS = ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM'];

  return (
    <div className="space-y-6 animate-fade-in notranslate pb-10" translate="no">
      <PageHeader
        title="Bookings Management"
        description="Manage all salon appointments and reservations"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className={`${cardBg} border rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer group animate-slide-in`}
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className={`text-sm font-medium ${textSecondary} uppercase tracking-wide`}>
                    {stat.label}
                  </p>
                  <p className={`text-3xl font-bold ${textPrimary} mt-2`}>{loading ? '...' : stat.value}</p>
                </div>
                <div className={`bg-gradient-to-br ${stat.color} p-4 rounded-xl text-white text-2xl group-hover:scale-110 transition-transform duration-300`}>
                  <Icon />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className={`${cardBg} border rounded-2xl p-6`}>
        <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
          <div className="flex items-center gap-2">
            <FaFilter className={textSecondary} />
            <h2 className={`text-lg font-bold ${textPrimary}`}>Filter & Search</h2>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white font-bold hover:shadow-lg transition-all duration-300 flex items-center gap-2 hover:-translate-y-1"
          >
            <FaPlus />
            New Booking
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-3 w-full">
          <div className="relative flex-1">
            <FaSearch className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${textSecondary}`} />
            <input
              type="text"
              placeholder="Search client, service, stylist..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 border rounded-lg ${inputBg} focus:ring-2 focus:ring-[#8b5e3c] focus:border-transparent outline-none transition-all`}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
            {['All', 'Confirmed', 'Pending', 'Completed', 'Cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  filterStatus === status
                    ? 'bg-gradient-to-r from-[#8b5e3c] to-[#c9a961] text-white shadow-lg'
                    : `${isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className={`${cardBg} border rounded-2xl overflow-hidden`}>
        <div className={`p-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          <h2 className={`text-2xl font-bold ${textPrimary}`}>
            All Bookings ({filteredBookings.length})
          </h2>
          <p className={`text-sm ${textSecondary} mt-1`}>Total: {bookings.length} bookings</p>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center flex justify-center items-center gap-3">
              <FaSpinner className="animate-spin text-3xl text-[#8b5e3c]" />
              <span className={textSecondary}>Loading bookings...</span>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className={`p-12 text-center ${textSecondary}`}>
              <FaCalendarAlt className="text-5xl mx-auto mb-4 opacity-30" />
              <p className="text-lg">No bookings found</p>
            </div>
          ) : (
            <table className="min-w-full divide-y">
              <thead className={isDark ? 'bg-gray-700/50' : 'bg-gray-50'}>
                <tr>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    ID
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    Customer
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    Service
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    Stylist
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    Date & Time
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    Price
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    Status
                  </th>
                  <th className={`px-6 py-4 text-left text-xs font-bold uppercase tracking-wider ${textSecondary}`}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className={`${isDark ? 'divide-gray-700' : 'divide-gray-200'} divide-y`}>
                {filteredBookings.map((booking, idx) => (
                  <tr
                    key={booking.id}
                    className={`transition-all duration-300 ${bgHover} animate-slide-in`}
                    style={{ animationDelay: `${idx * 30}ms` }}
                  >
                    <td className={`px-6 py-4 whitespace-nowrap font-bold ${textPrimary}`}>
                      #{booking.id}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap font-semibold ${textPrimary}`}>
                      {booking.customerName}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${textSecondary}`}>
                      {booking.service?.name || 'N/A'}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${textSecondary}`}>
                      {booking.stylist?.name || 'Not assigned'}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${textSecondary}`}>
                      <div>{formatDate(booking.date)}</div>
                      <div className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                        {booking.timeSlot || '10:00 AM'}
                      </div>
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap font-bold ${textPrimary}`}>
                      {booking.service?.price ? `Rwf${booking.service.price}` : '$0'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center ${getStatusColor(booking.status || 'pending')}`}>
                        {booking.status === 'confirmed' && <FaCheckCircle className="mr-1" />}
                        {booking.status === 'pending' && <FaClock className="mr-1" />}
                        {booking.status === 'cancelled' && <FaTimesCircle className="mr-1" />}
                        {booking.status
                          ? booking.status.charAt(0).toUpperCase() + booking.status.slice(1)
                          : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-2">
                        {booking.status === 'pending' && (
                          <button
                            onClick={() => handleUpdateStatus(booking.id, 'confirmed')}
                            className="p-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors"
                            title="Confirm"
                            disabled={isSubmitting}
                          >
                            <FaCheck className="text-sm" />
                          </button>
                        )}
                        {(booking.status === 'pending' || booking.status === 'confirmed') && (
                          <button
                            onClick={() => handleUpdateStatus(booking.id, 'cancelled')}
                            className="p-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
                            title="Cancel"
                            disabled={isSubmitting}
                          >
                            <FaTimes className="text-sm" />
                          </button>
                        )}
                        {booking.status === 'confirmed' && (
                          <button
                            onClick={() => handleUpdateStatus(booking.id, 'completed')}
                            className="p-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors"
                            title="Mark as completed"
                            disabled={isSubmitting}
                          >
                            <FaCheckCircle className="text-sm" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* New Booking Modal - centered via portal, responsive */}
      {showAddModal && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-[9999] flex min-h-screen items-center justify-center pt-20 pb-8 px-4 sm:px-6 bg-black/50 backdrop-blur-sm overflow-y-auto"
          onClick={(e) => e.target === e.currentTarget && setShowAddModal(false)}
        >
          <div 
            className={`${cardBg} border rounded-2xl w-full max-w-lg sm:max-w-xl mx-auto shadow-2xl max-h-[90vh] overflow-y-auto`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`sticky top-0 p-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'} ${cardBg}`}>
              <h2 className={`text-2xl font-bold ${textPrimary}`}>New Booking</h2>
              <p className={`text-sm ${textSecondary} mt-1`}>Create a new appointment for a customer</p>
            </div>
            <form onSubmit={handleCreateBooking} className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={`block text-sm font-medium ${textPrimary} mb-2`}>Service *</label>
                  <select
                    value={formData.serviceId}
                    onChange={(e) => setFormData((f) => ({ ...f, serviceId: e.target.value }))}
                    required
                    className={`w-full px-4 py-3 rounded-lg border ${inputBg} focus:ring-2 focus:ring-[#8b5e3c] outline-none transition-all`}
                  >
                    <option value="">Select service</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} {s.price != null ? `(Rwf${s.price})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium ${textPrimary} mb-2`}>Stylist *</label>
                  <select
                    value={formData.stylistId}
                    onChange={(e) => setFormData((f) => ({ ...f, stylistId: e.target.value }))}
                    required
                    className={`w-full px-4 py-3 rounded-lg border ${inputBg} focus:ring-2 focus:ring-[#8b5e3c] outline-none transition-all`}
                  >
                    <option value="">Select stylist</option>
                    {stylists.map((s) => (
                      <option key={s.id} value={s.id}>
                        {(s as { name?: string }).name || (s.firstName && s.lastName ? `${s.firstName} ${s.lastName}` : `Stylist #${s.id}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={`block text-sm font-medium ${textPrimary} mb-2`}>Date *</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData((f) => ({ ...f, date: e.target.value }))}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className={`w-full px-4 py-3 rounded-lg border ${inputBg} focus:ring-2 focus:ring-[#8b5e3c] outline-none transition-all`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium ${textPrimary} mb-2`}>Time *</label>
                  <select
                    value={formData.timeSlot}
                    onChange={(e) => setFormData((f) => ({ ...f, timeSlot: e.target.value }))}
                    className={`w-full px-4 py-3 rounded-lg border ${inputBg} focus:ring-2 focus:ring-[#8b5e3c] outline-none transition-all`}
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium ${textPrimary} mb-2`}>Customer Name *</label>
                <input
                  type="text"
                  value={formData.customerName}
                  onChange={(e) => setFormData((f) => ({ ...f, customerName: e.target.value }))}
                  placeholder="Full name"
                  required
                  className={`w-full px-4 py-3 rounded-lg border ${inputBg} focus:ring-2 focus:ring-[#8b5e3c] outline-none transition-all`}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={`block text-sm font-medium ${textPrimary} mb-2`}>Customer Email *</label>
                  <input
                    type="email"
                    value={formData.customerEmail}
                    onChange={(e) => setFormData((f) => ({ ...f, customerEmail: e.target.value }))}
                    placeholder="email@example.com"
                    required
                    className={`w-full px-4 py-3 rounded-lg border ${inputBg} focus:ring-2 focus:ring-[#8b5e3c] outline-none transition-all`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium ${textPrimary} mb-2`}>Customer Phone *</label>
                  <input
                    type="tel"
                    value={formData.customerPhone}
                    onChange={(e) => setFormData((f) => ({ ...f, customerPhone: e.target.value }))}
                    placeholder="+250..."
                    required
                    className={`w-full px-4 py-3 rounded-lg border ${inputBg} focus:ring-2 focus:ring-[#8b5e3c] outline-none transition-all`}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium ${textPrimary} mb-2`}>Notes (optional)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Special requests..."
                  rows={3}
                  className={`w-full px-4 py-3 rounded-lg border ${inputBg} focus:ring-2 focus:ring-[#8b5e3c] outline-none resize-none transition-all`}
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-6 sticky bottom-0 bg-inherit border-t">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  disabled={isSubmitting}
                  className={`flex-1 px-6 py-3 rounded-xl border ${isDark ? 'border-gray-600 text-gray-300 hover:bg-gray-700' : 'border-gray-300 text-gray-700 hover:bg-gray-100'} font-semibold transition-all disabled:opacity-60 flex items-center justify-center gap-2`}
                >
                  <FaTimes />
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 hover:shadow-lg text-white font-semibold transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                  Create Booking
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Footer */}
      <div className={`${cardBg} border rounded-2xl p-6 flex items-center justify-between flex-wrap gap-4`}>
        <p className={`font-medium ${textSecondary}`}>Last updated: {new Date().toLocaleString()}</p>
        <div className="flex gap-3">
          <button
            onClick={handleExportExcel}
            disabled={exporting}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold hover:shadow-lg transition-all duration-300 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {exporting ? <FaSpinner className="animate-spin" /> : <FaDownload />}
            Export
          </button>
          <button
            onClick={loadBookings}
            className="px-6 py-3 rounded-xl border border-gray-300 font-semibold hover:bg-opacity-50 transition-all duration-300 flex items-center gap-2"
            disabled={isSubmitting}
          >
            <FaRefresh />
            Refresh
          </button>
        </div>
      </div>
    </div>
  );
}
