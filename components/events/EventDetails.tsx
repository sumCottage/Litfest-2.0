'use client';

import { playCloseSound } from './playCloseSound';
import { useRef } from 'react';
import type { ElysiumEventItem } from '@/data/eventsData';

const registerButtonClass =
  'inline-flex cursor-pointer items-center justify-center gap-2 px-6 py-2 rounded-md border-2 border-[#4a2e14]/85 bg-gradient-to-b from-[#e8c68a] via-[#d9ae68] to-[#c49248] text-[#120a04] font-[family-name:var(--font-medieval)] font-bold text-sm sm:text-base tracking-[0.12em] uppercase shadow-[0_3px_10px_rgba(24,12,4,0.35),inset_0_1px_0_rgba(255,244,214,0.65)] hover:brightness-105 hover:scale-[1.03] active:scale-95 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4a3016]';

interface EventDetailsProps {
  event: ElysiumEventItem;
  detailsRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Dark-ink literary manuscript layout inside the unrolled parchment.
 */
export default function EventDetails({ event, detailsRef }: EventDetailsProps) {
  const chooser = useRef<HTMLDialogElement>(null);

  function openChooser() {
    const dialog = chooser.current;
    if (!dialog) return;
    dialog.showModal();

    // A modal sits above every page z-index. Put the cursor above it in the browser's top layer.
    const cursor = document.querySelector<HTMLElement>('.snitch-cursor');
    if (!cursor?.showPopover) return;
    cursor.popover = 'manual';
    cursor.showPopover();
    dialog.addEventListener('close', () => cursor.removeAttribute('popover'), { once: true });
  }

  return (
    <div
      ref={detailsRef}
      className="flex flex-col items-center text-center text-[#1f160d] [&>*]:opacity-0"
    >
      <div data-event-heading className="min-h-[3rem] sm:min-h-[3.5rem] flex items-center justify-center w-full mb-4 sm:mb-5">
        <h3 className="font-[family-name:var(--font-medieval)] text-[1.4rem] sm:text-[1.7rem] font-bold tracking-[0.04em] text-[#0e0703] leading-[1.2] text-center max-w-[22ch] drop-shadow-[0_1px_0_rgba(255,244,214,0.35)]">
          {event.title}
        </h3>
      </div>

      <p data-event-body className="font-[family-name:var(--font-literary)] text-[18px] sm:text-[21px] font-semibold leading-[1.56] text-[#0e0703] max-w-[36ch] mb-4 sm:mb-5">
        {event.description}
      </p>

      <dl data-event-body className="w-full max-w-[38ch] space-y-3 text-left font-[family-name:var(--font-literary)] text-[14.5px] sm:text-[16px]">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="font-[family-name:var(--font-medieval)] text-[11px] sm:text-[12px] tracking-[0.16em] uppercase text-[#1a0e05] font-bold shrink-0">
            Date
          </dt>
          <dd className="text-[#0e0703] font-semibold text-right italic">{event.date}</dd>
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <dt className="font-[family-name:var(--font-medieval)] text-[11px] sm:text-[12px] tracking-[0.16em] uppercase text-[#1a0e05] font-bold shrink-0">
            Time
          </dt>
          <dd className="text-[#0e0703] font-semibold text-right italic">{event.time}</dd>
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <dt className="font-[family-name:var(--font-medieval)] text-[11px] sm:text-[12px] tracking-[0.16em] uppercase text-[#1a0e05] font-bold shrink-0">
            Venue
          </dt>
          <dd className="text-[#0e0703] font-semibold text-right italic">{event.venue}</dd>
        </div>
      </dl>

      <div data-event-body className="mt-5 sm:mt-6">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={openChooser}
          className={registerButtonClass}
        >
          <span aria-hidden="true" className="text-[#4a2e14] text-xs">✦</span>
          <span>Register Now</span>
          <span aria-hidden="true" className="text-[#4a2e14] text-xs">✦</span>
        </button>
        <dialog
          ref={chooser}
          aria-labelledby="registration-heading"
          onKeyDown={(e) => {
            if (e.key === 'Escape') e.stopPropagation();
          }}
          className="m-auto w-[26rem] max-w-full border-0 bg-transparent bg-[url('/assets/webp/scroll-parchment.webp?v=2')] bg-size-[100%_100%] bg-no-repeat px-[min(5rem,19vw)] py-10 text-center text-[#241306] drop-shadow-2xl backdrop:bg-black/60"
        >
          <p className="font-[family-name:var(--font-literary)] text-lg">{event.title}</p>
          <h4 id="registration-heading" className="mb-5 font-[family-name:var(--font-medieval)] text-xl font-bold">
            Choose your college
          </h4>
          <div className="grid gap-3">
            <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer" className={registerButtonClass}>
              CGU
            </a>
            <a href={event.otherCollegeUrl} target="_blank" rel="noopener noreferrer" className={registerButtonClass}>
              Other College
            </a>
          </div>
          <button
            type="button"
            onClick={() => {
              playCloseSound();
              chooser.current?.close();
            }}
            className="mt-4 cursor-pointer px-4 py-2 underline underline-offset-4"
          >
            Back
          </button>
        </dialog>
      </div>
    </div>
  );
}
