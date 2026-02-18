'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

const slides = [
  {
    id: 1,
    image: '/pictures/email.png',
    alt: 'Lavender Contact 1',
    title: 'Reach Out to Lavender',
    description: 'We are here to help — book, ask, or say hello.'
  },
  {
    id: 2,
    image: '/pictures/call_us.png',
    alt: 'Lavender Contact 2',
    title: 'Our Team Awaits',
    description: 'Friendly experts ready to guide your wellness journey.'
  },
  {
    id: 3,
    image: '/pictures/visit.png',
    alt: 'Lavender Contact 3',
    title: 'Visit Our Salon',
    description: 'A warm, welcoming space designed for your comfort.'
  }
];

export default function ContactHeroSlideshow() {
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
            src={s.image}
            alt={s.alt}
            fill
            className="object-cover w-full h-full"
            style={{ objectFit: 'cover' }}
            priority={i === 0}
            quality={85}
          />
        </div>
      ))}

      <div className="absolute inset-0 bg-black/50 pointer-events-none"></div>

      <div className="absolute inset-0 flex items-center justify-center z-10 text-center px-4">
        <div className="max-w-3xl text-white">
          {slides.map((s, i) => (
            <div key={s.id} className={`${i === current ? 'opacity-100' : 'opacity-0 absolute inset-0 flex items-center justify-center'} transition-opacity duration-700` }>
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-2">{s.title}</h2>
                <p className="text-lg md:text-xl text-gray-200">{s.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex gap-2">
        {slides.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className={`w-2 h-2 rounded-full transition-all ${i===current ? 'bg-[#c9a961] w-8' : 'bg-white/40 hover:bg-white/80'}`} aria-label={`Go to slide ${i+1}`} />
        ))}
      </div>
    </div>
  );
}
