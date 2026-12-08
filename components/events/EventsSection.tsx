'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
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
  flowMode?: boolean;
}

export default function EventsSection({
  sectionRef,
  onScrollModalChange,
  flowMode = false,
}: EventsSectionProps) {
  const [interactionState, setInteractionState] =
    useState<ScrollInteractionState>('ALL_SCROLLS_CLOSED');
  const [activeEvent, setActiveEvent] = useState<ElysiumEventItem | null>(null);

  const sourceElRef = useRef<HTMLButtonElement | null>(null);
  const sourceRectRef = useRef<DOMRect | null>(null);
  const closedHeightRef = useRef<number>(40);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const activeWrapRef = useRef<HTMLDivElement | null>(null);
  const parchmentRef = useRef<HTMLDivElement | null>(null);
  const closedFaceRef = useRef<HTMLDivElement | null>(null);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const topRollerGrainRef = useRef<HTMLDivElement | null>(null);
  const bottomRollerGrainRef = useRef<HTMLDivElement | null>(null);

  const isLocked = interactionState !== 'ALL_SCROLLS_CLOSED';

  const handleSelectScroll = useCallback(
    (event: ElysiumEventItem, el: HTMLButtonElement) => {
      if (interactionState !== 'ALL_SCROLLS_CLOSED') return;

      sourceElRef.current = el;
      sourceRectRef.current = el.getBoundingClientRect();
      const stripEl = el.querySelector<HTMLElement>('[data-scroll-strip]');
      const stripHeight = stripEl?.getBoundingClientRect().height ?? 0;
      closedHeightRef.current =
        stripHeight > 0
          ? Math.round(stripHeight)
          : window.innerWidth < 768
            ? 26
            : 40;
      setActiveEvent(event);
      setInteractionState('SCROLL_SELECTED');
      onScrollModalChange?.(true);
    },
    [interactionState, onScrollModalChange],
  );

  // Open Sequence: Select -> Lift -> Move to Foreground -> Rotate Rollers & Unroll -> Reveal Details
  useEffect(() => {
    if (interactionState !== 'SCROLL_SELECTED' || !activeEvent) return;

    const rafId = requestAnimationFrame(() => {
      const rect = sourceRectRef.current;
      const activeWrap = activeWrapRef.current;
      const parchment = parchmentRef.current;
      const closedFace = closedFaceRef.current;
      const details = detailsRef.current;
      const backdrop = backdropRef.current;
      const topGrain = topRollerGrainRef.current;
      const bottomGrain = bottomRollerGrainRef.current;

      if (!rect || !activeWrap || !parchment || !closedFace || !details) {
        setInteractionState('ALL_SCROLLS_CLOSED');
        setActiveEvent(null);
        onScrollModalChange?.(false);
        return;
      }

      timelineRef.current?.kill();

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      const durScale = reducedMotion ? 0.15 : 1;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const closedH = closedHeightRef.current;
      const isCompactViewport = vh < 500;
      const targetWidth = Math.min(vw * 0.9, isCompactViewport ? 360 : 480);
      const targetHeight = Math.min(vh * 0.56, Math.max(140, vh - 200), 460);

      const startX = rect.left + rect.width / 2 - vw / 2;
      const startY = rect.top + rect.height / 2 - vh / 2;

      gsap.set(activeWrap, {
        left: '50%',
        top: '50%',
        xPercent: -50,
        yPercent: -50,
        x: startX,
        y: startY,
        width: rect.width,
        scale: 1,
      });
      gsap.set(parchment, { height: closedH });
      gsap.set(closedFace, { opacity: 1 });
      gsap.set(details, { opacity: 0, y: 12 });
      if (topGrain) gsap.set(topGrain, { rotateX: 0 });
      if (bottomGrain) gsap.set(bottomGrain, { rotateX: 0 });
      if (backdrop) gsap.set(backdrop, { opacity: 0 });

      const tl = gsap.timeline({
        onComplete: () => {
          setInteractionState('SCROLL_OPEN');
        },
      });
      timelineRef.current = tl;

      // Step 1: Subtle selection lift
      tl.to(activeWrap, {
        y: startY - 10,
        scale: 1.04,
        duration: 0.14 * durScale,
        ease: 'power2.out',
      })
        // Step 2: Move scroll forward to viewport center & enlarge
        .add(() => setInteractionState('SCROLL_MOVING_TO_FOREGROUND'))
        .to(
          activeWrap,
          {
            x: 0,
            y: isCompactViewport ? 8 : 16,
            width: targetWidth,
            scale: 1,
            duration: 0.52 * durScale,
            ease: 'power3.inOut',
          },
          '>',
        );

      if (backdrop) {
        tl.to(
          backdrop,
          { opacity: 1, duration: 0.45 * durScale, ease: 'power2.out' },
          '<',
        );
      }

      // Step 3 & 4: Rotate rollers in opposite directions & unroll parchment vertically
      tl.add(() => setInteractionState('SCROLL_UNROLLING'))
        .to(
          closedFace,
          { opacity: 0, duration: 0.16 * durScale, ease: 'power1.out' },
          '>',
        )
        .to(
          parchment,
          {
            height: targetHeight,
            duration: 0.72 * durScale,
            ease: 'power3.inOut',
          },
          '<',
        );

      if (topGrain) {
        tl.to(
          topGrain,
          { rotateX: 28, duration: 0.36 * durScale, ease: 'power2.out' },
          '<',
        ).to(
          topGrain,
          { rotateX: 0, duration: 0.36 * durScale, ease: 'power2.inOut' },
          '>',
        );
      }
      if (bottomGrain) {
        tl.to(
          bottomGrain,
          { rotateX: -28, duration: 0.36 * durScale, ease: 'power2.out' },
          '<',
        ).to(
          bottomGrain,
          { rotateX: 0, duration: 0.36 * durScale, ease: 'power2.inOut' },
          '>',
        );
      }

      // Step 5: Reveal event information only after parchment opens
      tl.to(
        details,
        {
          opacity: 1,
          y: 0,
          duration: 0.42 * durScale,
          ease: 'power2.out',
        },
        '>-0.12',
      );
    });

    return () => cancelAnimationFrame(rafId);
  }, [activeEvent, interactionState, onScrollModalChange]);

  // Close Sequence: Fade Text -> Roll Parchment Back -> Rotate Rollers -> Return to Archive
  const handleCloseScroll = useCallback(() => {
    if (interactionState !== 'SCROLL_OPEN') return;

    const activeWrap = activeWrapRef.current;
    const parchment = parchmentRef.current;
    const closedFace = closedFaceRef.current;
    const details = detailsRef.current;
    const backdrop = backdropRef.current;
    const topGrain = topRollerGrainRef.current;
    const bottomGrain = bottomRollerGrainRef.current;
    const returnRect =
      sourceElRef.current?.getBoundingClientRect() ?? sourceRectRef.current;

    if (!activeWrap || !parchment || !closedFace || !details || !returnRect) {
      setInteractionState('ALL_SCROLLS_CLOSED');
      setActiveEvent(null);
      onScrollModalChange?.(false);
      return;
    }

    setInteractionState('SCROLL_CLOSING');
    timelineRef.current?.kill();

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const durScale = reducedMotion ? 0.15 : 1;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const returnStripHeight =
      sourceElRef.current
        ?.querySelector<HTMLElement>('[data-scroll-strip]')
        ?.getBoundingClientRect().height ?? 0;
    const closedH =
      returnStripHeight > 0
        ? Math.round(returnStripHeight)
        : closedHeightRef.current;
    const endX = returnRect.left + returnRect.width / 2 - vw / 2;
    const endY = returnRect.top + returnRect.height / 2 - vh / 2;

    const tl = gsap.timeline({
      onComplete: () => {
        setActiveEvent(null);
        setInteractionState('ALL_SCROLLS_CLOSED');
        onScrollModalChange?.(false);
      },
    });
    timelineRef.current = tl;

    // Step 1: Event text fades away
    tl.to(details, {
      opacity: 0,
      y: 8,
      duration: 0.22 * durScale,
      ease: 'power2.in',
    })
      // Step 2 & 3: Parchment rolls back onto rotating rollers
      .to(
        parchment,
        {
          height: closedH,
          duration: 0.56 * durScale,
          ease: 'power3.inOut',
        },
        '>',
      )
      .to(
        closedFace,
        { opacity: 1, duration: 0.22 * durScale, ease: 'power1.in' },
        '>-0.22',
      );

    if (topGrain) {
      tl.to(
        topGrain,
        { rotateX: -26, duration: 0.28 * durScale, ease: 'power2.out' },
        '<-0.34',
      ).to(
        topGrain,
        { rotateX: 0, duration: 0.28 * durScale, ease: 'power2.inOut' },
        '>',
      );
    }
    if (bottomGrain) {
      tl.to(
        bottomGrain,
        { rotateX: 26, duration: 0.28 * durScale, ease: 'power2.out' },
        '<',
      ).to(
        bottomGrain,
        { rotateX: 0, duration: 0.28 * durScale, ease: 'power2.inOut' },
        '>',
      );
    }

    // Step 4 & 5: Shrink & return to exact archive position
    tl.to(
      activeWrap,
      {
        x: endX,
        y: endY,
        width: returnRect.width,
        scale: 1,
        duration: 0.48 * durScale,
        ease: 'power3.inOut',
      },
      '>',
    );

    if (backdrop) {
      tl.to(
        backdrop,
        { opacity: 0, duration: 0.42 * durScale, ease: 'power2.out' },
        '<',
      );
    }
  }, [interactionState, onScrollModalChange]);

  // Escape key support when a scroll is open
  useEffect(() => {
    if (interactionState !== 'SCROLL_OPEN') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseScroll();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [interactionState, handleCloseScroll]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
    };
  }, []);

  const archiveHeader = (
    <header
      className={`relative z-10 shrink-0 text-center ${
        flowMode ? 'mb-8 md:mb-10' : 'mb-1.5 sm:mb-3'
      } transition-opacity duration-400 ${
        activeEvent ? 'opacity-25' : 'opacity-100'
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

      {/* Foreground Active Unrolling Scroll Layer */}
      {activeEvent && (
        <>
          {/* Subtle Emerald Atmospheric Glow Backdrop (dims archive behind active scroll) */}
          <div
            ref={backdropRef}
            onClick={
              interactionState === 'SCROLL_OPEN' ? handleCloseScroll : undefined
            }
            aria-hidden="true"
            className="fixed inset-x-0 top-0 h-[100lvh] md:inset-0 md:h-auto z-40 opacity-0 touch-none"
            style={{
              background:
                'radial-gradient(ellipse at 50% 48%, rgba(16, 64, 58, 0.36) 0%, rgba(3, 9, 10, 0.78) 70%, rgba(2, 5, 6, 0.92) 100%)',
            }}
          />

          {/* The Physically Moving & Unrolling Scroll */}
          <div
            ref={activeWrapRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeEvent.title} parchment scroll`}
            className="fixed z-50 flex flex-col items-center md:drop-shadow-[0_28px_56px_rgba(0,0,0,0.92)]"
          >
            <ScrollRoller ref={topRollerGrainRef} position="top" />

            <UnrolledParchment
              event={activeEvent}
              parchmentRef={parchmentRef}
              closedFaceRef={closedFaceRef}
              detailsRef={detailsRef}
              isOpen={interactionState === 'SCROLL_OPEN'}
              isClosing={interactionState === 'SCROLL_CLOSING'}
              onClose={handleCloseScroll}
            />

            <ScrollRoller ref={bottomRollerGrainRef} position="bottom" />
          </div>
        </>
      )}
    </section>
  );
}