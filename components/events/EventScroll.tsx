'use client';

import type { ElysiumEventItem } from '@/data/eventsData';
import ScrollRoller from '@/components/events/ScrollRoller';

interface EventScrollProps {
  event: ElysiumEventItem;
  index: number;
  compact?: boolean;
  gridMode?: boolean;
  isHiddenSlot: boolean;
  isDimmed: boolean;
  disabled: boolean;
  onSelect: (event: ElysiumEventItem, el: HTMLButtonElement) => void;
}

/**
 * Compact closed parchment scroll in a zigzag archive composition.
 * Zigzag alignment is explicitly visible on both portrait mobile and desktop.
 */
export default function EventScroll({
  event,
  index,
  compact = false,
  gridMode = false,
  isHiddenSlot,
  isDimmed,
  disabled,
  onSelect,
}: EventScrollProps) {
  const isLeft = index % 2 === 0;
  const layoutClass = gridMode
    ? 'w-[min(42vw,224px)] justify-self-center'
    : compact
      ? `w-[min(66vw,224px)] ${
          isLeft ? 'self-start ml-[2%] sm:ml-[6%]' : 'self-end mr-[2%] sm:mr-[6%]'
        }`
      : `w-[min(64vw,280px)] md:w-[min(54vw,356px)] ${
          isLeft
            ? 'self-start ml-[6%] md:ml-[10%]'
            : 'self-end mr-[6%] md:mr-[10%]'
        }`;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => onSelect(event, e.currentTarget)}
      aria-label={`Open ${event.title} scroll (Chronicle ${event.number})`}
      className={`group relative text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8ec4c0] rounded-md transition-[opacity,transform] md:transition-[opacity,filter,transform] duration-500 ease-out [-webkit-tap-highlight-color:transparent] ${layoutClass} ${
        isHiddenSlot ? 'invisible pointer-events-none' : 'visible'
      } ${
        isDimmed
          ? 'opacity-30 md:brightness-50 md:contrast-85 pointer-events-none'
          : 'opacity-100 hover:-translate-y-1'
      }`}
      style={{
        animation:
          !isDimmed && !isHiddenSlot
            ? `scrollFloat ${4.6 + index * 0.45}s ease-in-out ${index * 0.35}s infinite alternate`
            : 'none',
      }}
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
          className={`relative w-[90%] flex items-center justify-center gap-1.5 sm:gap-2 ${
            compact
              ? 'h-[28px] px-[10%]'
              : 'h-[38px] md:h-[44px] px-[10%] md:px-[11%]'
          }`}
          style={{
            backgroundImage: "url('/assets/webp/scroll-parchment.webp?v=2')",
            backgroundSize: '100% 100%',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <div className="flex items-center justify-center gap-1 sm:gap-2 min-w-0">
            <span
              className={`font-[family-name:var(--font-medieval)] font-bold text-[#3b2612] shrink-0 ${
                compact
                  ? 'text-[8.5px] min-[375px]:text-[9px] tracking-[0.08em]'
                  : 'text-[11px] md:text-xs tracking-[0.12em] md:tracking-[0.14em]'
              }`}
            >
              {event.number}
            </span>
            <span
              className={`font-[family-name:var(--font-medieval)] font-bold text-[#120a04] truncate ${
                compact
                  ? 'text-[8.5px] min-[375px]:text-[9px] tracking-[0.02em]'
                  : 'text-[11.5px] md:text-[13px] tracking-[0.03em] md:tracking-[0.04em]'
              }`}
            >
              {event.title}
            </span>
          </div>
        </div>

        <ScrollRoller position="bottom" />
      </div>
    </button>
  );
}