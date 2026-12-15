import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALOHOMORA_DESKTOP_SRC,
  ALOHOMORA_MOBILE_O_FOCAL,
  ALOHOMORA_MOBILE_SRC,
  ALOHOMORA_O_FOCAL,
  CHAPTER_SCROLL_TARGETS,
  computeCanvasPortalDrawParams,
  computeNormalizedScrollProgress,
  computePortalFrameLayout,
  evaluateInkLineReveal,
  evaluateLetterEmergence,
  evaluateScrollChoreography,
  evaluateStormLightning,
} from './scrollChoreography';

test('ALOHOMORA focal points target the exact center aperture of the middle O on desktop and mobile', () => {
  assert.ok(ALOHOMORA_O_FOCAL.originXPercent > 48 && ALOHOMORA_O_FOCAL.originXPercent < 51);
  assert.ok(ALOHOMORA_O_FOCAL.originYPercent > 47 && ALOHOMORA_O_FOCAL.originYPercent < 50);
  assert.ok(ALOHOMORA_MOBILE_O_FOCAL.originXPercent > 48 && ALOHOMORA_MOBILE_O_FOCAL.originXPercent < 51);
  assert.ok(ALOHOMORA_MOBILE_O_FOCAL.originYPercent > 46 && ALOHOMORA_MOBILE_O_FOCAL.originYPercent < 50);
});

test('desktop uses landscape tapestry cover while portrait mobile uses dedicated vertical blueprint at exact viewport width', () => {
  const desktop = computePortalFrameLayout(1440, 900);
  assert.equal(desktop.mode, 'landscape-cover');
  assert.equal(desktop.imageSrc, ALOHOMORA_DESKTOP_SRC);
  assert.ok(desktop.widthPx >= 1440);
  assert.ok(desktop.heightPx >= 900);

  for (const [mobileW, mobileH] of [
    [360, 740],
    [375, 667],
    [390, 844],
    [430, 932],
  ]) {
    const mobile = computePortalFrameLayout(mobileW, mobileH);
    assert.equal(mobile.mode, 'portrait-blueprint');
    assert.equal(mobile.imageSrc, ALOHOMORA_MOBILE_SRC);
    assert.equal(mobile.widthPx, mobileW);
    assert.equal(mobile.focalPoint, ALOHOMORA_MOBILE_O_FOCAL);
  }
});

test('canvas portal draw params preserve exact middle-O screen anchor from 1x through 26x zoom on tall Android phones', () => {
  const vw = 393;
  const vh = 873;
  const layout = computePortalFrameLayout(vw, vh);
  const atRest = computeCanvasPortalDrawParams(vw, vh, layout, 1);
  const atMaxZoom = computeCanvasPortalDrawParams(vw, vh, layout, 26);

  assert.equal(atRest.drawW, layout.widthPx);
  assert.equal(atRest.drawH, layout.heightPx);

  const restPivotX =
    atRest.drawX + atRest.drawW * (layout.focalPoint.originXPercent / 100);
  const restPivotY =
    atRest.drawY + atRest.drawH * (layout.focalPoint.originYPercent / 100);
  const zoomPivotX =
    atMaxZoom.drawX +
    atMaxZoom.drawW * (layout.focalPoint.originXPercent / 100);
  const zoomPivotY =
    atMaxZoom.drawY +
    atMaxZoom.drawH * (layout.focalPoint.originYPercent / 100);

  assert.ok(Math.abs(restPivotX - zoomPivotX) < 0.001);
  assert.ok(Math.abs(restPivotY - zoomPivotY) < 0.001);
});

test('scroll normalization snaps mobile rubber-band overscroll cleanly to exact 0 and 1', () => {
  assert.equal(computeNormalizedScrollProgress(-24, 3000, 800), 0);
  assert.equal(computeNormalizedScrollProgress(1.5, 3000, 800), 0);
  assert.equal(computeNormalizedScrollProgress(2199, 3000, 800), 1);
  assert.equal(computeNormalizedScrollProgress(2300, 3000, 800), 1);
  assert.ok(Math.abs(computeNormalizedScrollProgress(1100, 3000, 800) - 0.5) < 0.001);
});

