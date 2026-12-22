'use client';

import { createSpellParticles } from './SpellParticles';
import { createTimeline } from 'animejs';
import { memo, useLayoutEffect, useRef } from 'react';
import { CHAPTER_SCROLL_TARGETS } from '@/lib/scrollChoreography';

// One engraved tile is repeated in both directions from the viewport centre.
// Normalised path lengths let long borders and tiny details draw together.
function GildedTapestry({ definePattern = false }: { definePattern?: boolean }) {
  return (
    <>
    <svg className="absolute inset-0 h-full w-full" aria-hidden="true"
      fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {definePattern && <defs>
        <g id="folio-star">
          <path d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12Z" fill="currentColor" />
        </g>
        <g id="folio-ring">
          <circle r="76" fill="var(--gilded-green)" stroke="none" />
          <circle className="ink-border" r="76" pathLength="100" />
          <circle className="ink-border" r="72" pathLength="100" strokeWidth="2" />
          <circle className="ink-border" r="57" pathLength="100" />
          <circle r="65" strokeDasharray="1 5.38" strokeWidth="6" opacity=".65" />
          <path className="ink-detail" pathLength="100" d="M-53 0Q-51-40-13-51M53 0Q51 40 13 51M-47 24L-34 38M47-24L34-38" />
        </g>
        <g id="folio-book" className="ink-detail" strokeWidth="1.6">
          <path pathLength="100" d="M0 29Q-18 18-43 24V-19L-37-20V-26Q-14-27 0-17Q14-27 37-26V-20L43-19V24Q18 18 0 29ZM0-17V29M-37-20V17Q-14 14 0 26Q14 14 37 17V-20"/>
          <path pathLength="100" d="M-30-16Q-18-16-7-10M-30-8Q-18-8-7-2M-30 0Q-18 0-7 6M7-10Q18-16 30-16M7-2Q18-8 30-8M7 6Q18 0 30 0"/>
        </g>
        <g id="folio-owl" className="ink-detail" strokeWidth="1.45">
          <path pathLength="100" d="M-32-37Q-20-30 0-31Q20-30 32-37L26-22Q39-4 24 9Q33 32 0 44Q-33 32-24 9Q-39-4-26-22ZM-25 8Q-12 17 0 7Q12 17 25 8M-19 12Q-7 17-11 36M19 12Q7 17 11 36M-5-3L0 6L5-3M-24-24Q-4-22 0-8Q4-22 24-24"/>
          <circle cx="-14" cy="-10" r="10" pathLength="100" />
          <circle cx="14" cy="-10" r="10" pathLength="100" />
          <path pathLength="100" d="M-16-13V-7M16-13V-7M-6 17L0 22L6 17M-5 26L0 31L5 26" strokeWidth="3"/>
        </g>
        <g id="folio-quill" className="ink-detail" strokeWidth="1.5">
          <path pathLength="100" d="M-31 37Q-8-5 28-38M-21 19Q-22-20 34-42L30-17L20-9L29-12Q24 8 5 12L-2 17L9 15Q-5 26-21 19ZM-9 0L-5-18M0-10L5-26M10-20L14-31M-12 7L14 1M-3-4L19-11M8-16L24-23"/>
          <path pathLength="100" d="M-40 39H13Q31 39 25 29Q20 22 11 33Q5 42 36 36"/>
        </g>
        <g id="folio-flask" className="ink-detail" strokeWidth="1.5">
          <path pathLength="100" d="M-14-38H14V-31H-14ZM-9-31V-15C-49 5-33 39 0 39S49 5 9-15V-31M-27 9Q-14 0 0 9T27 9Q25 33 0 33T-27 9ZM-21-1L-14-8M-5-22H8"/>
          <circle cx="6" cy="-3" r="4" pathLength="100"/><circle cx="-8" cy="19" r="3" pathLength="100"/>
        </g>
        <pattern id="library-weave" x="50%" y="50%" width="512" height="512" patternUnits="userSpaceOnUse">
          <g className="ink-border" strokeWidth="1.15">
            <path pathLength="100" d="M0 256L256 0L512 256L256 512ZM0 0L74 74M182 182L222 222M290 222L330 182M438 74L512 0M0 512L74 438M182 330L222 290M290 290L330 330M438 438L512 512"/>
            <path pathLength="100" d="M0 268L244 512M268 512L512 268M0 244L244 0M268 0L512 244M0 22L64 86M86 64L22 0M490 0L426 64M448 86L512 22M0 490L64 426M86 448L22 512M490 512L426 448M448 426L512 490"/>
            <path pathLength="100" d="M0 104H48V48H104V0M408 0V48H464V104H512M0 408H48V464H104V512M408 512V464H464V408H512M256 174L284 228L338 256L284 284L256 338L228 284L174 256L228 228Z"/>
          </g>
          <use href="#folio-ring" x="128" y="128"/><use href="#folio-book" x="128" y="128"/>
          <use href="#folio-ring" x="384" y="128"/><use href="#folio-owl" x="384" y="128"/>
          <use href="#folio-ring" x="128" y="384"/><use href="#folio-flask" x="128" y="384"/>
          <use href="#folio-ring" x="384" y="384"/><use href="#folio-quill" x="384" y="384"/>
          <g className="ink-stars">
            <use href="#folio-star" transform="translate(256 256) scale(2.6)" />
            <use href="#folio-star" x="256" y="62"/><use href="#folio-star" x="256" y="450"/>
            <use href="#folio-star" x="62" y="256"/><use href="#folio-star" x="450" y="256"/>
            <circle cx="256" cy="256" r="40" strokeDasharray="1 4" strokeWidth="3"/>
            <path d="M20 256H110M402 256H492M256 20V110M256 402V492"/>
          </g>
        </pattern>
      </defs>}
      <rect width="100%" height="100%" fill="url(#library-weave)" stroke="none" />
    </svg>
    <svg className="absolute inset-0 h-full w-full" aria-hidden="true"
      fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <svg x="50%" y="50%" overflow="visible">
        <circle r="85" fill="var(--gilded-green)" stroke="none" />
        <g className="ink-border seal-trace">
          <circle r="83" pathLength="100" strokeWidth="2" />
          <circle r="71" pathLength="100" />
          <path pathLength="100" d="M0-68L13-29L44-44L29-13L68 0L29 13L44 44L13 29L0 68L-13 29L-44 44L-29 13L-68 0L-29-13L-44-44L-13-29Z"/>
        </g>
        <g className="ink-stars">
          <circle r="77" strokeDasharray="1 5.37" strokeWidth="4" />
          <use href="#folio-star" transform="scale(2.4)" />
          <circle r="32" strokeDasharray="1 3" />
        </g>
      </svg>
    </svg>
    </>
  );
}

