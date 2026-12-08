'use client';

import { memo, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Film } from 'lucide-react';
import GlimmerLoader from '@/components/GlimmerLoader';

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
  const [frameLoaded, setFrameLoaded] = useState(false);
  const frameImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const img = frameImgRef.current;
      if (img && img.complete && img.naturalWidth > 0) {
        setFrameLoaded(true);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <section
      id="who-are-we"
      ref={containerRef}
      aria-labelledby="who-are-we-heading"
      className="absolute inset-0 z-32 flex items-center justify-center px-4 sm:px-6 pt-16 pb-6 opacity-0 invisible pointer-events-none overflow-hidden"
    >
      <div
        ref={cardRef}
        className="w-full max-w-[min(860px,94vw)] flex flex-col items-center justify-center text-center"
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

          {/* Glimmer loader while ornate emerald frame loads */}
          {!frameLoaded && (
            <GlimmerLoader tone="emerald" showSparkle className="z-15 rounded-xl" />
          )}

          {/* Supplied Ornate Emerald Frame (Transparent Outer PNG, 16:9) */}
          <Image
            ref={frameImgRef}
            src={WHO_VIDEO_FRAME_SRC}
            alt="Ornate emerald frame for Who Are We video"
            fill
            loading="eager"
            decoding="async"
            sizes="(max-width: 640px) 94vw, 620px"
            onLoad={() => setFrameLoaded(true)}
            onError={() => setFrameLoaded(true)}
            className={`object-fill pointer-events-none relative z-20 transition-opacity duration-300 ${
              frameLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        {/* BELOW FRAME: "Who Are We?" in Mystical Harry Potter Theme Font */}
        <h2
          id="who-are-we-heading"
          className="mt-1 sm:mt-2 font-[family-name:var(--font-medieval)] text-[1.65rem] sm:text-[2.35rem] tracking-[0.08em] text-[#eef6f5] [text-shadow:0_4px_18px_rgba(0,0,0,0.95)] md:[text-shadow:none] md:drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] select-none"
        >
          Who Are We?
        </h2>

        {/* Subtle Divider */}
        <div
          aria-hidden="true"
          className="mt-2.5 mb-3.5 sm:mt-3 sm:mb-4 h-px w-28 sm:w-36 bg-gradient-to-r from-transparent via-[#c9a460]/70 to-transparent"
        />

        {/* BELOW HEADING: Placeholder Lorem Ipsum same style & span as Welcome to Elysium */}
        <div
          ref={textRef}
          className="w-full max-w-[70ch] space-y-2.5 sm:space-y-3"
        >
          {WHO_ARE_WE_LINES.map((line, index) => (
            <p
              key={index}
              className="font-[family-name:var(--font-literary)] text-[14.5px] sm:text-[18.5px] leading-[1.58] text-[#d4e4e2]/92 [text-shadow:0_2px_10px_rgba(0,0,0,0.92)] md:[text-shadow:none] md:drop-shadow-[0_2px_10px_rgba(0,0,0,0.92)]"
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