export type ScrollChapterId =
  | 'alohomora'
  | 'passage'
  | 'elysium'
  | 'about'
  | 'who'
  | 'events';

export interface PortalFocalPoint {
  /** Horizontal focal percentage inside the Alohomora artwork */
  originXPercent: number;
  /** Vertical focal percentage inside the Alohomora artwork */
  originYPercent: number;
}

export const ALOHOMORA_DESKTOP_SRC = '/assets/webp/alohomora-desktop.webp';
export const ALOHOMORA_MOBILE_SRC = '/assets/webp/alohomora-mobile.webp';
export const CASTLE_ARTWORK_SRC = '/assets/webp/gothic-castle.webp';
export const CLUB_CREST_SRC = '/assets/webp/literary-club-crest.webp';
export const EVENTS_STADIUM_SRC = '/assets/webp/events-stadium-bg.webp';

/**
 * Exact hollow center of the middle "O" in ALOHOMORA inside
 * /assets/aistudio/Frame_2__1__bb53901e.png (1920x1080):
 * measured center x = 949px (49.43%), y = 524px (48.52%).
 */
export const ALOHOMORA_O_FOCAL: PortalFocalPoint = {
  originXPercent: 49.43,
  originYPercent: 48.52,
};

/**
 * Exact hollow center of the middle "O" in ALOHOMORA inside
 * /assets/aistudio/Enchanted_Alohomora_Gothic_Blueprint_a0fc4e16.png (937x1678):
 * measured center x = 463px (49.41%), y = 805px (47.97%).
 */
export const ALOHOMORA_MOBILE_O_FOCAL: PortalFocalPoint = {
  originXPercent: 49.41,
  originYPercent: 47.97,
};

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
  /** Vertical parallax offset in % tracking smoothly toward the castle spire/windows */
  castleOffsetYPercent: number;
  /** Normalized smooth zoom-into-castle progress [0, 1] during Act III -> Act IV */
  castleZoomProgress: number;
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
  /** Opacity of the initial "Scroll to unlock" hint */
  scrollHintOpacity: number;
  /** Deep emerald castle-interior sanctuary atmosphere progress [0, 1] */
  chamberDepth: number;
  /** Reveal progress [0, 1] for the carved emerald About plaque */
  plaqueReveal: number;
  /** GPU scale for the About plaque emergence */
  plaqueScale: number;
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
  /** Percentage where solid inked text ends (used for soft feathered ink-seep mask) */
  maskSolidPct: number;
  /** Percentage where feathered wet ink edge fades to transparent */
  maskFadePct: number;
  /** Transient wet-ink shimmer intensity peaking mid-write and drying to 0 at rest */
  wetSheen: number;
}

