'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
import { ChevronDown } from 'lucide-react';
import { isCoarsePointerOrMobile } from '@/hooks/use-mobile';
import WebGLAtmosphere, {
  type AtmosphereRuntimeState,
} from '@/components/WebGLAtmosphere';
import AlohomoraPortalCanvas, {
  type AlohomoraPortalHandle,
} from '@/components/AlohomoraPortalCanvas';
import ElysiumTitle from '@/components/ElysiumTitle';
import AboutPlaque, { ABOUT_INK_LINES } from '@/components/AboutPlaque';
import WhoAreWeSection from '@/components/WhoAreWeSection';
import MeetOurMembersSection from '@/components/members/MeetOurMembersSection';
import Footer from '@/components/Footer';
import SnitchCursor from '@/components/SnitchCursor';
import TopNavBar from '@/components/TopNavBar';
import { GothicAmbienceEngine } from '@/lib/ambientAudio';
import {
  CASTLE_ARTWORK_SRC,
  CHAPTER_SCROLL_TARGETS,
  EVENTS_STADIUM_SRC,
  clamp01,
  computeNormalizedScrollProgress,
  computePortalFrameLayout,
  easeOutCubic,
  evaluateInkLineReveal,
  evaluateLetterEmergence,
  evaluateScrollChoreography,
  type PortalFrameLayout,
  type ScrollChapterId,
} from '@/lib/scrollChoreography';

const EventsSection = dynamic(() => import('@/components/events/EventsSection'));

