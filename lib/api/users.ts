import api from '@/lib/api';

export interface UserDto {
  id: number;
  name: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  role: string;
  status: string;
  joinDate?: string;
  photo?: string;
  rating?: number;
  totalClients?: number;
  totalReviews?: number;
  specialties?: string[];
  shift?: string;
}

export async function fetchUsers(role?: string): Promise<UserDto[]> {
  const params = role ? { role } : {};
  const res = await api.get<UserDto[]>('/users', { params });
  return res.data;
}

export async function fetchStylists(): Promise<UserDto[]> {
  const res = await api.get<UserDto[]>('/users/stylists');
  return res.data;
}

export async function fetchUserById(id: number): Promise<UserDto> {
  const res = await api.get<UserDto>(`/users/${id}`);
  return res.data;
}
