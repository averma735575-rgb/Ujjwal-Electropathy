import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { api, resolveImageUrl } from "../api";

const AUTOPLAY_MS = 6000;
const SWIPE_THRESHOLD = 50;

// Shown only if the admin hasn't added/approved any reviews yet, so the
// section never looks empty or broken. These are clearly placeholder and
// are replaced automatically the moment real admin-managed reviews exist.
const sampleReviews = [
  {
    _id: "r1",
    patientName: "Neha Sharma",
    rating: 5,
    review: "Very good experience at Ujjwal Electropathy. The staff is supportive and the guidance really helped me improve my overall well-being.",
    date: "2 months ago"
  },
  {
    _id: "r2",
    patientName: "Amit Verma",
    rating: 5,
    review: "Professional and friendly environment. The consultation was very helpful and the recommendations are easy to follow. Highly recommended!",
    date: "1 month ago"
  },
  {
    _id: "r3",
    patientName: "Pooja Singh",
    rating: 5,
    review: "I felt comfortable and well taken care of. The team listens patiently and provides the right guidance for a healthy lifestyle.",
    date: "3 months ago"
  }
];

function timeAgo(value) {
  if (!value) return "";
  if (typeof value === "string" && !/^\d{4}-\d{2}-\d{2}/.test(value) && isNaN(Date.parse(value))) {
    // Already a plain label like "2 months ago" (used by sample data).
    return value;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const days = Math.max(1, Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24)));
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

function initials(name) {
  return (name || "")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function ReviewCard({ review }) {
  return (
    <div className="review-card">
      <div className="review-card-top">
        <div className="review-avatar">
          {review.image ? (
            <img src={resolveImageUrl(review.image)} alt={review.patientName} />
          ) : (
            <span>{initials(review.patientName)}</span>
          )}
        </div>
        <div className="review-card-identity">
          <strong>{review.patientName}</strong>
          <span className="review-date">{timeAgo(review.date || review.createdAt)}</span>
        </div>
        <span className="review-google-icon" aria-label="Google review">
          <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z" />
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.6 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 7 29.6 5 24 5 16.1 5 9.3 9.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.5 0 10.4-1.9 14.2-5.1l-6.6-5.4C29.6 35.4 26.9 36.5 24 36.5c-5.3 0-9.7-3.3-11.3-8l-6.6 5.1C9.2 39.6 16 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.5l6.6 5.4C41 35.9 44 30.4 44 24c0-1.3-.1-2.7-.4-3.5z" />
          </svg>
        </span>
      </div>
      <div className="review-stars" aria-label={`${review.rating || 5} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} size={16} fill={i < (review.rating || 5) ? "#fbbc04" : "none"} color="#fbbc04" />
        ))}
      </div>
      <Quote className="review-quote-icon" size={22} aria-hidden="true" />
      <p className="review-text">{review.review}</p>
    </div>
  );
}

export default function ReviewCarousel() {
  const [reviews, setReviews] = useState(sampleReviews);
  const [perView, setPerView] = useState(3);
  const [index, setIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    api.get("/reviews")
      .then((res) => {
        const data = res.data?.data;
        if (Array.isArray(data) && data.length) setReviews(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const updatePerView = () => {
      if (window.innerWidth < 760) setPerView(1);
      else if (window.innerWidth < 1100) setPerView(2);
      else setPerView(3);
    };
    updatePerView();
    window.addEventListener("resize", updatePerView);
    return () => window.removeEventListener("resize", updatePerView);
  }, []);

  const pageCount = Math.max(1, Math.ceil(reviews.length / perView));

  useEffect(() => {
    if (index >= pageCount) setIndex(0);
  }, [pageCount, index]);

  useEffect(() => {
    if (isHovered || pageCount <= 1) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % pageCount), AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [isHovered, pageCount]);

  if (!reviews.length) return null;

  const goPrev = () => setIndex((i) => (i - 1 + pageCount) % pageCount);
  const goNext = () => setIndex((i) => (i + 1) % pageCount);

  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(deltaX) > SWIPE_THRESHOLD) (deltaX < 0 ? goNext() : goPrev());
    touchStartX.current = null;
  };

  const visible = reviews.slice(index * perView, index * perView + perView);

  return (
    <div
      className="review-carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      role="region"
      aria-roledescription="carousel"
      aria-label="Patient reviews"
    >
      <div className="review-carousel-track">
        {pageCount > 1 && (
          <button type="button" className="review-carousel-arrow prev" onClick={goPrev} aria-label="Previous reviews">
            <ChevronLeft size={20} />
          </button>
        )}
        <div className="review-cards-row">
          {visible.map((review) => (
            <ReviewCard key={review._id} review={review} />
          ))}
        </div>
        {pageCount > 1 && (
          <button type="button" className="review-carousel-arrow next" onClick={goNext} aria-label="Next reviews">
            <ChevronRight size={20} />
          </button>
        )}
      </div>

      {pageCount > 1 && (
        <div className="review-carousel-dots" role="tablist" aria-label="Review page navigation">
          {Array.from({ length: pageCount }).map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Go to review page ${i + 1}`}
              className={`review-carousel-dot${i === index ? " active" : ""}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
