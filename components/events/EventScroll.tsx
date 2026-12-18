'use client';

import type { ElysiumEventItem } from '@/data/eventsData';
import ScrollRoller from '@/components/events/ScrollRoller';

interface EventScrollProps {
  event: ElysiumEventItem;
  compact?: boolean;
  isHiddenSlot: boolean;
  disabled: boolean;
  onSelect: (event: ElysiumEventItem, el: HTMLButtonElement) => void;
}

export function ScrollLabel({ event, compact }: Pick<EventScrollProps, 'event' | 'compact'>) {
  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2 min-w-0">
      <span
        className={`font-[family-name:var(--font-medieval)] font-bold text-[#3b2612] shrink-0 ${
          compact
            ? 'text-[11px] min-[375px]:text-xs tracking-[0.08em]'
            : 'text-[11px] md:text-xs tracking-[0.12em] md:tracking-[0.14em]'
        }`}
      >
        {event.number}
      </span>
      <span
        className={`font-[family-name:var(--font-medieval)] font-bold text-[#120a04] text-center leading-tight ${
          compact
            ? 'text-[11px] min-[375px]:text-xs tracking-[0.02em]'
            : 'text-[11.5px] md:text-[13px] tracking-[0.03em] md:tracking-[0.04em]'
        }`}
      >
        {event.title}
      </span>
    </div>
  );
}

export default function EventScroll({
  event,
  compact = false,
  isHiddenSlot,
  disabled,
  onSelect,
}: EventScrollProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => onSelect(event, e.currentTarget)}
      aria-label={`Open ${event.title} scroll (Chronicle ${event.number})`}
      className={`group relative text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8ec4c0] rounded-md disabled:pointer-events-none enabled:hover:-translate-y-1 transition-transform duration-200 ease-out [-webkit-tap-highlight-color:transparent] w-full ${isHiddenSlot ? 'invisible' : ''}`}
    >
      {/* Soft emerald hover aura */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(56, 189, 178, 0.22) 0%, transparent 72%)',
        }}
      />

      <div className="relative flex flex-col items-center">
        <ScrollRoller position="top" />

        {/* Compact Rolled Parchment Strip using the exact parchment texture */}
        <div
          data-scroll-strip
          className={`relative isolate w-full overflow-hidden flex items-center justify-center gap-1.5 sm:gap-2 ${
            compact
              ? 'h-[40px] px-[15%]'
              : 'h-[38px] md:h-[44px] px-[15%] md:px-[16%]'
          }`}
        >
          <div
            aria-hidden="true"
            className="event-paper absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2"
            style={{ aspectRatio: 'var(--paper-aspect, 1)' }}
          />
          <ScrollLabel event={event} compact={compact} />
        </div>

        <ScrollRoller position="bottom" />
      </div>
    </button>
  );
}
