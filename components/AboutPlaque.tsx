'use client';

import { memo, useCallback, useRef } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';

interface AboutPlaqueProps {
  onBackToElysium?: () => void;
  onRegisterInkLine: (index: number, el: HTMLElement | null) => void;
  inkDividerRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Ornate Hogwarts-style arched gothic plaque forged in the Literary Club's
 * dark emerald & moonlit silver-verdigris theme:
 * - Sweeping arched top crown, 4 concave corner notches, subtle bottom ogee dip
 * - Double-beveled carved obsidian-emerald slate molding with moonlight highlight
 * - Brushed weathered silver-verdigris inner plate with 6 perfectly circular pewter rivets
 * - Sequential scroll-scrubbed magical ink-seep reveal across the About copy
 */
const OUTER_FRAME_PATH =
  'M 58 76 C 175 76, 224 14, 340 14 C 456 14, 505 76, 622 76 C 622 104, 646 122, 668 122 L 668 442 C 644 442, 622 462, 622 486 L 404 486 C 378 486, 356 496, 340 512 C 324 496, 302 486, 276 486 L 58 486 C 58 462, 36 442, 12 442 L 12 122 C 34 122, 58 104, 58 76 Z';

const INNER_BEVEL_PATH =
  'M 72 90 C 180 90, 232 30, 340 30 C 448 30, 500 90, 608 90 C 610 116, 632 134, 652 136 L 652 428 C 630 430, 610 448, 608 472 L 400 472 C 376 472, 356 482, 340 495 C 324 482, 304 472, 280 472 L 72 472 C 70 448, 50 430, 28 428 L 28 136 C 48 134, 70 116, 72 90 Z';

const VERDIGRIS_PLATE_PATH =
  'M 80 98 C 184 98, 236 39, 340 39 C 444 39, 496 98, 600 98 C 602 123, 623 141, 643 143 L 643 421 C 622 423, 602 441, 600 464 L 398 464 C 375 464, 355 473, 340 486 C 325 473, 305 464, 282 464 L 80 464 C 78 441, 58 423, 37 421 L 37 143 C 57 141, 78 123, 80 98 Z';

const EMERALD_RIVETS: { leftPct: string; topPct: string }[] = [
  { leftPct: '12.94%', topPct: '22.43%' },
  { leftPct: '87.06%', topPct: '22.43%' },
  { leftPct: '7.94%', topPct: '53.61%' },
  { leftPct: '92.06%', topPct: '53.61%' },
  { leftPct: '12.94%', topPct: '84.79%' },
  { leftPct: '87.06%', topPct: '84.79%' },
];

export const ABOUT_INK_LINES: {
  id: string;
  text: string;
  role: 'heading' | 'body';
  desktopOnly?: boolean;
}[] = [
  {
    id: 'heading',
    text: 'About Elysium',
    role: 'heading',
  },
  {
    id: 'line-1',
    text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    role: 'body',
  },
  {
    id: 'line-2',
    text: 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    role: 'body',
  },
  {
    id: 'line-3',
    text: 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
    role: 'body',
    desktopOnly: true,
  },
];

const AboutPlaque = memo(function AboutPlaque({
  onRegisterInkLine,
  inkDividerRef,
}: AboutPlaqueProps) {
  const sheenRef = useRef<SVGEllipseElement | null>(null);
  const isMobile = useIsMobile();

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'touch') return;
      const sheen = sheenRef.current;
      if (!sheen) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      sheen.setAttribute('cx', String(Math.round(340 + nx * 130)));
      sheen.setAttribute('cy', String(Math.round(132 + ny * 90)));
    },
    [],
  );

  const handlePointerLeave = useCallback(() => {
    if (sheenRef.current) {
      sheenRef.current.setAttribute('cx', '340');
      sheenRef.current.setAttribute('cy', '132');
    }
  }, []);

  return (
    <section
      aria-labelledby="about-plaque-heading"
      className="relative flex flex-col items-center justify-center w-full max-w-[min(650px,93vw)] mx-auto"
    >
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative w-full md:drop-shadow-[0_28px_56px_rgba(0,0,0,0.92)]"
      >
        {/* Isolated static gothic frame & rivets layer (rasterized once separately from animated ink lines) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ transform: 'translate3d(0, 0, 0)' }}
        >
          {/* Sculpted Gothic Emerald Slate Molding & Brushed Verdigris-Silver Plate */}
          <svg
            viewBox="0 0 680 526"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none select-none"
          >
            <defs>
              {/* Carved dark obsidian-emerald molding */}
              <linearGradient
                id="about-frame-emerald"
                x1="15%"
                y1="0%"
                x2="85%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#264b4b" />
                <stop offset="24%" stopColor="#163233" />
                <stop offset="58%" stopColor="#0d2021" />
                <stop offset="88%" stopColor="#183637" />
                <stop offset="100%" stopColor="#071213" />
              </linearGradient>

              {/* Recessed carved inner emerald bevel */}
              <linearGradient
                id="about-frame-inner"
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#356160" />
                <stop offset="35%" stopColor="#102526" />
                <stop offset="100%" stopColor="#061011" />
              </linearGradient>

              {/* Moonlit antique verdigris-silver plate lit from top-center */}
              <radialGradient
                id="about-verdigris-plate"
                cx="50%"
                cy="20%"
                r="82%"
                fx="50%"
                fy="10%"
              >
                <stop offset="0%" stopColor="#d2e4e1" />
                <stop offset="28%" stopColor="#adc7c4" />
                <stop offset="58%" stopColor="#85a6a4" />
                <stop offset="85%" stopColor="#618281" />
                <stop offset="100%" stopColor="#466364" />
              </radialGradient>

              {/* Moonlit emerald sheen clipped strictly inside the inner plate */}
              <radialGradient id="about-moon-sheen" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#e8fffd" stopOpacity="0.26" />
                <stop offset="48%" stopColor="#a7dbd7" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#a7dbd7" stopOpacity="0" />
              </radialGradient>

              <clipPath id="about-plate-clip">
                <path d={VERDIGRIS_PLATE_PATH} />
              </clipPath>

              {/* Subtle horizontal brushed weathered patina grain (desktop only) */}
              {!isMobile && (
                <filter
                  id="emerald-patina-grain"
                  x="0%"
                  y="0%"
                  width="100%"
                  height="100%"
                >
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.014 0.16"
                    numOctaves="2"
                    seed="23"
                    result="grain"
                  />
                  <feColorMatrix
                    type="matrix"
                    values="0 0 0 0 0.05
                            0 0 0 0 0.16
                            0 0 0 0 0.17
                            0 0 0 0.16 0"
                    in="grain"
                    result="tintedGrain"
                  />
                  <feComposite
                    in="tintedGrain"
                    in2="SourceAlpha"
                    operator="in"
                    result="clippedGrain"
                  />
                  <feBlend
                    in="SourceGraphic"
                    in2="clippedGrain"
                    mode="multiply"
                  />
                </filter>
              )}
            </defs>

            {/* Outer carved emerald slate body */}
            <path
              d={OUTER_FRAME_PATH}
              fill="url(#about-frame-emerald)"
              stroke="#040c0d"
              strokeWidth="3"
            />

            {/* Subtle top arch moonlight catchlight */}
            <path
              d={OUTER_FRAME_PATH}
              fill="none"
              stroke="rgba(164, 218, 214, 0.3)"
              strokeWidth="1.4"
              transform="translate(0, 1.5) scale(0.996)"
            />

            {/* Carved double-bevel inner molding */}
            <path
              d={INNER_BEVEL_PATH}
              fill="url(#about-frame-inner)"
              stroke="#050e0f"
              strokeWidth="2.5"
            />

            {/* Brushed antique silver-verdigris plate */}
            <path
              d={VERDIGRIS_PLATE_PATH}
              fill="url(#about-verdigris-plate)"
              className="about-plaque-grain"
              stroke="#0d2122"
              strokeWidth="2"
            />

            {/* Pointer-reactive moonlit emerald sheen strictly clipped to plate silhouette */}
            <g clipPath="url(#about-plate-clip)">
              <ellipse
                ref={sheenRef}
                cx="340"
                cy="132"
                rx="250"
                ry="165"
                fill="url(#about-moon-sheen)"
              />
            </g>

            {/* Recessed inner shadow rim along the plate edge */}
            <path
              d={VERDIGRIS_PLATE_PATH}
              fill="none"
              stroke="rgba(6, 22, 24, 0.44)"
              strokeWidth="6"
            />

            {/* Subtle engraved inner hairline border */}
            <path
              d={VERDIGRIS_PLATE_PATH}
              fill="none"
              stroke="rgba(16, 46, 48, 0.36)"
              strokeWidth="1.2"
              transform="translate(10.2, 7.9) scale(0.97)"
            />
          </svg>

          {/* 6 perfectly circular raised tarnished pewter-emerald rivets */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[5]"
          >
            {EMERALD_RIVETS.map((rivet, idx) => (
              <span
                key={idx}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full border border-[#142b2c] md:shadow-[1px_2px_3px_rgba(3,12,13,0.68)]"
                style={{
                  left: rivet.leftPct,
                  top: rivet.topPct,
                  background:
                    'radial-gradient(circle at 34% 30%, #e6f5f3 0%, #89a9a8 46%, #365455 84%, #102021 100%)',
                }}
              />
            ))}
          </div>
        </div>

        {/* Magical Ink-Seep About Copy safely contained within the emerald plate */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-11 sm:px-20 pt-20 pb-14 sm:pt-28 sm:pb-20 min-h-[340px] sm:min-h-[450px]">
          <h2
            id="about-plaque-heading"
            ref={(el) => onRegisterInkLine(0, el)}
            className="font-[family-name:var(--font-medieval)] text-2xl sm:text-3xl tracking-wide text-[#071516] [text-shadow:0_1px_0_rgba(220,242,240,0.45)] text-balance opacity-0"
          >
            {ABOUT_INK_LINES[0].text}
          </h2>

          {/* Quill-drawn ink rule that expands smoothly from center */}
          <div
            ref={inkDividerRef}
            aria-hidden="true"
            className="mt-3 mb-4 sm:mt-4 sm:mb-5 h-px w-28 sm:w-36 bg-gradient-to-r from-transparent via-[#0e2a2c]/75 to-transparent origin-center scale-x-0 opacity-0"
          />

          <div className="max-w-[42ch] space-y-3 font-[family-name:var(--font-literary)] text-[15px] sm:text-[20px] font-semibold leading-[1.52] text-[#081718] [text-shadow:0_1px_0_rgba(218,240,238,0.34)]">
            {ABOUT_INK_LINES.slice(1).map((item, idx) => (
              <p
                key={item.id}
                ref={(el) => onRegisterInkLine(idx + 1, el)}
                className={`${item.desktopOnly ? 'hidden sm:block ' : ''}opacity-0`}
              >
                {item.text}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});

export default AboutPlaque;