export default function ScrollExperience() {
  const searchParams = useSearchParams();
  const autostart = searchParams.get('autostart') === '1';

  const [activeChapter, setActiveChapter] =
    useState<ScrollChapterId>('alohomora');
  const [introComplete, setIntroComplete] = useState<boolean>(autostart);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(false);
  const [portalLayout, setPortalLayout] = useState<PortalFrameLayout>(() =>
    computePortalFrameLayout(1440, 900),
  );

  // Refs for GPU compositor-only DOM updates (zero React setState on scroll/60fps loop)
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const desktopEventsWrapRef = useRef<HTMLDivElement | null>(null);
  const mobileEventsTransitionRef = useRef<HTMLDivElement | null>(null);
  const mobileMembersWrapRef = useRef<HTMLDivElement | null>(null);
  const membersSectionRef = useRef<HTMLElement | null>(null);
  const isDesktopRef = useRef<boolean>(false);
  const alohomoraPortalRef = useRef<AlohomoraPortalHandle | null>(null);
  const keyholeOverlayRef = useRef<HTMLDivElement | null>(null);
  const portalFlashRef = useRef<HTMLDivElement | null>(null);
  const castleLayerRef = useRef<HTMLDivElement | null>(null);
  const castleImageWrapRef = useRef<HTMLDivElement | null>(null);
  const crestWrapRef = useRef<HTMLDivElement | null>(null);
  const elysiumGroupRef = useRef<HTMLDivElement | null>(null);
  const elysiumLetterRefs = useRef<(SVGGElement | null)[]>([]);
  const subtitleWrapRef = useRef<HTMLDivElement | null>(null);
  const scrollHintRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const chamberHallRef = useRef<HTMLDivElement | null>(null);
  const plaqueLayerRef = useRef<HTMLDivElement | null>(null);
  const plaqueCardRef = useRef<HTMLDivElement | null>(null);
  const inkLineRefs = useRef<(HTMLElement | null)[]>([]);
  const inkDividerRef = useRef<HTMLDivElement | null>(null);
  const whoLayerRef = useRef<HTMLDivElement | null>(null);
  const whoCardRef = useRef<HTMLDivElement | null>(null);
  const whoTextRef = useRef<HTMLDivElement | null>(null);
  const eventsBgRef = useRef<HTMLDivElement | null>(null);
  const eventsBgWrapRef = useRef<HTMLDivElement | null>(null);
  const eventsLayerRef = useRef<HTMLDivElement | null>(null);

  // Scary intro overlay refs
  const introVeilRef = useRef<HTMLDivElement | null>(null);
  const introWhisperRef = useRef<HTMLParagraphElement | null>(null);
  const introFlashRef = useRef<HTMLDivElement | null>(null);
  const introTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const audioRef = useRef<GothicAmbienceEngine | null>(null);
  const maxZoomRef = useRef<number>(24);
  const activeChapterRef = useRef<ScrollChapterId>('alohomora');
  const progressRef = useRef<number>(0);
  const currentProgressRef = useRef<number>(0);
  const scrollRafRef = useRef<number>(0);
  const isTouchingRef = useRef<boolean>(false);

  // Shared mutable state read directly by the WebGL shader loop
  const atmosphereStateRef = useRef<AtmosphereRuntimeState>({
    progress: 0,
    mistVortex: 0,
    portalFlash: 0,
    introReveal: autostart ? 1 : 0,
    introLightning: 0,
    castlePresence: 0,
    chamberDepth: 0,
    pointerX: 0,
    pointerY: 0,
  });

  // Apply deterministic scroll choreography straight to GPU-accelerated DOM transforms
  const applyScrollProgress = useCallback((rawProgress: number) => {
    const stage = evaluateScrollChoreography(rawProgress, maxZoomRef.current);
    progressRef.current = stage.progress;

    if (stageRef.current) {
      stageRef.current.dataset.progress = stage.progress.toFixed(3);
      stageRef.current.dataset.chapter = stage.chapter;
    }

    // Update WebGL atmosphere uniforms via ref
    atmosphereStateRef.current.progress = stage.progress;
    atmosphereStateRef.current.mistVortex = stage.mistVortex;
    atmosphereStateRef.current.portalFlash = stage.portalFlashIntensity;
    atmosphereStateRef.current.castlePresence = stage.castleOpacity;
    atmosphereStateRef.current.chamberDepth = stage.chamberDepth;

    // Update optional Web Audio wind howl pitch with vortex speed
    audioRef.current?.setWindIntensity(stage.mistVortex);

    // 1. ALOHOMORA portal zoom rendered onto fixed viewport-sized GPU canvas
    alohomoraPortalRef.current?.renderPortal(
      stage.alohomoraScale,
      stage.alohomoraOpacity,
    );

    // 2. Radial keyhole shadow & emerald handoff flash
    if (keyholeOverlayRef.current) {
      keyholeOverlayRef.current.style.opacity = String(
        stage.keyholeShadowOpacity,
      );
      keyholeOverlayRef.current.style.visibility =
        stage.keyholeShadowOpacity <= 0.01 ? 'hidden' : 'visible';
    }
    if (portalFlashRef.current) {
      const flashOpacity = stage.portalFlashIntensity * 0.55;
      portalFlashRef.current.style.opacity = String(flashOpacity);
      portalFlashRef.current.style.visibility =
        flashOpacity <= 0.01 ? 'hidden' : 'visible';
    }

    // 3. Gothic castle artwork emerging through the parting storm, then smoothly zooming into the keep
    const castleHidden = stage.castleOpacity <= 0.01;
    if (castleLayerRef.current) {
      castleLayerRef.current.style.opacity = String(stage.castleOpacity);
      castleLayerRef.current.style.visibility = castleHidden
        ? 'hidden'
        : 'visible';
    }
    if (castleImageWrapRef.current) {
      const safeCastleScale =
        !isDesktopRef.current
          ? Math.min(stage.castleScale, 2.15)
          : stage.castleScale;
      castleImageWrapRef.current.style.transform = `translate3d(0, ${stage.castleOffsetYPercent}%, 0) scale(${safeCastleScale})`;
    }

    // 4. Literary Club crest crowning the castle sky (pure GPU transform/opacity, zero visibility churn)
    if (crestWrapRef.current) {
      const yShift = (1 - stage.crestReveal) * -18 + stage.elysiumOffsetY * 0.5;
      crestWrapRef.current.style.opacity = String(stage.crestReveal);
      crestWrapRef.current.style.transform = `translate3d(0, ${yShift}px, 0) scale(${0.92 + stage.crestReveal * 0.08})`;
    }

    // 5. Forged Harry-P "Elysium" title letter-by-letter emergence & graceful upward exit
    if (elysiumGroupRef.current) {
      elysiumGroupRef.current.style.opacity = String(stage.elysiumGroupOpacity);
      elysiumGroupRef.current.style.visibility =
        stage.elysiumGroupOpacity <= 0.01 ? 'hidden' : 'visible';
      elysiumGroupRef.current.style.transform = `translate3d(0, ${stage.elysiumOffsetY}px, 0) scale(${stage.elysiumScale})`;
    }

    const letters = elysiumLetterRefs.current;
    for (let i = 0; i < letters.length; i++) {
      const el = letters[i];
      if (!el) continue;
      const l = evaluateLetterEmergence(stage.elysiumReveal, i, letters.length);
      el.style.opacity = String(l.opacity);
      el.style.transform = `translate3d(${l.translateX}px, ${l.translateY}px, 0) scale(${l.scale})`;
    }

    // 6. Literary Club MedievalSharp Elysium subtitle & Enter the Castle button
    if (subtitleWrapRef.current) {
      const subY = (1 - stage.subtitleReveal) * 18;
      subtitleWrapRef.current.style.opacity = String(stage.subtitleReveal);
      subtitleWrapRef.current.style.visibility =
        stage.subtitleReveal <= 0.01 ? 'hidden' : 'visible';
      subtitleWrapRef.current.style.transform = `translate3d(0, ${subY}px, 0)`;
      subtitleWrapRef.current.style.pointerEvents =
        stage.subtitleReveal > 0.65 ? 'auto' : 'none';
    }

    // 7. ACT IV: Emerald gothic sanctuary backdrop, arched About plaque & magical ink writing
    if (chamberHallRef.current) {
      chamberHallRef.current.style.opacity = String(stage.chamberDepth);
      chamberHallRef.current.style.visibility =
        stage.chamberDepth <= 0.01 ? 'hidden' : 'visible';
    }
    if (plaqueLayerRef.current) {
      plaqueLayerRef.current.style.opacity = String(stage.plaqueReveal);
      plaqueLayerRef.current.style.visibility =
        stage.plaqueReveal <= 0.01 ? 'hidden' : 'visible';
      plaqueLayerRef.current.style.pointerEvents =
        stage.plaqueReveal > 0.65 ? 'auto' : 'none';
    }
    if (plaqueCardRef.current) {
      plaqueCardRef.current.style.transform = `translate3d(0, ${stage.plaqueOffsetY}px, 0) scale(${stage.plaqueScale})`;
    }

    // Scroll-scrubbed magical ink-seep reveal across About heading, quill divider, and copy
    if (inkDividerRef.current) {
      const dividerScale = easeOutCubic(clamp01(stage.inkReveal * 2.4));
      inkDividerRef.current.style.transform = `scaleX(${dividerScale})`;
      inkDividerRef.current.style.opacity = String(dividerScale);
    }

    const allowInkBlur = !isCoarsePointerOrMobile();
    const inkLines = inkLineRefs.current;
    const totalInkLines = ABOUT_INK_LINES.length;
    for (let i = 0; i < totalInkLines; i++) {
      const el = inkLines[i];
      if (!el) continue;
      const ink = evaluateInkLineReveal(stage.inkReveal, i, totalInkLines);
      el.style.opacity = String(ink.opacity);
      el.style.transform = `translate3d(0, ${ink.translateY}px, 0)`;

      if (ink.progress <= 0.005 || ink.progress >= 0.995) {
        el.style.maskImage = 'none';
        el.style.removeProperty('-webkit-mask-image');
        el.style.filter = 'none';
      } else {
        const midPct = ((ink.maskSolidPct + ink.maskFadePct) * 0.5).toFixed(1);
        const gradient = `linear-gradient(96deg, #000 0%, #000 ${ink.maskSolidPct}%, rgba(0, 0, 0, 0.42) ${midPct}%, transparent ${ink.maskFadePct}%)`;
        el.style.maskImage = gradient;
        el.style.setProperty('-webkit-mask-image', gradient);
        if (allowInkBlur) {
          const blurPx = (ink.wetSheen * 1.4).toFixed(2);
          el.style.filter = blurPx === '0.00' ? 'none' : `blur(${blurPx}px)`;
        } else {
          el.style.filter = 'none';
        }
      }
    }

    // 7B. ACT V: "Who Are We?" chapter with headstone video frame, HP heading & Lorem copy
    const lockWhoVisibleOnDesktop = isDesktopRef.current && stage.progress >= 0.81;
    const desktopWhoReveal = lockWhoVisibleOnDesktop ? 1 : stage.whoReveal;
    const desktopWhoOffsetY = lockWhoVisibleOnDesktop ? 0 : stage.whoOffsetY;
    const desktopWhoScale = lockWhoVisibleOnDesktop ? 1 : stage.whoScale;
    const desktopWhoTextReveal = lockWhoVisibleOnDesktop ? 1 : stage.whoTextReveal;

    if (whoLayerRef.current) {
      whoLayerRef.current.style.opacity = String(desktopWhoReveal);
      whoLayerRef.current.style.visibility =
        desktopWhoReveal <= 0.01 ? 'hidden' : 'visible';
      whoLayerRef.current.style.pointerEvents =
        desktopWhoReveal > 0.5 ? 'auto' : 'none';
    }
    if (whoCardRef.current) {
      whoCardRef.current.style.transform = `translate3d(0, ${desktopWhoOffsetY}px, 0) scale(${desktopWhoScale})`;
    }
    if (whoTextRef.current) {
      whoTextRef.current.style.opacity = String(desktopWhoTextReveal);
      whoTextRef.current.style.transform = `translate3d(0, ${(1 - desktopWhoTextReveal) * 10}px, 0)`;
    }

    // 7C. ACT VI: "Event Info" Blood-Moon Quidditch Stadium Backdrop & Layer
    if (!isDesktopRef.current) {
      if (stageRef.current) {
        stageRef.current.style.opacity = '1';
        stageRef.current.style.visibility = 'visible';
        stageRef.current.style.pointerEvents = 'auto';
      }
      if (eventsBgRef.current) {
        const bgHidden = stage.eventsBgOpacity <= 0.01;
        eventsBgRef.current.style.opacity = String(stage.eventsBgOpacity);
        eventsBgRef.current.style.visibility = bgHidden ? 'hidden' : 'visible';
        if (eventsBgWrapRef.current) {
          eventsBgWrapRef.current.style.transform = `translate3d(0, 0, 0) scale(${stage.eventsBgScale})`;
        }
      }
      if (eventsLayerRef.current) {
        eventsLayerRef.current.style.opacity = String(stage.eventsReveal);
        eventsLayerRef.current.style.visibility =
          stage.eventsReveal <= 0.01 ? 'hidden' : 'visible';
        eventsLayerRef.current.style.transform = `translate3d(0, ${stage.eventsOffsetY}px, 0)`;
        eventsLayerRef.current.style.pointerEvents =
          stage.eventsReveal > 0.5 ? 'auto' : 'none';
      }
    } else if (stageRef.current && desktopEventsWrapRef.current) {
      const vh = window.innerHeight || 900;
      const eventsTop = desktopEventsWrapRef.current.getBoundingClientRect().top;
      const enterProgress = clamp01((vh - eventsTop) / (vh * 0.85));
      const stageFade = 1 - clamp01((enterProgress - 0.1) / 0.7);
      stageRef.current.style.opacity = String(stageFade);
      stageRef.current.style.visibility =
        stageFade <= 0.01 ? 'hidden' : 'visible';
      stageRef.current.style.pointerEvents = stageFade < 0.25 ? 'none' : 'auto';
    }

    // 8. Initial "Scroll to unlock" prompt
    if (scrollHintRef.current) {
      scrollHintRef.current.style.opacity = String(stage.scrollHintOpacity);
      scrollHintRef.current.style.visibility =
        stage.scrollHintOpacity <= 0.01 ? 'hidden' : 'visible';
    }

    // 9. Hairline vertical progress indicator
    if (progressFillRef.current) {
      progressFillRef.current.style.transform = `scaleY(${Math.max(0.03, stage.progress)})`;
    }

    let resolvedChapter = stage.chapter;
    const vh = window.innerHeight || 900;
    const membersTop =
      membersSectionRef.current?.getBoundingClientRect().top ?? Infinity;

    if (isDesktopRef.current) {
      const eventsTop =
        desktopEventsWrapRef.current?.getBoundingClientRect().top ?? Infinity;
      if (membersTop <= vh * 0.52) {
        resolvedChapter = 'members';
      } else if (eventsTop <= vh * 0.52) {
        resolvedChapter = 'events';
      } else if (resolvedChapter === 'events') {
        resolvedChapter = 'who';
      }
    } else if (membersTop <= vh * 0.16) {
      resolvedChapter = 'members';
    }

    if (activeChapterRef.current !== resolvedChapter) {
      activeChapterRef.current = resolvedChapter;
      setActiveChapter(resolvedChapter);
    }
  }, []);

  // Scary Harry Potter-style opening intro timeline
  const playScaryIntro = useCallback(
    (skipImmediately = false) => {
      if (introTimelineRef.current) {
        introTimelineRef.current.kill();
        introTimelineRef.current = null;
      }

      const veil = introVeilRef.current;
      const whisper = introWhisperRef.current;
      const flash = introFlashRef.current;
      const stage = stageRef.current;

      if (skipImmediately || !veil || !whisper || !flash) {
        if (veil) {
          gsap.set(veil, { opacity: 0, visibility: 'hidden' });
        }
        if (whisper) {
          gsap.set(whisper, { opacity: 0 });
        }
        if (flash) {
          gsap.set(flash, { opacity: 0 });
        }
        if (stage) {
          gsap.set(stage, { clearProps: 'transform' });
        }
        atmosphereStateRef.current.introReveal = 1;
        atmosphereStateRef.current.introLightning = 0;
        setIntroComplete(true);
        return;
      }

      setIntroComplete(false);
      atmosphereStateRef.current.introReveal = 0;
      atmosphereStateRef.current.introLightning = 0;

      gsap.set(veil, { opacity: 1, visibility: 'visible' });
      gsap.set(whisper, { opacity: 0, y: 10, scale: 0.96 });
      gsap.set(flash, { opacity: 0 });

      const proxy = { reveal: 0, lightning: 0 };

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(veil, { visibility: 'hidden' });
          if (stage) {
            gsap.set(stage, { clearProps: 'transform' });
          }
          atmosphereStateRef.current.introReveal = 1;
          atmosphereStateRef.current.introLightning = 0;
          setIntroComplete(true);
        },
      });

      // Eerie whisper rises in pitch darkness
      tl.to(whisper, {
        opacity: 0.88,
        y: 0,
        scale: 1,
        duration: 0.65,
        ease: 'power2.out',
      })
        // First cold emerald lightning crack silhouettes the tapestry
        .to(
          proxy,
          {
            lightning: 0.95,
            duration: 0.08,
            ease: 'power4.in',
            onStart: () => {
              audioRef.current?.triggerThunder(0.95);
            },
            onUpdate: () => {
              atmosphereStateRef.current.introLightning = proxy.lightning;
            },
          },
          0.58,
        )
        .to(flash, { opacity: 0.42, duration: 0.06, ease: 'power4.in' }, 0.58)
        .to(
          stage,
          { x: -3, y: 2, duration: 0.05, ease: 'none' },
          0.6,
        )
        .to(
          stage,
          { x: 2, y: -2, duration: 0.05, ease: 'none' },
          0.65,
        )
        .to(stage, { x: 0, y: 0, duration: 0.08, ease: 'power2.out' }, 0.7)
        .to(flash, { opacity: 0, duration: 0.24, ease: 'power2.out' }, 0.65)
        .to(
          proxy,
          {
            lightning: 0.12,
            duration: 0.24,
            onUpdate: () => {
              atmosphereStateRef.current.introLightning = proxy.lightning;
            },
          },
          0.66,
        )
        // Second eerie after-flash + dark veil parting to reveal ALOHOMORA
        .to(
          proxy,
          {
            lightning: 0.85,
            duration: 0.07,
            onUpdate: () => {
              atmosphereStateRef.current.introLightning = proxy.lightning;
            },
          },
          1.0,
        )
        .to(flash, { opacity: 0.3, duration: 0.07 }, 1.0)
        .to(flash, { opacity: 0, duration: 0.4, ease: 'power2.out' }, 1.08)
        .to(
          whisper,
          { opacity: 0, y: -8, duration: 0.55, ease: 'power2.in' },
          1.05,
        )
        .to(
          veil,
          { opacity: 0, duration: 1.25, ease: 'power2.inOut' },
          1.02,
        )
        .to(
          proxy,
          {
            reveal: 1,
            lightning: 0,
            duration: 1.35,
            ease: 'power2.out',
            onUpdate: () => {
              atmosphereStateRef.current.introReveal = proxy.reveal;
              atmosphereStateRef.current.introLightning = proxy.lightning;
            },
          },
          1.02,
        );

      introTimelineRef.current = tl;
    },
    [],
  );

  const syncScrollFromViewport = useCallback(() => {
    const runway = runwayRef.current;
    if (!runway) return;
    window.cancelAnimationFrame(scrollRafRef.current);
    scrollRafRef.current = 0;
    const p = computeNormalizedScrollProgress(
      window.scrollY,
      runway.offsetHeight,
      window.innerHeight,
    );
    currentProgressRef.current = p;
    applyScrollProgress(p);
  }, [applyScrollProgress]);

  // Measure viewport & update responsive portal layout ONLY on width/orientation changes on mobile
  // (ignores vertical-only mobile URL-bar resize events so scroll & canvas never jump)
  useEffect(() => {
    let lastW = 0;
    let lastH = 0;
    let orientationRaf = 0;

    const updateLayout = (force = false) => {
      const vw = Math.round(window.innerWidth);
      const vh = Math.round(stageRef.current?.clientHeight || window.innerHeight);
      const widthChanged = vw !== lastW;
      const heightChanged = vh !== lastH;
      const ignoreVerticalOnly = isCoarsePointerOrMobile();

      if (
        !force &&
        (ignoreVerticalOnly ? !widthChanged : !widthChanged && !heightChanged)
      ) {
        return;
      }

      lastW = vw;
      lastH = vh;
      const desktop = vw >= 768;
      isDesktopRef.current = desktop;
      setIsDesktop((prev) => (prev === desktop ? prev : desktop));
      const next = computePortalFrameLayout(vw, vh);
      maxZoomRef.current = next.maxZoomScale;
      setPortalLayout((prev) =>
        prev.widthPx === next.widthPx &&
        prev.heightPx === next.heightPx &&
        prev.mode === next.mode &&
        prev.imageSrc === next.imageSrc &&
        prev.needsVerticalFeather === next.needsVerticalFeather
          ? prev
          : next,
      );
      syncScrollFromViewport();
    };

    updateLayout(true);
    const onResize = () => updateLayout(false);
    const onOrientation = () => {
      updateLayout(true);
      window.cancelAnimationFrame(orientationRaf);
      orientationRaf = window.requestAnimationFrame(() => updateLayout(true));
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onOrientation, {
      passive: true,
    });
    return () => {
      window.cancelAnimationFrame(orientationRaf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrientation);
    };
  }, [syncScrollFromViewport]);

  // Subtle pointer parallax for WebGL mist depth (desktop fine pointers only)
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      atmosphereStateRef.current.pointerX = nx;
      atmosphereStateRef.current.pointerY = ny;
    };
    window.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  // Scroll pipeline: desktop uses Lenis smooth wheel + dt-normalized rAF damping (idling cleanly at rest);
  // mobile/touch skips Lenis so native inertial touch momentum runs directly with adaptive 60Hz/120Hz zoom damping
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const isTouchOrMobile = isCoarsePointerOrMobile();

    const lenis =
      !prefersReducedMotion && !isTouchOrMobile
        ? new Lenis({
            autoRaf: true,
            lerp: 0.09,
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            wheelMultiplier: 0.95,
            syncTouch: false,
          })
        : null;
    lenisRef.current = lenis;

    const onTouchStart = () => {
      isTouchingRef.current = true;
    };
    const onTouchEnd = () => {
      isTouchingRef.current = false;
    };
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });

    let lastFrameTime = 0;

    const stepScroll = (now: number) => {
      scrollRafRef.current = 0;
      const runway = runwayRef.current;
      if (!runway) return;

      const target = computeNormalizedScrollProgress(
        window.scrollY,
        runway.offsetHeight,
        window.innerHeight,
      );

      const dt =
        lastFrameTime > 0
          ? Math.min(Math.max((now - lastFrameTime) / 1000, 0.001), 0.05)
          : 1 / 60;
      lastFrameTime = now;

      let next = target;
      if (!prefersReducedMotion) {
        const current = currentProgressRef.current;
        const diff = target - current;
        if (Math.abs(diff) < 0.0001) {
          next = target;
        } else {
          const lambda = isCoarsePointerOrMobile()
            ? isTouchingRef.current
              ? 14
              : 7.5
            : 20;
          const alpha = 1 - Math.exp(-lambda * dt);
          next = current + diff * alpha;
          if (Math.abs(target - next) < 0.0001) {
            next = target;
          }
        }
      }

      currentProgressRef.current = next;
      applyScrollProgress(next);

      if (Math.abs(target - next) >= 0.0001) {
        scrollRafRef.current = window.requestAnimationFrame(stepScroll);
      } else {
        lastFrameTime = 0;
      }
    };

    const scheduleScroll = () => {
      if (
        window.scrollY > 24 &&
        introTimelineRef.current &&
        introTimelineRef.current.isActive()
      ) {
        introTimelineRef.current.progress(1);
      }
      if (scrollRafRef.current === 0) {
        lastFrameTime = 0;
        scrollRafRef.current = window.requestAnimationFrame(stepScroll);
      }
    };

    lenis?.on('scroll', scheduleScroll);
    window.addEventListener('scroll', scheduleScroll, { passive: true });

    // Set initial frame state deterministically
    syncScrollFromViewport();

    // Run scary Harry Potter intro (or skip if ?autostart=1 or reduced motion)
    playScaryIntro(autostart || prefersReducedMotion);

    const handleVisibility = () => {
      if (!document.hidden) {
        syncScrollFromViewport();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      isTouchingRef.current = false;
      window.removeEventListener('scroll', scheduleScroll);
      window.cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = 0;
      if (lenis) {
        lenis.off('scroll', scheduleScroll);
        lenis.destroy();
      }
      lenisRef.current = null;
      if (introTimelineRef.current) {
        introTimelineRef.current.kill();
        introTimelineRef.current = null;
      }
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, [autostart, applyScrollProgress, playScaryIntro, syncScrollFromViewport]);

  // GSAP ScrollTrigger transitions for Meet Our Members:
  // - Mobile: smooth scrubbed crossfade immediately after Events fades out
  // - Desktop: gentle scroll-triggered fade-in as the section enters view
  useEffect(() => {
    const membersEl = membersSectionRef.current;
    if (!membersEl) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (isDesktop) {
      if (prefersReducedMotion) return;

      const ctx = gsap.context(() => {
        gsap.fromTo(
          membersEl,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: membersEl,
              start: 'top 85%',
              once: true,
              invalidateOnRefresh: true,
            },
          },
        );
      });
      return () => ctx.revert();
    }

    const triggerEl = mobileMembersWrapRef.current;
    const eventsEl = mobileEventsTransitionRef.current;
    if (!triggerEl || !eventsEl) return;

    const syncPointerState = (progress: number) => {
      const showMembers = progress >= 0.4;
      eventsEl.style.pointerEvents = showMembers ? 'none' : 'auto';
      triggerEl.style.pointerEvents = showMembers ? 'auto' : 'none';
    };

    const ctx = gsap.context(() => {
      syncPointerState(0);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top 25%',
          end: 'top 0%',
          scrub: prefersReducedMotion ? true : 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => syncPointerState(self.progress),
          onLeave: () => syncPointerState(1),
          onLeaveBack: () => syncPointerState(0),
        },
      });

      tl.fromTo(
        eventsEl,
        { opacity: 1, y: 0 },
        {
          opacity: 0,
          y: prefersReducedMotion ? 0 : -26,
          ease: 'sine.inOut',
          duration: 0.45,
        },
        0,
      ).fromTo(
        membersEl,
        {
          opacity: 0,
          y: prefersReducedMotion ? 0 : 32,
          scale: prefersReducedMotion ? 1 : 0.96,
        },
        { opacity: 1, y: 0, scale: 1, ease: 'power2.out', duration: 0.65 },
        0.35,
      );
    });

    return () => ctx.revert();
  }, [isDesktop]);

  const handleToggleSound = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new GothicAmbienceEngine();
    }
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        audioRef.current?.start();
        audioRef.current?.triggerThunder(0.65);
      } else {
        audioRef.current?.stop();
      }
      return next;
    });
  }, []);

  const handleJumpToChapter = useCallback(
    (chapter: ScrollChapterId) => {
      if (chapter === 'members' && membersSectionRef.current) {
        const targetY = Math.max(
          0,
          Math.round(
            membersSectionRef.current.getBoundingClientRect().top +
              window.scrollY,
          ),
        );
        if (lenisRef.current) {
          lenisRef.current.scrollTo(targetY, { duration: 1.2 });
        } else {
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
        return;
      }

      if (
        chapter === 'events' &&
        isDesktopRef.current &&
        desktopEventsWrapRef.current
      ) {
        const targetEl = eventsLayerRef.current ?? desktopEventsWrapRef.current;
        const targetY = Math.max(
          0,
          Math.round(targetEl.getBoundingClientRect().top + window.scrollY),
        );
        if (lenisRef.current) {
          lenisRef.current.scrollTo(targetY, { duration: 1.2 });
        } else {
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
        return;
      }

      const runway = runwayRef.current;
      if (!runway) return;
      const maxScroll = Math.max(0, runway.offsetHeight - window.innerHeight);
      const targetY = Math.round(maxScroll * CHAPTER_SCROLL_TARGETS[chapter]);

      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, {
          duration: 1.2,
          onComplete: () => {
            window.cancelAnimationFrame(scrollRafRef.current);
            scrollRafRef.current = 0;
            currentProgressRef.current = CHAPTER_SCROLL_TARGETS[chapter];
            applyScrollProgress(CHAPTER_SCROLL_TARGETS[chapter]);
          },
        });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [applyScrollProgress],
  );

  const handleReplayIntro = useCallback(() => {
    window.cancelAnimationFrame(scrollRafRef.current);
    scrollRafRef.current = 0;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    currentProgressRef.current = 0;
    applyScrollProgress(0);
    playScaryIntro(false);
  }, [applyScrollProgress, playScaryIntro]);

  const handleLightningStrike = useCallback((intensity: number) => {
    audioRef.current?.triggerThunder(intensity);
  }, []);

  const handleRegisterInkLine = useCallback(
    (index: number, el: HTMLElement | null) => {
      inkLineRefs.current[index] = el;
    },
    [],
  );

  const handleRegisterLetter = useCallback(
    (index: number, el: SVGGElement | null) => {
      elysiumLetterRefs.current[index] = el;
    },
    [],
  );

  const handleScrollModalChange = useCallback((isOpenOrAnimating: boolean) => {
    const lenis = lenisRef.current;
    if (lenis) {
      if (isOpenOrAnimating) {
        lenis.stop();
      } else {
        lenis.start();
      }
      return;
    }
    if (stageRef.current) {
      stageRef.current.style.touchAction = isOpenOrAnimating ? 'none' : '';
    }
  }, []);

  const handleBackToElysium = useCallback(() => {
    handleJumpToChapter('elysium');
  }, [handleJumpToChapter]);

  return (
    <div className="relative bg-[#040d0e] text-[#e2eceb]">
      <SnitchCursor active={introComplete} />
      <TopNavBar
        activeChapter={activeChapter}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onReplayIntro={handleReplayIntro}
        onJumpToChapter={handleJumpToChapter}
      />

      {/* Scroll runway driving deterministic 6-act scroll choreography */}
      <main
        ref={runwayRef}
        className="relative h-[900svh] md:h-[760svh] w-full"
        data-testid="scroll-runway"
      >
        {/* Fixed viewport stage locked to 100lvh on mobile (prevents URL-bar resize jumps & bottom gaps) */}
        <div
          ref={stageRef}
          data-chapter={activeChapter}
          data-intro-done={introComplete ? 'true' : 'false'}
          data-progress="0.000"
          className="fixed inset-x-0 top-0 h-[100lvh] md:inset-0 md:h-auto w-full overflow-hidden bg-[#040d0e] touch-pan-y"
          style={{ contain: 'layout paint' }}
        >
          {/* LAYER 1: Dark Gothic Castle (emerges after plunging through the O) */}
          <div
            ref={castleLayerRef}
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-[#061517] opacity-0 invisible"
          >
            <div
              ref={castleImageWrapRef}
              className="relative h-full w-full will-change-transform"
              style={{ transformOrigin: '50% 42%' }}
            >
              <Image
                src={CASTLE_ARTWORK_SRC}
                alt="Brooding gothic castle silhouetted against stormy emerald clouds"
                fill
                loading="eager"
                fetchPriority="high"
                decoding="async"
                sizes="100vw"
                referrerPolicy="no-referrer"
                className="object-cover object-[50%_26%]"
              />
            </div>

            {/* Subtle top & bottom emerald atmospheric scrims for legibility */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to bottom, rgba(7, 22, 24, 0.72) 0%, rgba(7, 22, 24, 0.14) 24%, rgba(5, 16, 17, 0.18) 62%, rgba(4, 13, 14, 0.94) 100%)',
              }}
            />
          </div>

          {/* LAYER 2: GPU-safe Viewport Canvas ALOHOMORA Portal zooming precisely into the middle "O" */}
          <AlohomoraPortalCanvas
            ref={alohomoraPortalRef}
            layout={portalLayout}
          />

          {/* LAYER 3: Keyhole tunnel shadow & subtle emerald storm flash at O -> Castle transition */}
          <div
            ref={keyholeOverlayRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-18 opacity-0 invisible"
            style={{
              background:
                'radial-gradient(circle at 50% 49%, rgba(8, 28, 30, 0) 14%, rgba(3, 10, 11, 0.86) 54%, rgba(2, 7, 8, 0.99) 88%)',
            }}
          />
          <div
            ref={portalFlashRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-19 opacity-0 invisible"
            style={{
              background:
                'radial-gradient(circle at 50% 49%, rgba(132, 206, 202, 0.42) 0%, rgba(28, 76, 76, 0.22) 45%, rgba(4, 13, 14, 0) 80%)',
            }}
          />

          {/* LAYER 4: 60fps Three.js WebGL Volumetric Storm Fog, Lightning & Silver Ash */}
          <WebGLAtmosphere
            stateRef={atmosphereStateRef}
            onLightningStrike={handleLightningStrike}
          />

          {/* LAYER 5: Forged Harry Potter "Elysium" Title */}
          <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-5 sm:gap-7 pt-16 pb-8 sm:pt-20 sm:pb-10 px-4 sm:px-8">
            {/* Center forged metallic Harry P style "Elysium" wordmark */}
            <div
              ref={elysiumGroupRef}
              className="w-full flex flex-col items-center justify-center gap-3 sm:gap-4 opacity-0 invisible"
            >
              <p className="font-[family-name:var(--font-medieval)] text-sm sm:text-base tracking-[0.16em] text-[#a7c8c6] text-center">
                Literary Club presents
              </p>
              <ElysiumTitle onRegisterLetter={handleRegisterLetter} />
            </div>

            {/* Bottom chapter inscription */}
            <div
              ref={subtitleWrapRef}
              className="mt-6 sm:mt-0 flex flex-col items-center text-center max-w-xl opacity-0 invisible pointer-events-none"
            >
              <p className="text-base sm:text-xl italic text-[#dceae9] text-balance leading-relaxed">
                Where ancient ink awakens in the storm, and every chapter unlocks a hidden realm.
              </p>
            </div>
          </div>

          {/* LAYER 5B: ACT IV — Nocturnal Emerald Castle Sanctuary Atmospheric Scrim */}
          <div
            ref={chamberHallRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-14 overflow-hidden opacity-0 invisible"
          >
            <Image
              src="/assets/webp/about-chamber-bg.webp"
              alt=""
              fill
              loading="eager"
              decoding="async"
              sizes="100vw"
              className="object-cover object-center scale-105 md:blur-[1.5px] md:brightness-[0.46] md:contrast-[1.08]"
            />
            {/* Deep nocturnal vignette focusing all moonlight onto the emerald About plaque */}
            <div
              className="absolute inset-0 bg-[#020809]/55 md:bg-transparent"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 50% 48%, rgba(4, 16, 16, 0.35) 0%, rgba(2, 8, 9, 0.88) 100%)',
              }}
            />
          </div>

          {/* LAYER 5C: ACT IV — Emerald Gothic About Plaque with Magical Ink Text */}
          <div
            ref={plaqueLayerRef}
            className="absolute inset-0 z-32 flex items-center justify-center px-3 sm:px-6 pt-16 pb-6 opacity-0 invisible pointer-events-none"
          >
            <div
              ref={plaqueCardRef}
              className="w-full flex justify-center"
            >
              <AboutPlaque
                onBackToElysium={handleBackToElysium}
                onRegisterInkLine={handleRegisterInkLine}
                inkDividerRef={inkDividerRef}
              />
            </div>
          </div>

          {/* LAYER 5D: ACT V — Who Are We? (Top Headstone Video Frame + HP Font Heading + Lorem Copy) */}
          <WhoAreWeSection
            containerRef={whoLayerRef}
            cardRef={whoCardRef}
            textRef={whoTextRef}
          />

          {/* LAYER 5E & 5F (Mobile Only): Fixed-stage Quidditch Stadium + Event Scrolls */}
          {!isDesktop && (
            <>
              <div
                ref={eventsBgRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-15 overflow-hidden opacity-0 invisible"
              >
                <div
                  ref={eventsBgWrapRef}
                  className="relative h-full w-full"
                >
                  <Image
                    src={EVENTS_STADIUM_SRC}
                    alt="Blood moon rising over the Hogwarts Quidditch Stadium"
                    fill
                    loading="lazy"
                    decoding="async"
                    sizes="100vw"
                    className="object-cover object-center"
                  />
                </div>
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 42%, rgba(18, 4, 4, 0.24) 0%, rgba(6, 3, 4, 0.64) 68%, rgba(3, 3, 4, 0.9) 100%)',
                  }}
                />
              </div>

              <div ref={mobileEventsTransitionRef} className="absolute inset-0 z-32">
                <EventsSection
                  sectionRef={eventsLayerRef}
                  onScrollModalChange={handleScrollModalChange}
                />
              </div>
            </>
          )}

          {/* Initial Scroll Prompt at bottom of Stage 1 (Alohomora) */}
          <div
            ref={scrollHintRef}
            className="pointer-events-none absolute inset-x-0 bottom-[calc(100lvh_-_100svh_+_1.75rem)] sm:bottom-[calc(100lvh_-_100svh_+_2.25rem)] md:bottom-9 z-30 flex flex-col items-center gap-2 text-center px-4"
          >
            <p className="font-[family-name:var(--font-medieval)] text-sm sm:text-base tracking-[0.14em] text-[#cfe4e3] [text-shadow:0_2px_10px_rgba(0,0,0,0.95)] md:[text-shadow:none] md:drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
              Scroll to unlock the seal
            </p>
            <ChevronDown
              className="h-4 w-4 text-[#96c0be] animate-scroll-breath"
              aria-hidden="true"
            />
          </div>

          {/* Quiet Right-Edge Hairline Scroll Progress Track (Desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-3"
          >
            <div className="h-28 w-px bg-[#6e9896]/25 overflow-hidden relative">
              <div
                ref={progressFillRef}
                className="w-full h-full bg-[#a8d5d2] origin-top scale-y-[0.03]"
              />
            </div>
          </div>

          {/* LAYER 6: Scary Harry Potter Intro Storm Curtain (lets WebGL storm clouds glow eerily through) */}
          <div
            ref={introVeilRef}
            aria-hidden={introComplete}
            className="pointer-events-none absolute inset-0 z-35 flex items-center justify-center px-6"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(4, 15, 16, 0.86) 0%, rgba(2, 7, 8, 0.97) 74%)',
              opacity: autostart ? 0 : 1,
              visibility: autostart ? 'hidden' : 'visible',
            }}
          >
            <p
              ref={introWhisperRef}
              className="font-[family-name:var(--font-medieval)] text-2xl sm:text-3xl md:text-4xl tracking-[0.2em] text-[#c2dedc] text-center [text-shadow:0_0_24px_rgba(92,172,168,0.52)] md:[text-shadow:none] md:drop-shadow-[0_0_28px_rgba(92,172,168,0.52)]"
              style={{ opacity: 0 }}
            >
              Alohomora...
            </p>
          </div>

          {/* Forked Lightning Flash Overlay during Scary Intro */}
          <div
            ref={introFlashRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-36 overflow-hidden"
            style={{
              opacity: 0,
              background:
                'radial-gradient(ellipse at 52% 16%, rgba(214, 248, 246, 0.78) 0%, rgba(68, 148, 144, 0.28) 46%, rgba(4, 13, 14, 0) 84%)',
            }}
          >
            <svg
              viewBox="0 0 1200 700"
              className="w-full h-full opacity-55"
              preserveAspectRatio="xMidYMin slice"
            >
              <path
                d="M 640 0 L 615 110 L 650 132 L 598 258 L 626 276 L 570 430"
                fill="none"
                stroke="#e8ffff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 615 110 L 560 175 L 578 190 L 542 252"
                fill="none"
                stroke="#b7ece9"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </main>

      {/* DESKTOP SCROLLABLE EVENTS PAGE: Smooth red-black clouds & feathered fade after Who Are We? */}
      {isDesktop && (
        <div
          ref={desktopEventsWrapRef}
          className="relative z-20 w-full -mt-[92svh]"
        >
          {/* Red-Black Rolling Clouds Seam (overflow-visible + radial blur so there is zero harsh horizontal edge) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-[16svh] inset-x-0 z-20 h-[44svh] overflow-x-clip"
          >
            <div
              className="absolute -left-[12%] top-0 h-full w-[124%] opacity-90 animate-cloud-drift-slow"
              style={{
                background:
                  'radial-gradient(ellipse 30% 42% at 18% 52%, rgba(44, 6, 8, 0.78) 0%, transparent 70%), radial-gradient(ellipse 34% 46% at 48% 48%, rgba(16, 4, 6, 0.88) 0%, transparent 72%), radial-gradient(ellipse 32% 44% at 80% 54%, rgba(56, 10, 12, 0.74) 0%, transparent 70%)',
                filter: 'blur(36px)',
              }}
            />
            <div
              className="absolute -left-[12%] top-[6%] h-full w-[124%] opacity-85 animate-cloud-drift-reverse"
              style={{
                background:
                  'radial-gradient(ellipse 34% 44% at 28% 58%, rgba(14, 4, 5, 0.9) 0%, transparent 72%), radial-gradient(ellipse 38% 46% at 64% 52%, rgba(68, 10, 14, 0.62) 0%, transparent 74%), radial-gradient(ellipse 28% 40% at 90% 56%, rgba(18, 4, 6, 0.84) 0%, transparent 70%)',
                filter: 'blur(42px)',
              }}
            />
          </div>

          {/* Feathered Stadium + Scrollable Events Content (top 24% smoothly fades from transparent -> opaque) */}
          <div
            className="relative w-full"
            style={{
              maskImage:
                'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 9%, rgba(0,0,0,0.85) 18%, #000 28%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 9%, rgba(0,0,0,0.85) 18%, #000 28%)',
            }}
          >
            {/* Sticky 0%-Blur Blood-Moon Stadium Backdrop */}
            <div className="sticky top-0 h-[100lvh] w-full overflow-hidden pointer-events-none">
              <div className="relative h-full w-full">
                <Image
                  src={EVENTS_STADIUM_SRC}
                  alt="Blood moon rising over the Hogwarts Quidditch Stadium"
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="100vw"
                  className="object-cover object-center blur-none brightness-[0.82] contrast-[1.06]"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 42%, rgba(18, 4, 4, 0.14) 0%, rgba(6, 3, 4, 0.56) 68%, rgba(3, 3, 4, 0.88) 100%)',
                  }}
                />
              </div>
            </div>

            {/* Scrollable Interactive Scrolls Archive + Meet Our Members */}
            <div className="relative z-10 -mt-[100lvh]">
              <EventsSection
                sectionRef={eventsLayerRef}
                onScrollModalChange={handleScrollModalChange}
                flowMode
              />
              <MeetOurMembersSection sectionRef={membersSectionRef} />
              <Footer onJumpToChapter={handleJumpToChapter} />
            </div>
          </div>
        </div>
      )}

      {/* MOBILE SCROLLABLE MEET OUR MEMBERS: Crossfades smoothly over the shared Quidditch Stadium */}
      {!isDesktop && (
        <div
          ref={mobileMembersWrapRef}
          className="relative z-35 w-full -mt-[76svh] bg-transparent pointer-events-none"
        >
          <MeetOurMembersSection sectionRef={membersSectionRef} />
          <Footer onJumpToChapter={handleJumpToChapter} />
        </div>
      )}
    </div>
  );
}