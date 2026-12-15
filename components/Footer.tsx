'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import GlimmerLoader from '@/components/GlimmerLoader';
import { CLUB_CREST_SRC, type ScrollChapterId } from '@/lib/scrollChoreography';

interface FooterProps {
  onJumpToChapter: (chapter: ScrollChapterId) => void;
}

const FOOTER_LINKS: { id: ScrollChapterId; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'who', label: 'Who Are We?' },
  { id: 'events', label: 'Events' },
  { id: 'members', label: 'Members' },
];

const CONTACT_LINK_CLASS =
  'inline-flex min-h-11 items-center rounded px-2 text-sm text-[#c7dddc] underline decoration-[#7fb3b0]/50 underline-offset-4 transition-colors hover:text-[#f5e6c4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7fb3b0]';

const MIST_PARTICLES = [
  { left: '8%', top: '26%', size: 2, dur: '13s', delay: '0s' },
  { left: '16%', top: '44%', size: 1.5, dur: '17s', delay: '2.1s' },
  { left: '24%', top: '32%', size: 2, dur: '15s', delay: '4.4s' },
  { left: '33%', top: '52%', size: 1.5, dur: '19s', delay: '1.2s' },
  { left: '41%', top: '28%', size: 2.5, dur: '14s', delay: '3.5s' },
  { left: '49%', top: '48%', size: 1.5, dur: '16s', delay: '0.7s' },
  { left: '56%', top: '34%', size: 2, dur: '18s', delay: '5.2s' },
  { left: '64%', top: '54%', size: 1.5, dur: '13s', delay: '2.8s' },
  { left: '72%', top: '30%', size: 2, dur: '16s', delay: '1.9s' },
  { left: '81%', top: '46%', size: 2.5, dur: '19s', delay: '4.1s' },
  { left: '88%', top: '36%', size: 1.5, dur: '14s', delay: '0.5s' },
  { left: '93%', top: '50%', size: 2, dur: '17s', delay: '3.2s' },
];

/**
 * Atmospheric Dark-Mark footer closing the Elysium scroll experience,
 * bridged seamlessly from the section above via layered volumetric Hogwarts mist.
 */
