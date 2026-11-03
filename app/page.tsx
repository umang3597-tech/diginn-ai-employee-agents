'use client';

import HeroScroll from '@/components/home/HeroScroll';
import HeroCategories from '@/components/home/HeroCategories';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

export default function Home() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen hero-bg-gradient -mt-20 md:-mt-24">
      <HeroScroll />

      {/* Category Filter Grid (Mobile & Web) */}
      <HeroCategories />

      {/* ===== Why DIGINN? Section ===== */}
      <section id="explore" className="py-16 md:py-20 px-4 md:px-8 max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-12 md:mb-16">
          <h2
            className="text-4xl md:text-5xl font-bold text-[#F5E6D3] inline-block relative"
            style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
          >
            Why DIGINN?
            {/* Decorative underline */}
            <span className="block w-20 h-[2px] bg-gradient-to-r from-transparent via-[#c9a84c] to-transparent mx-auto mt-4 opacity-60" />
          </h2>
        </div>

        {/* Desktop: 2-column — Unified Glass Tabs */}
        <div className="hidden md:grid md:grid-cols-2 gap-8 items-stretch">

          {/* Card 1: Immersive Discovery (Dessert) */}
          <div className="hero-glass-card p-10 flex items-center gap-8 relative group">
            {/* Ambient Pink Glow */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1/2 h-full bg-pink-500/10 blur-[80px] rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Image Section */}
            <div className="w-[180px] shrink-0 relative z-[2]">
              <Image
                src="/assets/hero_new_dessert.png"
                alt="Immersive Discovery"
                width={200}
                height={200}
                className="object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)] group-hover:scale-110 transition-transform duration-500"
              />
            </div>

            {/* Text Section */}
            <div className="flex-1 relative z-[2]">
              <span className="text-4xl mb-4 block">🕶️</span>
              <h3
                className="text-3xl font-bold text-[#F5E6D3] mb-3 leading-tight"
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
              >
                Immersive<br />Discovery
              </h3>
              <p className="text-gray-300/80 text-base leading-relaxed">
                Discover & Reserve From exclusive clubs and festivals to top-rated restaurants, find and book.
              </p>
            </div>
          </div>

          {/* Card 2: Curated Experiences (Sushi) */}
          <div className="hero-glass-card p-10 flex items-center gap-8 relative group">
            {/* Ambient Purple Glow */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1/2 h-full bg-purple-500/10 blur-[80px] rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            {/* Text Section (Left aligned for contrast or keep standard? Standard is better for scanning) */}
            {/* Keeping Image Left for consistency/symmetry or Text Left? */}
            {/* Previous layout was Symmetrical (Image-Text | Text-Image). */}
            {/* Let's mirroring: Text Left, Image Right for the second card looks nice. */}

            <div className="flex-1 relative z-[2] text-right">
              <span className="text-4xl mb-4 block">✨</span>
              <h3
                className="text-3xl font-bold text-[#F5E6D3] mb-3 leading-tight"
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
              >
                Curated<br />Experiences
              </h3>
              <p className="text-gray-300/80 text-base leading-relaxed ml-auto max-w-[200px]">
                Find the best spots for any occasion.
              </p>
            </div>

            {/* Image Section */}
            <div className="w-[180px] shrink-0 relative z-[2]">
              <Image
                src="/assets/hero_new_sushi.png"
                alt="Curated Experiences"
                width={200}
                height={200}
                className="object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)] group-hover:scale-110 transition-transform duration-500"
              />
            </div>
          </div>
        </div>

        {/* Mobile: Stacked Vertical Cards with Pop-out Images */}
        <div className="md:hidden space-y-12 mt-8">

          {/* Immersive Discovery Card - Pink/Cyan Glow */}
          <div
            className="hero-glass-card p-6 pt-16 relative text-center group mt-12 transition-all duration-300"
            style={{
              borderColor: '#db2777',
              boxShadow: '0 0 25px rgba(219, 39, 119, 0.2), inset 0 0 10px rgba(219, 39, 119, 0.1)'
            }}
          >
            {/* Image Popping Out Top */}
            <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-[140px] z-[2]">

              <div className="absolute inset-0 bg-pink-500/30 blur-[50px] rounded-full pointer-events-none" />
              <Image
                src="/assets/hero_new_dessert.png"
                alt="Premium Dessert"
                width={140}
                height={140}
                className="object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] scale-110"
              />
            </div>

            <div className="relative z-[1]">
              <h3
                className="text-2xl font-bold text-[#F5E6D3] mb-2 leading-tight"
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
              >
                Immersive<br />Discovery
              </h3>
              <p className="text-gray-300/80 text-sm leading-relaxed max-w-[200px] mx-auto">
                Discover & Reserve From exclusive clubs and festivals to top-rated restaurants, find and book.
              </p>
            </div>
          </div>

          {/* Curated Experiences Card - Purple Glow */}
          <div
            className="hero-glass-card p-6 pt-16 relative text-center group mt-12 transition-all duration-300"
            style={{
              borderColor: '#a855f7',
              boxShadow: '0 0 25px rgba(168, 85, 247, 0.2), inset 0 0 10px rgba(168, 85, 247, 0.1)'
            }}
          >
            {/* Image Popping Out Top */}
            <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-[140px] z-[2]">

              <div className="absolute inset-0 bg-purple-500/30 blur-[50px] rounded-full pointer-events-none" />
              <Image
                src="/assets/hero_new_sushi.png"
                alt="Premium Sushi"
                width={140}
                height={140}
                className="object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] scale-110"
              />
            </div>

            <div className="relative z-[1]">
              <h3
                className="text-2xl font-bold text-[#F5E6D3] mb-2 leading-tight"
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
              >
                Curated<br />Experiences
              </h3>
              <p className="text-gray-300/80 text-sm leading-relaxed max-w-[200px] mx-auto">
                Find the best spots for any occasion.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CTA Section ===== */}
      <section className="py-16 md:py-20 px-4">
        <div className="max-w-5xl mx-auto hero-gold-frame p-10 md:p-14 rounded-[2rem] md:rounded-[3rem] text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-[#c9a84c]/10 to-transparent blur-3xl"></div>

          {/* Inner glass shine */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-transparent pointer-events-none z-[1]" />

          <div className="relative z-10">
            <h2
              className="text-4xl md:text-6xl font-bold text-[#F5E6D3] mb-6 drop-shadow-lg"
              style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
            >
              {t('home.cta.title')}
            </h2>
            <p className="text-lg md:text-xl text-gray-300/90 mb-10 max-w-2xl mx-auto font-light tracking-wide">
              {t('home.cta.subtitle')}
            </p>
            <Link
              href="/explore"
              className="inline-block px-12 py-4 border border-[#c9a84c]/60 bg-[#c9a84c]/10 text-[#F5E6D3] rounded-xl font-bold text-lg tracking-wider
                         hover:bg-[#c9a84c]/20 hover:border-[#c9a84c] hover:shadow-[0_0_30px_rgba(201,168,76,0.2)] hover:scale-105 transition-all duration-300 backdrop-blur-sm"
            >
              {t('home.cta.button')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
