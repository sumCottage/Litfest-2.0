'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { isCoarsePointerOrMobile } from '@/hooks/use-mobile';
import { evaluateStormLightning } from '@/lib/scrollChoreography';

export interface AtmosphereRuntimeState {
  progress: number;
  mistVortex: number;
  portalFlash: number;
  castlePresence: number;
  chamberDepth: number;
  pointerX: number;
  pointerY: number;
}

interface WebGLAtmosphereProps {
  paused: boolean;
  stateRef: React.MutableRefObject<AtmosphereRuntimeState>;
}

const FOG_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FOG_FRAGMENT_SHADER = `
  precision mediump float;

  varying vec2 vUv;
  uniform float uTime;
  uniform float uVortexTime;
  uniform float uMistVortex;
  uniform float uPortalFlash;
  uniform float uLightning;
  uniform float uCastlePresence;
  uniform float uChamberDepth;
  uniform vec2 uPointer;
  uniform vec2 uResolution;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.54;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < FOG_OCTAVES; i++) {
      val += amp * noise(p);
      p = rot * p * 2.03 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return val;
  }

  void main() {
    vec2 uv = vUv;
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 centered = (uv - 0.5) * aspect;
    float dist = length(centered);

    // Subtle pointer drift
    vec2 pShift = uPointer * 0.06;

    // Radial vortex swirl during the plunge through the O
    float angle = atan(centered.y, centered.x);
    float swirl = uMistVortex * 1.65 * exp(-dist * 1.4);
    vec2 vortexUv = centered;
    float cs = cos(swirl);
    float sn = sin(swirl);
    vortexUv = mat2(cs, -sn, sn, cs) * vortexUv;
    vec2 radialPull = normalize(centered + 0.0001) * (uVortexTime * 0.45);

    // Layered emerald storm clouds & creeping mist
    vec2 q = vortexUv * 2.1 + pShift + vec2(uTime * 0.045, -uTime * 0.025) - radialPull;
    float fogBase = fbm(q);
    float fogDetail = fbm(vortexUv * 3.8 - vec2(uTime * 0.075, uTime * 0.03) + fogBase * 0.85);
    float cloud = smoothstep(0.22, 0.85, fogBase * 0.6 + fogDetail * 0.55);

    // Low rolling castle mist intensifies near bottom of viewport in Elysium stage
    float valleyMist = smoothstep(0.62, 0.0, uv.y) * (0.35 + uCastlePresence * 0.55);
    float upperStorm = smoothstep(0.35, 1.0, uv.y) * (0.35 + uLightning * 0.75);

    // Unified nocturnal emerald palette deepening quietly inside the castle sanctuary
    vec3 abyssTeal = mix(vec3(0.015, 0.055, 0.062), vec3(0.010, 0.044, 0.048), uChamberDepth);
    vec3 eerieEmerald = mix(vec3(0.085, 0.245, 0.24), vec3(0.062, 0.215, 0.208), uChamberDepth);
    vec3 stormSilver = vec3(0.48, 0.74, 0.72);
    vec3 lightningWhite = vec3(0.76, 0.94, 0.93);

    vec3 fogColor = mix(abyssTeal, eerieEmerald, cloud);

    // Storm lightning softens gently once inside the castle sanctuary
    float stormLightning = uLightning * (1.0 - uChamberDepth * 0.75);
    float boltMask = smoothstep(0.42, 0.82, fogDetail) * upperStorm;
    fogColor += lightningWhite * stormLightning * (0.48 * boltMask + 0.14 * cloud);

    // Portal keyhole emerald stormlight glow at transition peak
    float portalGlow = exp(-dist * 2.4) * uPortalFlash;
    fogColor += stormSilver * portalGlow * 0.65;

    float edgeMist = smoothstep(0.28, 0.95, dist) * 0.42;
    float baseAlpha = cloud * (0.22 + valleyMist * 0.42 + uMistVortex * 0.48 + edgeMist);
    float alpha = clamp(baseAlpha + portalGlow * 0.5 + stormLightning * boltMask * 0.35, 0.0, 0.88);

    // Keep center crystal clear on resting scenes and attenuate mist over the About plaque
    float centerClear = smoothstep(0.06, 0.52, dist);
    float clearFactor = mix(1.0, 0.52 + 0.48 * centerClear, 1.0 - uMistVortex * 0.8);
    alpha *= clearFactor * (1.0 - uChamberDepth * 0.48);

    gl_FragColor = vec4(fogColor, alpha);
  }
`;

