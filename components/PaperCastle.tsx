'use client';

import Image from 'next/image';
import { createTimeline } from 'animejs';
import { memo, useLayoutEffect, useRef, type RefObject } from 'react';
import { CASTLE_PIECES, type ScrollStageValues } from '@/lib/scrollChoreography';

const [sky, ...cutouts] = CASTLE_PIECES;

export type CastleBuild = (stage: ScrollStageValues) => void;

const PaperCastle = memo(function PaperCastle({
  buildRef,
}: {
  buildRef: RefObject<CastleBuild | null>;
}) {
  const scene = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = scene.current;
    if (!root) return;
    const phone = window.matchMedia('(max-width: 767px), (pointer: coarse)');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const piece = (name: string) => root.querySelector<HTMLElement>(`[data-paper="${name}"]`)!;
    const build = createTimeline({ id: 'Paper castle assembly', autoplay: false });
    build.add(piece('courtyard'), {
      id: 'Courtyard rises', y: { from: '88%', to: '0%' },
      rotateX: { from: 65, to: 0 }, duration: 660, ease: 'out(3)',
    }, 0);
    build.add(piece('west'), {
      id: 'West wing unfolds', y: { from: '85%', to: '0%' },
      rotateX: { from: 72, to: 0 }, duration: 680, ease: 'out(3)',
    }, 140);
    build.add(piece('east'), {
      id: 'East wing unfolds', y: { from: '85%', to: '0%' },
      rotateX: { from: 72, to: 0 }, duration: 700, ease: 'out(3)',
    }, 290);
    build.add(piece('gate'), {
      id: 'Gatehouse opens', y: { from: '80%', to: '0%' },
      rotateX: { from: 68, to: 0 }, duration: 580, ease: 'out(3)',
    }, 480);
    build.add(piece('keep'), {
      id: 'High spire rises', y: { from: '90%', to: '0%' },
      rotateX: { from: 65, to: 0 }, duration: 860, ease: 'out(3)',
    }, 590);
    build.init();

    // Keep a bounded canvas through the full zoom, including reverse swipes.
    const canvas = root.querySelector('canvas')!;
    const context = canvas.getContext('2d');
    let composite: HTMLCanvasElement | undefined;
    const art = root.querySelector<HTMLElement>('.paper-stage')!;
    const pieces = CASTLE_PIECES.map((part) => ({ ...part, image: piece(part.name) as HTMLImageElement }));
    let current: ScrollStageValues | undefined;
    let loaded = false;
    let disposed = false;
    let width = 0, height = 0, artWidth = 0, artHeight = 0;
    const paint = () => {
      if (!current || !context || !loaded || !width || !height) return;
      const { castleScale: scale, castleZoomProgress: approach } = current;
      if (!approach || current.gateOpen === 1) {
        art.style.visibility = '';
        canvas.hidden = true;
        return;
      }
      const center = Math.min(1, approach * 2);
      const pan = scale - 1 + center * center * (3 - 2 * center);
      const x = width / 2 + pan * artWidth * 4.5 / 1600;
      const y = height / 2 - pan * (height * 0.05 + artHeight * 0.18);
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      context.clearRect(0, 0, width, height);
      if (composite) {
        // Sample just the viewport. Scaling a full CSS layer up to 10x can
        // force mobile browsers to rasterize new tiles throughout the swipe.
        const sx = composite.width / (scale * artWidth);
        const sy = composite.height / (scale * artHeight);
        const left = composite.width / 2 - x * sx;
        const top = composite.height / 2 - (y + scale * height * 0.05) * sy;
        context.drawImage(composite, left, top, width * sx, height * sy, 0, 0, width, height);
      } else {
        context.translate(x, y);
        context.scale(scale, scale);
        context.translate(-artWidth / 2, height * 0.05 - artHeight / 2);
        drawCastle(context);
      }
      art.style.visibility = 'hidden';
      canvas.hidden = false;
    };
    function drawCastle(context: CanvasRenderingContext2D) {
      context.beginPath();
      context.rect(0, 0, artWidth, artHeight);
      context.save();
      context.clip();
      for (const part of pieces) {
        if (part.name === 'sky') {
          const skyHeight = artWidth / 1.6;
          context.drawImage(part.image, 0, (artHeight - skyHeight) * 0.12, artWidth, skyHeight);
          // Match the portrait sky blend on the first frame of the cached zoom.
          if (phone.matches) {
            const horizon = context.createLinearGradient(0, 0, 0, artHeight * 0.08);
            horizon.addColorStop(0, '#102a34');
            horizon.addColorStop(1, '#102a3400');
            context.fillStyle = horizon;
            context.fillRect(0, 0, artWidth, artHeight * 0.08);
          }
        } else {
          context.drawImage(part.image, part.x * artWidth / 1600, part.y * artHeight / 1000,
            part.width * artWidth / 1600, part.height * artHeight / 1000);
        }
      }
      context.restore();
    }
    const prepare = () => {
      if (!loaded || !context) return;
      const mobile = phone.matches;
      width = root.clientWidth;
      height = root.clientHeight;
      artWidth = art.offsetWidth;
      artHeight = art.offsetHeight;
      if (!width || !height || !artWidth || !artHeight) return;
      const ratio = Math.min(devicePixelRatio, mobile ? 1.5 : 2, 2048 / Math.max(width, height));
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      if (mobile) {
        composite ??= document.createElement('canvas');
        composite.width = 1600;
        composite.height = 1000;
        const cached = composite.getContext('2d');
        if (cached) {
          cached.setTransform(1600 / artWidth, 0, 0, 1000 / artHeight, 0, 0);
          drawCastle(cached);
        } else {
          composite = undefined;
        }
      } else {
        composite = undefined;
      }
      paint();
    };
    const observer = new ResizeObserver(prepare);
    phone.addEventListener('change', prepare);
    observer.observe(root);
    observer.observe(art);
    Promise.all(pieces.map(({ image }) => image.decode())).then(() => {
      if (disposed) return;
      loaded = true;
      prepare();
    }).catch(() => { /* Leave the original paper layers visible. */ });

    // Run once per portal entry, including when scrolling stops mid-reveal.
    let entered = false;
    buildRef.current = (stage) => {
      const { progress } = stage;
      current = stage;
      paint();
      root.classList.toggle('paper-assembled', progress >= 0.5);
      if (progress < 0.29) {
        if (entered) build.pause().seek(0);
        entered = false;
      } else if (progress >= 0.5 || motion.matches) {
        if (build.progress < 1) build.pause().seek(build.duration);
        entered = true;
      } else if (!entered && progress >= 0.32) {
        entered = true;
        build.play();
      }
    };
    return () => {
      current = undefined;
      disposed = true;
      phone.removeEventListener('change', prepare);
      observer.disconnect();
      buildRef.current = null;
      build.revert();
    };
  }, [buildRef]);

  return (
    <div ref={scene} role="img" aria-label="A layered paper castle beneath a golden moon"
      className="paper-scene absolute inset-0 overflow-hidden">
      <div className="paper-stage">
        <Image data-paper="sky" alt="" unoptimized loading="eager"
          src="/assets/castle/sky.webp" width={sky.width} height={sky.height}
          className="absolute inset-0 h-full w-full" />
        <div className="paper-folds absolute inset-0">
          {cutouts.map(({ name, x, y, width, height }) => (
            <Image key={name} data-paper={name} alt="" unoptimized loading="eager"
              src={`/assets/castle/${name}.webp`} width={width} height={height}
              className="absolute origin-bottom"
              style={{
                left: `${x / 16}%`, top: `${y / 10}%`,
                width: `${width / 16}%`, height: `${height / 10}%`,
              }}
            />
          ))}
        </div>
      </div>
      <canvas hidden aria-hidden="true" className="paper-scene absolute left-0 top-0 h-full w-full max-w-none origin-top-left" />
    </div>
  );
});

export default PaperCastle;