export default function Footer({ onJumpToChapter }: FooterProps) {
  const [bgLoaded, setBgLoaded] = useState(false);
  const bgImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const img = bgImgRef.current;
      if (img && img.complete && img.naturalWidth > 0) {
        setBgLoaded(true);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <footer
      aria-label="Site footer"
      className="relative z-20 w-full overflow-x-clip bg-transparent -mt-20 sm:-mt-28 pt-28 sm:pt-36 pb-10 sm:pb-12 px-4 sm:px-8"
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
          className="absolute -left-[18%] top-[8%] h-full w-[136%] animate-hogwarts-mist-a will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse 34% 46% at 16% 52%, rgba(16, 30, 27, 0.78) 0%, transparent 72%), radial-gradient(ellipse 38% 50% at 50% 48%, rgba(24, 44, 39, 0.66) 0%, transparent 74%), radial-gradient(ellipse 34% 46% at 84% 54%, rgba(14, 26, 24, 0.78) 0%, transparent 72%)',
            filter: 'blur(34px)',
          }}
        />
        {/* Mist Layer 2: Drifting muted grey-green wisps */}
        <div
          className="absolute -left-[18%] top-[16%] h-full w-[136%] animate-hogwarts-mist-b will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse 30% 42% at 28% 56%, rgba(30, 50, 44, 0.48) 0%, transparent 72%), radial-gradient(ellipse 36% 44% at 66% 50%, rgba(10, 20, 18, 0.84) 0%, transparent 74%), radial-gradient(ellipse 28% 40% at 92% 58%, rgba(26, 44, 39, 0.44) 0%, transparent 70%)',
            filter: 'blur(40px)',
          }}
        />
        {/* Mist Layer 3: Subtle downward-creeping night shadow */}
        <div
          className="absolute -left-[16%] top-[24%] h-full w-[132%] animate-hogwarts-mist-c will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse 42% 48% at 38% 58%, rgba(4, 10, 9, 0.86) 0%, transparent 74%), radial-gradient(ellipse 38% 46% at 74% 62%, rgba(20, 36, 32, 0.46) 0%, transparent 72%)',
            filter: 'blur(38px)',
          }}
        />

        {/* Restrained Antique-Gold Magical Particles drifting through the mist */}
        {MIST_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#d8b878]"
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              boxShadow: '0 0 4px rgba(203, 176, 106, 0.35)',
              animation: `mistGoldParticle ${p.dur} ease-in-out ${p.delay} infinite`,
            }}
          />
        ))}
      </div>

      {/* Feathered Dark Mark Backdrop Image (gradually emerges out of the mist with zero hard top edge) */}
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
        {!bgLoaded && <GlimmerLoader tone="emerald" className="opacity-70" />}
        <Image
          ref={bgImgRef}
          src="/assets/footer-dark-mark.png"
          alt=""
          fill
          loading="lazy"
          decoding="async"
          sizes="100vw"
          onLoad={() => setBgLoaded(true)}
          onError={() => setBgLoaded(true)}
          className={`object-cover object-center brightness-[0.82] contrast-[1.08] transition-opacity duration-500 ${
            bgLoaded ? 'opacity-55' : 'opacity-0'
          }`}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(8, 20, 18, 0.32) 0%, rgba(3, 9, 9, 0.82) 70%, rgba(2, 6, 6, 0.96) 100%)',
          }}
        />
      </div>

      {/* Foreground Content */}
      <div className="relative z-20 max-w-5xl mx-auto flex flex-col items-center text-center">
        <button
          type="button"
          onClick={() => onJumpToChapter('alohomora')}
          className="group inline-flex flex-col items-center gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7fb3b0] rounded-lg p-1"
          aria-label="Back to top of Elysium"
        >
          <Image
            src={CLUB_CREST_SRC}
            alt="Literary Club Crest"
            width={44}
            height={44}
            className="h-10 w-10 sm:h-11 sm:w-11 object-contain drop-shadow-[0_0_14px_rgba(127,179,176,0.35)] transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-[family-name:var(--font-elysium)] text-3xl sm:text-4xl tracking-[0.05em] text-[#eef6f5] drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
            ELYSIUM
          </span>
        </button>

        <p className="mt-1 font-[family-name:var(--font-manuscript)] text-[10px] sm:text-xs tracking-[0.28em] uppercase text-[#a7c8c6]/90">
          Literary Club &middot; CGU Odisha
        </p>

        {/* Quick Navigation */}
        <nav
          aria-label="Footer navigation"
          className="mt-6 sm:mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:gap-x-8"
        >
          {FOOTER_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onJumpToChapter(item.id)}
              className="min-h-[36px] px-2 font-[family-name:var(--font-manuscript)] text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#c7dddc] hover:text-[#f5e6c4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7fb3b0] rounded"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="pointer-events-auto mt-2 flex flex-wrap justify-center gap-x-5">
          <a
            href="https://www.instagram.com/cgu_literary_club/"
            target="_blank"
            rel="noopener noreferrer"
            className={CONTACT_LINK_CLASS}
          >
            Instagram
          </a>
          <a href="mailto:queries.literaryclub@gmail.com" className={CONTACT_LINK_CLASS}>
            Email
          </a>
        </div>

        <div
          aria-hidden="true"
          className="my-6 h-px w-48 sm:w-64 bg-gradient-to-r from-transparent via-[#7fb3b0]/35 to-transparent"
        />

        <p className="font-[family-name:var(--font-literary)] text-xs sm:text-sm italic text-[#9fb5b4]/85">
          &ldquo;Words are, in my not-so-humble opinion, our most inexhaustible source of magic.&rdquo;
        </p>

        <p className="mt-4 font-[family-name:var(--font-manuscript)] text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#7fa09e]/75">
          &copy; {new Date().getFullYear()} Literary Club &middot; CGU Odisha
        </p>
      </div>
    </footer>
  );
}