const PARTICLE_VERTEX_SHADER = `
  attribute float aScale;
  attribute float aPhase;
  attribute float aWarmth;
  uniform float uTime;
  uniform float uVortexTime;
  uniform float uPixelRatio;
  uniform float uMistVortex;
  varying float vAlpha;
  varying float vWarmth;

  void main() {
    vec3 pos = position;

    // Gentle upward ash drift + swirling wind
    float t = uTime * 0.35 + aPhase * 6.2831;
    pos.x += sin(t * 0.8 + pos.y * 0.6) * 0.35;
    pos.y = mod(pos.y + uTime * 0.16 + 4.5, 9.0) - 4.5;

    // Rush forward in Z-depth during the O portal plunge
    pos.z = mod(pos.z + uTime * 0.25 + uVortexTime * 4.2 + 6.0, 12.0) - 6.0;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthFade = smoothstep(-6.0, -1.5, pos.z) * smoothstep(5.8, 2.0, pos.z);
    float twinkle = 0.55 + 0.45 * sin(uTime * 1.9 + aPhase * 25.0);
    vAlpha = depthFade * twinkle * 0.83 * (1.0 + uMistVortex * 0.5);
    vWarmth = aWarmth;

    float size = aScale * uPixelRatio * (18.0 / max(1.5, -mvPosition.z));
    gl_PointSize = clamp(size, 1.5 * uPixelRatio, 14.0 * uPixelRatio);
  }
`;

const PARTICLE_FRAGMENT_SHADER = `
  precision mediump float;
  uniform float uChamberDepth;
  varying float vAlpha;
  varying float vWarmth;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;

    float soft = pow(1.0 - d * 2.0, 2.2);
    vec3 silverAsh = vec3(0.68, 0.87, 0.85);
    vec3 emeraldGlow = vec3(0.42, 0.86, 0.80);
    vec3 faintCandle = vec3(0.92, 0.82, 0.58);
    vec3 baseCol = mix(silverAsh, faintCandle, vWarmth * (1.0 - uChamberDepth * 0.55));
    vec3 col = mix(baseCol, emeraldGlow, uChamberDepth * 0.45);

    gl_FragColor = vec4(col, soft * vAlpha);
  }
`;

