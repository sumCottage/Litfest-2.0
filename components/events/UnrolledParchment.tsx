'use client';

import type { ElysiumEventItem } from '@/data/eventsData';
import { ScrollLabel } from '@/components/events/EventScroll';
import EventDetails from '@/components/events/EventDetails';
import ScrollCloseControl from '@/components/events/ScrollCloseControl';

interface UnrolledParchmentProps {
  event: ElysiumEventItem;
  parchmentRef: React.RefObject<HTMLDivElement | null>;
  closedFaceRef: React.RefObject<HTMLDivElement | null>;
  detailsRef: React.RefObject<HTMLDivElement | null>;
  compact: boolean;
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
  compact,
  isOpen,
  isClosing,
  onClose,
}: UnrolledParchmentProps) {
  return (
    <div
      ref={parchmentRef}
      className="event-paper relative w-full overflow-hidden"
    >
      {/* Closed Scroll Label Strip (fades out as parchment starts unrolling) */}
      <div
        ref={closedFaceRef}
        className="absolute left-1/2 top-1/2 -translate-1/2 flex items-center justify-center pointer-events-none"
      >
        <ScrollLabel event={event} compact={compact} />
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
