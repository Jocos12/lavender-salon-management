import api from '@/lib/api';

export interface ProductDto {
  id: number;
  name: string;
  price: number;
  image?: string;
  description?: string;
  discount?: string;
}

export async function fetchProducts(): Promise<ProductDto[]> {
  const res = await api.get<ProductDto[]>('/products');
  return res.data;
}

export async function fetchProductById(id: number): Promise<ProductDto> {
  const res = await api.get<ProductDto>(`/products/${id}`);
  return res.data;
}

export async function createProduct(data: Partial<ProductDto>): Promise<ProductDto> {
  const res = await api.post<ProductDto>('/products', data);
  return res.data;
}

export async function updateProduct(id: number, data: Partial<ProductDto>): Promise<ProductDto> {
  const res = await api.put<ProductDto>(`/products/${id}`, data);
  return res.data;
}

export async function deleteProduct(id: number): Promise<void> {
  await api.delete(`/products/${id}`);
}
