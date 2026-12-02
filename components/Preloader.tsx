'use client';

import { useEffect, useState } from 'react';
import {
  CASTLE_ARTWORK_SRC,
  CLUB_CREST_SRC,
  EVENTS_STADIUM_SRC,
  computePortalFrameLayout,
} from '@/lib/scrollChoreography';

const ABOUT_CHAMBER_SRC = '/assets/webp/about-chamber-bg.webp';

const FALLBACK_TIMEOUT_MS = 4000;
const FADE_DURATION_FALLBACK_MS = 560;

const SNITCH_ASSETS = [
  '/assets/webp/snitch-orb.webp',
  '/assets/webp/snitch-wing-left.webp',
  '/assets/webp/snitch-wing-right.webp',
];

function preloadAndDecodeImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    const img = new window.Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';

    const decodeAndFinish = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(finish);
      } else {
        finish();
      }
    };

    img.onload = decodeAndFinish;
    img.onerror = finish;
    img.src = src;

    if (img.complete) {
      decodeAndFinish();
    }
  });
}

export default function Preloader() {
  const [phase, setPhase] = useState<'loading' | 'fading' | 'done'>('loading');

  useEffect(() => {
    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;
    let timeoutId = 0;

    const previousOverflow = document.body.style.overflow;
    let overflowRestored = false;
    const restoreOverflow = () => {
      if (overflowRestored) return;
      overflowRestored = true;
      document.body.style.overflow = previousOverflow;
    };

    document.body.style.overflow = 'hidden';

    const vw = Math.round(window.visualViewport?.width ?? window.innerWidth);
    const vh = Math.round(window.visualViewport?.height ?? window.innerHeight);
    const portalLayout = computePortalFrameLayout(vw, vh);

    const criticalAssets = [
      CLUB_CREST_SRC,
      portalLayout.imageSrc,
      CASTLE_ARTWORK_SRC,
      ABOUT_CHAMBER_SRC,
      EVENTS_STADIUM_SRC,
      ...SNITCH_ASSETS,
    ];

    const assetsReady = Promise.all(criticalAssets.map(preloadAndDecodeImage));
    const fontsReady = document.fonts?.ready
      ? document.fonts.ready.then(
          () => undefined,
          () => undefined,
        )
      : Promise.resolve();

    const waitTwoFrames = () =>
      new Promise<void>((resolve) => {
        raf1 = window.requestAnimationFrame(() => {
          if (cancelled) {
            resolve();
            return;
          }
          raf2 = window.requestAnimationFrame(() => resolve());
        });
      });

    const readinessPromise = Promise.all([assetsReady, fontsReady]).then(() =>
      cancelled ? undefined : waitTwoFrames(),
    );

    const timeoutPromise = new Promise<void>((resolve) => {
      timeoutId = window.setTimeout(resolve, FALLBACK_TIMEOUT_MS);
    });

    Promise.race([readinessPromise, timeoutPromise]).then(() => {
      window.clearTimeout(timeoutId);
      if (cancelled) return;
      restoreOverflow();
      setPhase((prev) => (prev === 'loading' ? 'fading' : prev));
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      restoreOverflow();
    };
  }, []);

  useEffect(() => {
    if (phase !== 'fading') return;
    const timer = window.setTimeout(() => {
      setPhase('done');
    }, FADE_DURATION_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === 'done') {
    return null;
  }

  const isFading = phase === 'fading';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!isFading}
      aria-label="Loading Elysium experience"
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && e.propertyName === 'opacity' && isFading) {
          setPhase('done');
        }
      }}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center px-6 select-none transition-opacity duration-500 ease-out will-change-[opacity] ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(16, 46, 48, 0.42) 0%, rgba(4, 13, 14, 0.98) 68%, #040d0e 100%)',
      }}
    >
      {/* Emblem stage: Literary Club crest + warm gold/emerald halo + arcane ring */}
      <div className="relative flex items-center justify-center w-44 h-44 sm:w-52 sm:h-52">
        <div
          aria-hidden="true"
          className="absolute inset-2 rounded-full animate-preloader-glow will-change-[transform,opacity]"
          style={{
            background:
              'radial-gradient(circle, rgba(212, 175, 95, 0.24) 0%, rgba(92, 168, 164, 0.1) 46%, transparent 72%)',
          }}
        />

        <svg
          viewBox="0 0 200 200"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full animate-preloader-spin will-change-transform opacity-70"
        >
          <circle
            cx="100"
            cy="100"
            r="92"
            fill="none"
            stroke="rgba(212, 175, 95, 0.22)"
            strokeWidth="1"
            strokeDasharray="6 8"
          />
          <path
            d="M 100 8 A 92 92 0 0 1 178 52"
            fill="none"
            stroke="rgba(232, 198, 120, 0.72)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M 100 192 A 92 92 0 0 1 22 148"
            fill="none"
            stroke="rgba(142, 196, 192, 0.52)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={CLUB_CREST_SRC}
          alt="Literary Club crest"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className="relative z-10 w-28 sm:w-32 h-auto object-contain drop-shadow-[0_0_22px_rgba(212,175,95,0.28)]"
        />
      </div>

      {/* Minimal Hogwarts-inspired dark/gold title & progress shimmer */}
      <div className="mt-5 flex flex-col items-center text-center">
        <p className="font-[family-name:var(--font-medieval)] text-lg sm:text-xl tracking-[0.26em] uppercase text-[#e6d6ae]">
          Elysium
        </p>
        <p className="mt-1.5 font-[family-name:var(--font-literary)] italic text-xs sm:text-sm tracking-[0.14em] text-[#9ec2c0]/85">
          Awakening the Archives...
        </p>
        <div
          aria-hidden="true"
          className="mt-4 h-[2px] w-36 sm:w-44 overflow-hidden rounded-full bg-[#122b2d]"
        >
          <div
            className="h-full w-1/2 rounded-full animate-preloader-shimmer will-change-transform"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(212, 175, 95, 0.85) 50%, transparent 100%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
