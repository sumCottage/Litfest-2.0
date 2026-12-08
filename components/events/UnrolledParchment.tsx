'use client';

import type { ElysiumEventItem } from '@/data/eventsData';
import EventDetails from '@/components/events/EventDetails';
import ScrollCloseControl from '@/components/events/ScrollCloseControl';

interface UnrolledParchmentProps {
  event: ElysiumEventItem;
  parchmentRef: React.RefObject<HTMLDivElement | null>;
  closedFaceRef: React.RefObject<HTMLDivElement | null>;
  detailsRef: React.RefObject<HTMLDivElement | null>;
  isOpen: boolean;
  isClosing: boolean;
  onClose: () => void;
}

/**
 * Dimensional antique cracked parchment container between the top & bottom rollers,
 * using the exact parchment texture sliced from the supplied scroll artwork.
 */
export default function UnrolledParchment({
  event,
  parchmentRef,
  closedFaceRef,
  detailsRef,
  isOpen,
  isClosing,
  onClose,
}: UnrolledParchmentProps) {
  return (
    <div
      ref={parchmentRef}
      className="relative w-full overflow-hidden will-change-[height]"
      style={{
        height: '40px',
        backgroundImage: "url('/assets/webp/scroll-parchment.webp?v=2')",
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Subtle warm readability glaze in the center so dark ink stays crisp over cracks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[10%_14%] rounded-sm"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(242, 224, 186, 0.42) 0%, rgba(226, 200, 152, 0.18) 70%, transparent 100%)',
        }}
      />

      {/* Closed Scroll Label Strip (fades out as parchment starts unrolling) */}
      <div
        ref={closedFaceRef}
        className="absolute inset-0 flex items-center justify-center px-[16%] pointer-events-none"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-[family-name:var(--font-medieval)] text-[10.5px] sm:text-xs font-bold tracking-[0.14em] text-[#3b2612] shrink-0">
            {event.number}
          </span>
          <span className="font-[family-name:var(--font-medieval)] text-[11.5px] sm:text-[13.5px] font-bold tracking-[0.04em] text-[#120a04] truncate">
            {event.title}
          </span>
        </div>
      </div>

      {/* Pinned Close Control (stays accessible even when event details scroll) */}
      <div className="absolute top-3 right-[14%] sm:top-4 sm:right-[14%] z-30">
        <ScrollCloseControl
          visible={isOpen}
          disabled={isClosing}
          onClose={onClose}
        />
      </div>

      {/* Vertically Scrollable Event Content Area padded inside ragged parchment edges */}
      <div
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
        className={`relative z-20 h-full w-full px-[16%] sm:px-[16%] py-6 sm:py-8 overflow-y-auto overscroll-contain touch-pan-y no-scrollbar ${
          isOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <EventDetails event={event} detailsRef={detailsRef} />
      </div>
    </div>
  );
}