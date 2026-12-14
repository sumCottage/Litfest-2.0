'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { createTimeline } from 'animejs';
import { ELYSIUM_EVENTS, type ElysiumEventItem } from '@/data/eventsData';
import ScrollCollection from '@/components/events/ScrollCollection';
import ScrollRoller from '@/components/events/ScrollRoller';
import UnrolledParchment from '@/components/events/UnrolledParchment';

export type ScrollInteractionState =
  | 'ALL_SCROLLS_CLOSED'
  | 'SCROLL_SELECTED'
  | 'SCROLL_MOVING_TO_FOREGROUND'
  | 'SCROLL_UNROLLING'
  | 'SCROLL_OPEN'
  | 'SCROLL_CLOSING';

interface EventsSectionProps {
  sectionRef: React.RefObject<HTMLDivElement | null>;
  onScrollModalChange?: (isOpenOrAnimating: boolean) => void;
  onMount?: () => void;
  flowMode?: boolean;
}

function getPaperSize() {
  const vh = window.innerHeight;
  if (window.innerWidth < 768) {
    return {
      width: Math.min(window.innerWidth * 0.94, vh < 500 ? 400 : 440),
      height: Math.min(vh * 0.68, Math.max(140, vh - 160), 580),
    };
  }
  return {
    width: Math.min(window.innerWidth * 0.9, vh < 500 ? 360 : 480),
    height: Math.min(vh * 0.56, Math.max(140, vh - 200), 460),
  };
}

