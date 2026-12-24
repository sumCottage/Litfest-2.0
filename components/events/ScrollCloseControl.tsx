'use client';

import { useEffect, useRef, useState } from 'react';
import GlimmerLoader from '@/components/GlimmerLoader';

interface ScrollCloseControlProps {
  visible: boolean;
  disabled?: boolean;
  onClose: () => void;
}

/**
 * Accessible ornate medallion close control anchored cleanly to the opened scroll
 * so it remains reachable even when event details scroll vertically.
 */
export default function ScrollCloseControl({
  visible,
  disabled = false,
  onClose,
}: ScrollCloseControlProps) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const spinRef = useRef<Animation | null>(null);

  const spin = () => {
    const image = imgRef.current;
    if (!image || spinRef.current?.playState === 'running') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    spinRef.current = image.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
      { duration: 360, easing: 'cubic-bezier(0.2, 0.7, 0.25, 1)' },
    );
  };

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const img = imgRef.current;
      if (img && img.complete && img.naturalWidth > 0) {
        setLoaded(true);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <button
      type="button"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') spin();
      }}
      onClick={() => {
        spin();
        if (document.documentElement.dataset.soundMuted !== 'true') {
          const hit = new Audio('/mixkit-wood-hard-hit-2182.wav');
          hit.volume = 0.85;
          hit.play().catch(() => {});
        }
        onClose();
      }}
      disabled={disabled || !visible}
      aria-label="Close and roll back event scroll"
      className={`relative inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden shadow-[0_4px_14px_rgba(0,0,0,0.72)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8ec4c0] [-webkit-tap-highlight-color:transparent] ${
        visible ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-75 pointer-events-none motion-safe:delay-150'
      }`}
    >
      {!loaded && <GlimmerLoader tone="gold" className="rounded-full" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src="/assets/webp/scroll-close-medallion.webp"
        alt=""
        aria-hidden="true"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`w-full h-full object-contain select-none pointer-events-none transition-opacity duration-200 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </button>
  );
}
