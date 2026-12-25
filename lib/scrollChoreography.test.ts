import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAPTER_SCROLL_TARGETS,
  spellZoom,
  sceneFromScroll,
  scrollFromScene,
  computeNormalizedScrollProgress,
  runwayScrollFraction,
  runwayScrollOffset,
  evaluateInkLineReveal,
  evaluateLetterEmergence,
  evaluateScrollChoreography,
  evaluateStormLightning,
} from './scrollChoreography';

test('the live O zoom stays continuous while the full word stops growing', () => {
  for (let step = 0; step <= 500; step++) {
    const stage = evaluateScrollChoreography(step / 1000);
    const { word, aperture, halo } = spellZoom(stage.alohomoraScale);
    assert.ok(word >= 1 && word <= 8);
    assert.ok(aperture >= 1);
    assert.ok(Math.abs(word * aperture - stage.alohomoraScale) < 0.0001);
    assert.ok(halo >= 0 && halo <= 1);
  }
  assert.deepEqual(spellZoom(1), { word: 1, aperture: 1, halo: 1 });
  assert.deepEqual(spellZoom(24), { word: 8, aperture: 3, halo: 0 });
});

test('scrolling back stops at Elysium and later chapter links round-trip', () => {
  for (const fraction of [-0.1, 0]) {
    assert.equal(evaluateScrollChoreography(sceneFromScroll(fraction)).chapter, 'elysium');
  }
  for (const progress of Object.values(CHAPTER_SCROLL_TARGETS)) {
    assert.equal(sceneFromScroll(scrollFromScene(progress)), Math.max(0.5, progress));
  }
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
  const aboutFinal = evaluateScrollChoreography(0.70);

  // Act I: Alohomora
  assert.equal(start.chapter, 'alohomora');
  assert.equal(start.alohomoraScale, 1);
  assert.equal(start.alohomoraOpacity, 1);
  assert.equal(start.castleOpacity, 0);
  assert.equal(start.castleZoomProgress, 0);
  assert.equal(start.inkReveal, 0);
  assert.equal(start.chamberDepth, 0);

  // Act II: Plunging into O
  assert.equal(midZoom.chapter, 'passage');
  assert.ok(midZoom.alohomoraScale > 5, 'Should zoom aggressively into the O');
  assert.ok(midZoom.keyholeShadowOpacity > 0.5);
  assert.ok(midZoom.mistVortex > 0.5);

  // O -> Castle Handoff
  assert.equal(evaluateScrollChoreography(0.289).alohomoraOpacity, 0);
  assert.equal(handoff.alohomoraOpacity, 0);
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
  assert.equal(elysiumPeak.inkReveal, 0);

  // Act IV-A: Smooth zoom deep into the gothic castle keep
  assert.ok(castleZoomMid.castleZoomProgress > 0.4, 'Castle zoom should actively plunge inward');
  assert.ok(castleZoomMid.castleScale > elysiumPeak.castleScale + 0.6, 'Castle should scale significantly larger during zoom');
  assert.equal(castleZoomMid.elysiumGroupOpacity, 0);

  assert.equal(aboutFinal.chapter, 'who');
  assert.equal(aboutFinal.castleZoomProgress, 1);
  assert.ok(aboutFinal.castleScale >= 2.5, 'Castle finishes zoomed deep into the keep');
  assert.equal(aboutFinal.castleOpacity, 0);
  assert.equal(aboutFinal.chamberDepth, 1);
  assert.equal(aboutFinal.inkReveal, 1);
});

