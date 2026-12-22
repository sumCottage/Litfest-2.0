'use client';

import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowUpRight } from 'lucide-react';
import SeatedDobby from './members/SeatedDobby';
import desk from './members/Desk.module.css';
import { useSearchParams } from 'next/navigation';
import gsap from 'gsap';
import { engine } from 'animejs';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
import { isCoarsePointerOrMobile } from '@/hooks/use-mobile';
import { useCastleAudio } from '@/hooks/useCastleAudio';
import type { AtmosphereRuntimeState } from '@/components/WebGLAtmosphere';
import AlohomoraTitle, { type AlohomoraTitleHandle } from '@/components/AlohomoraTitle';
import Preloader from '@/components/Preloader';
import IlluminatedIntro from '@/components/IlluminatedIntro';
import ClockLane, { type LaneCamera } from './ClockLane';
import PaperCastle, { type CastleBuild } from '@/components/PaperCastle';
import ElysiumTitle from '@/components/ElysiumTitle';
import ParchmentMap from './ParchmentMap';
import MeetOurMembersSection from '@/components/members/MeetOurMembersSection';
import RiddleDiarySection from '@/components/diary/RiddleDiarySection';
import Footer from '@/components/Footer';
import SnitchCursor from '@/components/SnitchCursor';
import TopNavBar from '@/components/TopNavBar';
import {
  CHAPTER_SCROLL_TARGETS,
  MAP_END,
  runwayScrollFraction,
  runwayScrollOffset,
  sceneFromScroll,
  scrollFromScene,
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
  const [intro, setIntro] = useState<'loading' | 'playing' | 'opening' | 'done'>(autostart ? 'done' : 'loading');
  const introComplete = intro === 'done';
  const finishIntro = useCallback(() => setIntro('done'), []);
  const startIntro = useCallback(() => setIntro('playing'), []);
  const {
    setCastleEntered, setCastleDucked, scoreRef, startScore, scoreBlocked, playScore, soundEnabled, toggleSound,
  } = useCastleAudio(introComplete);
  const openIntro = useCallback(() => {
    startScore();
    setIntro('opening');
  }, [startScore]);
  const [mapActive, setMapActive] = useState(false);
  const [showAtmosphere, setShowAtmosphere] = useState(false);
  const [indoors, setIndoors] = useState(false);
  const stormRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(false);
  // Refs for GPU compositor-only DOM updates (zero React setState on scroll/60fps loop)
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const whoRef = useRef<HTMLElement>(null);
  const chapterStarts = useRef({ events: Infinity, members: Infinity, diary: Infinity });
  const eventsWrapRef = useRef<HTMLDivElement | null>(null);
  const membersSectionRef = useRef<HTMLElement | null>(null);
  const diarySectionRef = useRef<HTMLElement | null>(null);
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
  const eventsLayerRef = useRef<HTMLDivElement | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const activeChapterRef = useRef<ScrollChapterId>('alohomora');
  const progressRef = useRef<number>(0);
  const runwayHeightRef = useRef(0);
  const stageHeightRef = useRef(0);
  const [introCovered, setIntroCovered] = useState(true);

  // Only the desktop storm needs cover changes. Avoid re-rendering the page
  // at both ends of the credit fade on phones.
  const updateIntroCover = useCallback((covered: boolean) => {
    if (!isCoarsePointerOrMobile()) setIntroCovered(covered);
  }, []);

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
    if (refresh || (from < MAP_END && to >= 0.29 && (from < 0.65 || to >= MAP_END))) {
      const hidden = stage.castleOpacity <= 0.01;
      // Leave the storm outside. Stop its render loop once the arch fills the view.
      if (stormRef.current && (refresh || from < 0.533)) {
        stormRef.current.style.opacity = String(1 - stage.gateOpen);
        if (refresh || (previous < 0.533) !== (stage.progress < 0.533)) {
          setIndoors(stage.progress >= 0.533);
        }
      }
      laneCamera.current?.(stage, gateWidth.current * stage.castleScale, hidden);
      if (castleLayerRef.current && (refresh || from < 0.41 || to >= 0.65)) {
        castleLayerRef.current.style.opacity = String(stage.castleOpacity);
        castleLayerRef.current.style.visibility = hidden ? 'hidden' : 'visible';
      }
    }
    // Skip the hidden castle canvas and title throughout the lane and letter.
    if (refresh || (from < 0.533 && to >= 0.29)) {
      // 3. Gothic castle artwork emerging through the parting storm, then smoothly zooming into the keep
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
        // Reuse the rasterized lettering and shadows as the wordmark scales.
        elysiumGroupRef.current.style.willChange =
          stage.elysiumGroupOpacity > 0.01 ? 'transform, opacity' : '';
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

    const onMap = stage.mapProgress > 0;
    if (refresh || onMap !== (previous > 0.65)) setMapActive(onMap);
  }, []);

  // Apply deterministic scroll choreography straight to GPU-accelerated DOM transforms
  const applyScrollProgress = useCallback((rawProgress: number, refreshLayout = false) => {
    const previous = progressRef.current;
    let chapter: ScrollChapterId | undefined;
    if (rawProgress >= MAP_END) {
      setCastleEntered(true);
      const y = window.scrollY;
      const { diary, members, events } = chapterStarts.current;
      chapter = y >= diary ? 'diary' : y >= members ? 'members' : y >= events ? 'events' : 'who';
      // Once the sticky stage ends only the active navigation link can change.
      if (!refreshLayout && previous >= MAP_END && chapter === activeChapterRef.current) return;
    }
    const stage = evaluateScrollChoreography(rawProgress, undefined, !isDesktopRef.current);
    setCastleEntered(stage.gateOpen > 0 || stage.progress >= 0.58);
    // The portal, title and About layers have settled by the end of Act IV.
    if (refreshLayout || stage.progress < MAP_END || previous < MAP_END) {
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

    // 9. Hairline vertical progress indicator
    if (progressFillRef.current && isDesktopRef.current && (refreshLayout || previous !== rawProgress)) {
      progressFillRef.current.style.transform = `scaleY(${Math.max(0.03, scrollFromScene(stage.progress))})`;
    }

    const resolvedChapter = chapter ?? stage.chapter;
    // The passage has no visible navigation. Prepare Elysium before handoff.
    if (resolvedChapter === 'passage' && !scrollEnabledRef.current) return;
    if (activeChapterRef.current !== resolvedChapter) {
      activeChapterRef.current = resolvedChapter;
      setActiveChapter(resolvedChapter);
    }
  }, [updateEarlyLayers, setCastleEntered]);

  // The camera can play the opening without adding it to browser scroll history.
  const travelIntro = useCallback((progress: number) => {
    if (!scrollEnabledRef.current) applyScrollProgress(progress);
  }, [applyScrollProgress]);

  const syncScrollFromViewport = useCallback(() => {
    const runway = runwayRef.current;
    if (!runway) return;
    // Match the fixed 100lvh stage even as the browser toolbar slides away.
    stageHeightRef.current = stageRef.current?.clientHeight || window.innerHeight;
    // The last stage-height overlaps the incoming sheet. Its top reaches
    // the viewport top at the same scroll offset as the end of sticky travel.
    runwayHeightRef.current = runway.offsetHeight - stageHeightRef.current;
    const threshold = window.scrollY - stageHeightRef.current * 0.52;
    chapterStarts.current.events = (eventsWrapRef.current?.getBoundingClientRect().top ?? Infinity) + threshold;
    chapterStarts.current.members = (membersSectionRef.current?.getBoundingClientRect().top ?? Infinity) + threshold;
    chapterStarts.current.diary = (diarySectionRef.current?.getBoundingClientRect().top ?? Infinity) + threshold;
    // Gate center (795.5, 680) on the paper artboard. Measure only on resize.
    const art = castleImageWrapRef.current?.querySelector<HTMLElement>('.paper-stage');
    if (art) gateWidth.current = art.offsetWidth * 60 / 1600;
    const p = runwayScrollFraction(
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
            lerp: 0.25,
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
        runwayScrollFraction(y, runwayHeightRef.current, stageHeightRef.current),
      );
      // Events and Members still move after the runway reaches its end.
      if (progress !== progressRef.current || progress >= MAP_END) {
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
    if (whoRef.current) runwayObserver.observe(whoRef.current);
    if (eventsWrapRef.current) runwayObserver.observe(eventsWrapRef.current);
    if (membersSectionRef.current) runwayObserver.observe(membersSectionRef.current);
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
  }, [isDesktop]);

  const handleJumpToChapter = useCallback(
    (chapter: ScrollChapterId) => {
      // Land on the castle and caption regardless of the length of the trail.
      const target = chapter === 'who'
        ? whoRef.current?.querySelector('[data-destination]')
        : chapter === 'events'
          ? eventsLayerRef.current ?? eventsWrapRef.current
          : chapter === 'members'
            ? membersSectionRef.current
            : chapter === 'diary'
              ? diarySectionRef.current
              : null;
      if (target) {
        const rect = target.getBoundingClientRect();
        const inset = chapter === 'who' ? Math.max(56, (window.innerHeight - rect.height) / 2) : 0;
        const targetY = Math.max(0, Math.round(rect.top + window.scrollY - inset));
        if (lenisRef.current) {
          lenisRef.current.scrollTo(targetY, { duration: 1.2 });
        } else {
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
        return;
      }

      const runway = runwayRef.current;
      if (!runway) return;
      const fraction = scrollFromScene(CHAPTER_SCROLL_TARGETS[chapter]);
      const targetY = Math.round(runwayScrollOffset(fraction, runwayHeightRef.current, stageHeightRef.current));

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
      <audio
        ref={scoreRef}
        preload="auto"
        loop
        muted={!soundEnabled}
        src="/john-williams-synchron-stage-orchestra-wizarding-world-hedwig-s-theme-theme_E6PB8mPt.mp3"
      />
      {scoreBlocked && (
        <button type="button" onClick={playScore} className="fixed z-[9501] bottom-6 left-5 px-4 py-3 text-sm tracking-widest text-[#ffedbd]">
          Enable sound
        </button>
      )}
      {intro === 'loading' && (
        <div className="fixed inset-0 z-[9500] bg-[#07191b]">
          <Preloader onReady={startIntro} />
        </div>
      )}
      {(intro === 'playing' || intro === 'opening') && <IlluminatedIntro onOpen={openIntro} onCovered={updateIntroCover} onTravel={travelIntro} onFinish={finishIntro} />}
      <SnitchCursor
        active={introComplete && activeChapter !== 'about'}
        pauseDuringScroll={activeChapter === 'events'}
      />
      {introComplete && (
        <TopNavBar
          activeChapter={activeChapter}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onJumpToChapter={handleJumpToChapter}
        />
      )}

      {/* Allow a full camera move before the About section. */}
      <main
        inert={!introComplete}
        ref={runwayRef}
        className="relative h-[calc(630svh_+_200lvh)] md:h-[728lvh] -mb-[100lvh] w-full"
        data-testid="scroll-runway"
      >
        {/* Keep the letter pinned until the parchment has covered it. */}
        <div
          ref={stageRef}
          data-chapter={activeChapter}
          data-intro-done={introComplete ? 'true' : 'false'}
          data-progress="0.000"
          className="sticky top-0 h-[100lvh] w-full overflow-hidden bg-[#040d0e] touch-pan-y"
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

          {!introComplete && <AlohomoraTitle ref={alohomoraPortalRef} playing={intro === 'opening'} />}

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
          <div ref={stormRef} className="pointer-events-none absolute inset-0 z-20">
            {showAtmosphere && <WebGLAtmosphere
              paused={indoors || mapActive || (!introComplete && introCovered) || activeChapter === 'events' || activeChapter === 'members' || activeChapter === 'diary'}
              stateRef={atmosphereStateRef}
            />}
          </div>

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
              className="pointer-events-none absolute inset-x-0 bottom-[15svh] sm:bottom-[14svh] mx-auto px-5 flex flex-col items-center text-center max-w-xl opacity-0 invisible"
            >
              <p className="text-sm sm:text-xl italic text-[#edf6f5] text-balance leading-relaxed [text-shadow:0_2px_10px_rgba(2,7,8,0.98),0_0_18px_rgba(2,7,8,0.9)]">
                Where ancient ink awakens in the storm, and every chapter unlocks a hidden realm.
              </p>
            </div>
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

        </div>
      </main>

      <div
        inert={!introComplete}
        className="relative z-20 w-full"
      >
        <ParchmentMap sectionRef={whoRef} />
        <div ref={eventsWrapRef} className="relative w-full">
          <EventsSection
            sectionRef={eventsLayerRef}
            onScrollModalChange={handleScrollModalChange}
            onPaperAudioChange={setCastleDucked}
            onMount={syncScrollFromViewport}
            compact={!isDesktop}
          />
          <div className={desk.table}>
            <div className={desk.objects} aria-hidden="true" />
            <div className={desk.munDock}>
              <div className={desk.dobbyAnchor}>
                <div className={desk.dobbyCloud}>
                  Pssst! At <span className={desk.dobbyCloudAccent}>CGU MUN</span>, students step
                  in as world diplomats &mdash; debating global crises with wits, not wands!
                </div>
                <SeatedDobby className={desk.dobby} />
              </div>
              <a
                href="https://cgumun-2.vercel.app/"
                className={desk.mun}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit CGU MUN (opens in a new tab)"
              >
                Visit CGU MUN
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </div>
            <MeetOurMembersSection sectionRef={membersSectionRef} />
          </div>
          <div className="relative bg-[#020809]">
            <RiddleDiarySection sectionRef={diarySectionRef} />
            <Footer onJumpToChapter={handleJumpToChapter} />
          </div>
        </div>
      </div>
    </div>
  );
}
