'use client';

import React, { memo } from 'react';

interface ElysiumTitleProps {
  onRegisterLetter: (index: number, el: SVGGElement | null) => void;
}

/**
 * Hand-sculpted weathered silver-steel Harry Potter ("Harry P") style vector wordmark
 * for "Elysium", calibrated to the tall slender gothic proportions and chiseled
 * moonlight steel finish of the Literary Club castle mockup.
 *
 * Uses pure vector gradients & 3D iron extrusion (no expensive per-frame SVG feTurbulence
 * filters on animated groups) so mobile GPUs stay locked at 60fps during scroll emergence.
 */
const ELYSIUM_GLYPHS: {
  id: string;
  char: string;
  originX: number;
  originY: number;
  paths: string[];
  bevelHighlights: string[];
}[] = [
  {
    id: 'E',
    char: 'E',
    originX: 112,
    originY: 165,
    paths: [
      'M 42 44 L 186 40 L 170 64 L 154 56 L 100 58 L 98 148 L 150 145 L 164 134 L 154 168 L 142 160 L 97 162 L 98 256 L 158 252 L 190 238 L 176 276 L 48 274 L 34 256 L 62 260 L 72 246 L 73 72 L 60 56 L 34 68 Z',
    ],
    bevelHighlights: [
      'M 46 47 L 180 43 M 76 70 L 76 248 M 98 154 L 148 152 M 54 270 L 174 272',
    ],
  },
  {
    id: 'l',
    char: 'l',
    originX: 222,
    originY: 158,
    paths: [
      'M 224 38 L 240 58 L 234 236 L 254 268 L 228 254 L 210 238 L 211 70 L 196 58 Z',
    ],
    bevelHighlights: ['M 224 44 L 222 238'],
  },
  {
    id: 'y',
    char: 'y',
    originX: 320,
    originY: 192,
    paths: [
      'M 264 118 L 296 114 L 293 128 L 325 206 L 358 124 L 348 114 L 382 118 L 370 132 L 322 254 C 308 286 276 294 244 278 L 230 266 L 258 270 C 280 272 296 260 306 238 L 270 134 Z',
    ],
    bevelHighlights: ['M 274 124 L 318 228 M 368 126 L 316 254'],
  },
  {
    id: 's',
    char: 's',
    originX: 438,
    originY: 192,
    paths: [
      'M 474 124 L 462 146 L 442 130 L 418 144 L 420 162 L 478 212 L 476 244 L 434 270 L 394 244 L 406 224 L 428 246 L 454 234 L 452 216 L 396 168 L 400 134 L 442 112 Z',
    ],
    bevelHighlights: ['M 442 118 L 406 140 L 468 214 L 434 264'],
  },
  {
    id: 'i',
    char: 'i',
    originX: 525,
    originY: 185,
    paths: [
      'M 526 64 L 544 84 L 526 106 L 508 84 Z',
      'M 508 122 L 540 116 L 536 248 L 548 262 L 502 264 L 514 246 L 514 138 Z',
    ],
    bevelHighlights: ['M 526 68 L 540 84 M 524 124 L 524 254'],
  },
  {
    id: 'u',
    char: 'u',
    originX: 625,
    originY: 192,
    paths: [
      'M 568 122 L 600 118 L 596 136 L 597 224 L 622 242 L 648 218 L 648 136 L 638 122 L 674 118 L 670 136 L 671 248 L 684 262 L 648 264 L 648 240 L 616 266 L 576 240 L 575 138 Z',
    ],
    bevelHighlights: ['M 584 128 L 584 236 M 660 128 L 660 252'],
  },
  {
    id: 'm',
    char: 'm',
    originX: 790,
    originY: 192,
    paths: [
      'M 698 122 L 730 116 L 730 142 L 762 114 L 796 142 L 828 114 L 860 144 L 860 248 L 874 260 L 832 264 L 838 246 L 837 154 L 820 140 L 800 158 L 800 246 L 812 260 L 772 262 L 778 246 L 777 154 L 758 140 L 734 160 L 734 246 L 746 260 L 700 262 L 712 246 L 712 138 Z',
    ],
    bevelHighlights: [
      'M 720 126 L 720 250 M 788 148 L 788 250 M 848 148 L 848 250',
    ],
  },
];

