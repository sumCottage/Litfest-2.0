'use client';

import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import gsap from 'gsap';
import { engine } from 'animejs';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
import { isCoarsePointerOrMobile } from '@/hooks/use-mobile';
import type { AtmosphereRuntimeState } from '@/components/WebGLAtmosphere';
import AlohomoraTitle, { type AlohomoraTitleHandle } from '@/components/AlohomoraTitle';
import Preloader from '@/components/Preloader';
import IlluminatedIntro from '@/components/IlluminatedIntro';
import ClockLane, { type LaneCamera } from './ClockLane';
import PaperCastle, { type CastleBuild } from '@/components/PaperCastle';
import ElysiumTitle from '@/components/ElysiumTitle';
import ParchmentMap, { type DrawMap } from './ParchmentMap';
import AboutPlaque from '@/components/AboutPlaque';
import WhoAreWeSection from '@/components/WhoAreWeSection';
import MeetOurMembersSection from '@/components/members/MeetOurMembersSection';
import Footer from '@/components/Footer';
import SnitchCursor from '@/components/SnitchCursor';
import TopNavBar from '@/components/TopNavBar';
import {
  CHAPTER_SCROLL_TARGETS,
  EVENTS_STADIUM_SRC,
  clamp01,
  computeNormalizedScrollProgress,
  sceneFromScroll,
  scrollFromScene,
  easeOutCubic,
  evaluateScrollChoreography,
  type ScrollChapterId,
} from '@/lib/scrollChoreography';

const WebGLAtmosphere = dynamic(() => import('@/components/WebGLAtmosphere'), { ssr: false });
const EventsSection = memo(dynamic(() => import('@/components/events/EventsSection'), { ssr: false }));