export interface PortalFrameLayout {
  mode: 'landscape-cover' | 'portrait-blueprint';
  imageSrc: string;
  focalPoint: PortalFocalPoint;
  widthPx: number;
  heightPx: number;
  /** True only when a tall phone viewport exceeds the portrait image height */
  needsVerticalFeather: boolean;
  /** Maximum scale needed to plunge fully through the hollow core of the O */
  maxZoomScale: number;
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

/**
 * Computes responsive dimensions and artwork selection for the ALOHOMORA portal:
 * - On desktop/landscape: uses the 16:9 desktop tapestry full-bleed (cover).
 * - On portrait mobile: uses the dedicated 937x1678 vertical mobile blueprint
 *   fitted to 100% of viewport width so ALOHOMORA is never clipped horizontally
 *   on narrow or tall phones, while locking transformOrigin to the middle "O".
 */
export function computePortalFrameLayout(
  viewportWidth: number,
  viewportHeight: number,
): PortalFrameLayout {
  const safeW = Math.max(320, viewportWidth);
  const safeH = Math.max(480, viewportHeight);
  const desktopAspect = 1920 / 1080;
  const mobileAspect = 937 / 1678;
  const viewportAspect = safeW / safeH;

  if (viewportAspect >= 1.0) {
    const coverWidth = Math.max(safeW, safeH * desktopAspect);
    const coverHeight = coverWidth / desktopAspect;
    return {
      mode: 'landscape-cover',
      imageSrc: ALOHOMORA_DESKTOP_SRC,
      focalPoint: ALOHOMORA_O_FOCAL,
      widthPx: Math.round(coverWidth),
      heightPx: Math.round(coverHeight),
      needsVerticalFeather: false,
      maxZoomScale: 24,
    };
  }

  // Portrait mobile: fit exact viewport width so full-width ALOHOMORA never clips left/right
  const fittedWidth = Math.round(safeW);
  const fittedHeight = Math.round(fittedWidth / mobileAspect);
  return {
    mode: 'portrait-blueprint',
    imageSrc: ALOHOMORA_MOBILE_SRC,
    focalPoint: ALOHOMORA_MOBILE_O_FOCAL,
    widthPx: fittedWidth,
    heightPx: fittedHeight,
    needsVerticalFeather: fittedHeight < safeH,
    maxZoomScale: 26,
  };
}

export interface CanvasPortalDrawParams {
  drawX: number;
  drawY: number;
  drawW: number;
  drawH: number;
  frameTop: number;
  frameBottom: number;
}

/**
 * Computes the exact destination rectangle for drawing the ALOHOMORA image onto a
 * fixed viewport-sized GPU canvas while zooming smoothly around the middle "O".
 * Eliminates mobile Chromium/Brave CSS scale3d(26x) + mask-image tile eviction bugs.
 */
export function computeCanvasPortalDrawParams(
  viewportWidth: number,
  viewportHeight: number,
  layout: PortalFrameLayout,
  scale: number,
): CanvasPortalDrawParams {
  const safeScale = Math.max(1, Number.isFinite(scale) ? scale : 1);
  const frameLeft = (viewportWidth - layout.widthPx) / 2;
  const frameTop = (viewportHeight - layout.heightPx) / 2;
  const pivotX =
    frameLeft + layout.widthPx * (layout.focalPoint.originXPercent / 100);
  const pivotY =
    frameTop + layout.heightPx * (layout.focalPoint.originYPercent / 100);

  const drawW = layout.widthPx * safeScale;
  const drawH = layout.heightPx * safeScale;
  const drawX = pivotX - (pivotX - frameLeft) * safeScale;
  const drawY = pivotY - (pivotY - frameTop) * safeScale;

  return {
    drawX,
    drawY,
    drawW,
    drawH,
    frameTop,
    frameBottom: frameTop + layout.heightPx,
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
 * Deterministic 4-act scroll choreography evaluator mapping normalized scroll [0, 1]:
 *   Act I    [0.00 - 0.16]: Alohomora resting & tension pull
 *   Act II   [0.16 - 0.40]: Zoom into the middle "O" & emerald portal handoff
 *   Act III  [0.40 - 0.66]: Gothic Castle & "Elysium" Harry Potter reveal
 *   Act IV-A [0.66 - 0.84]: Smooth camera zoom deep into the gothic castle keep
 *   Act IV-B [0.80 - 1.00]: Emerald About plaque emergence & ink-seep text reveal
 */
export function evaluateScrollChoreography(
  rawProgress: number,
  maxZoomScale = 24,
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

  // ACT III -> ACT IV-A: Gothic castle enters [0.29 -> 0.41], settles cleanly, then
  // smoothly zooms deep into the glowing castle keep [0.51 -> 0.66]
  const castleEnter = easeOutCubic(remap(progress, 0.29, 0.41, 0, 1));
  const castleZoomProgress = easeInOutCubic(remap(progress, 0.51, 0.66, 0, 1));
  const chamberDepth = easeInOutSine(remap(progress, 0.56, 0.66, 0, 1));

  // Keep a moody emerald silhouette of the zoomed castle visible behind About & Who Are We
  const castleOpacity = clamp01(castleEnter * (1 - chamberDepth * 0.68));

  const castleSettleScale =
    1.18 - 0.16 * easeOutCubic(remap(progress, 0.29, 0.49, 0, 1));
  const castleScale = castleSettleScale + castleZoomProgress * 1.48;
  const castleOffsetYPercent =
    4 - 4 * easeOutCubic(remap(progress, 0.29, 0.49, 0, 1)) - castleZoomProgress * 4.5 || 0;

  // Literary Club crest crowns the castle [0.36 -> 0.46], glides away into castle zoom [0.51 -> 0.58]
  const crestIn = easeOutCubic(remap(progress, 0.36, 0.46, 0, 1));
  const elysiumExit = easeInOutSine(remap(progress, 0.51, 0.58, 0, 1));
  const crestReveal = clamp01(crestIn * (1 - elysiumExit));

  // Forged Harry-P "Elysium" title letters emerge [0.38 -> 0.48], then glide away [0.51 -> 0.58]
  const elysiumReveal = easeOutCubic(remap(progress, 0.38, 0.48, 0, 1));
  const elysiumGroupOpacity = clamp01(
    (elysiumReveal > 0.005 ? 1 : 0) * (1 - elysiumExit),
  );
  const elysiumScale = 0.8 + 0.2 * elysiumReveal + elysiumExit * 0.16;
  const elysiumOffsetY = -elysiumExit * 38 || 0;

  // Subtitle appears cleanly [0.43 -> 0.50] and exits smoothly [0.51 -> 0.57]
  const subtitleIn = easeOutCubic(remap(progress, 0.43, 0.50, 0, 1));
  const subtitleExit = easeInOutSine(remap(progress, 0.51, 0.57, 0, 1));
  const subtitleReveal = clamp01(subtitleIn * (1 - subtitleExit));

  // ACT IV: Carved Emerald & Silver-Verdigris About Plaque [0.58 -> 0.74]
  const plaqueIn = easeOutCubic(remap(progress, 0.58, 0.65, 0, 1));
  const plaqueExit = easeInOutSine(remap(progress, 0.70, 0.75, 0, 1));
  const plaqueReveal = clamp01(plaqueIn * (1 - plaqueExit));
  const plaqueScale = 0.88 + 0.12 * plaqueIn + plaqueExit * 0.04;
  const plaqueOffsetY = ((1 - plaqueIn) * 36 - plaqueExit * 28) || 0;

  // Magical ink writing sweeps smoothly across the About text [0.61 -> 0.70]
  const inkReveal = clamp01((progress - 0.61) / (0.70 - 0.61));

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
  const castleDiveUp = easeInOutSine(remap(progress, 0.52, 0.60, 0, 1));
  const castleDiveDown = easeInOutSine(remap(progress, 0.61, 0.68, 0, 1));
  const mistVortex = clamp01(
    oVortexUp * (1 - oVortexDown) + 0.36 * castleDiveUp * (1 - castleDiveDown),
  );

  // Initial scroll hint fades promptly once scrolling starts
  const scrollHintOpacity = 1 - clamp01(progress / 0.06);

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
    crestReveal,
    elysiumReveal,
    elysiumGroupOpacity,
    elysiumScale,
    elysiumOffsetY,
    subtitleReveal,
    mistVortex,
    scrollHintOpacity,
    chamberDepth,
    plaqueReveal,
    plaqueScale,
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

/**
 * Computes per-letter Harry Potter emergence transforms for the 7 letters of "Elysium"
 * so outer letters converge slightly later with dramatic depth parallax.
 */
export function evaluateLetterEmergence(
  elysiumReveal: number,
  letterIndex: number,
  totalLetters: number,
): { opacity: number; translateY: number; scale: number; translateX: number } {
  const centerIndex = (totalLetters - 1) / 2;
  const distFromCenter = Math.abs(letterIndex - centerIndex);
  const signedOffset = letterIndex - centerIndex;

  const delay = distFromCenter * 0.075;
  const localT = easeOutCubic(
    clamp01((elysiumReveal - delay) / Math.max(0.25, 1 - delay * 1.15)),
  );

  return {
    opacity: localT,
    translateY: (1 - localT) * (16 + distFromCenter * 5),
    scale: 0.78 + localT * 0.22,
    translateX: (1 - localT) * signedOffset * 10 || 0,
  };
}

/**
 * Computes sequential ink-seep reveal parameters for a line/clause inside the About plaque.
 * Mimics dark enchanted quill ink soaking smoothly left-to-right into antique parchment-metal.
 */
export function evaluateInkLineReveal(
  inkReveal: number,
  lineIndex: number,
  totalLines: number,
): InkLineReveal {
  const safeTotal = Math.max(1, totalLines);
  const clamped = clamp01(inkReveal);

  // Overlap consecutive ink strokes slightly so writing feels fluid and continuous
  const windowSpan = safeTotal === 1 ? 1 : 0.34;
  const start =
    safeTotal === 1
      ? 0
      : (lineIndex / (safeTotal - 1)) * (1 - windowSpan);
  const rawLocal = clamp01((clamped - start) / windowSpan);
  const progress = easeInOutSine(rawLocal);

  // Feathered wet-ink gradient sweeps from -24% -> 100% solid and 0% -> 126% transparent
  const maskSolidPct = Math.round((-22 + progress * 124) * 10) / 10;
  const maskFadePct = Math.round((progress * 126) * 10) / 10;
  const opacity = easeOutCubic(clamp01(rawLocal * 1.45));
  const translateY = ((1 - progress) * 5) || 0;
  // Wet ink sheen peaks mid-stroke and dries cleanly to 0 when settled
  const wetSheen = Math.sin(progress * Math.PI);

  return {
    progress,
    opacity,
    translateY,
    maskSolidPct,
    maskFadePct,
    wetSheen,
  };
}

/**
 * Target scroll progress values for chapter jump buttons.
 */
export const CHAPTER_SCROLL_TARGETS: Record<ScrollChapterId, number> = {
  alohomora: 0,
  passage: 0.22,
  elysium: 0.45,
  about: 0.68,
  who: 0.82,
  events: 0.97,
};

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
