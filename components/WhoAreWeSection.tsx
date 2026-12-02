'use client';

import { memo } from 'react';
import Image from 'next/image';
import { Film } from 'lucide-react';

/**
 * Editable Lorem Ipsum placeholder copy for "Who Are We?".
 * Matches the Literary Club About Us tone and typography.
 */
export const WHO_ARE_WE_LINES: string[] = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
  'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
];

export const WHO_VIDEO_FRAME_SRC = '/assets/webp/who-video-frame.webp';

interface WhoAreWeSectionProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  cardRef: React.RefObject<HTMLDivElement | null>;
  textRef: React.RefObject<HTMLDivElement | null>;
}

const WhoAreWeSection = memo(function WhoAreWeSection({
  containerRef,
  cardRef,
  textRef,
}: WhoAreWeSectionProps) {
  return (
    <section
      id="who-are-we"
      ref={containerRef}
      aria-labelledby="who-are-we-heading"
      className="absolute inset-0 z-32 flex items-center justify-center px-4 sm:px-6 pt-16 pb-6 opacity-0 invisible pointer-events-none overflow-hidden"
    >
      <div
        ref={cardRef}
        className="w-full max-w-[min(660px,94vw)] flex flex-col items-center justify-center text-center"
      >
        {/* TOP: Ornate Emerald Gemstone & Foliage 16:9 Frame for Upcoming Video */}
        <div className="relative w-full max-w-[min(570px,92vw)] aspect-video flex items-center justify-center select-none md:drop-shadow-[0_24px_48px_rgba(0,0,0,0.92)]">
          {/* Subtle Turquoise Glow Behind Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 rounded-2xl opacity-65"
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(56, 189, 178, 0.22) 0%, rgba(20, 96, 92, 0.1) 52%, transparent 78%)',
            }}
          />

          {/* Inner Video Slot (swap this div's contents with <video> later) */}
          <div className="absolute left-[11.5%] right-[11.5%] top-[18%] bottom-[16%] rounded-xl overflow-hidden flex flex-col items-center justify-center gap-1.5 z-10 pointer-events-none">
            <Film
              className="h-7 w-7 sm:h-9 sm:w-9 text-[#9cd1cd]/80 md:drop-shadow-[0_0_12px_rgba(156,209,205,0.55)]"
              aria-hidden="true"
            />
            <span className="font-[family-name:var(--font-medieval)] text-[11px] sm:text-xs tracking-[0.22em] uppercase text-[#c7e6e4]/85 [text-shadow:0_2px_6px_rgba(0,0,0,0.9)] md:[text-shadow:none] md:drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              Chronicle Reel Coming Soon
            </span>
          </div>

          {/* Supplied Ornate Emerald Frame (Transparent Outer PNG, 16:9) */}
          <Image
            src={WHO_VIDEO_FRAME_SRC}
            alt="Ornate emerald frame for Who Are We video"
            fill
            loading="lazy"
            decoding="async"
            sizes="(max-width: 640px) 94vw, 620px"
            className="object-fill pointer-events-none relative z-20"
          />
        </div>

        {/* BELOW FRAME: "Who Are We?" in Mystical Harry Potter Theme Font */}
        <h2
          id="who-are-we-heading"
          className="mt-1 sm:mt-2 font-[family-name:var(--font-medieval)] text-[2.35rem] sm:text-[3.1rem] md:text-[3.6rem] tracking-[0.14em] text-[#e9f3f2] [text-shadow:0_4px_18px_rgba(0,0,0,0.95)] md:[text-shadow:none] md:drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] select-none"
        >
          Who Are We?
        </h2>

        {/* Subtle Divider */}
        <div
          aria-hidden="true"
          className="mt-1.5 mb-2 sm:mb-2.5 h-px w-28 sm:w-36 bg-gradient-to-r from-transparent via-[#8ec4c0]/75 to-transparent"
        />

        {/* BELOW HEADING: Placeholder Lorem Ipsum same style as About Us */}
        <div
          ref={textRef}
          className="max-w-[min(560px,92vw)] space-y-2.5 sm:space-y-3"
        >
          {WHO_ARE_WE_LINES.map((line, index) => (
            <p
              key={index}
              className="font-[family-name:var(--font-literary)] text-[15px] leading-[1.55] sm:text-[18px] sm:leading-[1.62] md:text-[19px] md:leading-[1.64] text-[#dceae9] [text-shadow:0_2px_8px_rgba(0,0,0,0.9)] md:[text-shadow:none] md:drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
            >
              {line}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
});

export default WhoAreWeSection;
