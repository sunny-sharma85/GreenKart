import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../styles/Hero.css";

const HeroSlider = () => {
  const slides = [
    {
      id: 1,
      tag: "NEW SEASON TECH",
      title: "Next-Gen Electronics & Everyday Gadgets",
      subtitle: "Upgrade your setup with wireless audio, smartwatches, and sleek accessories.",
      ctaText: "Shop Electronics",
      ctaLink: "/electronics",
      bgColor: "#f3f6f4",
      image:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80",
    },
    {
      id: 2,
      tag: "MINIMAL WARDROBE",
      title: "Effortless Everyday Style & Comfort",
      subtitle: "Breathable fabrics, clean silhouettes, and timeless essentials for every day.",
      ctaText: "Explore Clothes",
      ctaLink: "/clothes",
      bgColor: "#f5f4f0",
      image:
        "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1000&q=80",
    },
    {
      id: 3,
      tag: "FARM TO DOORSTEP",
      title: "Fresh Groceries & Organic Staples",
      subtitle: "Handpicked fruits, daily essentials, and organic produce delivered fast.",
      ctaText: "Order Grocery",
      ctaLink: "/grocery",
      bgColor: "#eef6f0",
      image:
        "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80",
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 4000);
    return () => clearInterval(timer);
  }, [currentIndex, isPaused]);

  return (
    <section
      className="hero-section"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Featured Promotions"
    >
      <div className="hero-wrapper">
        {/* Slides Track */}
        <div
          className="hero-track"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {slides.map((slide) => (
            <div
              key={slide.id}
              className="hero-slide"
              style={{ backgroundColor: slide.bgColor }}
            >
              <div className="hero-content">
                <span className="hero-tag">{slide.tag}</span>
                <h1 className="hero-title">{slide.title}</h1>
                <p className="hero-subtitle">{slide.subtitle}</p>
                <Link to={slide.ctaLink} className="hero-cta">
                  {slide.ctaText}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </Link>
              </div>

              <div className="hero-image-box">
                <img src={slide.image} alt={slide.title} loading="lazy" />
              </div>
            </div>
          ))}
        </div>

        {/* Left Arrow Button */}
        <button
          type="button"
          className="slider-arrow prev-arrow"
          onClick={prevSlide}
          aria-label="Previous Slide"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Right Arrow Button */}
        <button
          type="button"
          className="slider-arrow next-arrow"
          onClick={nextSlide}
          aria-label="Next Slide"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* Bottom Indicator Dots */}
        <div className="slider-dots">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className={`slider-dot ${currentIndex === index ? "active" : ""}`}
              onClick={() => setCurrentIndex(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSlider;