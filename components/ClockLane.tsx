'use client';

import { memo, useLayoutEffect, useRef, type RefObject } from 'react';
import { animate, createTimeline } from 'animejs';
import { createLaneRenderer } from '@/lib/laneRenderer';
import FallenLetter, { type WriteLetter } from './FallenLetter';
import { clamp01, type ScrollStageValues } from '@/lib/scrollChoreography';
import styles from './ClockLane.module.css';

export type LaneCamera = (stage: ScrollStageValues, gateWidth: number, hidden: boolean) => void;

function Wheel({ small = false }: { small?: boolean }) {
  const teeth = small ? 20 : 28;
  return (
    <svg viewBox="-54 -54 108 108" className={small ? styles.pinion : styles.wheel}>
      <g fill="url(#brass)" stroke="#563216" strokeWidth="1">
        {Array.from({ length: teeth }, (_, i) => (
          <path key={i} transform={`rotate(${360 * i / teeth})`} d="M-4 -42L-2 -52H2L4 -42Z" />
        ))}
        <circle r="40" fill="none" stroke="url(#brass)" strokeWidth="9" />
        {Array.from({ length: 4 }, (_, i) => (
          <path key={i} transform={`rotate(${90 * i})`} d="M-9 -37Q0 -28 -11 -6L11 -6Q0 -28 9 -37" />
        ))}
        <circle r="12" /><circle r="5" fill="#382014" />
      </g>
    </svg>
  );
}

function CalendarClock() {
  return (
    <div className={styles.case}>
      <svg viewBox="0 0 260 400" className={styles.face}>
        <defs>
          <linearGradient id="brass" x2="1" y2="1">
            <stop stopColor="#bc9c70"/><stop offset="1" stopColor="#74573e"/>
          </linearGradient>
          <linearGradient id="clock-slate" x2="1" y2=".3">
            <stop stopColor="#435053"/><stop offset="1" stopColor="#15242b"/>
          </linearGradient>
          <radialGradient id="clock-amber" cx=".46" cy=".52" r=".55">
            <stop stopColor="#ffe4ad"/><stop offset=".75" stopColor="#eaca91"/>
            <stop offset="1" stopColor="#b18354"/>
          </radialGradient>
          <pattern id="clock-paper" width="90" height="90" patternUnits="userSpaceOnUse">
            <image href="/assets/webp/paper-grain.webp" width="90" height="90"/>
          </pattern>
          <path id="clock-cutout" d="M3 34L61 8H199L257 34V46H240V365H245L258 384V395H2V384L15 365H20V46H3Z"/>
        </defs>
        <use href="#clock-cutout" x="3" y="5" fill="#200e19" opacity=".65"/>
        <use href="#clock-cutout" fill="url(#clock-slate)" stroke="#aa906d" strokeWidth="1.5"/>
        <path fill="#4a5050" d="M3 34L61 8H199L257 34ZM15 365H245L258 384H2Z"/>
        <path fill="#17242b" d="M20 46H240V52H20ZM35 52H225V365H35Z"/>
        <path fill="#987953" d="M3 34H257V39H3ZM2 384H258V389H2ZM30 52H35V365H30ZM225 52H230V365H225Z"/>
        <g stroke="#532b21" strokeWidth="2">
          <circle cx="133" cy="150" r="96" fill="#211421"/>
          <circle cx="130" cy="145" r="95" fill="url(#brass)" stroke="#c6ab80"/>
          <circle cx="130" cy="145" r="85" fill="url(#clock-amber)"/>
          <circle cx="130" cy="145" r="79" fill="none" strokeDasharray="1 7.273"/>
          <circle cx="130" cy="145" r="55" fill="none" stroke="#9f805b" strokeWidth="1"/>
          <rect x="49" y="310" width="162" height="50" rx="23" fill="#180f19"/>
          <rect x="66" y="241" width="136" height="74" rx="6" fill="#1f1218"/>
          <rect x="62" y="237" width="136" height="74" rx="6" fill="url(#clock-amber)" stroke="#a28459" strokeWidth="4"/>
        </g>
        <use href="#clock-cutout" fill="url(#clock-paper)" opacity=".23"/>
        <g textAnchor="middle" fontFamily="Georgia,serif" fontWeight="bold" fill="#382011">
          {['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].map((number, i) => (
            <text key={number} x={130 + Math.round(66 * Math.sin(i * Math.PI / 6))}
              y={151 - Math.round(66 * Math.cos(i * Math.PI / 6))} fontSize="17">{number}</text>
          ))}
          <text x="142" y="124" fontSize="13" letterSpacing="1">10:30 AM</text>
          <text x="130" y="258" fontSize="15" letterSpacing="2">JANUARY</text>
          <text x="130" y="300" fontSize="46">15</text>
        </g>
        <g fill="#25180e">
          <path transform="rotate(180 130 145)" d="M130 78L135 94L132 99L133 158H127L128 99L125 94Z"/>
          <path transform="rotate(-45 130 145)" d="M130 93L138 111L134 117L133 155H127L126 117L122 111Z"/>
          <circle cx="130" cy="145" r="7" fill="url(#brass)" stroke="#32190a" strokeWidth="3"/>
        </g>
      </svg>
      <Wheel /><Wheel small />
    </div>
  );
}

