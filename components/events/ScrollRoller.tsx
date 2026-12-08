'use client';

import { forwardRef, useEffect, useRef, useState } from 'react';
import GlimmerLoader from '@/components/GlimmerLoader';

interface ScrollRollerProps {
  position: 'top' | 'bottom';
}

/**
 * Ornate antique carved wooden & metallic scroll roller using the exact
 * transparent PNG sliced from the user's supplied scroll artwork.
 */
const ScrollRoller = forwardRef<HTMLDivElement, ScrollRollerProps>(
  function ScrollRoller({ position }, ref) {
    const [loaded, setLoaded] = useState(false);
    const imgRef = useRef<HTMLImageElement | null>(null);
    const src =
      position === 'top'
        ? '/assets/webp/scroll-top-roller.webp?v=3'
        : '/assets/webp/scroll-bottom-roller.webp?v=3';
    const aspectClass =
      position === 'top' ? 'aspect-[712/131]' : 'aspect-[712/134]';

    useEffect(() => {
      const rafId = window.requestAnimationFrame(() => {
        const img = imgRef.current;
        if (img && img.complete && img.naturalWidth > 0) {
          setLoaded(true);
        }
      });
      return () => window.cancelAnimationFrame(rafId);
    }, [src]);

    return (
      <div
        className={`relative z-20 w-full select-none pointer-events-none [perspective:600px] ${
          position === 'top' ? '-mb-[4%]' : '-mt-[4%]'
        }`}
      >
        <div
          ref={ref}
          className={`relative w-full ${aspectClass} md:drop-shadow-[0_6px_14px_rgba(0,0,0,0.78)]`}
        >
          {!loaded && (
            <GlimmerLoader tone="gold" className="rounded-full opacity-75" />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={src}
            alt=""
            loading="eager"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
            className={`absolute inset-0 h-full w-full object-contain pointer-events-none transition-opacity duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      </div>
    );
  },
);

export default ScrollRoller;