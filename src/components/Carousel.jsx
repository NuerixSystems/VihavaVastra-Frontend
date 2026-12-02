import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronRightIcon } from './Icons';
import './Carousel.css';

// Horizontal scroll-snap rail with prev/next arrows (arrows appear only when there is something to scroll to).
// Children are laid out as a flex row; give each child its own width in CSS.
export default function Carousel({ label, className = '', children }) {
  const trackRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 2,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
    });
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure, children]);

  const scroll = (direction) => {
    const el = trackRef.current;
    el?.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  const overflowing = !(edges.start && edges.end);

  return (
    <div className={`carousel ${className}`}>
      {overflowing && (
        <button type="button" className="carousel-arrow carousel-arrow--prev" aria-label={`Previous ${label}`} disabled={edges.start} onClick={() => scroll(-1)}>
          <ChevronRightIcon size={20} className="is-flipped" />
        </button>
      )}
      <div className="carousel-track" ref={trackRef} onScroll={measure} role="group" aria-label={label} tabIndex={0}>
        {children}
      </div>
      {overflowing && (
        <button type="button" className="carousel-arrow carousel-arrow--next" aria-label={`Next ${label}`} disabled={edges.end} onClick={() => scroll(1)}>
          <ChevronRightIcon size={20} />
        </button>
      )}
    </div>
  );
}
