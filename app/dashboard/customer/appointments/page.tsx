'use client';

import React, { useState, useEffect } from 'react';
import { FaCalendarAlt, FaClock, FaUser, FaMapMarkerAlt } from 'react-icons/fa';
import PageHeader from '@/components/shared/PageHeader';
import { getBookingsByCustomer } from '@/lib/api/booking';
import { useAuth } from '@/lib/hooks/useAuth';
import { useNotification } from '@/lib/context/NotificationContext';

export default function AppointmentsPage() {
  const { user } = useAuth();
  const { showError } = useNotification();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  const [bookings, setBookings] = useState<
    {
      id: number;
      service: { name: string };
      stylist: { name: string };
      date: string;
      timeSlot: string;
      duration: number;
      status: string;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const customerId = user?.user_id;
    if (!customerId) {
      setLoading(false);
      return;
    }
    getBookingsByCustomer(customerId)
      .then(setBookings)
      .catch(() => showError('Unable to load appointments'))
      .finally(() => setLoading(false));
  }, [user?.user_id, showError]);

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = bookings.filter((b) => b.date >= today && !['cancelled', 'completed'].includes(b.status?.toLowerCase()));
  const past = bookings.filter((b) => b.date < today || ['cancelled', 'completed'].includes(b.status?.toLowerCase()));
  const appointments = activeTab === 'upcoming' ? upcoming : past;

  return (
    <div className="space-y-4 md:space-y-6">
      <PageHeader title="My Appointments" description="View and manage your salon appointments" />

      <div className="bg-white rounded-lg shadow-md">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`${
                activeTab === 'upcoming'
                  ? 'border-[#8b5e3c] text-[#8b5e3c]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } w-1/2 py-3 md:py-4 px-1 text-center border-b-2 font-medium text-sm md:text-base`}
            >
              Upcoming
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={`${
                activeTab === 'past'
                  ? 'border-[#8b5e3c] text-[#8b5e3c]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } w-1/2 py-3 md:py-4 px-1 text-center border-b-2 font-medium text-sm md:text-base`}
            >
              Past
            </button>
          </nav>
        </div>

        <div className="p-4 md:p-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8b5e3c]"></div>
            </div>
          ) : appointments.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No appointments</p>
          ) : (
            <div className="space-y-3 md:space-y-4">
              {appointments.map((b) => (
                <div
                  key={b.id}
                  className="border border-gray-200 rounded-lg p-4 md:p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-2 mb-4">
                    <div>
                      <h3 className="text-lg md:text-xl font-semibold text-gray-900">
                        {b.service?.name}
                      </h3>
                      <p className="text-sm md:text-base text-gray-600 flex items-center gap-2 mt-1">
                        <FaUser className="text-xs md:text-sm" />
                        {b.stylist?.name}
                      </p>
                    </div>
                    <span
                      className={`px-2 md:px-3 py-1 rounded-full text-xs md:text-sm font-semibold whitespace-nowrap ${
                        b.status === 'confirmed'
                          ? 'bg-green-100 text-green-800'
                          : b.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 text-xs md:text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <FaCalendarAlt className="text-[#8b5e3c]" />
                      <span>{b.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaClock className="text-[#8b5e3c]" />
                      <span>{b.timeSlot}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaClock className="text-[#8b5e3c]" />
                      <span>{b.duration} min</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaMapMarkerAlt className="text-[#8b5e3c]" />
                      <span>Salon</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
