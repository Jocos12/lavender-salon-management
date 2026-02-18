import api from '@/lib/api';

export interface ServiceDto {
  id: number;
  name: string;
  description: string;
  price: number;
  duration: number;
  image?: string;
  category?: string;
}

export async function fetchServices(category?: string): Promise<ServiceDto[]> {
  const params = category ? { category } : {};
  const res = await api.get<ServiceDto[]>('/services', { params });
  return res.data;
}

export async function fetchServiceById(id: number): Promise<ServiceDto> {
  const res = await api.get<ServiceDto>(`/services/${id}`);
  return res.data;
}

export async function createService(data: Partial<ServiceDto>): Promise<ServiceDto> {
  const res = await api.post<ServiceDto>('/services', data);
  return res.data;
}

export async function updateService(id: number, data: Partial<ServiceDto>): Promise<ServiceDto> {
  const res = await api.put<ServiceDto>(`/services/${id}`, data);
  return res.data;
}

export async function deleteService(id: number): Promise<void> {
  await api.delete(`/services/${id}`);
}
