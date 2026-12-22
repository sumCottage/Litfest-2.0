// Draw from the prologue clock so pausing or seeking also moves every spark.
// A small additive sprite supplies the glow without a blur pass per particle.
export function createSpellParticles(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 48;
  const brush = sprite.getContext('2d')!;
  const glow = brush.createRadialGradient(24, 24, 0, 24, 24, 24);
  glow.addColorStop(0, '#fffff2');
  glow.addColorStop(0.1, '#ffed9b');
  glow.addColorStop(0.28, '#ffb8409c');
  glow.addColorStop(1, '#ffa22900');
  brush.fillStyle = glow;
  brush.fillRect(0, 0, 48, 48);

  let seed = 1817;
  const sample = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
  // A slightly wider glow keeps the trail continuous with fewer phone draws.
  const sparks = Array.from({ length: mobile ? 96 : 580 }, () => {
    const birth = sample();
    const angle = (birth * 2.18 - 1.04) * Math.PI;
    return {
      birth, cos: Math.cos(angle), sin: Math.sin(angle),
      speed: sample(), drift: sample() - 0.5,
      scatter: sample() - 0.5, size: (mobile ? 1.25 : 1) * (2 + 12 * sample() ** 3),
    };
  });

  let width = 0;
  let height = 0;
  let radius = 0;
  let arcHeight = 0;
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (width === w && height === h) return;
    width = w;
    height = h;
    radius = Math.min(width * 0.44, height * 0.83, 625);
    arcHeight = Math.max(0.35 * radius, Math.min(0.45 * radius, 115));
    const ratio = Math.min(mobile ? 1 : 1.3, window.devicePixelRatio, Math.sqrt(740000 / (width * height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, canvas.width / 2, canvas.height / 2);
    ctx.globalCompositeOperation = 'lighter';
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const light = (x: number, y: number, size: number, alpha: number) => {
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
  };
  const draw = (time: number) => {
    ctx.clearRect(-width / 2, -height / 2, width, height);
    const head = time * 1.32;
    // The leading star loops around the credit. Released dust keeps moving
    // along the local tangent, then rises and flickers as it cools.
    for (const spark of sparks) {
      const age = head - spark.birth;
      const life = 0.22 + spark.speed * 0.5;
      if (age < 0 || age > life) continue;
      const t = age / life;
      const spread = 0.028 + 0.64 * t * t;
      const x = radius * (spark.cos - 0.24 * age * spark.sin + spark.scatter * spread);
      const y = arcHeight * spark.sin + radius * (spark.drift * spread - 0.14 * t * t - 0.07 * spark.cos);
      const flicker = 0.72 + 0.28 * Math.cos(34 * t + spark.speed * 20);
      light(x, y, spark.size * (1 - 0.55 * t), (1 - t) * flicker);
    }
    if (head > 1) return;
    const angle = (head * 2.18 - 1.04) * Math.PI;
    const x = radius * Math.cos(angle);
    const y = arcHeight * Math.sin(angle) - radius * 0.07 * Math.cos(angle);
    const intensity = Math.min(1, (1 - head) * 12, head * 20);
    light(x, y, radius * 0.36, intensity * 0.56);
    light(x, y, 44, intensity);
    ctx.globalAlpha = intensity;
    ctx.drawImage(sprite, x - 86, y - 4, 172, 8);
    ctx.drawImage(sprite, x - 4, y - 30, 8, 60);
  };
  return { draw, dispose: () => observer.disconnect() };
}
