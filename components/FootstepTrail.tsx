'use client';

import { memo, useEffect, useId, useRef, useState } from 'react';

type Trail = { route: 'castle' } | { route: 'archive' } | { route: 'events'; count: number };

function trailPath(trail: Trail, w: number, h: number) {
  if (trail.route === 'castle') {
    return `M ${w * .52} 0 C ${w * .535} ${h * .33} ${w * .64} ${h * .62} ${w * .72} ${h}`;
  }
  if (trail.route === 'archive') {
    return `M ${w * .72} 0 C ${w * .72} ${h * .42} ${w * .28} ${h * .58} ${w * .28} ${h}`;
  }

  // Leave room for the outside foot at each bend on narrow screens.
  const inset = Math.max(24, w / 12);
  const pitch = h / trail.count;
  let x = w * 19 / 24;
  let path = `M ${x} 0`;
  for (let i = 0; i < trail.count; i++) {
    const next = i % 2 ? w - inset : inset;
    path += ` C ${x} ${(i + .36) * pitch} ${next} ${(i + .64) * pitch} ${next} ${(i + 1) * pitch}`;
    x = next;
  }
  return path;
}

// Lay out the impressions in CSS pixels so the soles never stretch with the map.
function impressions(trail: Trail, width: number, height: number) {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', trailPath(trail, width, height));
  const length = path.getTotalLength();
  const end = length - (trail.route === 'castle' ? 44 : 0);
  const stride = 58;
  const steps: string[] = [];
  for (let distance = stride / 2; distance < end - 19; distance += stride) {
    const point = path.getPointAtLength(distance);
    const ahead = path.getPointAtLength(distance + 1);
    const angle = Math.atan2(point.x - ahead.x, ahead.y - point.y) * 180 / Math.PI;
    const side = steps.length % 2 ? -1 : 1;
    steps.push(`translate(${point.x} ${point.y}) rotate(${angle}) scale(${side} 1) translate(14 0) rotate(172)`);
  }
  return steps;
}

export default memo(function FootstepTrail(trail: Trail) {
  const svg = useRef<SVGSVGElement>(null);
  const sole = useId();
  const [steps, setSteps] = useState<string[]>([]);

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      if (width && height) setSteps(impressions(trail, width, height));
    });
    observer.observe(svg.current!);
    return () => observer.disconnect();
  }, [trail]);

  return (
    <svg ref={svg} aria-hidden="true" fill="#000">
      <defs>
        <path id={sole} d="
          M-6.6 2.7 C-7.8-4.1-7.1-14.9-1.8-17.2
          C2.9-19.1 7.2-13.1 7.3-5.7
          C7.5 0.3 6.9 3.7 4.5 4.2
          C1.6 4.9-5.9 6.2-6.6 2.7 Z
          M-4.7 10.2 C-4.8 7.9 1.2 6.9 3.6 7.8
          C6 8.8 5.1 15.8 2.8 17.2
          C0.2 18.9-4.5 14.5-4.7 10.2 Z" />
      </defs>
      {steps.map((transform, i) => <use key={i} href={`#${sole}`} transform={transform} />)}
    </svg>
  );
});
