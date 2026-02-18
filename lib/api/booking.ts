import api from '@/lib/api';

export interface TimeSlot {
  time: string;
  available: boolean;
}

export interface StylistDto {
  id: number;
  name: string;
  email: string;
  phone?: string;
  photo?: string;
  rating?: number;
  totalClients?: number;
  totalReviews?: number;
  specialties?: string[];
}

export interface BookingRequest {
  serviceId: number;
  stylistId: number;
  date: string;
  timeSlot: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  userId?: number;
  notes?: string;
}

export interface BookingResponse {
  id: number;
  service: { id: number; name: string; price: number; duration: number };
  stylist: StylistDto;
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

export async function getTimeSlots(date: string, serviceId: number): Promise<TimeSlot[]> {
  const res = await api.get<TimeSlot[]>('/booking/time-slots', {
    params: { date, serviceId },
  });
  return res.data;
}

export const getAvailableTimeSlots = getTimeSlots;

export async function getAvailableStylists(
  serviceId: number,
  date: string,
  timeSlot: string
): Promise<StylistDto[]> {
  const res = await api.get<StylistDto[]>('/booking/available-stylists', {
    params: { serviceId, date, timeSlot },
  });
  return res.data;
}

export async function createBooking(data: BookingRequest): Promise<BookingResponse> {
  const payload = {
    ...data,
    date: data.date,
  };
  const res = await api.post<BookingResponse>('/booking', payload);
  return res.data;
}

export function getSuggestedStylist<T extends { rating?: number }>(
  stylists: T[]
): T | null {
  if (stylists.length === 0) return null;
  return stylists.reduce((prev, curr) =>
    (prev.rating ?? 0) > (curr.rating ?? 0) ? prev : curr
  );
}

export async function getBookingsByStylist(stylistId: number, date?: string): Promise<BookingResponse[]> {
  const params = date ? { date } : {};
  const res = await api.get<BookingResponse[]>(`/booking/stylist/${stylistId}`, { params });
  return res.data;
}

export async function getBookingsByCustomer(customerId: number): Promise<BookingResponse[]> {
  const res = await api.get<BookingResponse[]>(`/booking/customer/${customerId}`);
  return res.data;
}
