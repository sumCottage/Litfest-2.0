export type ScrollChapterId =
  | 'alohomora'
  | 'passage'
  | 'elysium'
  | 'about'
  | 'who'
  | 'events'
  | 'members';

// Trimmed paper cutouts in paint order on a 1600 × 1000 artboard.
export const CASTLE_PIECES = [
  { name: 'sky', x: 0, y: 0, width: 1600, height: 1000 },
  { name: 'courtyard', x: 610, y: 218, width: 479, height: 582 },
  { name: 'west', x: 376, y: 270, width: 410, height: 530 },
  { name: 'east', x: 865, y: 262, width: 380, height: 538 },
  { name: 'keep', x: 670, y: 57, width: 286, height: 743 },
  { name: 'gate', x: 575, y: 416, width: 467, height: 418 },
  { name: 'hill', x: 0, y: 565, width: 1600, height: 435 },
] as const;
export const CLUB_CREST_SRC = '/assets/webp/literary-club-crest.webp';
export const EVENTS_STADIUM_SRC = '/assets/webp/events-stadium-bg.webp';

export interface ScrollStageValues {
  chapter: ScrollChapterId;
  /** Progress clamped to [0, 1] */
  progress: number;
  /** GPU scale applied to the ALOHOMORA portal layer centered on the middle "O" */
  alohomoraScale: number;
  /** Opacity of the ALOHOMORA portal layer */
  alohomoraOpacity: number;
  /** Radial keyhole tunnel darkness opacity [0, 1] during plunge into O */
  keyholeShadowOpacity: number;
  /** Emerald portal flash intensity peaking right at the O-to-castle handoff */
  portalFlashIntensity: number;
  /** Opacity of the gothic castle artwork */
  castleOpacity: number;
  /** Smooth castle scale: gentle settle on entry, then deep smooth zoom into the keep */
  castleScale: number;
  /** Vertical parallax offset in % during castle assembly */
  castleOffsetYPercent: number;
  /** Normalized smooth zoom-into-castle progress [0, 1] during Act III -> Act IV */
  castleZoomProgress: number;
  laneProgress: number;
  gateOpen: number;
  laneWalk: number;
  paperProgress: number;
  /** Reveal progress [0, 1] for the Literary Club crest (glides out during castle zoom) */
  crestReveal: number;
  /** Reveal progress [0, 1] for the forged Harry-P "Elysium" title letters */
  elysiumReveal: number;
  /** Opacity multiplier for the entire Elysium overlay */
  elysiumGroupOpacity: number;
  /** Overall scale for the "Elysium" Harry Potter title emergence & exit */
  elysiumScale: number;
  /** Vertical drift in px as Elysium glides smoothly away into the castle zoom */
  elysiumOffsetY: number;
  /** Reveal progress [0, 1] for MedievalSharp Elysium subtitle */
  subtitleReveal: number;
  /** WebGL mist vortex intensity [0, 1] peaking during the keyhole rush and castle dive */
  mistVortex: number;
  /** Parchment entry, route, frame, caption and exit. */
  mapProgress: number;
  /** Deep emerald castle-interior sanctuary atmosphere progress [0, 1] */
  chamberDepth: number;
  /** Reveal progress [0, 1] for the carved emerald About plaque */
  plaqueReveal: number;
  /** Vertical slide in px for the About plaque emergence */
  plaqueOffsetY: number;
  /** Scroll-scrubbed magical ink writing progress [0, 1] across About copy */
  inkReveal: number;
  /** Act V: "Who Are We?" chapter with headstone video frame, HP heading & Lorem copy */
  whoReveal: number;
  whoScale: number;
  whoOffsetY: number;
  whoTextReveal: number;
  /** Act VI: "Event Info" blood-moon Quidditch Stadium chapter */
  eventsBgOpacity: number;
  eventsBgScale: number;
  eventsReveal: number;
  eventsOffsetY: number;
}

