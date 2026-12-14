'use client';

import { forwardRef } from 'react';

interface ScrollRollerProps {
  position: 'top' | 'bottom';
}

const ScrollRoller = forwardRef<HTMLDivElement, ScrollRollerProps>(
  function ScrollRoller({ position }, ref) {
    const src =
      position === 'top'
        ? '/assets/webp/scroll-top-roller.webp?v=3'
        : '/assets/webp/scroll-bottom-roller.webp?v=3';
    const aspectClass =
      position === 'top' ? 'aspect-[712/131]' : 'aspect-[712/134]';

    return (
      <div
        className={`relative z-20 w-full select-none pointer-events-none [perspective:600px] ${
          position === 'top' ? '-mb-[4%]' : '-mt-[4%]'
        }`}
      >
        <div
          ref={ref}
          className={`relative w-full ${aspectClass}`}
        >
          {/* The dialog replaces the closed roll in the same paint. Reuse its artwork immediately. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt=""
            loading="eager"
            decoding="sync"
            className="absolute inset-0 h-full w-full object-contain"
          />
        </div>
      </div>
    );
  },
);

export default ScrollRoller;