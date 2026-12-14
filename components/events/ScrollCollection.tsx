'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { ElysiumEventItem } from '@/data/eventsData';
import EventScroll from '@/components/events/EventScroll';

interface ScrollCollectionProps {
  events: ElysiumEventItem[];
  activeEventId: string | null;
  locked: boolean;
  compact?: boolean;
  onSelect: (event: ElysiumEventItem, el: HTMLButtonElement) => void;
}

/**
 * Zigzag vertical composition of all six closed parchment scrolls.
 * In compact/mobile mode, automatically scales down (or uses a 2-column grid in
 * landscape) so the heading and all six scrolls always fit on one screen.
 */
export default function ScrollCollection({
  events,
  activeEventId,
  locked,
  compact = false,
  onSelect,
}: ScrollCollectionProps) {
  const slotRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [fitState, setFitState] = useState<{ scale: number; twoCol: boolean }>({
    scale: 1,
    twoCol: false,
  });

  useEffect(() => {
    if (!compact) return;

    const slotEl = slotRef.current;
    const contentEl = contentRef.current;
    if (!slotEl || !contentEl) return;

    const measure = () => {
      const slotW = slotEl.clientWidth;
      const slotH = slotEl.clientHeight;
      if (slotW <= 0 || slotH <= 0) return;

      const nextTwoCol = slotW >= 460 && slotH < 460;
      if (nextTwoCol !== fitState.twoCol) {
        setFitState((prev) =>
          prev.twoCol === nextTwoCol ? prev : { ...prev, twoCol: nextTwoCol },
        );
        return;
      }

      const contentW = contentEl.offsetWidth || contentEl.scrollWidth;
      const contentH = contentEl.offsetHeight || contentEl.scrollHeight;
      if (contentW <= 0 || contentH <= 0) return;

      // Reserve 6px vertical clearance so the float animation never clips
      const availW = slotW;
      const availH = Math.max(0, slotH - 6);
      const rawScale = Math.min(1, availW / contentW, availH / contentH);
      const nextScale = Math.max(0.35, Math.floor(rawScale * 1000) / 1000);

      setFitState((prev) =>
        Math.abs(prev.scale - nextScale) < 0.002
          ? prev
          : { ...prev, scale: nextScale },
      );
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(slotEl);
    ro.observe(contentEl);
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('orientationchange', measure, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, [compact, fitState.twoCol, events.length]);

  useEffect(() => {
    const collection = contentRef.current;
    const section = collection?.closest('section');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!collection || !section || motion.matches) return;

    const rolls = Array.from(collection.querySelectorAll('button'));
    if (rolls.length < 4) return;

    let reelWidth = 0;
    let startTimer = 0;
    const handleResize = () => {
      // Mobile browser controls can change viewport height during a swipe.
      if (collection.clientWidth !== reelWidth) stop();
    };
    const reset = () => {
      for (const roll of rolls) {
        roll.style.removeProperty('transform');
        roll.style.removeProperty('opacity');
      }
      collection.removeAttribute('data-spinning');
      window.removeEventListener('resize', handleResize);
    };
    const timeline = gsap.timeline({ paused: true, onComplete: reset });
    const stop = () => {
      window.clearTimeout(startTimer);
      observer.disconnect();
      timeline.kill();
      reset();
    };

    const start = () => {
      observer.disconnect();
      collection.setAttribute('data-spinning', '');
      reelWidth = collection.clientWidth;
      window.addEventListener('resize', handleResize);

      // Alternating scrolls form two reels in both zigzag and landscape layouts.
      for (const column of [0, 1]) {
        const reel = rolls.filter((_, index) => index % 2 === column);
        const pitch = reel[1].offsetTop - reel[0].offsetTop;
        const wrap = gsap.utils.wrap(-0.5, reel.length - 0.5);
        const clamp = gsap.utils.clamp(0, reel.length - 1);
        const spin = { rows: 0 };
        timeline.to(spin, {
          rows: reel.length * 2,
          duration: (compact ? 1.35 : 1.65) + column * 0.2,
          ease: 'power1.inOut',
          onUpdate: () => {
            reel.forEach((roll, index) => {
              const row = wrap(index + spin.rows);
              const tilt = row - clamp(row);
              roll.style.transform = `translate3d(0, ${(row - index) * pitch}px, 0) rotateX(${tilt * 180}deg)`;
              roll.style.opacity = String(1 - Math.abs(tilt) * 2);
            });
          },
        }, 0);
      }
      timeline.play();
    };

    // The pinned mobile section is already intersecting while still invisible.
    const checkReveal = () => {
      window.clearTimeout(startTimer);
      if (Number(section.style.opacity) >= 0.9) {
        // Let the pinned section finish following the swipe before spinning.
        startTimer = window.setTimeout(start, 100);
      }
    };
    const observer = compact
      ? new MutationObserver(checkReveal)
      : new IntersectionObserver(([entry]) => {
          if (entry.intersectionRatio >= 0.3) start();
        }, { threshold: 0.3 });

    if (observer instanceof MutationObserver) {
      observer.observe(section, { attributes: true, attributeFilter: ['style'] });
      checkReveal();
    } else {
      observer.observe(collection);
    }

    collection.addEventListener('click', stop, true);
    collection.addEventListener('focusin', stop);
    motion.addEventListener('change', stop);
    return () => {
      stop();
      collection.removeEventListener('click', stop, true);
      collection.removeEventListener('focusin', stop);
      motion.removeEventListener('change', stop);
    };
  }, [compact, events.length]);

  const collectionNode = (
    <div
      ref={contentRef}
      className={
        compact
          ? fitState.twoCol
            ? 'relative z-10 w-full max-w-[540px] grid grid-cols-2 gap-x-4 gap-y-1.5 px-1 place-items-center'
            : 'relative z-10 w-full max-w-[min(96vw,460px)] flex flex-col gap-1.5 sm:gap-2 px-1'
          : 'relative z-10 w-full max-w-[min(94vw,560px)] flex flex-col gap-2 md:gap-2.5 px-1'
      }
      style={
        compact
          ? {
              transform: `scale(${fitState.scale})`,
              transformOrigin: 'center center',
            }
          : undefined
      }
    >
      {events.map((event, index) => (
        <EventScroll
          key={event.id}
          event={event}
          index={index}
          compact={compact}
          gridMode={compact && fitState.twoCol}
          isHiddenSlot={activeEventId === event.id}
          disabled={locked}
          onSelect={onSelect}
        />
      ))}
    </div>
  );

  if (!compact) return collectionNode;

  return (
    <div
      ref={slotRef}
      className="relative z-10 flex-1 min-h-0 w-full flex items-center justify-center"
    >
      {collectionNode}
    </div>
  );
}
