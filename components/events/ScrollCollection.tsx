'use client';

import { useEffect, useRef, useState } from 'react';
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

  const collectionNode = (
    <div
      ref={compact ? contentRef : undefined}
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
          isDimmed={Boolean(activeEventId && activeEventId !== event.id)}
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