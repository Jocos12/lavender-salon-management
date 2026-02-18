'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

const slides = [
  {
    id: 1,
    type: 'image',
    image: '/pictures/salon-2.jpeg',
    alt: 'Lavender Salon',
    title: 'Step Into Our Sanctuary',
    description: 'A serene space blending botanical care with modern expertise'
  },
  {
    id: 2,
    type: 'image',
    image: '/pictures/home1.jpg',
    alt: 'Lavender Salon Interior',
    title: 'Nurturing Hands & Feet',
    description: 'Gentle, expert manicures and pedicures using premium botanical products'
  },
  {
    id: 3,
    type: 'image',
    image: '/pictures/hands_care.jpg',
    alt: 'Hands and Feet Care',
    title: 'Holistic Skin Rejuvenation',
    description: 'Personalized treatments to restore radiance and promote lasting wellness'
  },
  {
    id: 4,
    type: 'image',
    image: '/pictures/skin_care.JPG',
    alt: 'Body and Skin Care',
    title: 'Body & Skin Care',
    description: 'Rejuvenating treatments designed to nourish and hydrate your skin'
  }
];

export default function AboutHeroSlideshow() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}
        >
          {slide.type === 'image' ? (
            <Image
              src={slide.image}
              alt={slide.alt}
              fill
              className="object-cover"
              priority={index === 0}
              quality={90}
            />
          ) : null}
        </div>
      ))}

      {/* Dark overlay to improve text contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70 pointer-events-none"></div>

      {/* Text overlay synced with slides */}
      <div className="absolute inset-0 flex items-center justify-center z-10">
        <div className="text-center text-white px-4 max-w-4xl">
          {slides.map((slide, index) => (
            <div
              key={slide.id}
              className={`transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100' : 'opacity-0 absolute inset-0 flex items-center justify-center'}`}
            >
              <div className="space-y-4">
                <h1 className={`text-5xl md:text-6xl font-bold mb-6 ${index === currentSlide ? 'translate-x-0 opacity-100' : '-translate-x-8 opacity-0'}`} style={{ letterSpacing: '0.06em' }}>
                  {slide.title}
                </h1>
                <p className={`text-xl md:text-2xl text-gray-200 ${index === currentSlide ? 'translate-x-0 opacity-100' : '-translate-x-8 opacity-0'}`}>
                  {slide.description}
                </p>
                <div className="w-24 h-1 bg-[#c9a961] mx-auto mt-6"></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${index === currentSlide ? 'bg-[#c9a961] w-8' : 'bg-white/50 hover:bg-white/80'}`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
