'use client';

import { forwardRef, memo, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { spellZoom } from '@/lib/scrollChoreography';

export interface AlohomoraTitleHandle {
  renderPortal: (scale: number, opacity: number) => void;
}

function letters(word: string) {
  return Array.from(word, (letter, index) => (
    <span key={index} className="spell-letter" data-glyph={letter}>{letter}</span>
  ));
}

const AlohomoraTitle = memo(forwardRef<AlohomoraTitleHandle, { playing: boolean }>(
  function AlohomoraTitle({ playing }, ref) {
    const root = useRef<HTMLDivElement>(null);
    const word = useRef<HTMLDivElement>(null);
    const aperture = useRef<HTMLSpanElement>(null);
    const halo = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
      renderPortal(scale, opacity) {
        if (!root.current || !word.current || !aperture.current || !halo.current) return;
        root.current.style.opacity = String(opacity);
        root.current.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible';
        // Keep a stable raster for the dive and release it after the crossfade.
        const layers = opacity > 0.01 && scale > 1 ? 'transform' : '';
        word.current.style.willChange = layers;
        aperture.current.style.willChange = layers;
        if (opacity <= 0.01) return;
        const zoom = spellZoom(scale);
        word.current.style.transform = `scale(${zoom.word})`;
        // The word stops at 8x while the O keeps growing. Clear its neighbors first.
        word.current.style.setProperty('--wing-opacity', String(Math.min(1, (8 - zoom.word) / 4)));
        aperture.current.style.transform = `scale(${zoom.aperture})`;
        halo.current.style.opacity = String(zoom.halo);
      },
    }), []);

    useLayoutEffect(() => {
      if (!playing || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const ctx = gsap.context(() => {
        const reveal = gsap.timeline({ id: 'Alohomora inscription', delay: 0.21 });
        reveal.from('.spell-dial', {
          id: 'Turn gold dial', rotation: -42, scale: 0.68, opacity: 0,
          duration: 1.6, ease: 'power3.out',
        }, 0);
        reveal.from('.spell-letter', {
          id: 'Conjure Alohomora', opacity: 0, yPercent: 35, rotationY: -78, transformPerspective: 1000,
          scale: 0.66, duration: 0.74, stagger: { each: 0.09, from: 'center' },
          ease: 'power3.out', clearProps: 'transform,opacity',
        }, 0.09);
        reveal.fromTo('.spell-glint', { xPercent: -65 }, {
          id: 'Polish lettering', xPercent: 65, duration: 1.18, ease: 'sine.inOut',
        }, 0.58);
      }, root);
      return () => ctx.revert();
    }, [playing]);

    return (
      <div ref={root} className="spell-portal absolute inset-0 z-15 grid place-items-center overflow-hidden">
        <div ref={halo} aria-hidden="true" className="absolute inset-0 grid place-items-center">
          <svg viewBox="-256 -256 512 512" fill="none" stroke="currentColor" className="spell-dial">
            <circle r="238" strokeWidth=".55" />
            <circle r="232" strokeDasharray="1 5.0737" strokeWidth="4" />
            <circle r="225" strokeWidth=".6" />
            <circle r="181" strokeDasharray="1 7.12" strokeWidth="1.6" />
            <path d="M0-225 159 159-225 0 159-159 0 225-159-159 225 0-159 159Z" strokeWidth=".45" />
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i} transform={`rotate(${45 * i})`}>
                <path d="M0-253 4-232 12-226 4-220 0-198-4-220-12-226-4-232Z" fill="#eec777" />
                <circle cy="-193" r="2" />
                <path d="M-66-177Q0-218 66-177" strokeWidth=".6" />
              </g>
            ))}
          </svg>
        </div>
        <div ref={word} className="spell-word" role="img" aria-label="Alohomora">
          <span className="spell-wing" aria-hidden="true">{letters('ALOH')}</span>
          <span ref={aperture} className="spell-core" aria-hidden="true">{letters('O')}</span>
          <span className="spell-wing" aria-hidden="true">{letters('MORA')}</span>
        </div>
        <div aria-hidden="true" className="spell-glint absolute inset-0 pointer-events-none" />
      </div>
    );
  },
));

export default AlohomoraTitle;
