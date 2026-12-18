'use client';

import { memo, useLayoutEffect, useRef, type RefObject } from 'react';
import { animate, createTimeline } from 'animejs';
import FallenLetter, { type WriteLetter } from './FallenLetter';
import { clamp01, easeInOutSine, type ScrollStageValues } from '@/lib/scrollChoreography';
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
          <linearGradient id="brass" x2=".85" y2="1">
            <stop stopColor="#fff3ab"/><stop offset=".32" stopColor="#bf7628"/>
            <stop offset=".55" stopColor="#ffe58c"/><stop offset="1" stopColor="#87501e"/>
          </linearGradient>
          <radialGradient id="vellum">
            <stop stopColor="#fff8d4"/><stop offset=".78" stopColor="#ffda8d"/><stop offset="1" stopColor="#ae642a"/>
          </radialGradient>
          <linearGradient id="walnut">
            <stop stopColor="#23110e"/><stop offset=".11" stopColor="#99491e"/>
            <stop offset=".21" stopColor="#522315"/><stop offset=".68" stopColor="#7a351a"/>
            <stop offset=".92" stopColor="#391810"/><stop offset="1" stopColor="#aa5924"/>
          </linearGradient>
          <pattern id="grain" width="19" height="340" patternUnits="userSpaceOnUse">
            <path d="M2 0Q10 90 3 180T2 340M14 0Q5 160 15 220T14 340" stroke="#250e09" opacity=".36" fill="none"/>
          </pattern>
        </defs>
        <g fill="url(#walnut)" stroke="#c78a46" strokeWidth="2">
          <rect x="20" y="32" width="220" height="340" rx="8"/>
          <rect x="30" y="32" width="200" height="340" fill="url(#grain)"/>
          <path d="M3 34L61 8H199L257 34V46H3ZM15 365H245L258 384V395H2V384Z"/>
          <path d="M3 34H257M2 384H258M35 46V365M225 46V365"/>
          <circle cx="130" cy="145" r="98" fill="#26150f" />
          <circle cx="130" cy="145" r="92" fill="url(#brass)" />
          <circle cx="130" cy="145" r="84" fill="url(#vellum)" stroke="#43200e"/>
          <circle cx="130" cy="145" r="79" fill="none" stroke="#754319" strokeDasharray="1 7.273"/>
          <circle cx="130" cy="145" r="55" fill="none" strokeWidth="1"/>
          <rect x="62" y="237" width="136" height="74" rx="14" fill="url(#vellum)" stroke="#30160c" strokeWidth="5"/>
          <rect x="49" y="310" width="162" height="50" rx="23" fill="#160e09"/>
        </g>
        <g textAnchor="middle" fontFamily="Georgia,serif" fontWeight="bold" fill="#382011">
          {['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].map((number, i) => (
            <text key={number} x={130 + Math.round(66 * Math.sin(i * Math.PI / 6))}
              y={151 - Math.round(66 * Math.cos(i * Math.PI / 6))} fontSize="17">{number}</text>
          ))}
          <text x="130" y="181" fontSize="13" letterSpacing="2">10 AM</text>
          <text x="130" y="258" fontSize="15" letterSpacing="2">JANUARY</text>
          <text x="130" y="300" fontSize="46">15</text>
        </g>
        <g fill="#25180e">
          <path d="M130 78L135 94L132 99L133 158H127L128 99L125 94Z"/>
          <path transform="rotate(-60 130 145)" d="M130 93L138 111L134 117L133 155H127L126 117L122 111Z"/>
          <circle cx="130" cy="145" r="7" fill="url(#brass)" stroke="#32190a" strokeWidth="3"/>
        </g>
      </svg>
      <Wheel /><Wheel small />
    </div>
  );
}

