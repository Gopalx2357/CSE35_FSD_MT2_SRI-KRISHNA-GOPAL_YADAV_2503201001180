import React, { useEffect, useState } from 'react';

const SLIDES = [
  {
    id: 'featured',
    eyebrow: 'SUMMITXSHOP · NEW SEASON',
    title: 'Shop Beyond Limits.',
    subtitle: 'Modern fashion, electronics, accessories, and lifestyle essentials in one premium destination.',
    cta: 'Shop All Products',
    query: '',
    theme: 'theme-indigo',
    badge: 'Free Shipping $100+',
  },
  {
    id: 'electronics',
    eyebrow: 'NEXT-GEN ELECTRONICS',
    title: 'Elevate Your Shopping Experience.',
    subtitle: 'Explore sleek phones, smart gadgets, and everyday tech curated for innovation.',
    cta: 'Explore Electronics',
    query: 'phone',
    theme: 'theme-slate',
    badge: 'Top Rated',
  },
  {
    id: 'beauty',
    eyebrow: 'STYLE & LIFESTYLE',
    title: 'Your Style, Your Summit.',
    subtitle: 'Discover bestselling beauty, accessories, and daily care picks crafted to stand out.',
    cta: 'Explore Beauty',
    query: 'beauty',
    theme: 'theme-rose',
    badge: 'Up to 20% Off',
  },
  {
    id: 'fragrance',
    eyebrow: 'SIGNATURE COLLECTION',
    title: 'Discover More. Shop More.',
    subtitle: 'Handpicked fragrances and timeless essentials for every moment.',
    cta: 'Browse Fragrances',
    query: 'perfume',
    theme: 'theme-emerald',
    badge: 'Fast Dispatch',
  },
];

function HeroSlider({ onAction }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <section
      className="hero-slider"
      aria-label="Featured promotions carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className="hero-track"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {SLIDES.map((slide) => (
          <article key={slide.id} className={`hero-slide ${slide.theme}`}>
            <div className="hero-content">
              <div className="hero-eyebrow-row">
                <span className="hero-eyebrow">{slide.eyebrow}</span>
                <span className="hero-pill">{slide.badge}</span>
              </div>
              <h2 className="hero-title">{slide.title}</h2>
              <p className="hero-subtitle">{slide.subtitle}</p>
              <button
                type="button"
                className="hero-cta"
                onClick={() => onAction(slide.query)}
              >
                {slide.cta} →
              </button>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="hero-orb hero-orb-1" />
              <div className="hero-orb hero-orb-2" />
            </div>
          </article>
        ))}
      </div>

      <button
        type="button"
        className="slider-arrow slider-prev"
        onClick={goPrev}
        aria-label="Previous slide"
      >
        ‹
      </button>
      <button
        type="button"
        className="slider-arrow slider-next"
        onClick={goNext}
        aria-label="Next slide"
      >
        ›
      </button>

      <div className="slider-dots" role="tablist" aria-label="Slide navigation">
        {SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
            className={`slider-dot ${idx === activeIndex ? 'active' : ''}`}
            onClick={() => setActiveIndex(idx)}
          />
        ))}
      </div>
    </section>
  );
}

export default HeroSlider;
