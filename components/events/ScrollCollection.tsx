'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { animate, createTimeline, createScope, onScroll } from 'animejs';
import type { ElysiumEventItem } from '@/data/eventsData';
import FootstepTrail from '../FootstepTrail';
import EventScroll from './EventScroll';
import styles from './EventMap.module.css';

interface ScrollCollectionProps {
  events: ElysiumEventItem[];
  activeEventId: string | null;
  locked: boolean;
  compact?: boolean;
  onSelect: (event: ElysiumEventItem, el: HTMLButtonElement) => void;
}

export default function ScrollCollection({
  events, activeEventId, locked, compact, onSelect,
}: ScrollCollectionProps) {
  const route = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    // Native view timelines keep the ink and camera on the same scroll frame.
    if (CSS.supports('timeline-scope: --stadium') &&
        CSS.supports('view-timeline-inset: 68% 32%')) return;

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
      // ink stays on the paper without redrawing the footsteps each frame.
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

    // Observe the stationary wrapper, so unfolding the roll cannot move its
    // trigger. Footsteps reach 68% of the viewport before the roll reaches 58%.
    let observer: IntersectionObserver;
    const observeStops = () => {
      observer?.disconnect();
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const roll = entry.target.firstElementChild!;
          if (entry.intersectionRatio >= 0.5) {
            if (roll.hasAttribute('data-reached')) continue;
            roll.setAttribute('data-reached', '');
            if (document.documentElement.dataset.soundMuted !== 'true') {
              const pop = popTemplate.cloneNode(true) as HTMLAudioElement;
              pop.volume = 0.85;
              pop.play().catch(() => {});
            }
          } else if (entry.boundingClientRect.top > 0) {
            roll.removeAttribute('data-reached');
          }
        }
      }, {
        // IntersectionObserver percentage margins resolve against width.
        rootMargin: `0px 0px -${Math.round(window.innerHeight * 0.42)}px 0px`,
        threshold: 0.5,
      });
      arrivals.forEach((roll) => observer.observe(roll.parentElement!));
    };

    observeStops();
    window.addEventListener('resize', observeStops);
    return () => {
      window.removeEventListener('resize', observeStops);
      observer.disconnect();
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
            <FootstepTrail route="events" count={events.length} />
          </div>
        </div>
      </div>
      {events.map((event) => (
        <div className={styles.stop} key={event.id}>
          <div>
            <div data-arrival className={styles.rollReveal}>
              <EventScroll event={event} compact={compact} isHiddenSlot={activeEventId === event.id}
                disabled={locked} onSelect={onSelect} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
