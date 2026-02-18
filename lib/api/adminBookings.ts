import api from '@/lib/api';

export interface AdminBookingDto {
  id: number;
  service: { id: number; name: string; price: number; duration: number };
  stylist: { id: number; name: string };
  date: string;
  timeSlot: string;
  duration: number;
  status: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes?: string;
  createdAt: string;
}

export async function fetchBookings(from?: string, to?: string): Promise<AdminBookingDto[]> {
  const params: Record<string, string> = {};
  if (from) params.from = from;
  if (to) params.to = to;
  const res = await api.get<AdminBookingDto[]>('/admin/bookings', { params });
  return res.data;
}

export async function fetchBookingById(id: number): Promise<AdminBookingDto> {
  const res = await api.get<AdminBookingDto>(`/admin/bookings/${id}`);
  return res.data;
}

export async function updateBookingStatus(id: number, status: string): Promise<AdminBookingDto> {
  const res = await api.patch<AdminBookingDto>(`/admin/bookings/${id}/status`, null, {
    params: { status },
  });
  return res.data;
}
