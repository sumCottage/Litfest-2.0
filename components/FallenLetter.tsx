'use client';

import { memo, useLayoutEffect, useRef, type RefObject } from 'react';
import { evaluateInkLineReveal } from '@/lib/scrollChoreography';
import styles from './ClockLane.module.css';

const lines = [
  'Welcome to Elysium',
  'A paradise for all the dreamers,',
  'the thinkers and the wise. Join us',
  'as we step into this realm of mortal',
  'thoughts and immortal art, providing',
  'a sanctuary for anyone who dares',
  'to step up. Compete, Survive and',
  'prove that every story finds a home',
  'and every word a heart.',
];

export type WriteLetter = (progress: number) => void;

function paintSheets(ctx: CanvasRenderingContext2D, sheet: HTMLImageElement) {
  ctx.save();
  ctx.translate(360, 470);
  ctx.shadowColor = '#170b05b0';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;
  for (const angle of [-0.11, 0.078, 0]) {
    ctx.save();
    ctx.rotate(angle);
    ctx.drawImage(sheet, -365, -415, 730, 830);
    ctx.restore();
  }
  ctx.restore();

  // Soften the burnt edges without filling the transparent torn margins.
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(236, 218, 181, 0.34)';
  ctx.fillRect(0, 0, 720, 940);
  ctx.restore();

  // Two fine rules with a compass star cut into the center of each.
  ctx.strokeStyle = '#79431e';
  ctx.lineWidth = 1.5;
  for (const y of [144, 786]) {
    ctx.save();
    ctx.translate(360, y);
    ctx.beginPath();
    ctx.moveTo(-241, 0);
    ctx.lineTo(-32, 0);
    ctx.moveTo(32, 0);
    ctx.lineTo(241, 0);
    ctx.moveTo(0, -19);
    for (let i = 1; i <= 8; i++) {
      const radius = i % 2 ? 5 : 19;
      ctx.lineTo(radius * Math.sin(i * Math.PI / 4), -radius * Math.cos(i * Math.PI / 4));
    }
    ctx.stroke();
    ctx.restore();
  }
}

const FallenLetter = memo(function FallenLetter({ writeRef }: { writeRef: RefObject<WriteLetter | null> }) {
  const paper = useRef<HTMLCanvasElement>(null);
  const ink = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const background = paper.current!.getContext('2d');
    const inkLayer = ink.current!;
    const ctx = inkLayer.getContext('2d');
    if (!ctx || !background) return;
    const sheet = new Image();
    sheet.src = '/assets/webp/scroll-parchment.webp';
    let disposed = false;
    sheet.decode().then(() => {
      if (!disposed) paintSheets(background, sheet);
    }).catch(() => {
      if (disposed) return;
      background.fillStyle = '#ebd5aa';
      background.fillRect(50, 55, 620, 830);
    });

    const fonts = getComputedStyle(ink.current!);
    const title = fonts.getPropertyValue('--font-medieval');
    const body = fonts.getPropertyValue('--font-literary');
    // Rasterize the finished lettering once per font load. Only the live
    // stroke needs a fresh gradient and sparks as the reader scrolls.
    const lettering = document.createElement('canvas');
    lettering.width = 720;
    lettering.height = 940;
    const text = lettering.getContext('2d')!;
    function prepareLines() {
      text.clearRect(0, 0, 720, 940);
      text.fillStyle = '#43180f';
      return lines.map((line, i) => {
        const font = i === 0 ? `48px ${title}` : `italic 700 38px ${body}`;
        text.font = font;
        const width = Math.min(470, text.measureText(line).width);
        const x = i === 0 ? 360 - width / 2 : 125;
        const y = i === 0 ? 239 : 267 + i * 54 + (i > 4 ? 32 : 0);
        text.fillText(line, x, y, 470);
        return { line, font, x, y, width };
      });
    }
    let layout = prepareLines();
    let previous = -1;
    const write = (progress: number) => {
      if (previous === progress) return;
      previous = progress;
      inkLayer.hidden = !progress;
      if (!progress) return;
      ctx.clearRect(0, 0, 720, 940);
      let first = 0;
      while (first < lines.length && evaluateInkLineReveal(progress, first, lines.length).progress === 1) first++;
      if (first) {
        const bottom = layout[first - 1].y + 17;
        ctx.drawImage(lettering, 0, 0, 720, bottom, 0, 0, 720, bottom);
      }
      for (let i = first; i < layout.length; i++) {
        const amount = evaluateInkLineReveal(progress, i, lines.length).progress;
        if (!amount) break;
        const { line, font, x, y, width } = layout[i];
        ctx.font = font;
        const tip = x - 12 + (width + 36) * amount;
        const dye = ctx.createLinearGradient(tip - 55, 0, tip, 0);
        dye.addColorStop(0, '#43180f');
        dye.addColorStop(0.64, '#984715');
        dye.addColorStop(0.85, '#ffc352');
        dye.addColorStop(1, 'transparent');
        ctx.fillStyle = dye;
        ctx.fillText(line, x, y, 470);
        ctx.save();
        ctx.globalAlpha = Math.sin(amount * Math.PI);
        const glow = ctx.createRadialGradient(tip - 12, y - 12, 0, tip - 12, y - 12, 36);
        glow.addColorStop(0, '#fffacf');
        glow.addColorStop(0.25, '#ffc033aa');
        glow.addColorStop(1, '#ffb62200');
        ctx.fillStyle = glow;
        ctx.fillRect(tip - 48, y - 48, 72, 72);
        ctx.fillStyle = '#fffcd1';
        ctx.beginPath();
        for (let j = 0; j < 10; j++) {
          const phase = (amount * 4 + j / 10) % 1;
          const size = 3 * (1 - phase);
          const sx = tip - 12 - phase * 42;
          const sy = y - 12 + Math.sin(9 * j) * phase * 49;
          ctx.moveTo(sx + size, sy);
          ctx.arc(sx, sy, size, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }
    };
    writeRef.current = write;
    document.fonts.ready.then(() => {
      if (disposed) return;
      layout = prepareLines();
      if (previous <= 0) return;
      const progress = previous;
      previous = -1;
      write(progress);
    });
    return () => {
      disposed = true;
      writeRef.current = null;
    };
  }, [writeRef]);

  return (
    <article className={styles.letter}>
      <h2 className="sr-only">{lines[0]}</h2>
      <p className="sr-only">{lines.slice(1).join(' ')}</p>
      <canvas aria-hidden="true" ref={paper} width={720} height={940} />
      <canvas aria-hidden="true" ref={ink} hidden width={720} height={940} />
    </article>
  );
});

export default FallenLetter;
