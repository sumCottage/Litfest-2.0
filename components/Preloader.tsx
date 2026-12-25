'use client';

import { useEffect, useState } from 'react';
import {
  CASTLE_PIECES,
  CLUB_CREST_SRC,
  MEMBERS_DESK_SRC,
} from '@/lib/scrollChoreography';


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

export default function Preloader({ onReady }: { onReady: () => void }) {
  const [phase, setPhase] = useState<'loading' | 'ready' | 'fading'>('loading');

  useEffect(() => {
    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;
    let timeoutId = 0;
    let crestTimer = 0;

    const previousOverflow = document.body.style.overflow;
    let overflowRestored = false;
    const restoreOverflow = () => {
      if (overflowRestored) return;
      overflowRestored = true;
      document.body.style.overflow = previousOverflow;
    };

    document.body.style.overflow = 'hidden';

    const criticalAssets = [
      CLUB_CREST_SRC,
      ...CASTLE_PIECES.map(({ name }) => `/assets/castle/${name}.webp`),
      MEMBERS_DESK_SRC,
      ...SNITCH_ASSETS,
    ];

    const assetsReady = Promise.all(criticalAssets.map(preloadAndDecodeImage));
    const fontsReady = document.fonts
      ? Promise.allSettled([document.fonts.load('1em "Harry P"'), document.fonts.ready])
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

    const crestReady = new Promise<void>((resolve) => {
      crestTimer = window.setTimeout(resolve, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900);
    });
    const readinessPromise = Promise.all([assetsReady, fontsReady, crestReady]).then(() =>
      cancelled ? undefined : waitTwoFrames(),
    );

    const timeoutPromise = new Promise<void>((resolve) => {
      timeoutId = window.setTimeout(resolve, FALLBACK_TIMEOUT_MS);
    });

    Promise.race([readinessPromise, timeoutPromise]).then(() => {
      window.clearTimeout(timeoutId);
      if (cancelled) return;
      setPhase('ready');
    });

    return () => {
      cancelled = true;
      window.clearTimeout(crestTimer);
      window.clearTimeout(timeoutId);
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      restoreOverflow();
    };
  }, []);

  useEffect(() => {
    if (phase !== 'fading') return;
    const timer = window.setTimeout(onReady, FADE_DURATION_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [phase, onReady]);

  return (
    <>
      <LoadingCrest isFading={phase === 'fading'} ready={phase === 'ready'} />
      {phase === 'ready' && (
        <button
          type="button"
          onClick={() => setPhase('fading')}
          className="fixed z-[10000] left-1/2 top-[min(calc(50%+9.5rem),calc(100%-3.5rem))] -translate-x-1/2 h-12 cursor-pointer rounded-full border border-[#d4af5f] px-10 font-[family-name:var(--font-medieval)] text-lg uppercase tracking-[0.24em] text-[#ffedbd] hover:border-[#ffedbd] focus-visible:outline-[#ffedbd]"
        >
          Enter
        </button>
      )}
    </>
  );
}

export function LoadingCrest({ isFading = false, ready = false }: { isFading?: boolean; ready?: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!ready && !isFading}
      aria-label={ready ? 'Elysium ready' : 'Loading Elysium experience'}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center px-6 select-none transition-opacity duration-500 ease-out will-change-[opacity] ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgb(16, 46, 48) 0%, rgb(4, 13, 14) 68%, #040d0e 100%)',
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

      <p className="mt-5 font-[family-name:var(--font-medieval)] tracking-[0.28em] text-[#e6d6ae]">
        Literary Club
      </p>
    </div>
  );
}
