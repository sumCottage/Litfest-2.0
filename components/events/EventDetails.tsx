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
      className="flex flex-col items-center text-center text-[#1f160d] [&>*]:opacity-0"
    >
      <span data-event-heading className="font-[family-name:var(--font-medieval)] text-[11px] sm:text-xs tracking-[0.26em] uppercase text-[#241509] font-bold mb-1.5">
        Chronicle {event.number}
      </span>

      {/* 2. Event Name – Uniform Dark Ornate Heading across all scrolls */}
      <div data-event-heading className="min-h-[3rem] sm:min-h-[3.5rem] flex items-center justify-center w-full">
        <h3 className="font-[family-name:var(--font-medieval)] text-[1.4rem] sm:text-[1.7rem] font-bold tracking-[0.04em] text-[#0e0703] leading-[1.2] text-center max-w-[22ch] drop-shadow-[0_1px_0_rgba(255,244,214,0.35)]">
          {event.title}
        </h3>
      </div>

      <div
        data-event-heading
        aria-hidden="true"
        className="my-2.5 sm:my-3.5 h-px w-36 bg-gradient-to-r from-transparent via-[#3d2610]/85 to-transparent"
      />

      {/* 3. Event Description – Larger (+2.5–3px) & Dark Ink */}
      <p data-event-body className="font-[family-name:var(--font-literary)] text-[18px] sm:text-[21px] font-semibold leading-[1.56] text-[#0e0703] max-w-[36ch] mb-4 sm:mb-5">
        {event.description.join(' ')}
      </p>

      {/* 4–7. Date, Time, Venue, Rules & Participation */}
      <dl data-event-body className="w-full max-w-[38ch] border-t border-[#4a3016]/55 pt-3 space-y-2.5 text-left font-[family-name:var(--font-literary)] text-[14.5px] sm:text-[16px]">
        <div className="flex items-baseline justify-between gap-3 border-b border-[#4a3016]/35 pb-2">
          <dt className="font-[family-name:var(--font-medieval)] text-[11px] sm:text-[12px] tracking-[0.16em] uppercase text-[#1a0e05] font-bold shrink-0">
            Date
          </dt>
          <dd className="text-[#0e0703] font-semibold text-right italic">{event.date}</dd>
        </div>

        <div className="flex items-baseline justify-between gap-3 border-b border-[#4a3016]/35 pb-2">
          <dt className="font-[family-name:var(--font-medieval)] text-[11px] sm:text-[12px] tracking-[0.16em] uppercase text-[#1a0e05] font-bold shrink-0">
            Time
          </dt>
          <dd className="text-[#0e0703] font-semibold text-right italic">{event.time}</dd>
        </div>

        <div className="flex items-baseline justify-between gap-3 border-b border-[#4a3016]/35 pb-2">
          <dt className="font-[family-name:var(--font-medieval)] text-[11px] sm:text-[12px] tracking-[0.16em] uppercase text-[#1a0e05] font-bold shrink-0">
            Venue
          </dt>
          <dd className="text-[#0e0703] font-semibold text-right italic">{event.venue}</dd>
        </div>

        <div className="pt-0.5">
          <dt className="font-[family-name:var(--font-medieval)] text-[11px] sm:text-[12px] tracking-[0.16em] uppercase text-[#1a0e05] font-bold mb-0.5">
            Rules &amp; Participation
          </dt>
          <dd className="text-[#0e0703] font-semibold italic leading-relaxed">
            {event.rules}
          </dd>
        </div>
      </dl>

      {/* 8. Register Button below Rules & Participation in the same medieval font */}
      <div data-event-body className="mt-5 sm:mt-6">
        {event.registrationUrl ? (
          <a
            href={event.registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Register for ${event.title}`}
            className="inline-flex items-center gap-2 px-6 py-2 rounded-md border-2 border-[#4a2e14]/85 bg-gradient-to-b from-[#e8c68a] via-[#d9ae68] to-[#c49248] text-[#120a04] font-[family-name:var(--font-medieval)] font-bold text-sm sm:text-base tracking-[0.12em] uppercase shadow-[0_3px_10px_rgba(24,12,4,0.35),inset_0_1px_0_rgba(255,244,214,0.65)] hover:brightness-105 hover:scale-[1.03] active:scale-95 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4a3016]"
          >
            <span aria-hidden="true" className="text-[#4a2e14] text-xs">✦</span>
            <span>Register</span>
            <span aria-hidden="true" className="text-[#4a2e14] text-xs">✦</span>
          </a>
        ) : (
          <button
            type="button"
            aria-label={`Register for ${event.title}`}
            className="inline-flex items-center gap-2 px-6 py-2 rounded-md border-2 border-[#4a2e14]/85 bg-gradient-to-b from-[#e8c68a] via-[#d9ae68] to-[#c49248] text-[#120a04] font-[family-name:var(--font-medieval)] font-bold text-sm sm:text-base tracking-[0.12em] uppercase shadow-[0_3px_10px_rgba(24,12,4,0.35),inset_0_1px_0_rgba(255,244,214,0.65)] hover:brightness-105 hover:scale-[1.03] active:scale-95 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4a3016] [-webkit-tap-highlight-color:transparent]"
          >
            <span aria-hidden="true" className="text-[#4a2e14] text-xs">✦</span>
            <span>Register</span>
            <span aria-hidden="true" className="text-[#4a2e14] text-xs">✦</span>
          </button>
        )}
      </div>
    </div>
  );
}