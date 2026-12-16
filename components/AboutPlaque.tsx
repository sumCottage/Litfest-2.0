'use client';

import { Fragment, memo, useEffect, useState } from 'react';
import { Hourglass } from 'lucide-react';

interface AboutPlaqueProps {
  clockActive: boolean;
}

const PROPHECY_TARGET_ISO = '2027-01-15T10:00:00+05:30';

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function computeCountdownParts(targetMs: number): CountdownParts {
  const diff = Math.max(0, targetMs - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  return {
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
  };
}

function Countdown({ active }: { active: boolean }) {
  const [countdown, setCountdown] = useState<CountdownParts>({
    days: '--',
    hours: '--',
    minutes: '--',
    seconds: '--',
  });

  useEffect(() => {
    if (!active) return;
    const targetMs = new Date(PROPHECY_TARGET_ISO).getTime();
    const update = () => setCountdown(computeCountdownParts(targetMs));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [active]);

  const units: { label: string; value: string }[] = [
    { label: 'DAYS', value: countdown.days },
    { label: 'HOURS', value: countdown.hours },
    { label: 'MINUTES', value: countdown.minutes },
    { label: 'SECONDS', value: countdown.seconds },
  ];

  return (
    <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-center">
      {units.map((unit, idx) => (
        <Fragment key={unit.label}>
          <div className="flex flex-col items-center justify-center py-1">
            <span className="font-[family-name:var(--font-literary)] text-[1.85rem] sm:text-[3rem] font-medium leading-none tracking-[0.04em] text-[#ecd7a4] tabular-nums text-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              {unit.value}
            </span>
            <span className="mt-1.5 sm:mt-2 font-[family-name:var(--font-manuscript)] text-[8px] sm:text-[10.5px] tracking-[0.26em] uppercase text-[#a7c8c6]/85">
              {unit.label}
            </span>
          </div>

          {idx < units.length - 1 && (
            <div
              aria-hidden="true"
              className="flex flex-col items-center justify-center h-12 sm:h-16 px-1 sm:px-3"
            >
              <span className="w-px flex-1 bg-gradient-to-b from-transparent via-[#c9a460]/40 to-[#c9a460]/40" />
              <span className="my-1 text-[8px] sm:text-[9px] text-[#c9a460]/80 leading-none">
                &#9670;
              </span>
              <span className="w-px flex-1 bg-gradient-to-t from-transparent via-[#c9a460]/40 to-[#c9a460]/40" />
            </div>
          )}
        </Fragment>
      ))}
    </div>
  );
}

const AboutPlaque = memo(function AboutPlaque({
  clockActive,
}: AboutPlaqueProps) {
  return (
    <section
      aria-label="Elysium countdown"
      className="relative flex flex-col items-center justify-center w-full max-w-[min(860px,94vw)] mx-auto text-center"
    >
      {/* Prophecy Eyebrow */}
      <div className="w-full max-w-[540px] flex items-center justify-center gap-3 sm:gap-4 mb-3 sm:mb-4">
        <span
          aria-hidden="true"
          className="h-px flex-1 bg-gradient-to-r from-transparent to-[#c9a460]/65"
        />
        <span className="inline-flex items-center gap-2 font-[family-name:var(--font-manuscript)] text-[10px] sm:text-xs tracking-[0.28em] uppercase text-[#e2c685] text-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          <Hourglass className="h-3.5 w-3.5 text-[#c9a460]" aria-hidden="true" />
          <span>The Prophecy Has Begun</span>
        </span>
        <span
          aria-hidden="true"
          className="h-px flex-1 bg-gradient-to-l from-transparent to-[#c9a460]/65"
        />
      </div>

      {/* Double-Bordered Dark Emerald Countdown Frame */}
      <div className="w-full max-w-[700px] rounded-sm border border-[#7fb3b0]/35 bg-[#041011]/82 p-1.5 shadow-[0_22px_54px_rgba(0,0,0,0.88)]">
        <div className="relative border border-[#c9a460]/30 px-3 sm:px-8 py-4 sm:py-6">
          {/* Subtle Corner Runes */}
          <span aria-hidden="true" className="absolute top-1.5 left-2 text-[9px] text-[#c9a460]/45 select-none">ᛟ</span>
          <span aria-hidden="true" className="absolute top-1.5 right-2 text-[9px] text-[#c9a460]/45 select-none">ᚦ</span>
          <span aria-hidden="true" className="absolute bottom-1.5 left-2 text-[9px] text-[#c9a460]/45 select-none">ᚱ</span>
          <span aria-hidden="true" className="absolute bottom-1.5 right-2 text-[9px] text-[#c9a460]/45 select-none">ᛉ</span>

          <Countdown active={clockActive} />
        </div>
      </div>

      {/* Target Date Sub-caption */}
      <p className="mt-2.5 sm:mt-3 font-[family-name:var(--font-literary)] text-[11px] sm:text-xs italic tracking-[0.08em] text-[#9fb5b4]/85">
        15 January 2027 &middot; 10:00 AM IST
      </p>

    </section>
  );
});

export default AboutPlaque;
