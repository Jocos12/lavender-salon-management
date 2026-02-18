'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

const slides = [
  { id: 1, src: '/pictures/service1.png', alt: 'Lavender Salon' },
  { id: 2, src: '/pictures/service5.png', alt: 'Salon Interior' },
  { id: 3, src: '/pictures/service2.png', alt: 'Hands Care' },
  { id: 4, src: '/pictures/service4.png', alt: 'Skin Care' }
];

export default function ServicesHeroSlideshow() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setCurrent((p) => (p + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full">
      {slides.map((s, i) => (
        <div key={s.id} className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ${i === current ? 'opacity-100' : 'opacity-0'}`}>
          <Image
            src={s.src}
            alt={s.alt}
            fill
            style={{ objectFit: 'cover', objectPosition: 'center' }}
            className="w-full h-full"
            priority={i === 0}
            quality={90}
          />
        </div>
      ))}

      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70 pointer-events-none" />
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-[#c9a961] w-8' : 'bg-white/40 hover:bg-white/80'}`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
