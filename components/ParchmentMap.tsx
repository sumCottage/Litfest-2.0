'use client';

import { createTimeline, cubicBezier } from 'animejs';
import { memo, useLayoutEffect, useRef, type RefObject } from 'react';
import { scrollFromScene } from '@/lib/scrollChoreography';
import { SnitchArtwork } from './SnitchCursor';
import styles from './ParchmentMap.module.css';

export type DrawMap = (progress: number, scrollDistance?: number) => void;

// Y increases along the whole curve, so a rectangular reveal follows the trail.
const route = 'M 180 8 C 172 268 420 606 708 970';

export default memo(function ParchmentMap({ drawRef }: { drawRef: RefObject<DrawMap | null> }) {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const layer = root.current!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const nativeScroll = CSS.supports('animation-timeline: scroll(root block)') &&
      CSS.supports('animation-range: 100px 200px');
    const sheet = layer.querySelector('article')!;
    const map = createTimeline({ id: 'Parchment journey', autoplay: false });
    map.add(layer.querySelector('[data-dusk]')!, {
      id: 'Dim the welcome letter', opacity: { from: 0, to: 0.84 },
      duration: 74, ease: 'inOutSine',
    }, 0);
    map.add(layer.querySelector('[data-dusk]')!, {
      id: 'Clear the shadow behind the parchment', opacity: { from: 0.84, to: 0 },
      duration: 100, ease: 'inOutSine',
    }, 330);
    // The orb lands on the torn edge. From there the sheet carries it uphill.
    map.add(sheet.querySelector('[data-lifter]')!, {
      id: 'Dive to the map edge',
      opacity: { from: 0, to: 1, duration: 22 },
      x: [
        { from: '32vw', to: '-9vw', duration: 54, ease: 'inOutSine' },
        { to: '0vw', duration: 36, ease: 'inOutSine' },
      ],
      y: { from: '-86svh', to: '-1svh', duration: 90, ease: 'inOutSine' },
      rotate: [
        { from: -30, to: 26, duration: 55, ease: 'inOutSine' },
        { to: -12, duration: 35, ease: 'inOutSine' },
      ],
    }, 0);
    // Let the compositor move the large surface independently of main-thread
    // scroll events. Keep the same motion for browsers without scroll timelines.
    if (!nativeScroll) map.add(sheet, {
      id: 'Scroll the parchment',
      x: [
        { from: '-14%', to: '3%', duration: 580, ease: 'inOutSine' },
        { to: '5%', duration: 420, ease: 'inOutSine' },
      ],
      y: [
        { from: '53%', to: '53%', duration: 90, ease: 'linear' },
        { to: '-25%', duration: 270, ease: cubicBezier(0.42, 0, 0.62, 0.8) },
        { to: '-41%', duration: 240, ease: cubicBezier(0.23, 0.83, 0.58, 0.89) },
        { to: '-102%', duration: 400, ease: 'inOutSine' },
      ],
    }, 0);
    // Counter-translate the static SVG inside a moving overflow clip. Both
    // transforms cancel, so the dashes stay fixed to the paper without repainting.
    const trail = layer.querySelector<HTMLElement>('[data-trail]')!;
    map.add(trail, {
      id: 'Uncover the trail', y: { from: '-100%', to: '0%' },
      duration: 238, ease: 'linear',
    }, 100);
    map.add(trail.querySelector('div')!, {
      id: 'Anchor the dotted route', y: { from: '100%', to: '0%' },
      duration: 238, ease: 'linear',
    }, 100);
    map.add(layer.querySelector('mark')!, {
      id: 'Mark the destination', scale: { from: 1.65, to: 1 },
      opacity: { from: 0, to: 1 }, rotate: { from: -24, to: -8 }, duration: 45, ease: 'out(3)',
    }, 338);
    map.add(layer.querySelector('figure')!, {
      id: 'Unfold the castle frame', y: { from: '45%', to: '0%' },
      rotate: { from: 9, to: 0 }, scale: { from: 0.65, to: 1 },
      opacity: { from: 0, to: 1 }, duration: 105, ease: 'out(3)',
    }, 382);
    map.add(layer.querySelector('p')!, {
      id: 'Read the map inscription', y: { from: 32, to: 0 },
      opacity: { from: 0, to: 1 }, duration: 74, ease: 'out(2)',
    }, 476);
    map.init();

    let position = 0;
    const draw = (progress: number, scrollDistance?: number) => {
      if (nativeScroll && scrollDistance !== undefined) {
        sheet.dataset.native = '';
        sheet.style.setProperty('--map-start', scrollDistance * scrollFromScene(0.65) + 'px');
        sheet.style.setProperty('--map-end', scrollDistance * scrollFromScene(0.70) + 'px');
      }
      position = progress;
      const hidden = progress <= 0 || progress >= 1;
      if (layer.hidden !== hidden) layer.hidden = hidden;
      if (layer.hidden) return;
      // Reduced motion presents the finished illustration with a short crossfade.
      if (motion.matches) {
        layer.style.opacity = String(Math.min(1, progress * 6, (1 - progress) * 5));
        if (map.currentTime !== 550) map.seek(550);
      } else {
        if (layer.style.opacity) layer.style.opacity = '';
        // Route, cross and caption finish at 550 on the original 1000-unit clock.
        const time = Math.min(progress * 1000, map.duration);
        if (time < map.duration || map.progress !== 1) map.seek(time);
      }
    };
    const refresh = () => draw(position);
    drawRef.current = draw;
    motion.addEventListener('change', refresh);
    return () => {
      motion.removeEventListener('change', refresh);
      drawRef.current = null;
      map.revert();
    };
  }, [drawRef]);

  return (
    <section ref={root} hidden aria-label="Map of Elysium" className="pointer-events-none absolute inset-0 z-35 overflow-hidden">
      <div data-dusk className="absolute inset-0 bg-[#020910]" />
      <article className={styles.sheet}>
        <div data-lifter aria-hidden="true" className={styles.lifter}>
          <SnitchArtwork />
        </div>
        <div className={styles.route} aria-hidden="true">
          <div data-trail className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0">
              <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
                <path d={route} fill="none" stroke="#623516"
                  strokeLinecap="round" strokeDasharray="7 13" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          </div>
          <mark>
            <svg viewBox="0 0 80 80" fill="currentColor">
              <path d="M6 9Q15 8 23 14L72 70 60 66Q29 37 6 9M12 73Q17 57 30 44L63 5 72 7Q62 27 19 70Z" />
              <path d="M6 68 60 6 23 52ZM9 16 42 45 70 77Z"/>
            </svg>
          </mark>
        </div>
        <div className={styles.destination}>
          <figure role="img" aria-label="A moonlit castle in an ornate enchanted frame" />
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
        </div>
      </article>
    </section>
  );
});