export default memo(function ClockLane({ cameraRef }: { cameraRef: RefObject<LaneCamera | null> }) {
  const lane = useRef<HTMLDivElement>(null);
  const writeRef = useRef<WriteLetter | null>(null);
  const world = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = lane.current!;
    const street = world.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const renderer = createLaneRenderer(root, root.querySelector('canvas[data-projection]')!);
    const camera = { travel: 0, turn: 0 };
    const move = createTimeline({ id: 'Clock lane camera', autoplay: false });
    move.add(camera, {
      id: 'Walk through arch', travel: { from: 0, to: 87 }, duration: 1000, ease: 'inOutSine',
    }, 0);
    move.add(camera, {
      id: 'Face the calendar', turn: { from: 0, to: 1 }, duration: 590, ease: 'inOutSine',
    }, 410);
    move.init();
    const descent = { pan: 0, glide: 0 };
    const look = createTimeline({ id: 'Find the fallen letter', autoplay: false });
    look.add(descent, {
      id: 'Look down the lane', pan: { from: 0, to: 1 }, duration: 510, ease: 'inOutSine',
    }, 0);
    look.add(descent, {
      id: 'Glide over the parchment', glide: { from: 0, to: 1 }, duration: 820, ease: 'inOutSine',
    }, 180);
    look.init();
    const drive = animate(root.querySelector(`.${styles.wheel}`)!, {
      id: 'Brass drive wheel', rotate: { from: 0, to: 360 }, duration: 14000,
      ease: 'linear', loop: true, autoplay: false,
    });
    const pinion = animate(root.querySelector(`.${styles.pinion}`)!, {
      id: 'Calendar pinion', rotate: { from: 9, to: -351 }, duration: 10000,
      ease: 'linear', loop: true, autoplay: false,
    });

    let lastGate = -1;
    let lastWalk = -1;
    let lastLook = -1;
    cameraRef.current = ({ laneProgress: p, gateOpen, laneWalk, paperProgress, inkReveal }, width, hidden) => {
      const visible = p > 0 && !hidden;
      // Keep the hall out of the compositor until the arch opens.
      if (root.hidden === visible) root.hidden = !visible;
      if (visible && !reduced.matches && paperProgress < 0.45) {
        if (drive.paused) { drive.resume(); pinion.resume(); }
      } else if (!drive.paused) { drive.pause(); pinion.pause(); }
      if (!visible) {
        street.style.transform = '';
        lastGate = lastWalk = lastLook = -1;
        return;
      }

      // Ink and countdown frames do not need another camera seek or transform.
      writeRef.current?.(reduced.matches ? Number(paperProgress > 0) : inkReveal);
      const walk = reduced.matches ? 1 : laneWalk;
      const tilt = reduced.matches ? Number(paperProgress > 0) : paperProgress;
      if (gateOpen < 1 || lastGate !== 1) {
        lastGate = gateOpen;
        root.style.opacity = String(clamp01(p / 0.06));
        const half = width / 2;
        const edge = `calc(50% - ${half}px - ${gateOpen * 75}vmax)`;
        root.style.clipPath = gateOpen === 1 || reduced.matches ? 'none'
          : `inset(calc(50% - ${half * 2}px - ${gateOpen * 75}vmax) ${edge} round 50% 50% 0 0)`;
      }
      if (walk === lastWalk && tilt === lastLook) return;
      if (walk !== lastWalk) move.seek(move.duration * walk);
      if (tilt !== lastLook) look.seek(look.duration * tilt);
      lastWalk = walk;
      lastLook = tilt;
      // The clock projects left from the right wall. Finish on its normal,
      // 23 units across and 33 units back, at the height of its center.
      const t = camera.turn;
      const { pan, glide } = descent;
      // Follow the letter as the view tilts down to the carpet.
      const x = 12 * t - 9 * glide;
      const y = 10 * t - 9 * glide;
      const z = camera.travel + 63 * glide;
      const pitch = pan * Math.atan2(25.85 + y, 150 - z);
      const yaw = (1 - pan) * 34.88 * t + pan * (1 - glide) * 8.13;
      renderer?.render(x, y, z, pitch, yaw);
      street.style.transform = `translateZ(85svh) rotateX(${-pitch}rad) rotateY(${yaw}deg) translate3d(${x}svh,${y}svh,${z}svh)`;
    };
    return () => {
      renderer?.dispose();
      cameraRef.current = null;
      move.revert();
      look.revert();
      drive.revert();
      pinion.revert();
    };
  }, [cameraRef]);

  return (
    <div ref={lane} hidden className={styles.lane} role="group" aria-label="Castle great hall">
      <canvas data-projection aria-hidden="true" className="absolute inset-0 w-full h-full" />
      <div className={styles.world} ref={world}>
        <div data-street className={styles.floor} />
        <div data-street className={styles.ceiling} />
        <div data-street className={styles.left} />
        <div data-street className={styles.right} />
        <div data-street className={styles.endWall} />
        <FallenLetter writeRef={writeRef} />
        <div className={styles.sign} role="img" aria-label="A hanging clock reads January 15 at 10:30 AM">
          <svg className={styles.bracket} viewBox="0 0 460 200" fill="none" stroke="#201710" strokeWidth="10">
            <path d="M26 81H460M430 81V191Q402 82 290 82M66 80V201M194 80V201"/>
            <path stroke="#95754f" strokeWidth="3" d="M25 78H460M64 82V200M192 82V200M80 78Q134 -10 199 52C225 80 167 83 182 52M297 78Q354 -24 409 76"/>
            <circle cx="25" cy="81" r="10" fill="#b29971"/>
          </svg>
          <CalendarClock />
        </div>
      </div>
    </div>
  );
});
