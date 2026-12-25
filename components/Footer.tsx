'use client';

import { memo, useEffect, useRef } from 'react';
import { waapi } from 'animejs';
import { Github } from 'lucide-react';
import Image from 'next/image';
import styles from './Footer.module.css';
import { CLUB_CREST_SRC, type ScrollChapterId } from '@/lib/scrollChoreography';

interface FooterProps {
  onVisibilityChange: (visible: boolean) => void;
  onJumpToChapter: (chapter: ScrollChapterId) => void;
}

const FOOTER_LINKS: { id: ScrollChapterId; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'who', label: 'Who Are We?' },
  { id: 'events', label: 'Events' },
  { id: 'members', label: 'Members' },
  { id: 'diary', label: 'Contact' },
];

function Footer({ onJumpToChapter, onVisibilityChange }: FooterProps) {
  const footer = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = footer.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const far = waapi.animate(root.querySelectorAll('[data-snow="far"]'), {
      id: 'Footer distant snow',
      transform: ['translate(0px, 0px)', 'translate(11px, 120px)', 'translate(0px, 240px)'],
      duration: 6200, ease: 'linear', loop: true, autoplay: false,
    });
    const near = waapi.animate(root.querySelectorAll('[data-snow="near"]'), {
      id: 'Footer foreground snow',
      transform: ['translate(0px, 0px)', 'translate(-16px, 120px)', 'translate(0px, 240px)'],
      duration: 3800, ease: 'linear', loop: true, autoplay: false,
    });
    const bank = waapi.animate(root.querySelectorAll('[data-snowbank]'), {
      id: 'Footer snow accumulation',
      transform: ['scaleY(0.12)', 'scaleY(1)'],
      duration: 16000, ease: 'out(2)', autoplay: false,
    });
    const spell = waapi.animate(root.querySelectorAll('[data-credit-spell]'), {
      id: 'Cast light across the credits',
      transform: ['translateX(0%)', 'translateX(50%)', 'translateX(100%)', 'translateX(100%)'],
      opacity: [0, 1, 0, 0],
      duration: 4200, ease: 'linear', loop: true, autoplay: false,
    });
    let visible = false;
    const syncEffects = () => {
      for (const layer of [far, near, bank, spell]) {
        if (layer.completed) continue;
        if (visible && !motion.matches) layer.resume();
        else layer.pause();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncEffects();
      onVisibilityChange(visible);
    });
    observer.observe(root);
    motion.addEventListener('change', syncEffects);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', syncEffects);
      far.revert();
      near.revert();
      bank.revert();
      spell.revert();
    };
  }, [onVisibilityChange]);

  const envelope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: entry 20% entry 90%')) return;
    const observer = new IntersectionObserver(([entry]) => {
      entry.target.toggleAttribute('data-open', entry.intersectionRatio >= 0.4 || entry.boundingClientRect.top < 0);
    }, { threshold: 0.4 });
    observer.observe(envelope.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <footer
      ref={footer}
      aria-label="Site footer"
      className="relative z-20 w-full overflow-x-clip bg-transparent -mt-20 sm:-mt-28 pt-28 sm:pt-36"
    >
      {/* Layered Volumetric Grey-Green Mist Transition (overlaps bottom of previous section & drifts into footer) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 inset-x-0 h-56 sm:h-72 z-15 overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.85) 28%, rgba(0,0,0,0.92) 65%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.85) 28%, rgba(0,0,0,0.92) 65%, transparent 100%)',
        }}
      >
        {/* Mist Layer 1: Deep slate-emerald ground fog */}
        <div
          className="absolute -left-[18%] top-[8%] h-full w-[136%] animate-hogwarts-mist-a"
          style={{
            background:
              'radial-gradient(ellipse 34% 46% at 16% 52%, rgba(16, 30, 27, 0.78) 0%, transparent 72%), radial-gradient(ellipse 38% 50% at 50% 48%, rgba(24, 44, 39, 0.66) 0%, transparent 74%), radial-gradient(ellipse 34% 46% at 84% 54%, rgba(14, 26, 24, 0.78) 0%, transparent 72%)',
          }}
        />
        {/* Mist Layer 2: Drifting muted grey-green wisps */}
        <div
          className="absolute -left-[18%] top-[16%] h-full w-[136%] animate-hogwarts-mist-b"
          style={{
            background:
              'radial-gradient(ellipse 30% 42% at 28% 56%, rgba(30, 50, 44, 0.48) 0%, transparent 72%), radial-gradient(ellipse 36% 44% at 66% 50%, rgba(10, 20, 18, 0.84) 0%, transparent 74%), radial-gradient(ellipse 28% 40% at 92% 58%, rgba(26, 44, 39, 0.44) 0%, transparent 70%)',
          }}
        />
        {/* Mist Layer 3: Subtle downward-creeping night shadow */}
        <div
          className="absolute -left-[16%] top-[24%] h-full w-[132%] animate-hogwarts-mist-c"
          style={{
            background:
              'radial-gradient(ellipse 42% 48% at 38% 58%, rgba(4, 10, 9, 0.86) 0%, transparent 74%), radial-gradient(ellipse 38% 46% at 74% 62%, rgba(20, 36, 32, 0.46) 0%, transparent 72%)',
          }}
        />

      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.16) 10%, rgba(0,0,0,0.55) 24%, rgba(0,0,0,0.9) 40%, #000 54%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.16) 10%, rgba(0,0,0,0.55) 24%, rgba(0,0,0,0.9) 40%, #000 54%)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(8, 20, 18, 0.32) 0%, rgba(3, 9, 9, 0.82) 70%, rgba(2, 6, 6, 0.96) 100%)',
          }}
        />
      </div>

      <div className={styles.winter} aria-hidden="true">
        <div data-snow="far" />
        <div data-snow="near" />
        <svg data-snowbank="" viewBox="0 0 800 32" preserveAspectRatio="none">
          <path fill="#d5e8f3" d="M0 3 Q40 1 89 11 T201 12 Q245 6 301 15 T420 16 Q472 7 528 12 T653 9 Q700 1 743 7 T800 3 V32 H0Z" />
          <path fill="#fff" d="M0 5 Q35 5 91 13 T202 14 Q250 9 302 17 T421 18 Q470 10 527 14 T654 11 Q700 4 744 9 T800 5 V32 H0Z" />
          <path fill="#e8f4fa" d="M0 21 Q70 10 152 23 T352 26 Q430 15 525 23 T688 21 Q755 12 800 17 V32 H0Z" />
        </svg>
      </div>

      <div ref={envelope} className={styles.envelope}>
        <div className={styles.lining} aria-hidden="true" />
        <div className={styles.letter}>
          <button type="button" className={styles.brand} onClick={() => onJumpToChapter('elysium')}
            aria-label="Back to top of Elysium">
            <Image src={CLUB_CREST_SRC} alt="" width={56} height={56} />
            <span>ELYSIUM</span>
          </button>
          <p className={styles.signature}>Literary Club &middot; CGU Odisha</p>

          <nav aria-label="Footer navigation">
            {FOOTER_LINKS.map((item) => (
              <button key={item.id} type="button" onClick={() => onJumpToChapter(item.id)}>
                {item.label}
              </button>
            ))}
          </nav>
          <div className={styles.contact}>
            <a href="https://www.instagram.com/cgu_literary_club/" target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
            <span aria-hidden="true">✦</span>
            <a href="mailto:cguliteraryclub@gmail.com">Email</a>
          </div>
        </div>
        <div className={styles.pocket}>
          <p className={styles.quote}>
            Merry Christmas from Literary Club!<br />
            May your stockings be full of books and your stories full of magic.
          </p>
          <p className={styles.copyright}>
            &copy; {new Date().getFullYear()} Literary Club &middot; CGU Odisha
          </p>
          <p className={styles.credits}>
            Conjured by
            <span className={styles.builders}>
              <Github aria-hidden="true" size={22} strokeWidth={1.8} />
              <a href="https://github.com/aditijha509" target="_blank" rel="noopener noreferrer">aditijha509</a>
              <span>&amp;</span>
              <a href="https://github.com/sumcottage" target="_blank" rel="noopener noreferrer">sumcottage</a>
              <span data-credit-spell="" aria-hidden="true" />
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default memo(Footer);
