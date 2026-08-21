import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

const AUTOPLAY_MS = 5000;
const SWIPE_THRESHOLD = 50;

const slideVariants = {
  enter: (direction) => ({ x: direction > 0 ? "6%" : "-6%", opacity: 0 }),
  center: { x: "0%", opacity: 1 },
  exit: (direction) => ({ x: direction > 0 ? "-6%" : "6%", opacity: 0 })
};

/**
 * Fully responsive hero carousel driven by admin-managed slide data.
 * - Autoplays every 5s, pauses on hover, resumes on mouse leave.
 * - Prev/Next arrows + one pagination dot per slide.
 * - Touch/swipe support for mobile.
 * - Fixed aspect-ratio wrapper => zero layout shift while slides change.
 * - `children` (Book Appointment / Emergency Call buttons) render once below
 *   the carousel so they stay functional and never shift between slides.
 */
export default function HeroCarousel({ slides, children }) {
  const [[index, direction], setIndexDirection] = useState([0, 0]);
  const [isHovered, setIsHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef(null);
  const total = slides?.length || 0;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener ? mq.addEventListener("change", onChange) : mq.addListener(onChange);
    return () => {
      mq.removeEventListener ? mq.removeEventListener("change", onChange) : mq.removeListener(onChange);
    };
  }, []);

  // Keep the current index in range if the slide list changes size (e.g. after admin edits).
  useEffect(() => {
    if (index >= total && total > 0) setIndexDirection([0, 0]);
  }, [total, index]);

  const goTo = useCallback((nextIndex, dir) => {
    setIndexDirection([(nextIndex + total) % total, dir]);
  }, [total]);

  const goNext = useCallback(() => goTo(index + 1, 1), [goTo, index]);
  const goPrev = useCallback(() => goTo(index - 1, -1), [goTo, index]);
  const goToSlide = useCallback((i) => { if (i !== index) goTo(i, i > index ? 1 : -1); }, [goTo, index]);

  useEffect(() => {
    if (isHovered || total <= 1) return undefined;
    const timer = setInterval(() => {
      setIndexDirection(([i]) => [(i + 1) % total, 1]);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [isHovered, total, index]);

  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(deltaX) > SWIPE_THRESHOLD) (deltaX < 0 ? goNext() : goPrev());
    touchStartX.current = null;
  };

  if (!total) return null;
  const current = slides[Math.min(index, total - 1)];

  return (
    <div className="hero-carousel-wrap">
      <div
        className="hero-carousel"
        style={{ aspectRatio: "1774 / 886" }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        role="region"
        aria-roledescription="carousel"
        aria-label="Ujjwal Electropathy highlights"
      >
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={current._id || index}
            custom={direction}
            variants={slideVariants}
            initial={reducedMotion ? false : "enter"}
            animate="center"
            exit={reducedMotion ? undefined : "exit"}
            transition={{ duration: reducedMotion ? 0 : 0.55, ease: [0.4, 0, 0.2, 1] }}
            className="hero-carousel-slide"
          >
            <img
              className="home-banner-img hero-carousel-img"
              src={current.image}
              alt={`${current.title || ""} ${current.highlight || ""}`.trim() || "Ujjwal Electropathy"}
              loading={index === 0 ? "eager" : "lazy"}
              fetchpriority={index === 0 ? "high" : "auto"}
              decoding="async"
            />
            {(current.badge || current.title || current.description) && (
              <div className="hero-carousel-caption">
                {/* {current.badge && <span className="badge">{current.badge}</span>}
                {(current.title || current.highlight) && (
                  <h2>{current.title} <em>{current.highlight}</em></h2>
                )}
                {current.description && <p>{current.description}</p>} */}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {total > 1 && (
          <>
            <button type="button" className="hero-carousel-arrow hero-carousel-arrow-prev" onClick={goPrev} aria-label="Previous slide">
              <ChevronLeft size={22} />
            </button>
            <button type="button" className="hero-carousel-arrow hero-carousel-arrow-next" onClick={goNext} aria-label="Next slide">
              <ChevronRight size={22} />
            </button>
            <div className="hero-carousel-dots" role="tablist" aria-label="Slide navigation">
              {slides.map((s, i) => (
                <button
                  key={s._id || i}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`hero-carousel-dot${i === index ? " active" : ""}`}
                  onClick={() => goToSlide(i)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {children}
    </div>
  );





}
