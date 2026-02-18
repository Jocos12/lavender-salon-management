import api from '@/lib/api';
import type { UserDto } from '@/lib/api/users';

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  temporaryPassword: string;
  role: 'admin' | 'manager' | 'cashier' | 'stylist' | 'customer';
  photo?: string;
  shift?: string;
  specialties?: string[];
  commissionRate?: number;
}

export async function createUser(data: CreateUserRequest): Promise<UserDto> {
  const res = await api.post<UserDto>('/admin/users', {
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phone || undefined,
    temporaryPassword: data.temporaryPassword,
    role: data.role.toUpperCase(),
    photo: data.photo || undefined,
    shift: data.shift?.toUpperCase(),
    specialties: data.specialties,
    commissionRate: data.commissionRate,
  });
  return res.data;
}

export async function updateUser(id: number, payload: Record<string, unknown>): Promise<UserDto> {
  const res = await api.put<UserDto>(`/admin/users/${id}`, payload);
  return res.data;
}

export async function deleteUser(id: number): Promise<void> {
  await api.delete(`/admin/users/${id}`);
}
