'use client';

import React, { useEffect, useState } from 'react';
import { Service } from '@/lib/types/booking';
import { fetchServices } from '@/lib/api/services';
import ServiceCard from './ServiceCard';
import { useNotification } from '@/lib/context/NotificationContext';

interface StepServiceSelectionProps {
  selectedService: Service | null;
  onSelectService: (service: Service) => void;
  onNext: () => void;
}

export default function StepServiceSelection({
  selectedService,
  onSelectService,
  onNext,
}: StepServiceSelectionProps) {
  const { showError } = useNotification();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchServices()
      .then((data) => {
        setServices(
          data.map((s) => ({
            id: s.id,
            name: s.name,
            description: s.description || '',
            price: s.price,
            duration: s.duration,
            image: s.image || '/pictures/haircut.jpg',
            category: s.category,
          }))
        );
      })
      .catch(() => {
        showError('Unable to load services. Please check your connection.');
        setServices([]);
      })
      .finally(() => setLoading(false));
  }, [showError]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose a service</h2>
        <p className="text-gray-600">Sélectionnez le service que vous souhaitez réserver</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8b5e3c]"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              isSelected={selectedService?.id === service.id}
              onSelect={onSelectService}
            />
          ))}
        </div>
      )}

      {!loading && services.length === 0 && (
        <p className="text-center text-gray-500 py-8">No services available at the moment.</p>
      )}

      <div className="flex justify-end pt-6">
        <button
          onClick={onNext}
          disabled={!selectedService}
          className={`px-8 py-3 rounded-lg font-semibold transition-all duration-200 ${
            selectedService
              ? 'bg-[#8b5e3c] text-white hover:bg-[#3d2817]'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Next: Date and time
        </button>
      </div>
    </div>
  );
}
