'use client';

import type { ElysiumEventItem } from '@/data/eventsData';

interface EventDetailsProps {
  event: ElysiumEventItem;
  detailsRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Dark-ink literary manuscript layout inside the unrolled parchment.
 * Strictly follows the 8-item hierarchy without modern cards or fake links.
 */
export default function EventDetails({ event, detailsRef }: EventDetailsProps) {
  return (
    <div
      ref={detailsRef}
      className="flex flex-col items-center text-center text-[#1f160d] opacity-0"
    >
      <span className="font-[family-name:var(--font-manuscript)] text-[10px] sm:text-[11px] tracking-[0.28em] uppercase text-[#5c4327] mb-1">
        Chronicle {event.number}
      </span>

      {/* 2. Event Name – Prominent Heading */}
      <h3 className="font-[family-name:var(--font-manuscript)] text-[1.35rem] sm:text-[1.75rem] font-semibold tracking-[0.1em] uppercase text-[#191109] leading-tight">
        {event.title}
      </h3>

      <div
        aria-hidden="true"
        className="my-2.5 sm:my-3 h-px w-28 bg-gradient-to-r from-transparent via-[#6f512e]/70 to-transparent"
      />

      {/* 3. Short Event Description (3 lines of Lorem Ipsum) */}
      <p className="font-[family-name:var(--font-literary)] text-[13.5px] sm:text-[15.5px] leading-[1.55] text-[#2a1d11] max-w-[38ch] mb-4">
        <span className="block">{event.description[0]}</span>
        <span className="block">{event.description[1]}</span>
        <span className="block">{event.description[2]}</span>
      </p>

      {/* 4–7. Date, Time, Venue, Rules & Participation */}
      <dl className="w-full max-w-[38ch] border-t border-[#7a5a34]/35 pt-3 space-y-2 text-left font-[family-name:var(--font-literary)] text-[13px] sm:text-[14.5px]">
        <div className="flex items-baseline justify-between gap-3 border-b border-[#7a5a34]/20 pb-1.5">
          <dt className="font-[family-name:var(--font-manuscript)] text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[#4d371e] shrink-0">
            Date
          </dt>
          <dd className="text-[#23180e] text-right italic">{event.date}</dd>
        </div>

        <div className="flex items-baseline justify-between gap-3 border-b border-[#7a5a34]/20 pb-1.5">
          <dt className="font-[family-name:var(--font-manuscript)] text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[#4d371e] shrink-0">
            Time
          </dt>
          <dd className="text-[#23180e] text-right italic">{event.time}</dd>
        </div>

        <div className="flex items-baseline justify-between gap-3 border-b border-[#7a5a34]/20 pb-1.5">
          <dt className="font-[family-name:var(--font-manuscript)] text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[#4d371e] shrink-0">
            Venue
          </dt>
          <dd className="text-[#23180e] text-right italic">{event.venue}</dd>
        </div>

        <div className="pt-0.5">
          <dt className="font-[family-name:var(--font-manuscript)] text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[#4d371e] mb-0.5">
            Rules &amp; Participation
          </dt>
          <dd className="text-[#23180e] italic leading-relaxed">
            {event.rules}
          </dd>
        </div>
      </dl>

      {/* 8. Registration Button (rendered only when configured) */}
      {event.registrationLabel && (
        <div className="mt-4">
          <button
            type="button"
            className="px-5 py-2 rounded-sm border border-[#19473f] bg-[#10362f] text-[#efe5cc] font-[family-name:var(--font-manuscript)] text-xs tracking-[0.18em] uppercase shadow-sm hover:bg-[#174b42] transition-colors cursor-pointer"
          >
            {event.registrationLabel}
          </button>
        </div>
      )}
    </div>
  );
}