test('The gate opens after the title clears and the clock settles before About', () => {
  const lane = evaluateScrollChoreography(sceneFromScroll(0.27));
  assert.equal(lane.elysiumGroupOpacity, 0);
  assert.ok(lane.laneProgress > 0 && lane.laneProgress < 1);
  const clock = evaluateScrollChoreography(sceneFromScroll(0.45));
  assert.equal(clock.laneProgress, 1);
  assert.equal(clock.chamberDepth, 0);

  let previous = evaluateScrollChoreography(0.50);
  for (let step = 501; step <= 700; step++) {
    const frame = evaluateScrollChoreography(step / 1000);
    assert.ok(frame.laneProgress >= previous.laneProgress);
    assert.ok(frame.elysiumGroupOpacity <= previous.elysiumGroupOpacity);
    assert.ok(frame.castleZoomProgress >= previous.castleZoomProgress);
    assert.ok(frame.castleZoomProgress - previous.castleZoomProgress < 0.1);
    assert.ok(frame.chamberDepth >= previous.chamberDepth);
    assert.equal(frame.castleOpacity, frame.chamberDepth === 1 ? 0 : 1);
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
  assert.equal(CHAPTER_SCROLL_TARGETS.about, 0.645);
});

test('clock, overhead view, ink and map occur in order in both directions', () => {
  for (let i = 0; i <= 1000; i++) {
    const t = i / 1000;
    const progress = sceneFromScroll(t);
    assert.ok(Math.abs(scrollFromScene(progress) - t) < 1e-12);
    const stage = evaluateScrollChoreography(progress);
    if (stage.paperProgress > 0) assert.equal(stage.laneProgress, 1);
    if (stage.inkReveal > 0) assert.equal(stage.paperProgress, 1);
    if (stage.chamberDepth > 0) assert.equal(stage.inkReveal, 1);
  }
  const page = evaluateScrollChoreography(CHAPTER_SCROLL_TARGETS.about);
  assert.equal(page.inkReveal, 1);
  assert.equal(page.chamberDepth, 0);
});

test('mobile camera retains fractional movement at 60 Hz through a reversal', () => {
  const distance = 8200;
  for (const key of ['castleZoomProgress', 'laneProgress', 'paperProgress', 'inkReveal', 'chamberDepth', 'mapProgress'] as const) {
    const start = scrollFromScene({
      castleZoomProgress: 0.515, laneProgress: 0.55, paperProgress: 0.59,
      inkReveal: 0.625, chamberDepth: 0.665, mapProgress: 0.667,
    }[key]);
    const values = Array.from({ length: 121 }, (_, i) => {
      const y = distance * start + (i <= 60 ? i : 120 - i) * 0.5;
      return evaluateScrollChoreography(sceneFromScroll(computeNormalizedScrollProgress(y, distance + 844, 844)))[key];
    });
    for (let i = 1; i <= 60; i++) {
      assert.ok(values[i] > values[i - 1], key);
      assert.equal(values[i], values[120 - i]);
    }
  }
});

test('mobile sky stays fixed through assembly and meets the gate zoom without a jump', () => {
  const end = evaluateScrollChoreography(0.5);
  for (let i = 290; i <= 500; i++) {
    const frame = evaluateScrollChoreography(i / 1000, undefined, true);
    assert.equal(frame.castleScale, end.castleScale);
    assert.equal(frame.castleOffsetYPercent, 0);
  }
  for (const progress of [0.5, 0.50001, 0.516, 0.533]) {
    const mobile = evaluateScrollChoreography(progress, undefined, true);
    const desktop = evaluateScrollChoreography(progress);
    assert.equal(mobile.castleScale, desktop.castleScale);
    assert.equal(mobile.castleZoomProgress, desktop.castleZoomProgress);
    assert.equal(mobile.castleOffsetYPercent, desktop.castleOffsetYPercent);
  }
  assert.ok(evaluateScrollChoreography(0.32).castleScale > end.castleScale);
});

test('mobile gate clears before lane travel and the camera still reaches the clock', () => {
  let previous = evaluateScrollChoreography(0.516, undefined, true);
  assert.equal(previous.gateOpen, 0);
  assert.equal(previous.laneWalk, 0);
  for (let i = 5161; i <= 5760; i++) {
    const frame = evaluateScrollChoreography(i / 10000, undefined, true);
    assert.ok(frame.gateOpen >= previous.gateOpen);
    assert.ok(frame.laneWalk >= previous.laneWalk);
    if (frame.gateOpen < 1) assert.equal(frame.laneWalk, 0);
    if (frame.laneWalk > 0 && previous.laneWalk === 0) assert.ok(frame.laneWalk < 0.003);
    previous = frame;
  }
  assert.equal(previous.laneWalk, 1);
});

test('the parchment map follows the completed letter and settles on Who Are We', () => {
  for (let i = 650; i <= 680; i++) {
    const stage = evaluateScrollChoreography(i / 1000);
    assert.equal(stage.inkReveal, 1);
  }
  assert.equal(evaluateScrollChoreography(0.65).mapProgress, 0);
  assert.ok(scrollFromScene(0.68) - scrollFromScene(0.65) >= 0.28);
  const end = evaluateScrollChoreography(sceneFromScroll(1));
  assert.equal(end.chapter, 'who');
  assert.equal(end.mapProgress, 1);
  assert.equal(scrollFromScene(CHAPTER_SCROLL_TARGETS.who), 1);
  assert.equal(evaluateScrollChoreography(0.68).chamberDepth, 1);
});

test('the paper covers the finished letter in one viewport on desktop and mobile', () => {
  for (const [height, viewport] of [[6280, 1000], [6140, 848]]) {
    const liftStart = height - viewport;
    assert.equal(sceneFromScroll(runwayScrollFraction(liftStart, height, viewport)), 0.65);
    assert.equal(runwayScrollOffset(scrollFromScene(CHAPTER_SCROLL_TARGETS.who), height, viewport), height);
    for (const y of [0, liftStart / 2, liftStart, liftStart + viewport / 2, height]) {
      const fraction = runwayScrollFraction(y, height, viewport);
      assert.ok(Math.abs(runwayScrollOffset(fraction, height, viewport) - y) < 0.001);
    }
  }
});
