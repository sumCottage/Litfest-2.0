'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { animate, createTimeline, createScope, onScroll, stagger } from 'animejs';
import type { ElysiumEventItem } from '@/data/eventsData';
import EventScroll from './EventScroll';
import styles from './EventMap.module.css';

interface ScrollCollectionProps {
  events: ElysiumEventItem[];
  activeEventId: string | null;
  locked: boolean;
  compact?: boolean;
  onSelect: (event: ElysiumEventItem, el: HTMLButtonElement) => void;
}

// Each bend ends at the centre of the next scroll, one row further down.
function inkRoute(count: number) {
  let path = 'M 570 0 C 570 36 400 64 400 100';
  for (let i = 1; i < count; i++) {
    const y = i * 100;
    const from = i % 2 ? 400 : 600;
    const to = 1000 - from;
    path += ` C ${from} ${y + 36} ${to} ${y + 64} ${to} ${y + 100}`;
  }
  return path;
}

export default function ScrollCollection({
  events, activeEventId, locked, compact, onSelect,
}: ScrollCollectionProps) {
  const route = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    // Native view timelines keep the ink, camera and reveals on the same scroll frame.
    if (CSS.supports('timeline-scope: --stadium') &&
        CSS.supports('view-timeline-inset: 68% 32%') &&
        CSS.supports('animation-range: 37% 50%')) return;

    const target = route.current!;
    const scope = createScope({
      root: target,
      mediaQueries: {
        reduced: '(prefers-reduced-motion: reduce)',
        phone: '(max-width: 767px)',
      },
    });
    scope.add(() => {
      if (scope.matches.reduced) return;
      // Move the clip and its contents equally in opposite directions so the
      // ink stays on the paper without redrawing the dashed stroke each frame.
      const trail = createTimeline({
        id: 'Draw the stadium trail',
        autoplay: onScroll({
          id: 'Stadium trail scroll', target, enter: '68% start', leave: '68% end', sync: true,
        }),
      });
      trail.add(target.querySelector('[data-clip]')!, {
        id: 'Uncover the stadium trail', y: ['-100%', '0%'], duration: 1000, ease: 'linear',
      }, 0);
      trail.add(target.querySelector('[data-ink]')!, {
        id: 'Anchor the stadium ink', y: ['100%', '0%'], duration: 1000, ease: 'linear',
      }, 0);
      // Each stop gets 100 timeline units. The ink arrives at 68% viewport
      // height, then the scroll unfolds as its centre approaches 50%.
      const arrivals = createTimeline({
        id: 'Discover the event scrolls',
        autoplay: onScroll({
          id: 'Event arrival scroll', target, enter: '50% start', leave: '50% end', sync: true,
        }),
      });
      arrivals.add(target.parentElement!.querySelectorAll('[data-arrival]'), {
        id: 'Reveal each reached event',
        opacity: { from: 0, to: 1 },
        y: { from: '45%', to: '0%' },
        rotate: { from: 9, to: 0 },
        scale: { from: 0.65, to: 1 },
        delay: stagger(100),
        duration: 13,
        ease: 'out(3)',
      }, 87);
      arrivals.init();

      const paper = target.closest('[data-event-paper]')!;
      if (scope.matches.phone) {
        // Pan opposite the wider path to centre the stop under the reader.
        // The ink draws a little ahead of the camera at 68% of the viewport.
        animate(paper, {
          id: 'Track the stadium route on phones',
          x: ['0%', '16%', '-16%', '16%', '-16%', '16%', '-16%'],
          duration: 1000,
          ease: 'inOutSine',
          autoplay: onScroll({
            id: 'Stadium camera scroll', target, enter: '50% start', leave: '50% end', sync: true,
          }),
        });
      } else {
        trail.add(paper, {
          id: 'Follow the stadium bends',
          x: ['0%', '-5.5%', '5.5%', '-5.5%', '5.5%', '-5.5%', '5.5%'],
          duration: 1000,
          ease: 'inOutSine',
        }, 0);
      }
      trail.init();
    });
    return () => scope.revert();
  }, []);

  useEffect(() => {
    const container = route.current?.parentElement;
    if (!container) return;

    const arrivals = Array.from(container.querySelectorAll<HTMLElement>('[data-arrival]'));
    if (!arrivals.length) return;

    const popTemplate = new Audio('/pop.wav');
    popTemplate.preload = 'auto';
    popTemplate.load();

    const revealed = new Set<HTMLElement>();
    let rafId: number | null = null;

    const playPop = () => {
      const pop = popTemplate.cloneNode(true) as HTMLAudioElement;
      pop.volume = 0.85;
      pop.play().catch(() => {});
    };

    const checkArrivals = () => {
      rafId = null;
      const vh = window.innerHeight;
      for (const el of arrivals) {
        const rect = el.getBoundingClientRect();
        const opacity = Number.parseFloat(getComputedStyle(el).opacity);
        const isVisible = rect.top < vh && rect.bottom > 0 && opacity >= 0.15;

        if (isVisible) {
          if (!revealed.has(el)) {
            revealed.add(el);
            playPop();
          }
        } else if (opacity < 0.05) {
          revealed.delete(el);
        }
      }
    };

    const scheduleCheck = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(checkArrivals);
      }
    };

    window.addEventListener('scroll', scheduleCheck, { passive: true });
    scheduleCheck();

    return () => {
      window.removeEventListener('scroll', scheduleCheck);
      if (rafId !== null) cancelAnimationFrame(rafId);
      popTemplate.src = '';
    };
  }, [events.length]);

  return (
    <div className={styles.map}>
      <div className={styles.towers} aria-hidden="true">
        <i /><i /><i /><i /><i /><i />
      </div>
      <div className={styles.route} ref={route} aria-hidden="true">
        <div data-clip>
          <div data-ink>
            <svg viewBox={`380 0 240 ${events.length * 100}`} preserveAspectRatio="none">
              <path className="map-ink" d={inkRoute(events.length)} />
            </svg>
          </div>
        </div>
      </div>
      {events.map((event) => (
        <div className={styles.stop} key={event.id}>
          <div data-arrival>
            <EventScroll event={event} compact={compact} isHiddenSlot={activeEventId === event.id}
              disabled={locked} onSelect={onSelect} />
          </div>
        </div>
      ))}
    </div>
  );
}
