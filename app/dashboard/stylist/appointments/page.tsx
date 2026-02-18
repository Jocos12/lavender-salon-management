'use client';

import { useState, useEffect } from 'react';
import PageHeader from '@/components/shared/PageHeader';
import AppointmentFilters from './AppointmentFilters';
import AppointmentList from './AppointmentList';
import type { Appointment } from './AppointmentList';
import { getBookingsByStylist } from '@/lib/api/booking';
import { useAuth } from '@/lib/hooks/useAuth';
import { useNotification } from '@/lib/context/NotificationContext';

function mapBookingToAppointment(b: {
  id: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  service?: { name: string };
  date: string;
  timeSlot: string;
  duration: number;
  status: string;
  notes?: string;
}): Appointment {
  const statusMap: Record<string, Appointment['status']> = {
    pending: 'upcoming',
    confirmed: 'upcoming',
    completed: 'completed',
    cancelled: 'cancelled',
  };
  return {
    id: String(b.id),
    client: b.customerName,
    phone: b.customerPhone || '',
    email: b.customerEmail,
    service: b.service?.name || 'Service',
    date: b.date,
    time: b.timeSlot,
    duration: b.duration || 60,
    status: statusMap[b.status?.toLowerCase()] || 'upcoming',
    notes: b.notes,
  };
}

export default function AppointmentsPage() {
  const { user } = useAuth();
  const { showError } = useNotification();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stylistId = user?.user_id;
    if (!stylistId) {
      setLoading(false);
      return;
    }
    getBookingsByStylist(stylistId)
      .then((data) => setAppointments(data.map(mapBookingToAppointment)))
      .catch(() => showError('Impossible de charger les rendez-vous'))
      .finally(() => setLoading(false));
  }, [user?.user_id, showError]);

  const filteredAppointments = appointments.filter((apt) => {
    const matchesSearch =
      apt.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.service.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
    const matchesDate = dateFilter === 'all' || apt.date === dateFilter;
    return matchesSearch && matchesStatus && matchesDate;
  });

  return (
    <div className="space-y-6">
      <PageHeader title="My Appointments" description="View and manage your appointments" />

      <AppointmentFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        dateFilter={dateFilter}
        setDateFilter={setDateFilter}
      />

      {loading ? (
        <div className="bg-white p-12 rounded-lg shadow-md text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8b5e3c] mx-auto"></div>
        </div>
      ) : (
        <AppointmentList appointments={filteredAppointments} />
      )}
    </div>
  );
}