export default function EventsSection({
  sectionRef,
  onScrollModalChange,
  onMount,
  flowMode = false,
}: EventsSectionProps) {
  const [interactionState, setInteractionState] =
    useState<ScrollInteractionState>('ALL_SCROLLS_CLOSED');
  const [activeEvent, setActiveEvent] = useState<ElysiumEventItem | null>(null);

  const sourceElRef = useRef<HTMLButtonElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const activeWrapRef = useRef<HTMLDivElement | null>(null);
  const parchmentRef = useRef<HTMLDivElement | null>(null);
  const closedFaceRef = useRef<HTMLDivElement | null>(null);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const topRollerGrainRef = useRef<HTMLDivElement | null>(null);
  const bottomRollerGrainRef = useRef<HTMLDivElement | null>(null);

  const isLocked = interactionState !== 'ALL_SCROLLS_CLOSED';

  // Keep the return slot stationary while the parchment itself scrolls.
  useLayoutEffect(() => {
    if (!isLocked || flowMode) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, [isLocked, flowMode]);

  useLayoutEffect(() => {
    onMount?.();
  }, [onMount]);

  // Crop the closed strip from a sheet with the same proportions as the dialog.
  useLayoutEffect(() => {
    const syncPaper = () => {
      const { width, height } = getPaperSize();
      sectionRef.current?.style.setProperty('--paper-aspect', `${width} / ${height}`);
    };
    syncPaper();
    window.addEventListener('resize', syncPaper);
    return () => window.removeEventListener('resize', syncPaper);
  }, [sectionRef]);

  const handleSelectScroll = useCallback(
    (event: ElysiumEventItem, el: HTMLButtonElement) => {
      if (interactionState !== 'ALL_SCROLLS_CLOSED') return;

      sourceElRef.current = el;
      setActiveEvent(event);
      setInteractionState('SCROLL_SELECTED');
      onScrollModalChange?.(true);
    },
    [interactionState, onScrollModalChange],
  );

  const closing = interactionState === 'SCROLL_CLOSING';
  const handleCloseScroll = useCallback(() => {
    if (interactionState === 'SCROLL_OPEN') setInteractionState('SCROLL_CLOSING');
  }, [interactionState]);

  // Measure the slot again on close in case the phone rotated while reading.
  useLayoutEffect(() => {
    if (!activeEvent) return;
    const source = sourceElRef.current;
    const wrap = activeWrapRef.current;
    const parchment = parchmentRef.current;
    const face = closedFaceRef.current;
    const details = detailsRef.current;
    const backdrop = backdropRef.current;
    const top = topRollerGrainRef.current;
    const bottom = bottomRollerGrainRef.current;

    const release = () => {
      setActiveEvent(null);
      setInteractionState('ALL_SCROLLS_CLOSED');
      onScrollModalChange?.(false);
    };
    if (!source || !wrap || !parchment || !face || !details || !backdrop || !top || !bottom) {
      release();
      return;
    }

    const rect = source.getBoundingClientRect();
    const strip = source.querySelector<HTMLElement>('[data-scroll-strip]');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const compact = vh < 500;
    const { width, height } = closing
      ? { width: parseFloat(wrap.style.width), height: parseFloat(parchment.style.height) }
      : getPaperSize();
    // Scale the whole scroll during travel so the paper and rollers move together.
    const scale = rect.width / width || 1;
    const folded = (strip?.getBoundingClientRect().height || 40) / scale;
    const x = rect.left + rect.width / 2 - vw / 2;
    const y = rect.top + rect.height / 2 - vh / 2;
    const centerY = compact ? 8 : 16;
    const travelStart = closing ? 660 : 0;
    const rollStart = closing ? 250 : 310;
    const rollDuration = closing ? 590 : 810;
    const inset = Math.max(0, (height - folded) / 2);
    const foldedMask = `inset(${inset}px 0px)`;
    const openMask = 'inset(0px 0px)';
    const range = (from: number, to: number) => closing ? [to, from] : [from, to];

    wrap.style.width = `${width}px`;
    // Reveal a fixed-size sheet from its center. Each roller follows a clip edge.
    parchment.style.height = `${height}px`;
    // Keep the label the same size and truncation as the original slot at handoff.
    if (strip) {
      const style = getComputedStyle(strip);
      const padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      face.style.width = `${strip.clientWidth - padding}px`;
      face.style.scale = String(width / source.offsetWidth);
    }
    const timeline = createTimeline({
      autoplay: false,
      onComplete: () => {
        if (closing) release();
        else setInteractionState('SCROLL_OPEN');
      },
    });

    timeline
      .add(backdrop, {
        opacity: range(0, 1),
        duration: closing ? 430 : 380,
        ease: 'inOutSine',
      }, closing ? 650 : 0)
      .add(wrap, {
        translateX: range(x, 0),
        translateY: range(y, centerY),
        scale: range(scale, 1),
        duration: closing ? 420 : 460,
        ease: 'inOutCubic',
      }, travelStart)
      .add(face, {
        opacity: range(1, 0),
        id: 'event-roll-label',
        duration: 290,
        ease: 'inOutSine',
      }, closing ? 660 : 210)
      .add(parchment, {
        id: 'parchment-reveal',
        clipPath: closing ? [openMask, foldedMask] : [foldedMask, openMask],
        duration: rollDuration,
        ease: 'inOutCubic',
      }, rollStart)
      .add(top, {
        id: 'parchment-top-edge',
        translateY: range(inset, 0),
        duration: rollDuration,
        ease: 'inOutCubic',
      }, rollStart)
      .add(bottom, {
        id: 'parchment-bottom-edge',
        translateY: range(-inset, 0),
        duration: rollDuration,
        ease: 'inOutCubic',
      }, rollStart)
      .add(details.querySelectorAll('[data-event-heading]'), {
        id: 'event-heading-fade',
        opacity: range(0, 1),
        translateY: range(6, 0),
        duration: closing ? 300 : 410,
        ease: 'inOutSine',
      }, closing ? 65 : 715)
      .add(details.querySelectorAll('[data-event-body]'), {
        id: 'event-body-fade',
        opacity: range(0, 1),
        translateY: range(10, 0),
        duration: closing ? 320 : 440,
        ease: 'inOutSine',
      }, closing ? 0 : 835);

    for (const roller of [top, bottom]) {
      const angle = (roller === top ? 28 : -28) * (closing ? -1 : 1);
      timeline.add(roller, {
        rotateX: [0, angle, 0],
        duration: rollDuration,
        ease: 'inOutSine',
      }, rollStart);
    }

    if (!closing) {
      timeline.call(() => setInteractionState('SCROLL_MOVING_TO_FOREGROUND'), 1);
      timeline.call(() => setInteractionState('SCROLL_UNROLLING'), rollStart);
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timeline.complete();
    } else {
      // Apply the slot geometry before the first paint, including delayed tracks.
      timeline.init().play();
    }
    return () => { timeline.cancel(); };
  }, [activeEvent, closing, onScrollModalChange]);

  // Escape key support when a scroll is open
  useEffect(() => {
    if (interactionState !== 'SCROLL_OPEN') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseScroll();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [interactionState, handleCloseScroll]);

  const archiveHeader = (
    <header
      className={`relative z-10 shrink-0 text-center ${
        flowMode ? 'mb-8 md:mb-10' : 'mb-1.5 sm:mb-3'
      }`}
    >
      <p className="font-[family-name:var(--font-manuscript)] text-[9px] sm:text-xs tracking-[0.26em] sm:tracking-[0.34em] uppercase text-[#a7c8c6] mb-0.5 sm:mb-1">
        THE ELYSIUM ARCHIVES
      </p>
      <h2
        id="events-archive-heading"
        className={`font-[family-name:var(--font-medieval)] ${
          flowMode
            ? 'text-[1.45rem] sm:text-[2.3rem] md:text-[2.7rem] tracking-[0.12em] sm:tracking-[0.14em]'
            : 'text-[clamp(1.02rem,4.7vw,1.85rem)] leading-[1.15] tracking-[0.07em] sm:tracking-[0.12em]'
        } uppercase text-[#f2e8dc] [text-shadow:0_4px_18px_rgba(0,0,0,0.95)] md:[text-shadow:none] md:drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]`}
      >
        EVENTS &amp; ENCHANTMENTS
      </h2>
      <p
        className={`font-[family-name:var(--font-literary)] italic text-[#cde0de]/85 ${
          flowMode
            ? 'mt-1 text-xs sm:text-base'
            : 'mt-0.5 text-[11px] sm:text-sm'
        }`}
      >
        &ldquo;Six scrolls. Six stories waiting to unfold.&rdquo;
      </p>
    </header>
  );

  const scrollsCollection = (
    <ScrollCollection
      events={ELYSIUM_EVENTS}
      activeEventId={activeEvent?.id ?? null}
      locked={isLocked}
      compact={!flowMode}
      onSelect={handleSelectScroll}
    />
  );

  return (
    <section
      id="event-info"
      ref={sectionRef}
      aria-labelledby="events-archive-heading"
      data-scroll-state={interactionState}
      className={
        flowMode
          ? 'relative z-20 flex flex-col items-center w-full min-h-[100svh] px-4 sm:px-6 lg:px-10 pt-32 md:pt-36 lg:pt-40 pb-28 md:pb-36 pointer-events-auto'
          : 'absolute inset-0 z-32 opacity-0 invisible pointer-events-none overflow-hidden'
      }
    >
      {flowMode ? (
        <>
          {archiveHeader}
          {scrollsCollection}
        </>
      ) : (
        <div className="w-full h-[100svh] max-h-full flex flex-col items-center justify-start px-2.5 sm:px-6 pt-[calc(env(safe-area-inset-top)+3.625rem)] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {archiveHeader}
          {scrollsCollection}
        </div>
      )}

      {/* The pinned archive can be translated and translucent mid-swipe.
          Keep the dialog and its viewport coordinates outside that layer. */}
      {typeof document !== 'undefined' && createPortal(
        <>
          {activeEvent && (
            <div
              ref={backdropRef}
              onClick={interactionState === 'SCROLL_OPEN' ? handleCloseScroll : undefined}
              aria-hidden="true"
              className="fixed inset-x-0 top-0 h-[100lvh] md:inset-0 md:h-auto z-40 opacity-0 touch-none"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 48%, rgba(6, 22, 20, 0.68) 0%, rgba(3, 9, 10, 0.82) 70%, rgba(2, 5, 6, 0.92) 100%)',
              }}
            />
          )}

          {/* Keep both rollers mounted so their images are ready before the first tap. */}
          <div
            ref={activeWrapRef}
            role={activeEvent ? 'dialog' : undefined}
            aria-modal={activeEvent ? true : undefined}
            aria-label={activeEvent ? `${activeEvent.title} parchment scroll` : undefined}
            className={`fixed left-1/2 top-1/2 -translate-1/2 z-50 flex-col items-center md:drop-shadow-[0_28px_56px_rgba(0,0,0,0.92)] ${activeEvent ? 'flex' : 'hidden'}`}
          >
            <ScrollRoller ref={topRollerGrainRef} position="top" />
            {activeEvent && (
              <UnrolledParchment
                event={activeEvent}
                parchmentRef={parchmentRef}
                closedFaceRef={closedFaceRef}
                detailsRef={detailsRef}
                compact={!flowMode}
                isOpen={interactionState === 'SCROLL_OPEN'}
                isClosing={interactionState === 'SCROLL_CLOSING'}
                onClose={handleCloseScroll}
              />
            )}
            <ScrollRoller ref={bottomRollerGrainRef} position="bottom" />
          </div>
        </>,
        document.body,
      )}
    </section>
  );
}