export interface InkLineReveal {
  /** Normalized progress [0, 1] for this line/clause */
  progress: number;
  /** Overall line opacity [0, 1] */
  opacity: number;
  /** Subtle vertical ink-soak settle in px */
  translateY: number;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function remap(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
): number {
  if (inMax === inMin) return outMax;
  const t = clamp01((value - inMin) / (inMax - inMin));
  return outMin + (outMax - outMin) * t;
}

export function easeInExpoLike(t: number): number {
  const c = clamp01(t);
  return Math.pow(c, 2.35);
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutSine(t: number): number {
  const c = clamp01(t);
  return (1 - Math.cos(Math.PI * c)) / 2;
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

// Once both wings have moved out of view, enlarge only the central O.
// Keeping the full word small limits texture allocation during the dive.
export function spellZoom(scale: number) {
  const word = Math.min(scale, 8);
  return {
    word,
    aperture: scale / word,
    halo: 1 - clamp01((scale - 1) / 1.6),
  };
}

/**
 * Maps raw window scrollY + document/runway metrics into a clean [0, 1] progress,
 * snapping within 2px of the top or bottom bounds so mobile momentum / rubber-band
 * scroll-back always settles cleanly at exact 0 (scale 1) or exact 1.
 */
export function computeNormalizedScrollProgress(
  scrollY: number,
  runwayHeight: number,
  viewportHeight: number,
): number {
  const maxScroll = Math.max(1, runwayHeight - viewportHeight);
  if (scrollY <= 2) return 0;
  if (scrollY >= maxScroll - 2) return 1;
  return clamp01(scrollY / maxScroll);
}

/**
 * Maps normalized scroll to the overlapping portal, Elysium, About,
 * Who Are We and Events layers. The same positions apply in reverse.
 */
export function evaluateScrollChoreography(
  rawProgress: number,
  maxZoomScale = 24,
  mobileCastle = false,
): ScrollStageValues {
  const progress = clamp01(rawProgress);

  let chapter: ScrollChapterId = 'alohomora';
  if (progress >= 0.88) {
    chapter = 'events';
  } else if (progress >= 0.74) {
    chapter = 'who';
  } else if (progress >= 0.58) {
    chapter = 'about';
  } else if (progress >= 0.37) {
    chapter = 'elysium';
  } else if (progress >= 0.15) {
    chapter = 'passage';
  }

  // ACT I & II: Breathing pull [0 -> 0.06], then dive into "O" [0.06 -> 0.32]
  const subtlePreZoom = remap(progress, 0, 0.06, 1, 1.08);
  const diveT = clamp01((progress - 0.06) / (0.32 - 0.06));
  const alohomoraScale =
    progress <= 0.06
      ? subtlePreZoom
      : 1.08 + easeInExpoLike(diveT) * (maxZoomScale - 1.08);

  const alohomoraOpacity = 1 - easeInOutSine(remap(progress, 0.26, 0.34, 0, 1));

  // Keyhole tunnel shadow peaks during O plunge
  const keyholeIn = easeInOutSine(remap(progress, 0.10, 0.27, 0, 1));
  const keyholeOut = easeInOutSine(remap(progress, 0.32, 0.41, 0, 1));
  const keyholeShadowOpacity = clamp01(keyholeIn * (1 - keyholeOut));

  // Subtle emerald stormlight flash right at the O -> Castle handoff (peak at 0.32)
  const flashRise = remap(progress, 0.27, 0.32, 0, 1);
  const flashFall = remap(progress, 0.32, 0.39, 1, 0);
  const portalFlashIntensity =
    progress < 0.32 ? easeInOutSine(flashRise) : easeInOutSine(flashFall);

  // Approach the gate exponentially so the apparent speed stays even.
  const castleEnter = easeOutCubic(remap(progress, 0.29, 0.41, 0, 1));
  const castleZoomProgress = easeInOutSine(remap(progress, 0.50, 0.533, 0, 1));
  const laneProgress = remap(progress, 0.516, 0.576, 0, 1);
  // On phones let the castle supply the motion until the arch clears.
  // Then ease into the street without compositing two moving scenes.
  const gateOpen = easeInOutSine(remap(laneProgress, 0.06, mobileCastle ? 0.18 : 0.28, 0, 1));
  const laneWalk = mobileCastle ? remap(laneProgress, 0.18, 1, 0, 1) : laneProgress;
  const paperProgress = remap(progress, 0.582, 0.61, 0, 1);
  const mapProgress = remap(progress, 0.65, 0.70, 0, 1);
  const chamberDepth = easeInOutSine(remap(progress, 0.65, 0.68, 0, 1));
  const castleOpacity = chamberDepth === 1 ? 0 : castleEnter;
  // On narrow screens, lock the sky at its final framing while the towers
  // unfold. The first swipe then picks up at exactly the same scale.
  const settle = mobileCastle ? 1 : easeOutCubic(remap(progress, 0.29, 0.49, 0, 1));
  const castleScale = (1.18 - 0.16 * settle) * 10 ** castleZoomProgress;
  const castleOffsetYPercent = 4 * (1 - settle);

  const crestIn = easeOutCubic(remap(progress, 0.36, 0.46, 0, 1));
  const elysiumExit = easeInOutSine(remap(progress, 0.50, 0.514, 0, 1));
  const crestReveal = clamp01(crestIn * (1 - elysiumExit));

  // The group fades in early, leaving the letter animation time to settle.
  const elysiumReveal = remap(progress, 0.37, 0.47, 0, 1);
  const elysiumGroupOpacity = easeInOutSine(clamp01(elysiumReveal * 5)) * (1 - elysiumExit);
  const elysiumScale = 0.81 + 0.19 * easeOutCubic(clamp01(elysiumReveal * 2)) + elysiumExit * 0.16;
  const elysiumOffsetY = -elysiumExit * 38 || 0;

  // Subtitle appears cleanly [0.43 -> 0.50] and exits smoothly during the approach
  const subtitleIn = easeOutCubic(remap(progress, 0.43, 0.50, 0, 1));
  const subtitleExit = easeInOutSine(remap(progress, 0.50, 0.514, 0, 1));
  const subtitleReveal = clamp01(subtitleIn * (1 - subtitleExit));

  // Bring in the countdown after the reader leaves the parchment.
  const plaqueIn = easeInOutSine(remap(progress, 0.68, 0.70, 0, 1));
  const plaqueExit = easeInOutSine(remap(progress, 0.72, 0.745, 0, 1));
  const plaqueReveal = clamp01(plaqueIn * (1 - plaqueExit));
  const plaqueOffsetY = ((1 - plaqueIn) * 36 - plaqueExit * 28) || 0;

  // Wait for the overhead view before writing, then hold the completed letter.
  const inkReveal = remap(progress, 0.61, 0.64, 0, 1);

  // ACT V: "Who Are We?" emerges cleanly [0.75 -> 0.89]
  const whoIn = easeOutCubic(remap(progress, 0.75, 0.81, 0, 1));
  const whoExit = easeInOutSine(remap(progress, 0.84, 0.89, 0, 1));
  const whoReveal = clamp01(whoIn * (1 - whoExit));
  const whoScale = 0.9 + 0.1 * whoIn;
  const whoOffsetY = ((1 - whoIn) * 34 - whoExit * 28) || 0;
  const whoTextReveal = clamp01(
    easeOutCubic(remap(progress, 0.78, 0.83, 0, 1)) * (1 - whoExit),
  );

  // ACT VI: "Event Info" Blood-Moon Quidditch Stadium Backdrop [0.87 -> 1.00]
  const eventsBgOpacity = easeInOutSine(remap(progress, 0.86, 0.93, 0, 1));
  const eventsBgScale = 1;
  const eventsReveal = easeOutCubic(remap(progress, 0.90, 0.96, 0, 1));
  const eventsOffsetY = (1 - eventsReveal) * 28 || 0;

  // WebGL vortex peaks while plunging through the O, with a gentler swirl diving into the castle
  const oVortexUp = easeInOutSine(remap(progress, 0.09, 0.30, 0, 1));
  const oVortexDown = easeInOutSine(remap(progress, 0.32, 0.45, 0, 1));
  const castleDiveUp = easeInOutSine(remap(progress, 0.505, 0.52, 0, 1));
  const castleDiveDown = easeInOutSine(remap(progress, 0.52, 0.535, 0, 1));
  const mistVortex = clamp01(
    oVortexUp * (1 - oVortexDown) + 0.36 * castleDiveUp * (1 - castleDiveDown),
  );

  return {
    chapter,
    progress,
    alohomoraScale,
    alohomoraOpacity,
    keyholeShadowOpacity,
    portalFlashIntensity,
    castleOpacity,
    castleScale,
    castleOffsetYPercent,
    castleZoomProgress,
    laneProgress,
    gateOpen,
    laneWalk,
    paperProgress,
    crestReveal,
    elysiumReveal,
    elysiumGroupOpacity,
    elysiumScale,
    elysiumOffsetY,
    subtitleReveal,
    mistVortex,
    mapProgress,
    chamberDepth,
    plaqueReveal,
    plaqueOffsetY,
    inkReveal,
    whoReveal,
    whoScale,
    whoOffsetY,
    whoTextReveal,
    eventsBgOpacity,
    eventsBgScale,
    eventsReveal,
    eventsOffsetY,
  };
}

/** Bring the center forward first, then sweep light across the settled letters. */
export function evaluateLetterEmergence(
  reveal: number,
  letterIndex: number,
  totalLetters: number,
  motionEase = easeOutCubic,
) {
  const center = (totalLetters - 1) / 2;
  const offset = letterIndex - center;
  const delay = Math.abs(offset) * 0.065;
  const local = clamp01((reveal - delay) / 0.55);
  const remaining = 1 - motionEase(local);
  const glintTime = 0.56 + letterIndex * 0.05;

  return {
    opacity: easeInOutSine(local),
    translateX: -offset * 0.12 * remaining || 0,
    translateY: 0.22 * remaining,
    rotation: -offset * 19 * remaining,
    scale: 1 - 0.42 * remaining,
    glint: easeInOutSine(clamp01(1 - Math.abs(reveal - glintTime) / 0.14)),
  };
}

/**
 * Computes sequential ink-seep reveal parameters for a line/clause on the fallen parchment.
 */
export function evaluateInkLineReveal(
  inkReveal: number,
  lineIndex: number,
  totalLines: number,
): InkLineReveal {
  const safeTotal = Math.max(1, totalLines);
  const clamped = clamp01(inkReveal);

  // Overlap consecutive ink strokes slightly so writing feels fluid and continuous
  const windowSpan = Math.min(1, 1.3 / safeTotal);
  const start =
    safeTotal === 1
      ? 0
      : (lineIndex / (safeTotal - 1)) * (1 - windowSpan);
  const rawLocal = clamp01((clamped - start) / windowSpan);
  const progress = easeInOutSine(rawLocal);

  return {
    progress,
    opacity: progress,
    translateY: (1 - progress) * 5,
  };
}

/**
 * Target scroll progress values for chapter jump buttons.
 */
export const CHAPTER_SCROLL_TARGETS: Record<ScrollChapterId, number> = {
  alohomora: 0,
  passage: 0.22,
  elysium: 0.50,
  about: 0.645,
  who: 0.82,
  events: 0.97,
  members: 1,
};

// Keep navigation and touch scrolling on the same piecewise-linear scale.
// The map gets most of four screens, with a shorter handoff to the countdown.
export function sceneFromScroll(fraction: number) {
  const t = clamp01(fraction);
  if (t <= 0.245) return remap(t, 0, 0.245, 0.50, 0.58);
  if (t <= 0.46) return remap(t, 0.245, 0.46, 0.58, 0.65);
  if (t <= 0.75) return remap(t, 0.46, 0.75, 0.65, 0.68);
  if (t <= 0.81) return remap(t, 0.75, 0.81, 0.68, 0.70);
  return remap(t, 0.81, 1, 0.70, 1);
}

export function scrollFromScene(progress: number) {
  if (progress <= 0.58) return remap(progress, 0.50, 0.58, 0, 0.245);
  if (progress <= 0.65) return remap(progress, 0.58, 0.65, 0.245, 0.46);
  if (progress <= 0.68) return remap(progress, 0.65, 0.68, 0.46, 0.75);
  if (progress <= 0.70) return remap(progress, 0.68, 0.70, 0.75, 0.81);
  return remap(progress, 0.70, 1, 0.81, 1);
}

/**
 * Procedural storm lightning envelope [0, 1] driven by elapsed seconds.
 * Produces eerie, sparse double-flicker Harry Potter thunder flashes.
 */
export function evaluateStormLightning(elapsedSeconds: number): number {
  const cycle = 9.5;
  const local = ((elapsedSeconds % cycle) + cycle) % cycle;

  const pulse1 = Math.exp(-Math.pow((local - 6.2) / 0.085, 2));
  const pulse2 = 0.65 * Math.exp(-Math.pow((local - 6.52) / 0.14, 2));
  return clamp01(pulse1 + pulse2);
}