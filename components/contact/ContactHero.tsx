'use client';

import ContactHeroSlideshow from '@/components/contact/ContactHeroSlideshow';

export default function ContactHero() {
  return (
    <section className="relative h-[60vh] min-h-[500px] flex items-center justify-center overflow-hidden">
      {/* Background slideshow */}
      <ContactHeroSlideshow />

      {/* Content
      <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-6xl font-bold mb-6">Get In Touch</h1>
        <p className="text-xl md:text-2xl mb-8 text-gray-200">We'd love to hear from you. Reach out to us today!</p>
        <div className="w-24 h-1 bg-[#c9a961] mx-auto"></div>
      </div>
      */}

      {/* Scroll Indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
        <svg
          className="w-10 h-10 text-white"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.5"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
        </svg>
      </div>
    </section>
  );
}
