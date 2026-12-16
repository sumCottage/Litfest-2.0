'use client';

import { memo, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { evaluateLetterEmergence } from '@/lib/scrollChoreography';

interface ElysiumTitleProps {
  tweenRef: React.RefObject<gsap.core.Tween | null>;
}

const ElysiumTitle = memo(function ElysiumTitle({ tweenRef }: ElysiumTitleProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const boltRef = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const title = titleRef.current;
    const bolt = boltRef.current;
    if (!title || !bolt) return;

    const letters = title.querySelectorAll<HTMLSpanElement>('[data-letter]');
    const glints = title.querySelectorAll<HTMLSpanElement>('.elysium-glint');
    const snap = gsap.parseEase('back.out(1.85)');
    const clock = { reveal: 0 };
    const render = () => {
      title.style.perspective = clock.reveal === 1 ? 'none' : '';
      // One fast strike and a longer afterglow, synced to the letters on replay.
      const elapsed = clock.reveal - 0.46;
      const flash = elapsed < 0
        ? Math.max(0, 1 + elapsed / 0.07)
        : Math.max(0, 1 - elapsed / 0.42) ** 2;
      bolt.style.opacity = String(flash);
      letters.forEach((el, index) => {
        const pose = evaluateLetterEmergence(clock.reveal, index, letters.length, snap);
        el.style.opacity = String(pose.opacity);
        el.style.transform = clock.reveal === 1 ? 'none' : `translate3d(${pose.translateX}em, ${pose.translateY}em, 0) rotateY(${pose.rotation}deg) scale(${pose.scale})`;
        const reflection = flash * Math.max(0, 1 - Math.abs(index - 2) / 3);
        glints[index].style.opacity = String(Math.max(pose.glint, reflection));
      });
    };

    render();
    const tween = gsap.to(clock, {
      id: 'elysium-title-reveal',
      reveal: 1,
      duration: 0.84,
      ease: 'none',
      paused: true,
      onUpdate: render,
    });
    tweenRef.current = tween;
    return () => {
      tween.kill();
      tweenRef.current = null;
    };
  }, [tweenRef]);

  return (
    <h1 ref={titleRef} className="elysium-title" aria-label="Elysium — Literary Club">
      {Array.from('ELYSIUM', (letter) => (
        <span key={letter} aria-hidden="true" data-letter={letter}>
          {letter}
          <span className="elysium-glint">{letter}</span>
        </span>
      ))}
      <svg ref={boltRef} className="elysium-bolt" aria-hidden="true" viewBox="0 0 420 320"
        fill="none" strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <path id="elysium-strike" d="M64 0 98 46 127 57 121 62 158 94 170 118 212 153 188 150 215 184 218 199 251 217 244 222 264 251 259 263 288 311" />
        </defs>
        <use href="#elysium-strike" stroke="#82edff" strokeWidth="14" opacity=".13" />
        <use href="#elysium-strike" stroke="#93ecff" strokeWidth="5" opacity=".42" />
        <path stroke="#c6f8ff" strokeWidth="1.2" d="M158 94 135 100 115 124 94 129 69 162 39 179 M115 124 107 151 89 176 M218 199 254 188 273 163 288 160 307 134 349 105 M273 163 309 157 326 166 365 149 M264 251 250 259 245 280 222 304" />
        <use href="#elysium-strike" stroke="#f1ffff" strokeWidth="2.6" />
      </svg>
    </h1>
  );
});

export default ElysiumTitle;