test('Scroll choreography progresses smoothly through Alohomora -> O Zoom -> Elysium -> Castle Zoom -> Emerald About Ink', () => {
  const start = evaluateScrollChoreography(0);
  const midZoom = evaluateScrollChoreography(0.28);
  const handoff = evaluateScrollChoreography(0.32);
  const elysiumPeak = evaluateScrollChoreography(CHAPTER_SCROLL_TARGETS.elysium);
  const castleZoomMid = evaluateScrollChoreography(0.61);
  const aboutFinal = evaluateScrollChoreography(CHAPTER_SCROLL_TARGETS.about);

  // Act I: Alohomora
  assert.equal(start.chapter, 'alohomora');
  assert.equal(start.alohomoraScale, 1);
  assert.equal(start.alohomoraOpacity, 1);
  assert.equal(start.castleOpacity, 0);
  assert.equal(start.castleZoomProgress, 0);
  assert.equal(start.plaqueReveal, 0);
  assert.equal(start.inkReveal, 0);
  assert.equal(start.chamberDepth, 0);

  // Act II: Plunging into O
  assert.equal(midZoom.chapter, 'passage');
  assert.ok(midZoom.alohomoraScale > 5, 'Should zoom aggressively into the O');
  assert.ok(midZoom.keyholeShadowOpacity > 0.5);
  assert.ok(midZoom.mistVortex > 0.5);

  // O -> Castle Handoff
  assert.ok(handoff.portalFlashIntensity > 0.85);
  assert.ok(handoff.castleOpacity > 0.1);

  // Act III: Elysium settled heroically over gothic castle
  assert.equal(elysiumPeak.chapter, 'elysium');
  assert.equal(elysiumPeak.alohomoraOpacity, 0);
  assert.equal(elysiumPeak.castleOpacity, 1);
  assert.equal(elysiumPeak.castleZoomProgress, 0);
  assert.equal(elysiumPeak.crestReveal, 1);
  assert.equal(elysiumPeak.elysiumReveal, 1);
  assert.equal(elysiumPeak.elysiumGroupOpacity, 1);
  assert.equal(elysiumPeak.subtitleReveal, 1);
  assert.equal(elysiumPeak.plaqueReveal, 0);
  assert.equal(elysiumPeak.inkReveal, 0);

  // Act IV-A: Smooth zoom deep into the gothic castle keep
  assert.ok(castleZoomMid.castleZoomProgress > 0.4, 'Castle zoom should actively plunge inward');
  assert.ok(castleZoomMid.castleScale > elysiumPeak.castleScale + 0.6, 'Castle should scale significantly larger during zoom');
  assert.equal(castleZoomMid.elysiumGroupOpacity, 0);

  // Act IV-B: Emerald About plaque & ink text settled cleanly
  assert.equal(aboutFinal.chapter, 'about');
  assert.equal(aboutFinal.castleZoomProgress, 1);
  assert.ok(aboutFinal.castleScale >= 2.5, 'Castle finishes zoomed deep into the keep');
  assert.equal(aboutFinal.castleOpacity, 0);
  assert.equal(aboutFinal.chamberDepth, 1);
  assert.equal(aboutFinal.plaqueReveal, 1);
  assert.equal(aboutFinal.plaqueOffsetY, 0);
  assert.equal(aboutFinal.inkReveal, 1);
});

test('Elysium crossfades into About without a sudden zoom or plaque entrance', () => {
  const overlap = evaluateScrollChoreography(0.58);
  assert.ok(overlap.elysiumGroupOpacity > 0 && overlap.plaqueReveal > 0);

  let previous = evaluateScrollChoreography(0.50);
  for (let step = 51; step <= 70; step++) {
    const frame = evaluateScrollChoreography(step / 100);
    assert.ok(frame.elysiumGroupOpacity <= previous.elysiumGroupOpacity);
    assert.ok(frame.castleZoomProgress >= previous.castleZoomProgress);
    assert.ok(frame.castleZoomProgress - previous.castleZoomProgress < 0.1);
    assert.ok(frame.chamberDepth >= previous.chamberDepth);
    assert.equal(frame.castleOpacity, frame.chamberDepth === 1 ? 0 : 1);
    assert.ok(frame.plaqueReveal >= previous.plaqueReveal);
    assert.ok(frame.plaqueReveal - previous.plaqueReveal < 0.16);
    previous = frame;
  }
});

test('ink-seep reveal writes earlier lines before later lines and settles completely crisp at 1', () => {
  const startLine = evaluateInkLineReveal(0, 0, 5);
  assert.equal(startLine.progress, 0);
  assert.equal(startLine.opacity, 0);

  const midFirst = evaluateInkLineReveal(0.35, 0, 5);
  const midLast = evaluateInkLineReveal(0.35, 4, 5);
  assert.ok(midFirst.progress > midLast.progress, 'First ink line must lead later lines');
  assert.ok(midFirst.progress > 0.9);
  assert.equal(midLast.progress, 0);

  for (let i = 0; i < 5; i++) {
    const done = evaluateInkLineReveal(1, i, 5);
    assert.equal(done.progress, 1);
    assert.equal(done.opacity, 1);
    assert.equal(done.translateY, 0);
    let previous = evaluateInkLineReveal(0, i, 5);
    for (let step = 1; step <= 100; step++) {
      const line = evaluateInkLineReveal(step / 100, i, 5);
      assert.ok(line.opacity >= previous.opacity);
      assert.ok(line.translateY <= previous.translateY);
      previous = line;
    }
  }
});

test('per-letter Elysium emergence reveals center letters before outer letters and settles cleanly at 1', () => {
  const midCenter = evaluateLetterEmergence(0.45, 3, 7);
  const midEdge = evaluateLetterEmergence(0.45, 0, 7);
  assert.ok(midCenter.opacity > midEdge.opacity, 'Center letters should emerge first');

  for (let i = 0; i < 7; i++) {
    const settled = evaluateLetterEmergence(1, i, 7);
    assert.equal(settled.opacity, 1);
    assert.equal(settled.translateY, 0);
    assert.equal(settled.translateX, 0);
    assert.equal(settled.scale, 1);
  }
});

test('storm lightning envelope stays dark most of the time and spikes cleanly on thunder moments', () => {
  assert.ok(evaluateStormLightning(1.0) < 0.01);
  assert.ok(evaluateStormLightning(6.2) > 0.95);
  assert.ok(evaluateStormLightning(6.52) > 0.55);
  assert.equal(CHAPTER_SCROLL_TARGETS.alohomora, 0);
  assert.equal(CHAPTER_SCROLL_TARGETS.elysium, 0.50);
  assert.equal(CHAPTER_SCROLL_TARGETS.about, 0.70);
});
