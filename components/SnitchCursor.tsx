'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { useIsMobile } from '@/hooks/use-mobile';

interface SnitchCursorProps {
  active: boolean;
  pauseDuringScroll?: boolean;
}

function subscribeToFinePointer(callback: () => void) {
  const mq = window.matchMedia('(pointer: fine)');
  mq.addEventListener?.('change', callback);
  return () => mq.removeEventListener?.('change', callback);
}

function getFinePointerSnapshot() {
  return window.matchMedia('(pointer: fine)').matches;
}

function getFinePointerServerSnapshot() {
  return false;
}

export default function SnitchCursor({ active, pauseDuringScroll }: SnitchCursorProps) {
  const snitchRef = useRef<HTMLDivElement | null>(null);
  const isPointerFine = useSyncExternalStore(
    subscribeToFinePointer,
    getFinePointerSnapshot,
    getFinePointerServerSnapshot,
  );
  const isMobile = useIsMobile();
  const isDesktopPointer = isPointerFine && !isMobile;

  const scrolling = useRef(false);

  // Keep the mobile cursor still while the map moves underneath it.
  useEffect(() => {
    const el = snitchRef.current;
    if (!el || isDesktopPointer || !pauseDuringScroll) return;
    let timer: number;
    const resume = () => {
      scrolling.current = false;
      el.removeAttribute('data-resting');
    };
    const pause = () => {
      if (!scrolling.current) {
        scrolling.current = true;
        el.setAttribute('data-resting', '');
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(resume, 150);
    };
    window.addEventListener('scroll', pause, { passive: true });
    return () => {
      window.removeEventListener('scroll', pause);
      window.clearTimeout(timer);
      resume();
    };
  }, [active, isDesktopPointer, pauseDuringScroll]);

  useEffect(() => {
    if (!active) {
      document.body.classList.remove('snitch-cursor-active');
      return;
    }

    if (isDesktopPointer) {
      document.body.classList.add('snitch-cursor-active');
    } else {
      document.body.classList.remove('snitch-cursor-active');
    }

    const snitchEl = snitchRef.current;
    if (!snitchEl) return;

    const cleanups: (() => void)[] = [];

    const ctx = gsap.context(() => {
      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      const pos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };

      if (prefersReduced) {
        gsap.set(snitchEl, {
          autoAlpha: 1,
          scale: 1,
          x: pos.x,
          y: pos.y,
          rotation: 0,
        });
        if (isDesktopPointer) {
          const setX = gsap.quickSetter(snitchEl, 'x', 'px');
          const setY = gsap.quickSetter(snitchEl, 'y', 'px');
          const handleMove = (e: PointerEvent) => {
            if (e.pointerType && e.pointerType !== 'mouse') return;
            setX(e.clientX);
            setY(e.clientY);
          };
          window.addEventListener('pointermove', handleMove, { passive: true });
          cleanups.push(() =>
            window.removeEventListener('pointermove', handleMove),
          );
        }
        return;
      }

      // Dramatic fly-in from top-right when landing page opens
      gsap.fromTo(
        snitchEl,
        { autoAlpha: 0, scale: 0.3, x: window.innerWidth * 0.85, y: 80 },
        { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'back.out(1.4)' },
      );

      if (isDesktopPointer) {
        // Desktop: follow mouse cursor with reused quickTo tweens and aerodynamic banking
        const xTo = gsap.quickTo(snitchEl, 'x', {
          duration: 0.22,
          ease: 'power3.out',
        });
        const yTo = gsap.quickTo(snitchEl, 'y', {
          duration: 0.22,
          ease: 'power3.out',
        });
        const rotTo = gsap.quickTo(snitchEl, 'rotation', {
          duration: 0.28,
          ease: 'power3.out',
        });
        let lastX = pos.x;
        let settleTimer: ReturnType<typeof setTimeout> | undefined;

        const handleMove = (e: PointerEvent) => {
          if (e.pointerType && e.pointerType !== 'mouse') {
            return;
          }
          const dx = e.clientX - lastX;
          lastX = e.clientX;
          xTo(e.clientX);
          yTo(e.clientY);
          rotTo(gsap.utils.clamp(-24, 24, dx * 0.6));
          clearTimeout(settleTimer);
          settleTimer = setTimeout(() => rotTo(0), 120);
        };

        const handleDown = () => {
          gsap.to(snitchEl, {
            scale: 0.85,
            duration: 0.1,
            yoyo: true,
            repeat: 1,
            overwrite: 'auto',
          });
        };

        window.addEventListener('pointermove', handleMove, { passive: true });
        window.addEventListener('mousedown', handleDown, { passive: true });

        cleanups.push(() => {
          clearTimeout(settleTimer);
          window.removeEventListener('pointermove', handleMove);
          window.removeEventListener('mousedown', handleDown);
        });
      } else {
        // Mobile / Touch: autonomous figure-8 patrol + swoop to any tap
        const setX = gsap.quickSetter(snitchEl, 'x', 'px');
        const setY = gsap.quickSetter(snitchEl, 'y', 'px');
        const setRot = gsap.quickSetter(snitchEl, 'rotation', 'deg');

        const target = { x: pos.x, y: pos.y };
        let time = 0;
        let lastTapTime = 0;
        let vpW = window.innerWidth;
        let vpH = window.innerHeight;

        const onResize = () => {
          if (window.innerWidth !== vpW) {
            vpW = window.innerWidth;
            vpH = window.innerHeight;
          }
        };

        const handleTouch = (e: PointerEvent) => {
          if (typeof e.clientX === 'number') {
            target.x = e.clientX;
            target.y = e.clientY - 24;
            lastTapTime = Date.now();
            gsap.fromTo(
              snitchEl,
              { scale: 1.25 },
              {
                scale: 1,
                duration: 0.35,
                ease: 'back.out(1.7)',
                overwrite: 'auto',
              },
            );
          }
        };

        window.addEventListener('resize', onResize, { passive: true });
        window.addEventListener('pointerdown', handleTouch, { passive: true });

        const tickMobile = () => {
          if (scrolling.current) return;
          const frames = Math.min(4, gsap.ticker.deltaRatio(60));
          time += 0.032 * frames;
          const now = Date.now();

          if (now - lastTapTime > 2200) {
            target.x = vpW * 0.5 + Math.sin(time) * (vpW * 0.34);
            target.y = vpH * 0.28 + Math.sin(time * 2) * (vpH * 0.12);
          }

          const dx = target.x - pos.x;
          const dy = target.y - pos.y;

          const follow = 1 - 0.925 ** frames;
          pos.x += dx * follow;
          pos.y += dy * follow;

          const hoverY = Math.sin(time * 3) * 4;
          const bankAngle = gsap.utils.clamp(-26, 26, dx * 0.32);

          setX(pos.x);
          setY(pos.y + hoverY);
          setRot(bankAngle);
        };

        gsap.ticker.add(tickMobile);

        cleanups.push(() => {
          window.removeEventListener('resize', onResize);
          window.removeEventListener('pointerdown', handleTouch);
          gsap.ticker.remove(tickMobile);
        });
      }
    }, snitchRef);

    return () => {
      document.body.classList.remove('snitch-cursor-active');
      cleanups.forEach((fn) => fn());
      gsap.killTweensOf(snitchEl);
      ctx.revert();
    };
  }, [active, isDesktopPointer]);

  if (!active) return null;

  return (
    <div
      ref={snitchRef}
      className={`snitch-cursor ${!isDesktopPointer ? 'snitch-mobile' : ''}`}
      aria-hidden="true"
    >
      <SnitchArtwork />
    </div>
  );
}

export function SnitchArtwork() {
  return (
    <>
      <div className="snitch-cursor-aura" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/webp/snitch-wing-left.webp"
        alt=""
        decoding="async"
        className="snitch-layer snitch-wing-left"
        draggable={false}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/webp/snitch-wing-right.webp"
        alt=""
        decoding="async"
        className="snitch-layer snitch-wing-right"
        draggable={false}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/webp/snitch-orb.webp"
        alt=""
        decoding="async"
        className="snitch-layer snitch-orb-img"
        draggable={false}
      />
    </>
  );
}