const ElysiumTitle = memo(function ElysiumTitle({
  onRegisterLetter,
}: ElysiumTitleProps) {
  return (
    <div className="relative w-full max-w-[min(820px,92vw)] select-none">
      {/* Accessible semantic heading for screen readers & snapshots */}
      <h1 className="sr-only">Elysium — Literary Club</h1>

      <svg
        viewBox="0 0 912 325"
        className="w-full h-auto overflow-visible md:drop-shadow-[0_14px_26px_rgba(0,0,0,0.92)]"
        role="img"
        aria-label="Elysium"
      >
        <defs>
          {/* Weathered moonlight-forged steel multi-stop gradient (GPU-lightweight, zero filter churn) */}
          <linearGradient id="elysium-steel" x1="8%" y1="0%" x2="26%" y2="100%">
            <stop offset="0%" stopColor="#e2f0f2" />
            <stop offset="16%" stopColor="#a7bec1" />
            <stop offset="34%" stopColor="#6c8589" />
            <stop offset="52%" stopColor="#4f666a" />
            <stop offset="67%" stopColor="#a6c0c3" />
            <stop offset="82%" stopColor="#42595d" />
            <stop offset="100%" stopColor="#1f3033" />
          </linearGradient>

          {/* Crisp cold moonlight bevel rim */}
          <linearGradient id="elysium-rim" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#eef9fa" stopOpacity="0.92" />
            <stop offset="48%" stopColor="#8faeb1" stopOpacity="0.54" />
            <stop offset="100%" stopColor="#0f1c1e" stopOpacity="0.94" />
          </linearGradient>

          {/* Animated moonlight specular glint across the forged steel */}
          <linearGradient
            id="elysium-sheen-grad"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="50%" stopColor="#e9fbfc" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          <clipPath id="elysium-word-clip">
            {ELYSIUM_GLYPHS.flatMap((g) =>
              g.paths.map((d, idx) => <path key={`${g.id}-${idx}`} d={d} />),
            )}
          </clipPath>
        </defs>

        <g>
          {ELYSIUM_GLYPHS.map((glyph, index) => (
            <g
              key={glyph.id}
              ref={(el) => onRegisterLetter(index, el)}
              style={{
                transformOrigin: `${glyph.originX}px ${glyph.originY}px`,
              }}
            >
              {/* Deep forged dark-iron 3D extrusion */}
              {glyph.paths.map((d, pIdx) => (
                <path
                  key={`depth-${glyph.id}-${pIdx}`}
                  d={d}
                  transform="translate(3, 6)"
                  fill="#071012"
                  stroke="#030809"
                  strokeWidth="2.6"
                  strokeLinejoin="miter"
                />
              ))}

              {/* Main weathered forged-steel face */}
              {glyph.paths.map((d, pIdx) => (
                <path
                  key={`face-${glyph.id}-${pIdx}`}
                  d={d}
                  fill="url(#elysium-steel)"
                  stroke="url(#elysium-rim)"
                  strokeWidth="1.9"
                  strokeLinejoin="miter"
                />
              ))}

              {/* Chiseled center ridge specular lines */}
              {glyph.bevelHighlights.map((d, hIdx) => (
                <path
                  key={`bevel-${glyph.id}-${hIdx}`}
                  d={d}
                  fill="none"
                  stroke="rgba(232, 249, 250, 0.42)"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                />
              ))}
            </g>
          ))}
        </g>

        {/* Sweeping specular moonlight glint */}
        <g clipPath="url(#elysium-word-clip)" className="pointer-events-none">
          <rect
            x="0"
            y="20"
            width="210"
            height="300"
            fill="url(#elysium-sheen-grad)"
            className="animate-silver-sheen"
          />
        </g>
      </svg>
    </div>
  );
});

export default ElysiumTitle;