// Rasterize each repeating surface once at a bounded resolution. CSS
// backgrounds near the camera otherwise request enormous perspective tiles.
function paintStreet(planes: NodeListOf<HTMLCanvasElement>) {
  const facade = new Image();
  const stone = new Image();
  let disposed = false;
  facade.src = '/assets/castle/facade.svg';
  stone.src = '/assets/castle/stone.svg';
  const phone = matchMedia('(max-width: 767px), (pointer: coarse)').matches;
  Promise.all([facade.decode(), stone.decode()]).then(() => {
    if (disposed) return;
    planes.forEach((plane) => {
      const { width, height } = plane;
      // Keep the same world coordinates with a smaller texture on phones.
      // The stone plane is the largest surface and spans the entire lane.
      if (phone) {
        const ratio = plane.dataset.street === 'ground' ? 0.55 : 0.65;
        plane.width = Math.round(width * ratio);
        plane.height = Math.round(height * ratio);
      }
      const ctx = plane.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(plane.width / width, 0, 0, plane.height / height, 0, 0);
      plane.style.background = 'none';
      const ground = plane.dataset.street === 'ground';
      const right = plane.dataset.street === 'right';
      const near = plane.classList.contains(styles.near);
      const tileWidth = ground ? 180 : 692;
      // Each near panel continues the previous slice of the same facade.
      const start = Number(plane.dataset.panel ?? 0) * 173;
      const offset = (right ? 226 : 0) - start;
      const tileHeight = ground ? 100 : height;
      // A single pattern fill avoids antialiased seams at fractional tile edges.
      const texture = ground ? stone : facade;
      const pattern = ctx.createPattern(texture, 'repeat');
      if (!pattern) return;
      pattern.setTransform(new DOMMatrix().translate(offset, 0)
        .scale(tileWidth / texture.naturalWidth, tileHeight / texture.naturalHeight));
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, width, height);
      const shade = ctx.createLinearGradient(-start, 0, near ? tileWidth - start : width, 0);
      shade.addColorStop(0, ground ? '#05161bdf' : near ? 'transparent' : '#09272fdd');
      shade.addColorStop(ground ? 0.33 : 0.74, 'transparent');
      if (ground) shade.addColorStop(0.67, 'transparent');
      shade.addColorStop(1, ground ? '#05161bdf' : near ? '#03161b66' : 'transparent');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, width, height);
      if (ground) {
        const depth = ctx.createLinearGradient(0, 0, 0, height);
        depth.addColorStop(0, '#163a40');
        depth.addColorStop(0.55, 'transparent');
        depth.addColorStop(1, '#06151a96');
        ctx.fillStyle = depth;
        ctx.fillRect(0, 0, width, height);
      }
    });
  }).catch(() => { /* Keep the CSS artwork if image decoding fails. */ });
  return () => { disposed = true; };
}

export default memo(function ClockLane({ cameraRef }: { cameraRef: RefObject<LaneCamera | null> }) {
  const lane = useRef<HTMLDivElement>(null);
  const writeRef = useRef<WriteLetter | null>(null);
  const world = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = lane.current!;
    const street = world.current!;
    const sky = root.querySelector<HTMLElement>(`.${styles.sky}`)!;
    const threshold = new Image();
    if (matchMedia('(max-width: 767px)').matches) threshold.src = '/assets/castle/threshold.webp';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const releaseStreet = paintStreet(street.querySelectorAll<HTMLCanvasElement>('[data-street]'));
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
      root.style.visibility = visible ? 'visible' : 'hidden';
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
        root.classList.toggle(styles.threshold, gateOpen < 1 && walk === 0 && threshold.naturalWidth > 0);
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
      // Only the sky leaves the frame when the camera tilts toward the road.
      sky.style.opacity = String(1 - easeInOutSine(pan * 1.8));
      // Track the same point on the road as the camera moves directly above it.
      const x = 12 * t - 9 * glide;
      const y = 10 * t - 9 * glide;
      const z = camera.travel + 63 * glide;
      const pitch = pan * Math.atan2(25.85 + y, 150 - z);
      const yaw = (1 - pan) * 34.88 * t + pan * (1 - glide) * 8.13;
      street.style.transform = `translateZ(85svh) rotateX(${-pitch}rad) rotateY(${yaw}deg) translate3d(${x}svh,${y}svh,${z}svh)`;
    };
    return () => {
      releaseStreet();
      cameraRef.current = null;
      move.revert();
      look.revert();
      drive.revert();
      pinion.revert();
    };
  }, [cameraRef]);

  return (
    <div ref={lane} className={styles.lane} role="group" aria-label="Castle lane">
      <div className={styles.sky} />
      <div className={styles.world} ref={world}>
        <canvas width={650} height={3700} data-street="ground" className={styles.paving} />
        {['left', 'right'].map((side) => [0, 1, 2, 3].map((panel) => (
          <canvas key={side + panel} width={174} height={825} data-street={side} data-panel={panel}
            className={`${styles[side]} ${styles.near}`}
            style={{ transform: `translate3d(${side === 'left' ? -32 : 32}svh,0,${-80.5 + 23 * panel}svh) rotateY(-90deg)` }} />
        )))}
        <canvas width={2076} height={825} data-street="left" className={styles.left} />
        <canvas width={2076} height={825} data-street="right" className={styles.right} />
        <FallenLetter writeRef={writeRef} />
        <div className={styles.sign} role="img" aria-label="A hanging clock reads January 15 at 10 AM">
          <svg className={styles.bracket} viewBox="0 0 460 200" fill="none" stroke="#201710" strokeWidth="10">
            <path d="M26 81H460M430 81V191Q402 82 290 82M66 80V201M194 80V201"/>
            <path stroke="#c6924d" strokeWidth="3" d="M25 78H460M64 82V200M192 82V200M80 78Q134 -10 199 52C225 80 167 83 182 52M297 78Q354 -24 409 76"/>
            <circle cx="25" cy="81" r="10" fill="#ddb466"/>
          </svg>
          <CalendarClock />
        </div>
      </div>
    </div>
  );
});
