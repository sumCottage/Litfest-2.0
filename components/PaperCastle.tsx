'use client';

import Image from 'next/image';
import { createTimeline } from 'animejs';
import { memo, useLayoutEffect, useRef, type RefObject } from 'react';
import { CASTLE_PIECES, type ScrollStageValues } from '@/lib/scrollChoreography';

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

    // Draw the approach into a viewport-sized surface. The browser clips
    // drawImage to the canvas instead of rasterizing a 10x page layer.
    const canvas = root.querySelector('canvas')!;
    const context = canvas.getContext('2d');
    const art = root.querySelector<HTMLElement>('.paper-stage')!;
    const pieces = CASTLE_PIECES.map((part) => ({ ...part, image: piece(part.name) as HTMLImageElement }));
    let current: ScrollStageValues | undefined;
    let loaded = false;
    let width = 0, height = 0, artWidth = 0, artHeight = 0;
    const paint = () => {
      if (!current || !context || !loaded || !width || !height) return;
      const { castleScale: scale, castleZoomProgress: approach } = current;
      if (!approach || current.laneProgress >= 0.28) {
        canvas.hidden = true;
        return;
      }
      const center = Math.min(1, approach * 2);
      const pan = scale - 1 + center * center * (3 - 2 * center);
      // Only the moving zoom uses this buffer. Keep the settled cutouts sharp.
      const ratio = Math.min(devicePixelRatio, phone.matches ? 1.35 : 2, 2048 / Math.max(width, height));
      const w = Math.round(width * ratio), h = Math.round(height * ratio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const x = width / 2 + pan * artWidth * 4.5 / 1600;
      const y = height / 2 - pan * (height * 0.05 + artHeight * 0.18);
      context.setTransform(w / width, 0, 0, h / height, 0, 0);
      context.clearRect(0, 0, width, height);
      context.translate(x, y);
      context.scale(scale, scale);
      context.translate(-artWidth / 2, height * 0.05 - artHeight / 2);
      context.beginPath();
      context.rect(0, 0, artWidth, artHeight);
      context.save();
      context.clip();
      for (const part of pieces) {
        if (part.name === 'sky') {
          const skyHeight = artWidth / 1.6;
          context.drawImage(part.image, 0, (artHeight - skyHeight) * 0.12, artWidth, skyHeight);
        } else {
          context.drawImage(part.image, part.x * artWidth / 1600, part.y * artHeight / 1000,
            part.width * artWidth / 1600, part.height * artHeight / 1000);
        }
      }
      context.restore();
      canvas.hidden = false;
    };
    const observer = new ResizeObserver(() => {
      width = root.clientWidth;
      height = root.clientHeight;
      artWidth = art.offsetWidth;
      artHeight = art.offsetHeight;
      paint();
    });
    observer.observe(root);
    observer.observe(art);
    Promise.all(pieces.map(({ image }) => image.decode())).then(() => {
      loaded = true;
      paint();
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
      observer.disconnect();
      buildRef.current = null;
      build.revert();
    };
  }, [buildRef]);

  return (
    <div ref={scene} role="img" aria-label="A layered paper castle beneath a golden moon"
      className="paper-scene absolute inset-0 overflow-hidden">
      <div className="paper-stage">
        {CASTLE_PIECES.map(({ name, x, y, width, height }) => (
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
      <canvas hidden aria-hidden="true" className="paper-scene absolute inset-0 h-full w-full" />
    </div>
  );
});

export default PaperCastle;
