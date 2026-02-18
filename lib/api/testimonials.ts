import api from '@/lib/api';

export interface TestimonialDto {
  id: number;
  customerName: string;
  avatarUrl?: string;
  timeText?: string;
  text: string;
}

export async function fetchTestimonials(): Promise<TestimonialDto[]> {
  const res = await api.get<TestimonialDto[]>('/testimonials');
  return res.data;
}

export async function createTestimonial(data: Partial<TestimonialDto>): Promise<TestimonialDto> {
  const res = await api.post<TestimonialDto>('/content/testimonials', data);
  return res.data;
}

export async function deleteTestimonial(id: number): Promise<void> {
  await api.delete(`/content/testimonials/${id}`);
}
