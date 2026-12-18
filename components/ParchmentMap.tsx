'use client';

import { animate, createScope, createTimeline, cubicBezier, onScroll } from 'animejs';
import { memo, useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { scrollFromScene } from '@/lib/scrollChoreography';
import { SnitchArtwork } from './SnitchCursor';
import styles from './ParchmentMap.module.css';

export type DrawMap = (progress: number, scrollDistance?: number) => void;

// Y increases along the whole curve, so a rectangular reveal follows the trail.
const route = 'M 200 8 C 250 288 460 620 708 970';

export default memo(function ParchmentMap({ drawRef, connectorRef }: {
  drawRef: RefObject<DrawMap | null>;
  connectorRef: RefObject<HTMLDivElement | null>;
}) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const layer = root.current!;
    const connector = connectorRef.current!;
    const target = connector.querySelector('div')!;
    const nativeView = CSS.supports('animation-timeline: view(block 68% 32%)');
    const scope = createScope({ mediaQueries: { reduced: '(prefers-reduced-motion: reduce)' } });
    scope.add(() => {
      if (nativeView || scope.matches.reduced) return;
      animate(target.querySelector('svg')!, {
        id: 'Trace the path to the archives',
        clipPath: ['inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)'],
        duration: 1000, ease: 'linear',
        autoplay: onScroll({
          id: 'Archive path scroll', target, enter: '68% start', leave: '68% end', sync: true,
        }),
      });
    });
    // Use the space left by the wrapped caption without shifting chapter anchors.
    const space = new ResizeObserver(([entry]) => {
      if (!layer.hidden) {
        connector.style.setProperty('--lead', entry.contentRect.height + 'px');
        if (!nativeView) scope.refresh();
      }
    });
    space.observe(layer.querySelector('[data-trail-space]')!);
    return () => {
      space.disconnect();
      scope.revert();
    };
  }, [connectorRef]);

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
      x: { from: '-14%', to: '0%', duration: 600, ease: 'inOutSine' },
      y: [
        { from: '53%', to: '53%', duration: 90, ease: 'linear' },
        { to: '-25%', duration: 270, ease: cubicBezier(0.42, 0, 0.62, 0.8) },
        { to: '-41%', duration: 240, ease: cubicBezier(0.23, 0.83, 0.58, 0.89) },
      ],
    }, 0);
    // Counter-translate the static SVG inside a moving overflow clip. Both
    // transforms cancel, so the dashes stay fixed to the paper without repainting.
    if (!nativeScroll) {
      const trail = layer.querySelector<HTMLElement>('[data-trail]')!;
      map.add(trail, {
        id: 'Uncover the trail', y: { from: '-100%', to: '0%' },
        duration: 238, ease: 'linear',
      }, 100);
      map.add(trail.querySelector('div')!, {
        id: 'Anchor the dotted route', y: { from: '100%', to: '0%' },
        duration: 238, ease: 'linear',
      }, 100);
    }
    map.add(layer.querySelector('mark')!, {
      id: 'Mark the destination', scale: { from: 1.65, to: 1 },
      opacity: { from: 0, to: 1 }, rotate: { from: -24, to: -8 }, duration: 45, ease: 'out(3)',
    }, 338);
    map.add(layer.querySelector('figure')!, {
      id: 'Unfold the castle frame', y: { from: '45%', to: '0%' },
      rotate: { from: 9, to: 0 }, scale: { from: 0.65, to: 1 },
      opacity: { from: 0, to: 1 }, duration: 105, ease: 'out(3)',
    }, 382);
    map.add(layer.querySelector('[data-inscription]')!, {
      id: 'Read the map inscription', y: { from: 32, to: 0 },
      opacity: { from: 0, to: 1 }, duration: 74, ease: 'out(2)',
    }, 476);
    map.init();

    let position = 0;
    const draw = (progress: number, scrollDistance?: number) => {
      if (nativeScroll && scrollDistance !== undefined) {
        sheet.dataset.native = '';
        const start = scrollDistance * scrollFromScene(0.65);
        const unit = (scrollDistance - start) / 600;
        sheet.style.setProperty('--map-start', start + 'px');
        sheet.style.setProperty('--trail-start', start + 100 * unit + 'px');
        sheet.style.setProperty('--trail-end', start + 338 * unit + 'px');
        sheet.style.setProperty('--map-end', scrollDistance + 'px');
      }
      position = progress;
      sheet.toggleAttribute('data-settled', progress >= 1);
      const hidden = progress <= 0;
      if (layer.hidden !== hidden) layer.hidden = hidden;
      if (layer.hidden) return;
      // Reduced motion presents the finished illustration with a short crossfade.
      if (motion.matches) {
        layer.style.opacity = String(Math.min(1, progress * 6));
        if (map.currentTime !== map.duration) map.seek(map.duration);
      } else {
        if (layer.style.opacity) layer.style.opacity = '';
        const time = Math.min(progress * 600, map.duration);
        // Between the dive and the cross only the native paper and ink move.
        const pose = nativeScroll && time >= 90 && time < 330 ? 90 : time;
        if (map.currentTime !== pose) map.seek(pose);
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
                <path className="map-ink" d={route} />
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
          <div data-inscription id="who-are-we">
            <h2>Who Are We?</h2>
            <p>We’re the Literary Club. At Elysium, we bring storytellers, poets and debaters together on one stage.</p>
          </div>
          <div data-trail-space aria-hidden="true" />
        </div>
      </article>
    </section>
  );
});
