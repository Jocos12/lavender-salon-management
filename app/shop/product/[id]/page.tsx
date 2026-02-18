'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import Navigation from '@/components/layout/Header/Navigation';
import Footer from '@/components/layout/Footer';
import AddToCartButton from '@/components/cart/AddToCartButton';
import { fetchProductById } from '@/lib/api/products';
import { useNotification } from '@/lib/context/NotificationContext';
import { Product } from '@/lib/data/products';

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const { showError } = useNotification();
  const id = Number(params?.id);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id || isNaN(id)) return;
    fetchProductById(id)
      .then((p) =>
        setProduct({
          id: p.id,
          name: p.name,
          price: p.price,
          image: p.image || '/pictures/toner.jpg',
          description: p.description,
        })
      )
      .catch(() => {
        showError('Produit introuvable');
        setProduct(null);
      })
      .finally(() => setLoading(false));
  }, [id, showError]);

  if (loading) {
    return (
      <>
        <Navigation />
        <main className="min-h-screen bg-gray-50 pt-24 py-12 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8b5e3c]"></div>
        </main>
        <Footer />
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Navigation />
        <main className="min-h-screen bg-gray-50 pt-24 py-12">
          <div className="container mx-auto px-4 text-center py-12">
            <p className="text-gray-600">Produit introuvable.</p>
            <button
              onClick={() => router.push('/shop')}
              className="mt-4 text-[#8b5e3c] hover:underline"
            >
              Retour à la boutique
            </button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-gray-50 pt-24 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <div className="relative w-full h-[500px] rounded-lg overflow-hidden shadow">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover object-center"
              />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
              <p className="text-2xl font-bold text-[#8b5e3c] mb-4">Rwf{product.price}</p>
              <p className="text-gray-700 mb-6">{product.description || ''}</p>
              <div className="flex items-center gap-4">
                <AddToCartButton product={product} />
                <button
                  onClick={() => router.push('/shop')}
                  className="text-sm text-gray-600 underline"
                >
                  Retour à la boutique
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
