import api from '@/lib/api';

export interface OrderItem {
  id?: number;
  name: string;
  price: number;
  qty: number;
  image?: string;
}

export interface OrderRequest {
  name?: string;
  email?: string;
  phone?: string;
  items: OrderItem[];
  total: number;
}

export interface OrderResponse {
  id: number;
  name?: string;
  email?: string;
  phone?: string;
  items: unknown;
  total: number;
  createdAt?: string;
}

export async function createOrder(data: OrderRequest): Promise<OrderResponse> {
  const res = await api.post<OrderResponse>('/orders', data);
  return res.data;
}

export async function fetchOrderById(id: number): Promise<OrderResponse> {
  const res = await api.get<OrderResponse>(`/orders/${id}`);
  return res.data;
}