export default function ScrollExperience() {
  const searchParams = useSearchParams();
  const autostart = searchParams.get('autostart') === '1';

  const [activeChapter, setActiveChapter] =
    useState<ScrollChapterId>('alohomora');
  const [intro, setIntro] = useState<'loading' | 'playing' | 'done'>(autostart ? 'done' : 'loading');
  const introComplete = intro === 'done';
  const finishIntro = useCallback(() => setIntro('done'), []);
  const startIntro = useCallback(() => setIntro('playing'), []);
  const [mapActive, setMapActive] = useState(false);
  const [showAtmosphere, setShowAtmosphere] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(false);
  // Refs for GPU compositor-only DOM updates (zero React setState on scroll/60fps loop)
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const desktopEventsWrapRef = useRef<HTMLDivElement | null>(null);
  const mobileEventsTransitionRef = useRef<HTMLDivElement | null>(null);
  const mobileMembersWrapRef = useRef<HTMLDivElement | null>(null);
  const membersSectionRef = useRef<HTMLElement | null>(null);
  const isDesktopRef = useRef<boolean>(false);
  const alohomoraPortalRef = useRef<AlohomoraTitleHandle | null>(null);
  const keyholeOverlayRef = useRef<HTMLDivElement | null>(null);
  const portalFlashRef = useRef<HTMLDivElement | null>(null);
  const laneCamera = useRef<LaneCamera | null>(null);
  const gateWidth = useRef(0);
  const castleBuildRef = useRef<CastleBuild | null>(null);
  const castleLayerRef = useRef<HTMLDivElement | null>(null);
  const castleImageWrapRef = useRef<HTMLDivElement | null>(null);
  const crestWrapRef = useRef<HTMLDivElement | null>(null);
  const elysiumGroupRef = useRef<HTMLDivElement | null>(null);
  const titleTweenRef = useRef<gsap.core.Tween | null>(null);
  const subtitleWrapRef = useRef<HTMLDivElement | null>(null);
  const scrollEnabledRef = useRef(introComplete);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<DrawMap | null>(null);
  const chamberHallRef = useRef<HTMLDivElement | null>(null);
  const plaqueLayerRef = useRef<HTMLDivElement | null>(null);
  const plaqueCardRef = useRef<HTMLDivElement | null>(null);
  const whoLayerRef = useRef<HTMLDivElement | null>(null);
  const whoCardRef = useRef<HTMLDivElement | null>(null);
  const whoTextRef = useRef<HTMLDivElement | null>(null);
  const eventsBgRef = useRef<HTMLDivElement | null>(null);
  const eventsBgWrapRef = useRef<HTMLDivElement | null>(null);
  const eventsLayerRef = useRef<HTMLDivElement | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const activeChapterRef = useRef<ScrollChapterId>('alohomora');
  const progressRef = useRef<number>(0);
  const runwayHeightRef = useRef(0);
  const stageHeightRef = useRef(0);
  const mobileMembersYRef = useRef(Infinity);
  const [introCovered, setIntroCovered] = useState(true);

  // Shared mutable state read directly by the WebGL shader loop
  const atmosphereStateRef = useRef<AtmosphereRuntimeState>({
    progress: 0,
    mistVortex: 0,
    portalFlash: 0,
    castlePresence: 0,
    chamberDepth: 0,
    pointerX: 0,
    pointerY: 0,
  });

  const updateEarlyLayers = useCallback((
    stage: ReturnType<typeof evaluateScrollChoreography>,
    previous: number,
    refresh: boolean,
  ) => {
    // Include the boundary frame in either direction, even on a chapter jump.
    const from = Math.min(stage.progress, previous);
    const to = Math.max(stage.progress, previous);

    if (refresh || from < 0.34) {
      // 1. ALOHOMORA live type zoom centred on the middle O
      alohomoraPortalRef.current?.renderPortal(
        stage.alohomoraScale,
        stage.alohomoraOpacity,
      );
    }

    if (refresh || (from < 0.41 && to > 0.10)) {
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
    }

    // The letter stays still while the map rises. Update it only when entering
    // or leaving this interval, including jumps that skip the whole scene.
    if (refresh || (from < 0.68 && to >= 0.29 && (from < 0.65 || to >= 0.68))) {
      const hidden = stage.castleOpacity <= 0.01;
      laneCamera.current?.(stage, gateWidth.current * stage.castleScale, hidden);
      if (castleLayerRef.current && (refresh || from < 0.41 || to >= 0.65)) {
        castleLayerRef.current.style.opacity = String(stage.castleOpacity);
        castleLayerRef.current.style.visibility = hidden ? 'hidden' : 'visible';
      }
    }
    // Skip the hidden castle canvas and title throughout the lane and letter.
    if (refresh || (from < 0.533 && to >= 0.29)) {
      // 3. Gothic castle artwork emerging through the parting storm, then smoothly zooming into the keep
      // The opaque chamber covers the entire castle once the crossfade ends.
      castleBuildRef.current?.(stage);
      const castleHidden = stage.castleOpacity <= 0.01;
      const wrap = castleImageWrapRef.current;
      if (wrap) {
        wrap.style.visibility = stage.gateOpen === 1 || castleHidden ? 'hidden' : 'visible';
        wrap.style.transform = stage.castleZoomProgress > 0
          ? 'none'
          : `translateY(${stage.castleOffsetYPercent}%) scale(${stage.castleScale})`;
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
        elysiumGroupRef.current.style.transform = stage.elysiumScale === 1
          ? 'none'
          : `translateY(${stage.elysiumOffsetY}px) scale(${stage.elysiumScale})`;
      }

      // Let the reveal finish even when a swipe ends partway through the chapter.
      const titleTween = titleTweenRef.current;
      if (titleTween) {
        if (stage.elysiumReveal === 0) {
          if (!titleTween.paused() || titleTween.progress()) titleTween.pause(0, false);
        } else if (stage.elysiumReveal === 1 && stage.elysiumGroupOpacity <= 0.01) {
          if (titleTween.progress() < 1) titleTween.progress(1).pause();
        } else if (titleTween.paused() && titleTween.progress() < 1) {
          titleTween.play();
        }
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
    }

    if (!refresh && to <= 0.65) return;

    if (refresh || from < 0.70) {
      mapRef.current?.(stage.mapProgress, refresh ? runwayHeightRef.current - stageHeightRef.current : undefined);
    }
    const onMap = stage.mapProgress > 0 && stage.mapProgress < 1;
    if (refresh || onMap !== (previous > 0.65 && previous < 0.70)) setMapActive(onMap);
    if (!refresh && from >= 0.65 && to < 0.68) return;
    if (chamberHallRef.current) {
      chamberHallRef.current.style.visibility =
        stage.chamberDepth === 1 ? 'visible' : 'hidden';
    }
    if (plaqueLayerRef.current) {
      plaqueLayerRef.current.style.opacity = String(stage.plaqueReveal);
      plaqueLayerRef.current.style.visibility =
        stage.plaqueReveal <= 0.01 ? 'hidden' : 'visible';
      plaqueLayerRef.current.style.pointerEvents =
        stage.plaqueReveal > 0.65 ? 'auto' : 'none';
    }
    if (plaqueCardRef.current) {
      plaqueCardRef.current.style.transform = `translate3d(0, ${stage.plaqueOffsetY}px, 0)`;
    }

  }, []);

  // Apply deterministic scroll choreography straight to GPU-accelerated DOM transforms
  const applyScrollProgress = useCallback((rawProgress: number, refreshLayout = false) => {
    // Read section positions before writing transforms and opacity for this frame.
    const vh = stageHeightRef.current;
    const previous = progressRef.current;
    const nearEvents = rawProgress >= 0.75;
    // The mobile wrapper stays in normal flow while its child animates.
    let membersTop = Infinity;
    if (nearEvents) {
      membersTop = isDesktopRef.current
        ? membersSectionRef.current?.getBoundingClientRect().top ?? Infinity
        : mobileMembersYRef.current - window.scrollY;
    }
    const eventsTop = isDesktopRef.current && nearEvents
      ? desktopEventsWrapRef.current?.getBoundingClientRect().top ?? Infinity
      : Infinity;
    const stage = evaluateScrollChoreography(rawProgress, undefined, !isDesktopRef.current);
    // The portal, title and About layers have settled by the end of Act IV.
    if (refreshLayout || stage.progress < 0.75 || progressRef.current < 0.75) {
      updateEarlyLayers(stage, previous, refreshLayout);
    }
    progressRef.current = stage.progress;

    if (stageRef.current && previous !== rawProgress) {
      const marker = stage.progress.toFixed(3);
      if (stageRef.current.dataset.progress !== marker) stageRef.current.dataset.progress = marker;
    }

    // Update WebGL atmosphere uniforms via ref
    atmosphereStateRef.current.progress = stage.progress;
    atmosphereStateRef.current.mistVortex = stage.mistVortex;
    atmosphereStateRef.current.portalFlash = stage.portalFlashIntensity;
    // Fade the valley mist continuously even as the covered artwork is retired.
    atmosphereStateRef.current.castlePresence = stage.castleOpacity * (1 - stage.chamberDepth);
    atmosphereStateRef.current.chamberDepth = stage.chamberDepth;

    if (refreshLayout || (Math.max(previous, rawProgress) >= 0.75 && Math.min(previous, rawProgress) < 0.89)) {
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
    }

    // 7C. ACT VI: "Event Info" Blood-Moon Quidditch Stadium Backdrop & Layer
    if (!isDesktopRef.current && (refreshLayout || (Math.max(previous, rawProgress) >= 0.86 && Math.min(previous, rawProgress) < 0.96))) {
      if (refreshLayout && stageRef.current) {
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
    } else if (stageRef.current && desktopEventsWrapRef.current &&
      (refreshLayout || nearEvents || previous >= 0.75)) {
      const enterProgress = clamp01((vh - eventsTop) / (vh * 0.85));
      const stageFade = 1 - clamp01((enterProgress - 0.1) / 0.7);
      if (eventsBgRef.current) {
        eventsBgRef.current.style.opacity = String(1 - stageFade);
      }
      if (eventsBgWrapRef.current) {
        const distance = 1 - easeOutCubic(clamp01((vh - eventsTop) / (vh * 1.25)));
        eventsBgWrapRef.current.style.transform = distance === 0 ? 'none' : `translateZ(0) scale(${1 + distance * 0.14})`;
      }
      stageRef.current.style.opacity = String(stageFade);
      stageRef.current.style.visibility =
        stageFade <= 0.01 ? 'hidden' : 'visible';
      stageRef.current.style.pointerEvents = stageFade < 0.25 ? 'none' : 'auto';
    }

    // 9. Hairline vertical progress indicator
    if (progressFillRef.current && isDesktopRef.current && (refreshLayout || previous !== rawProgress)) {
      progressFillRef.current.style.transform = `scaleY(${Math.max(0.03, scrollFromScene(stage.progress))})`;
    }

    let resolvedChapter = stage.chapter;
    if (isDesktopRef.current) {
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
  }, [updateEarlyLayers]);

  // The camera can play the opening without adding it to browser scroll history.
  const travelIntro = useCallback((progress: number) => {
    if (!scrollEnabledRef.current) applyScrollProgress(progress);
  }, [applyScrollProgress]);

  const syncScrollFromViewport = useCallback(() => {
    const runway = runwayRef.current;
    if (!runway) return;
    runwayHeightRef.current = runway.offsetHeight;
    // Match the fixed 100lvh stage even as the browser toolbar slides away.
    stageHeightRef.current = stageRef.current?.clientHeight || window.innerHeight;
    // Gate center (795.5, 680) on the paper artboard. Measure only on resize.
    const art = castleImageWrapRef.current?.querySelector<HTMLElement>('.paper-stage');
    if (art) gateWidth.current = art.offsetWidth * 60 / 1600;
    const members = mobileMembersWrapRef.current;
    mobileMembersYRef.current = members
      ? members.getBoundingClientRect().top + window.scrollY
      : Infinity;
    const p = computeNormalizedScrollProgress(
      window.scrollY,
      runwayHeightRef.current,
      stageHeightRef.current,
    );
    applyScrollProgress(scrollEnabledRef.current ? sceneFromScroll(p) : progressRef.current, true);
  }, [applyScrollProgress]);

  useLayoutEffect(() => {
    scrollEnabledRef.current = introComplete;
    syncScrollFromViewport();
  }, [introComplete, syncScrollFromViewport]);

  // Measure viewport & update the scroll runway ONLY on width/orientation changes on mobile
  // (ignores vertical-only mobile URL-bar resize events so the scroll position stays stable)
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
      setShowAtmosphere(!ignoreVerticalOnly);
      isDesktopRef.current = desktop;
      setIsDesktop((prev) => (prev === desktop ? prev : desktop));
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

  // Limit phone animations to 60 Hz. The native scroll position remains the
  // source of truth, without a second smoothing loop after a swipe ends.
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const isTouchOrMobile = isCoarsePointerOrMobile();
    const previousFps = engine.fps;
    if (isTouchOrMobile) {
      engine.fps = 60;
      gsap.ticker.fps(60);
    }

    const lenis =
      !prefersReducedMotion && !isTouchOrMobile
        ? new Lenis({
            autoRaf: true,
            lerp: 0.16,
            smoothWheel: true,
            wheelMultiplier: 0.95,
            syncTouch: false,
          })
        : null;
    lenisRef.current = lenis;

    const renderScroll = () => {
      if (!scrollEnabledRef.current) return;
      const y = lenis?.isScrolling === 'smooth' ? lenis.animatedScroll : window.scrollY;
      const progress = sceneFromScroll(
        computeNormalizedScrollProgress(y, runwayHeightRef.current, stageHeightRef.current),
      );
      // Events and Members still move after the runway reaches its end.
      if (progress !== progressRef.current || progress === 1) {
        applyScrollProgress(progress);
      }
    };

    // Native scroll events already run before paint. Forward the latest position
    // directly rather than waiting for the next 60 Hz GSAP tick on fast screens.
    if (lenis) lenis.on('scroll', renderScroll);
    else window.addEventListener('scroll', renderScroll, { passive: true });

    // Re-measure svh units when the actual runway changes, outside the frame loop.
    const runwayObserver = new ResizeObserver(syncScrollFromViewport);
    if (runwayRef.current) runwayObserver.observe(runwayRef.current);
    syncScrollFromViewport();

    const handleVisibility = () => {
      if (!document.hidden) {
        syncScrollFromViewport();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      runwayObserver.disconnect();
      if (isTouchOrMobile) {
        gsap.ticker.fps(0); // Restore GSAP's default display-driven cadence.
        engine.fps = previousFps;
      }
      window.removeEventListener('scroll', renderScroll);
      if (lenis) {
        lenis.off('scroll', renderScroll);
        lenis.destroy();
      }
      lenisRef.current = null;
    };
  }, [applyScrollProgress, syncScrollFromViewport]);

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
          scrub: true,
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
      const maxScroll = Math.max(0, runwayHeightRef.current - stageHeightRef.current);
      const fraction = scrollFromScene(CHAPTER_SCROLL_TARGETS[chapter]);
      const targetY = Math.round(maxScroll * fraction);

      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, {
          duration: 1.2,
          onComplete: () => {
            applyScrollProgress(sceneFromScroll(fraction));
          },
        });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [applyScrollProgress],
  );

  const handleReplayIntro = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    applyScrollProgress(0);
    setIntroCovered(true);
    setIntro('loading');
  }, [applyScrollProgress]);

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

  return (
    <div className="relative bg-[#040d0e] text-[#e2eceb]">
      {intro === 'loading' && (
        <div className="fixed inset-0 z-[9500] bg-[#07191b]">
          <Preloader onReady={startIntro} />
        </div>
      )}
      {intro === 'playing' && <IlluminatedIntro onCovered={setIntroCovered} onTravel={travelIntro} onFinish={finishIntro} />}
      <SnitchCursor active={introComplete && activeChapter !== 'about'} />
      {introComplete && (
        <TopNavBar
          activeChapter={activeChapter}
          onReplayIntro={handleReplayIntro}
          onJumpToChapter={handleJumpToChapter}
        />
      )}

      {/* Allow a full camera move before the About section. */}
      <main
        inert={!introComplete}
        ref={runwayRef}
        className="relative h-[calc(1430svh_+_50lvh)] md:h-[calc(1210svh_+_50vh)] w-full"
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
              className="relative h-full w-full"
              style={{ transformOrigin: 'center' }}
            >
              <PaperCastle buildRef={castleBuildRef} />
            </div>

            {/* Subtle top & bottom emerald atmospheric scrims for legibility */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to bottom, rgba(7, 22, 24, 0.72) 0%, rgba(7, 22, 24, 0.12) 20%, rgba(5, 16, 17, 0.48) 51%, rgba(5, 16, 17, 0.25) 72%, rgba(4, 13, 14, 0.94) 100%)',
              }}
            />
            <ClockLane cameraRef={laneCamera} />
          </div>

          {!introComplete && <AlohomoraTitle ref={alohomoraPortalRef} playing={intro === 'playing'} />}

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

          {/* LAYER 4: Three.js WebGL Volumetric Storm Fog, Lightning & Silver Ash */}
          {showAtmosphere && <WebGLAtmosphere
            paused={mapActive || (!introComplete && introCovered) || activeChapter === 'events' || activeChapter === 'members'}
            stateRef={atmosphereStateRef}
          />}

          {/* LAYER 5: Forged Harry Potter "Elysium" Title */}
          <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-5 sm:gap-7 pt-16 pb-8 sm:pt-20 sm:pb-10 px-4 sm:px-8">
            {/* Center forged metallic Harry P style "Elysium" wordmark */}
            <div
              ref={elysiumGroupRef}
              className="w-full flex flex-col items-center justify-center gap-3 sm:gap-4 opacity-0 invisible motion-reduce:transform-none!"
            >
              <ElysiumTitle tweenRef={titleTweenRef} />
            </div>

            {/* Bottom chapter inscription */}
            <div
              ref={subtitleWrapRef}
              className="mt-6 sm:mt-0 flex flex-col items-center text-center max-w-xl opacity-0 invisible pointer-events-none"
            >
              <p className="text-base sm:text-xl italic text-[#edf6f5] text-balance leading-relaxed [text-shadow:0_1px_3px_#020708,0_0_8px_#020708]">
                Where ancient ink awakens in the storm, and every chapter unlocks a hidden realm.
              </p>
            </div>
          </div>

          {/* LAYER 5B: ACT IV — Nocturnal Emerald Castle Sanctuary Atmospheric Scrim */}
          <div
            ref={chamberHallRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-14 overflow-hidden bg-[#040d0e] invisible"
          >
            <Image
              src="/assets/webp/about-chamber-bg.webp"
              alt=""
              fill
              loading="eager"
              decoding="async"
              sizes="100vw"
              className="object-cover object-center"
            />
            {/* Deep nocturnal vignette focusing all moonlight onto the emerald About plaque */}
            <div
              className="absolute inset-0 bg-[#020809]/55"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 50% 48%, rgba(4, 16, 16, 0.35) 0%, rgba(2, 8, 9, 0.88) 100%)',
              }}
            />
          </div>

          <ParchmentMap drawRef={mapRef} />

          {/* LAYER 5C: ACT IV — Emerald countdown */}
          <div
            ref={plaqueLayerRef}
            className="absolute inset-0 z-32 flex items-center justify-center px-3 sm:px-6 pt-16 pb-6 opacity-0 invisible pointer-events-none"
          >
            <div
              ref={plaqueCardRef}
              className="w-full flex justify-center"
            >
              <AboutPlaque
                clockActive={activeChapter === 'elysium' || activeChapter === 'about' || activeChapter === 'who'}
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
                  onMount={syncScrollFromViewport}
                />
              </div>
            </>
          )}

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

        </div>
      </main>

      {/* Desktop Events and Members share a sticky stadium backdrop */}
      {isDesktop && (
        <div
          inert={!introComplete}
          ref={desktopEventsWrapRef}
          className="relative z-20 w-full -mt-[92svh]"
        >
          <div className="relative w-full">
            {/* Fade only the viewport-sized stadium, keeping the scrolling content independent. */}
            <div
              ref={eventsBgRef}
              className="sticky top-0 h-[100lvh] w-full overflow-hidden pointer-events-none"
            >
              <div
                ref={eventsBgWrapRef}
                className="relative h-full w-full origin-[50%_36%] motion-reduce:transform-none!"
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
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 42%, rgba(18, 4, 4, 0.28) 0%, rgba(6, 3, 4, 0.64) 68%, rgba(3, 3, 4, 0.90) 100%)',
                  }}
                />
              </div>
            </div>

            <div aria-hidden="true" className="stadium-horizon pointer-events-none absolute inset-x-0 top-0 h-[36svh] -translate-y-1/2" />

            {/* Scrollable Interactive Scrolls Archive + Meet Our Members */}
            <div className="relative z-10 -mt-[100lvh]">
              <EventsSection
                sectionRef={eventsLayerRef}
                onScrollModalChange={handleScrollModalChange}
                onMount={syncScrollFromViewport}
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
          inert={!introComplete}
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
