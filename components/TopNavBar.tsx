'use client';

import { memo } from 'react';
import Image from 'next/image';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { CLUB_CREST_SRC, type ScrollChapterId } from '@/lib/scrollChoreography';

interface TopNavBarProps {
  activeChapter: ScrollChapterId;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onReplayIntro: () => void;
  onJumpToChapter: (chapter: ScrollChapterId) => void;
}

const NAV_CHAPTERS: { id: ScrollChapterId; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'who', label: 'Who Are We?' },
  { id: 'events', label: 'Events' },
];

const TopNavBar = memo(function TopNavBar({
  activeChapter,
  soundEnabled,
  onToggleSound,
  onReplayIntro,
  onJumpToChapter,
}: TopNavBarProps) {
  return (
    <header
      className="fixed inset-x-0 top-0 z-40 isolate transform-gpu min-h-14 pt-[env(safe-area-inset-top)] px-3 sm:px-8 flex items-center justify-between gap-2 sm:gap-8"
      style={{
        background:
          'linear-gradient(to bottom, rgba(4, 13, 14, 0.88) 0%, rgba(4, 13, 14, 0.44) 68%, rgba(4, 13, 14, 0) 100%)',
      }}
    >
      {/* Zone 1: Single-line Brand Wordmark */}
      <button
        type="button"
        onClick={() => onJumpToChapter('alohomora')}
        className="flex items-center gap-2 min-h-[44px] text-left text-[#e6f0ef] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7fb3b0] rounded whitespace-nowrap shrink-0 cursor-pointer"
        aria-label="Return to Literary Club top"
      >
        <Image
          src={CLUB_CREST_SRC}
          alt="Literary Club crest"
          width={28}
          height={25}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-6 w-auto object-contain shrink-0"
        />
        <span className="font-[family-name:var(--font-medieval)] text-sm sm:text-lg tracking-wider whitespace-nowrap shrink-0">
          Literary Club
        </span>
      </button>

      {/* Zone 2: Clean Typography Chapter Navigation (Desktop) */}
      <nav
        aria-label="Story chapters"
        className="hidden md:flex items-center gap-7"
      >
        {NAV_CHAPTERS.map((item) => {
          const isActive = activeChapter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onJumpToChapter(item.id)}
              className={`relative min-h-[44px] px-1 font-[family-name:var(--font-medieval)] text-sm tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7fb3b0] rounded ${
                isActive
                  ? 'text-[#edf7f6]'
                  : 'text-[#8ea9a8] hover:text-[#d2e4e3]'
              }`}
              aria-current={isActive ? 'step' : undefined}
            >
              {item.label}
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-2 h-px transition-opacity duration-200 ${
                  isActive ? 'bg-[#94c0bd] opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Primary Action & Quiet Audio/Intro Controls */}
      <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute storm ambience' : 'Enable storm ambience'}
          aria-pressed={soundEnabled}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[40px] sm:min-w-[44px] px-1.5 sm:px-2.5 text-xs sm:text-sm font-[family-name:var(--font-medieval)] tracking-wide text-[#b7cfce] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7fb3b0] rounded whitespace-nowrap shrink-0 cursor-pointer"
        >
          {soundEnabled ? (
            <Volume2 className="h-4 w-4 text-[#9cd1cd]" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4 text-[#7d9998]" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">
            {soundEnabled ? 'Sound On' : 'Sound'}
          </span>
        </button>

        <button
          type="button"
          onClick={onReplayIntro}
          aria-label="Replay intro animation"
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[40px] sm:min-w-[44px] px-1.5 sm:px-2.5 text-xs sm:text-sm font-[family-name:var(--font-medieval)] tracking-wide text-[#b7cfce] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7fb3b0] rounded whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Replay</span>
        </button>
      </div>
    </header>
  );
});

export default TopNavBar;