interface IntroProps {
  onOpen: () => void;
  onCovered: (covered: boolean) => void;
  onTravel: (progress: number) => void;
  onFinish: () => void;
}

function IlluminatedIntro({ onOpen, onTravel, onFinish, onCovered }: IntroProps) {
  const root = useRef<HTMLDivElement>(null);
  const skip = () => {
    onTravel(CHAPTER_SCROLL_TARGETS.elysium);
    onFinish();
  };

  useLayoutEffect(() => {
    const scene = root.current;
    if (!scene) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || window.scrollY > 2) {
      onFinish();
      return;
    }
    const find = (selector: string) => scene.querySelectorAll(selector);
    const trace = find('circle.ink-border, .ink-border circle, .ink-border path');
    const camera = { progress: 0 };
    const dust = createSpellParticles(scene.querySelector('canvas')!);
    const spell = { phase: 0 };
    const opening = scene.querySelector<HTMLAudioElement>('#opening-effects')!;
    const prompt = scene.querySelector<HTMLButtonElement>('.weave-prompt')!;
    let opened = false;
    let progress = 0;
    let readyAt = Infinity;
    let lastWheel = -Infinity;
    let touchY = 0;
    let freshSwipe = false;

    const play = () => {
      if (!opened || !opening.paused || opening.ended) return;
      opening.currentTime = intro.currentTime / 1000;
      void opening.play().catch(() => {
        // Retry in sync on the next user gesture if autoplay was blocked.
      });
    };

    const engraving = createTimeline({ id: 'Engrave the cover', autoplay: false });
    engraving.add(find('.gilded-page > svg'), {
      id: 'Lift the ink', opacity: { from: 0, to: 1 }, duration: 480,
    }, 0);
    engraving.add(trace, {
      id: 'Trace the lattice', strokeDashoffset: { from: 100, to: 0 },
      duration: 1560, ease: 'inOutSine',
    }, 0);
    engraving.add(find('.ink-detail path, .ink-detail circle, path.ink-detail'), {
      id: 'Engrave the emblems', strokeDashoffset: { from: 100, to: 0 },
      duration: 1280, ease: 'out(2)',
    }, 440);
    engraving.add(find('.ink-stars, #folio-ring [stroke-dasharray]'), {
      id: 'Light the stars', opacity: { from: 0, to: 1 }, duration: 600,
    }, 820);
    engraving.add(find('.gilded-light'), {
      id: 'Gold rush', scale: { from: 0.08, to: 1.75 },
      opacity: [{ from: 0, to: 1, duration: 700 }, { to: 0, duration: 950 }],
      duration: 1650, ease: 'inOutSine',
    }, 420);
    engraving.init();

    const travel = () => onTravel(camera.progress);
    const intro = createTimeline({
      id: 'Illuminated prologue', autoplay: false, onComplete: onFinish,
    });
    intro.add(find('.gilded-top'), {
      id: 'Lift the upper cover', y: { from: '0%', to: '-50%' },
      duration: 590, ease: 'inOut(3)',
    }, 110);
    intro.add(find('.gilded-bottom'), {
      id: 'Lower the bottom cover', y: { from: '0%', to: '50%' },
      duration: 590, ease: 'inOut(3)',
    }, 110);
    intro.add(camera, {
      id: 'Enter the seal', progress: { from: 0, to: 0.30 },
      duration: 1900, ease: 'inOutSine', onUpdate: travel,
    }, 1790);
    intro.add(find('.prologue-credit'), {
      id: 'Gather starlight', onComplete: () => onCovered(true), opacity: { from: 0, to: 1 }, duration: 530, ease: 'inOutSine',
    }, 3120);
    intro.add(spell, {
      id: 'Cast the gold arc', phase: { from: 0, to: 1 },
      duration: 2690, ease: 'linear', onUpdate: () => dust?.draw(spell.phase),
    }, 3220);
    intro.add(find('.prologue-words'), {
      id: 'Inscribe the credit', opacity: { from: 0, to: 1 },
      y: { from: 14, to: 0 }, scale: { from: 0.82, to: 1 }, duration: 940, ease: 'out(3)',
    }, 3380);
    intro.add(find('.prologue-rule'), {
      id: 'Extend gold filaments', scaleX: { from: 0, to: 1 }, duration: 880, ease: 'out(3)',
    }, 3680);
    intro.add(find('.prologue-presents'), {
      id: 'Reveal presents', opacity: { from: 0, to: 1 },
      y: { from: 8, to: 0 }, duration: 650, ease: 'out(2)',
    }, 3860);
    intro.add(find('.prologue-credit'), {
      id: 'Pass into moonlight', onBegin: () => onCovered(false), opacity: { from: 1, to: 0 },
      duration: 820, ease: 'inOutSine',
    }, 5090);
    intro.add(camera, {
      id: 'Arrive at Elysium', progress: { from: 0.30, to: 0.5 },
      duration: 1770, ease: 'inOutSine', onUpdate: travel,
    }, 5190);
    intro.init();
    const advance = (amount: number, fresh: boolean) => {
      if (opened) return;
      if (progress === 1 && amount > 0) {
        if (!fresh || performance.now() < readyAt) return;
        opened = true;
        prompt.hidden = true;
        onOpen();
        onCovered(false);
        intro.play();
        play();
        return;
      }
      progress = Math.max(0, Math.min(1, progress + amount));
      engraving.seek(progress * engraving.duration);
      if (progress === 1) readyAt = performance.now() + 350;
      prompt.textContent = progress === 1 ? 'Scroll to open ↓' : 'Scroll to draw ↓';
    };
    const tap = () => advance(0.25, true);
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      const now = performance.now();
      const fresh = now - lastWheel > 180;
      lastWheel = now;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
      advance(event.deltaY * unit / 750, fresh);
    };
    const startSwipe = (event: TouchEvent) => {
      touchY = event.touches[0].clientY;
      freshSwipe = progress === 1;
    };
    const swipe = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      const y = event.touches[0].clientY;
      const delta = touchY - y;
      if (Math.abs(delta) < (freshSwipe ? 18 : 1)) return;
      touchY = y;
      advance(delta / (innerHeight * 0.6), freshSwipe);
      freshSwipe = false;
    };
    const key = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === 'Escape') return skipIntro();
      if (event.target instanceof HTMLButtonElement && event.key === ' ') return;
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) {
        event.preventDefault();
        const up = ['ArrowUp', 'PageUp', 'Home'].includes(event.key);
        advance(up ? -0.25 : 0.25, !event.repeat);
      }
    };
    function skipIntro() {
      onTravel(CHAPTER_SCROLL_TARGETS.elysium);
      onFinish();
    }

    prompt.addEventListener('click', tap);
    window.addEventListener('pointerdown', play);
    window.addEventListener('touchend', play);
    window.addEventListener('wheel', wheel, { passive: false, capture: true });
    scene.addEventListener('touchstart', startSwipe, { passive: true });
    scene.addEventListener('touchmove', swipe, { passive: true });
    window.addEventListener('keydown', key);
    motion.addEventListener('change', skipIntro);
    return () => {
      prompt.removeEventListener('click', tap);
      window.removeEventListener('pointerdown', play);
      window.removeEventListener('touchend', play);
      window.removeEventListener('wheel', wheel, true);
      scene.removeEventListener('touchstart', startSwipe);
      scene.removeEventListener('touchmove', swipe);
      window.removeEventListener('keydown', key);
      motion.removeEventListener('change', skipIntro);
      opening.pause();
      engraving.revert();
      intro.revert();
      dust?.dispose();
    };
  }, [onOpen, onFinish, onTravel, onCovered]);

  return (
    <div ref={root} className="fixed inset-0 z-[9500] overflow-hidden select-none" data-intro="illuminated" data-lenis-prevent style={{ touchAction: 'pinch-zoom' }}>
      <audio id="opening-effects" preload="auto" src="/intro-open.mp3" />
      {/* Clip matching full-size views so the seal splits exactly at its center. */}
      <div className="gilded-page gilded-top absolute inset-0" style={{ clipPath: 'inset(0 0 50% 0)' }}>
        <GildedTapestry definePattern />
        <div className="gilded-light" />
      </div>
      <div className="gilded-page gilded-bottom absolute inset-0" style={{ clipPath: 'inset(50% 0 0 0)' }}>
        <GildedTapestry />
        <div className="gilded-light" />
      </div>
      <div className="prologue-credit absolute inset-0 flex flex-col items-center justify-center opacity-0">
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="ember-gold">
              <stop stopColor="#fffdd6" />
              <stop offset=".14" stopColor="#ffdb82" />
              <stop offset="1" stopColor="#ff9510" stopOpacity="0" />
            </radialGradient>
          </defs>
          {Array.from({ length: 116 }, (_, i) => (
            <circle key={i} cx={(i * 379) % 1000} cy={(i * i * 11 + 17 * i) % 599}
              r={i % 7 === 0 ? 4.5 : 1.8} fill="url(#ember-gold)" opacity={0.33 + (i % 5) * 0.14} />
          ))}
        </svg>
        <p className="prologue-words">Literary Club</p>
        <div className="prologue-rule" />
        <p className="prologue-presents">presents</p>
        <canvas className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />
      </div>
      <button type="button" className="weave-prompt absolute left-1/2 -translate-x-1/2 bottom-20 sm:bottom-6 rounded-full border border-[#be9b5a80] bg-[#101e1b] px-6 py-3 whitespace-nowrap text-xs uppercase tracking-[0.2em] text-[#ffedbd]">
        Scroll to draw ↓
      </button>
      <button type="button" onClick={skip} className="absolute bottom-6 right-5 sm:right-10 px-4 py-3 text-sm tracking-widest text-[#ffedbd] hover:text-white focus-visible:outline-[#ffedbd]">
        Skip intro &nbsp;›
      </button>
    </div>
  );
}

export default memo(IlluminatedIntro);
