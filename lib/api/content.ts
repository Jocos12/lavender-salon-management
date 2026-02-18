import api from '@/lib/api';
import { uploadFile } from '@/lib/api/upload';

interface HeroSectionData {
  mainImage?: File | null;
  overlayImage?: File | null;
  title: string;
  description: string;
}

interface ServiceCard {
  id?: string;
  name: string;
  image?: File | null;
}

interface Testimonial {
  id?: string;
  customerName: string;
  avatar?: File | null;
  time: string;
  text: string;
}

interface ShopProduct {
  id?: string;
  name: string;
  price: string;
  discount?: string;
  image?: File | null;
}

interface InstagramImage {
  id?: string;
  image?: File | null;
  position: number;
}

export async function updateHeroSection(data: HeroSectionData): Promise<void> {
  const payload: Record<string, unknown> = {
    title: data.title,
    description: data.description,
  };
  if (data.mainImage) {
    payload.mainImageUrl = await uploadFile(data.mainImage, 'hero');
  }
  if (data.overlayImage) {
    payload.overlayImageUrl = await uploadFile(data.overlayImage, 'hero');
  }
  await api.put('/content/hero', payload);
}

export async function updateServiceCards(services: ServiceCard[]): Promise<void> {
  const uploadedServices = await Promise.all(
    services.map(async (service) => {
      const payload: Record<string, unknown> = { name: service.name };
      if (service.image) {
        payload.imageUrl = await uploadFile(service.image, 'services');
      }
      return payload;
    })
  );
  await api.put('/content/services', { services: uploadedServices });
}

export async function createTestimonialContent(testimonial: Testimonial): Promise<void> {
  const payload: Record<string, unknown> = {
    customerName: testimonial.customerName,
    timeText: testimonial.time,
    text: testimonial.text,
  };
  if (testimonial.avatar) {
    payload.avatarUrl = await uploadFile(testimonial.avatar, 'testimonials');
  }
  await api.post('/content/testimonials', payload);
}

export async function deleteTestimonialContent(id: string): Promise<void> {
  await api.delete(`/content/testimonials/${id}`);
}

export async function updateShopProducts(products: ShopProduct[]): Promise<void> {
  const uploadedProducts = await Promise.all(
    products.map(async (product) => {
      const payload: Record<string, unknown> = {
        name: product.name,
        price: product.price,
        discount: product.discount || '',
      };
      if (product.image) {
        payload.imageUrl = await uploadFile(product.image, 'products');
      }
      return payload;
    })
  );
  await api.put('/content/shop', { products: uploadedProducts });
}

export async function updateInstagramGallery(images: InstagramImage[]): Promise<void> {
  const uploadedImages = await Promise.all(
    images
      .filter((img) => img.image)
      .map(async (img) => ({
        position: img.position,
        imageUrl: await uploadFile(img.image!, 'instagram'),
      }))
  );
  await api.put('/content/instagram', { images: uploadedImages });
}