export default function WebGLAtmosphere({
  paused,
  stateRef,
}: WebGLAtmosphereProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(paused);
  const resumeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) resumeRef.current?.();
  }, [paused]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    // Detect software WebGL (SwiftShader / llvmpipe / WARP) from renderer string
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl =
          probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
        depth: false,
        stencil: false,
      });
    } catch {
      return;
    }

    const isMobile = isCoarsePointerOrMobile();
    // Soft fog needs far fewer samples than foreground artwork. Bound the
    // shader cost on high-DPI screens and software renderers alike.
    const atmosphereRatio = (width: number, height: number) => {
      if (isMobile) {
        const budget = isSoftwareGl ? 55_000 : 110_000;
        return Math.min(0.6, Math.sqrt(budget / (width * height)));
      }
      const budget = isSoftwareGl ? 100_000 : 320_000;
      return Math.min(isSoftwareGl ? 0.5 : 0.8, Math.sqrt(budget / (width * height)));
    };
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const pixelRatio = atmosphereRatio(width, height);
    renderer.setDrawingBufferSize(width, height, pixelRatio);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.dataset.testid = 'webgl-atmosphere-canvas';
    container.appendChild(canvas);

    // Scene 1: Orthographic full-screen volumetric storm fog shader
    const fogScene = new THREE.Scene();
    const fogCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const fogUniforms = {
      uTime: { value: 0 },
      uVortexTime: { value: 0 },
      uMistVortex: { value: 0 },
      uPortalFlash: { value: 0 },
      uLightning: { value: 0 },
      uCastlePresence: { value: 0 },
      uChamberDepth: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uResolution: {
        value: new THREE.Vector2(
          Math.max(1, container.clientWidth),
          Math.max(1, container.clientHeight),
        ),
      },
    };

    const fogGeometry = new THREE.PlaneGeometry(2, 2);
    const fogMaterial = new THREE.ShaderMaterial({
      vertexShader: FOG_VERTEX_SHADER,
      fragmentShader: FOG_FRAGMENT_SHADER,
      defines: { FOG_OCTAVES: isMobile ? 2 : 3 },
      uniforms: fogUniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    const fogMesh = new THREE.Mesh(fogGeometry, fogMaterial);
    fogScene.add(fogMesh);

    // Scene 2: Perspective 3D drifting silver ash & faint warm candle embers
    const particleScene = new THREE.Scene();
    const particleCamera = new THREE.PerspectiveCamera(
      55,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      40,
    );
    particleCamera.position.z = 5.5;

    const particleCount = isMobile ? 54 : 96;
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);
    const warmths = new Float32Array(particleCount);

    // Deterministic seeded PRNG so particles look artfully distributed every load
    let seed = 4219;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (nextRand() - 0.5) * 14;
      positions[i * 3 + 1] = (nextRand() - 0.5) * 9;
      positions[i * 3 + 2] = (nextRand() - 0.5) * 12;
      scales[i] = 0.7 + nextRand() * 1.8;
      phases[i] = nextRand();
      // ~18% faint warm candle-amber embers, 82% ghostly silver-emerald ash
      warmths[i] = nextRand() > 0.82 ? 1.0 : 0.0;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3),
    );
    particleGeometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    particleGeometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    particleGeometry.setAttribute(
      'aWarmth',
      new THREE.BufferAttribute(warmths, 1),
    );

    const particleUniforms = {
      uTime: { value: 0 },
      uVortexTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uMistVortex: { value: 0 },
      uChamberDepth: { value: 0 },
    };

    const particleMaterial = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      uniforms: particleUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    particleScene.add(particles);

    renderer.autoClear = false;
    if (!isSoftwareGl) {
      renderer.compile(fogScene, fogCamera);
      renderer.compile(particleScene, particleCamera);
    }

    let disposed = false;
    let contextLost = false;
    let isIntersecting = true;
    let isPageVisible = document.visibilityState !== 'hidden';
    let isRunning = false;
    let frameId = 0;
    let lastTimestamp = performance.now();
    let elapsed = 0;
    let vortexTime = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    const stopLoop = () => {
      isRunning = false;
      if (isSoftwareGl) {
        window.clearTimeout(frameId);
      } else {
        window.cancelAnimationFrame(frameId);
      }
      frameId = 0;
    };

    let lastWindowWidth = window.innerWidth;
    let orientationRaf = 0;

    const handleResize = (force = false) => {
      if (!container || disposed) return;
      const innerW = window.innerWidth;
      if (!force && isCoarsePointerOrMobile() && innerW === lastWindowWidth) {
        return;
      }
      lastWindowWidth = innerW;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const nextRatio = atmosphereRatio(w, h);
      renderer.setDrawingBufferSize(w, h, nextRatio);
      fogUniforms.uResolution.value.set(w, h);
      particleUniforms.uPixelRatio.value = nextRatio;
      particleCamera.aspect = w / h;
      particleCamera.updateProjectionMatrix();
    };
    const onResize = () => handleResize(false);
    const onOrientationChange = () => {
      window.cancelAnimationFrame(orientationRaf);
      orientationRaf = window.requestAnimationFrame(() => handleResize(true));
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onOrientationChange, {
      passive: true,
    });

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 90);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || !isRunning || !isIntersecting || !isPageVisible || contextLost) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    // Only the ambient texture runs at 30 Hz on phones. Keep fractional
    // frame time so a late refresh doesn't halve the animation rate.
    const ambientInterval = 1000 / (isMobile ? 30 : 60);
    let nextDraw = 0;
    let lastProgress = -1;
    const renderFrame = () => {
      // Leave the last frame in place while the event reels are on screen.
      if (pausedRef.current || disposed || !isIntersecting || !isPageVisible || contextLost) {
        isRunning = false;
        return;
      }

      const now = performance.now();
      // Leave time for the camera and the 3D street during a scroll.
      const progress = stateRef.current.progress;
      const moving = progress >= 0.5 && progress < 0.68 && progress !== lastProgress;
      if (isSoftwareGl && moving && lastProgress >= 0 && !prefersReducedMotion) {
        // Keep the last texture until the CPU is free to render fog again.
        lastProgress = progress;
        frameId = window.setTimeout(renderFrame, 80);
        return;
      }
      const interval = moving ? 1000 / (isMobile ? 12 : 30) : ambientInterval;
      if (!isSoftwareGl && !prefersReducedMotion && now + 1 < nextDraw) {
        frameId = window.requestAnimationFrame(renderFrame);
        return;
      }
      lastProgress = progress;
      nextDraw = (now - nextDraw >= interval ? now : nextDraw) + interval;
      const dt = Math.min(0.1, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const st = stateRef.current;
      if (!prefersReducedMotion) {
        elapsed += dt;
        // Integrate speed so changing scroll position cannot jump through
        // minutes of particle travel after the page has been open a while.
        vortexTime += st.mistVortex * dt;
      }

      // Smooth pointer parallax with frame-rate independent exponential damping
      const damp = 1 - Math.exp(-5.0 * dt);
      smoothPointerX += (st.pointerX - smoothPointerX) * damp;
      smoothPointerY += (st.pointerY - smoothPointerY) * damp;

      // Ambient storm lightning
      const ambientFlash = prefersReducedMotion
        ? 0
        : evaluateStormLightning(elapsed);

      fogUniforms.uTime.value = elapsed;
      fogUniforms.uVortexTime.value = vortexTime;
      fogUniforms.uMistVortex.value = st.mistVortex;
      fogUniforms.uPortalFlash.value = st.portalFlash;
      fogUniforms.uLightning.value = ambientFlash;
      fogUniforms.uCastlePresence.value = st.castlePresence;
      fogUniforms.uChamberDepth.value = st.chamberDepth;
      fogUniforms.uPointer.value.set(smoothPointerX, smoothPointerY);

      particleUniforms.uTime.value = elapsed;
      particleUniforms.uVortexTime.value = vortexTime;
      particleUniforms.uMistVortex.value = st.mistVortex;
      particleUniforms.uChamberDepth.value = st.chamberDepth;

      particleCamera.position.x = smoothPointerX * 0.35;
      particleCamera.position.y = smoothPointerY * 0.22;

      renderer.clear();
      renderer.render(fogScene, fogCamera);
      renderer.render(particleScene, particleCamera);

      if (prefersReducedMotion) {
        isRunning = false;
        return;
      }

      isRunning = true;
      if (isSoftwareGl) {
        afterDraw(renderFrame);
      } else {
        frameId = window.requestAnimationFrame(renderFrame);
      }
    };

    const startLoop = () => {
      if (disposed || isRunning || !isIntersecting || !isPageVisible || contextLost) {
        return;
      }
      isRunning = true;
      lastTimestamp = performance.now();
      renderFrame();
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      stopLoop();
    };
    const handleContextRestored = () => {
      contextLost = false;
      startLoop();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

    const handleVisibilityChange = () => {
      isPageVisible = document.visibilityState !== 'hidden';
      if (isPageVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isIntersecting = entries.some((entry) => entry.isIntersecting);
              if (isIntersecting) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0 },
          )
        : null;
    observer?.observe(container);

    resumeRef.current = startLoop;
    startLoop();

    return () => {
      disposed = true;
      resumeRef.current = null;
      stopLoop();
      observer?.disconnect();
      window.cancelAnimationFrame(orientationRaf);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrientationChange);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      fogGeometry.dispose();
      fogMaterial.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      renderer.dispose();

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [stateRef]);

  return (
    <div
      ref={mountRef}
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      aria-hidden="true"
    />
  );
}
