// The hall and CSS clock use the same camera (svh, positive Y down).
// Five opaque surfaces share three repeating textures.
const vertex = `#version 300 es
uniform vec2 view;
uniform vec3 travel;
uniform vec4 turn;
uniform highp int plane;
out vec2 uv;
void main() {
  vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec3 position;
  uv = p;
  if (plane == 0 || plane == 4) {
    position = vec3(64.0*p.x-32.0, plane == 0 ? 26.0 : -38.0, 320.0*(p.y-1.0));
    uv.y *= 5.0;
  } else if (plane == 1) {
    position = vec3(64.0*p.x-32.0, 64.0*p.y-38.0, -320.0);
  } else {
    position = vec3(plane == 2 ? -32.0 : 32.0, 64.0*p.y-38.0, 320.0*(p.x-1.0));
    uv.x *= 5.0;
  }
  position += travel;
  position.xz = mat2(turn.x,-turn.y,turn.y,turn.x) * position.xz;
  position.yz = mat2(turn.z,-turn.w,turn.w,turn.z) * position.yz;
  gl_Position = vec4(position.xy * view, 0.0, -position.z);
}`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D artwork;
uniform vec2 pixelScale;
in vec2 uv;
out vec4 color;
void main() {
  color = texture(artwork, uv);
  float haze = smoothstep(55.0, 320.0, 1.0 / gl_FragCoord.w);
  color.rgb = mix(color.rgb, vec3(0.063, 0.114, 0.145), haze * 0.76);
  vec2 screen = gl_FragCoord.xy * pixelScale - 1.0;
  float radius = length(screen) * 0.707107;
  float shade = 0.33 * smoothstep(0.30, 0.72, radius)
              + 0.53 * smoothstep(0.72, 1.0, radius);
  color.rgb = mix(color.rgb, vec3(0.027, 0.067, 0.094), shade) * color.a;
}`;

export function createLaneRenderer(root: HTMLElement, canvas: HTMLCanvasElement) {
  // Start decoding before the hidden hall opens, including in the CSS fallback.
  const images = ['floor', 'wall', 'ceiling'].map(surface => {
    const image = new Image();
    image.src = '/assets/castle/hall-' + surface + '.webp';
    return image;
  });
  const gl = canvas.getContext('webgl2', {
    alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power',
  });
  if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 1024) return;
  const rendererInfo = gl.getExtension('WEBGL_debug_renderer_info');
  const software = rendererInfo && /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
    gl.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL),
  );
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const view = uniform('view'), travel = uniform('travel'), turn = uniform('turn');
  const plane = uniform('plane'), artwork = uniform('artwork');
  const pixelScale = uniform('pixelScale');
  const textures: WebGLTexture[] = [];
  let disposed = false;
  let ready = false;
  let sized = false;
  // Prepare the stationary doorway view before the first swipe.
  let pose: [number, number, number, number, number] = [0, 0, 0, 0, 0];

  function paint() {
    if (!gl || !ready || !sized) return;
    const [x, y, z, pitch, yaw] = pose;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3f(travel, x, y, z);
    gl.uniform4f(turn, Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch));
    for (let i = 0; i < 5; i++) {
      gl.uniform1i(plane, i);
      gl.uniform1i(artwork, i === 0 ? 0 : i === 4 ? 2 : 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (!root.hasAttribute('data-rendered')) root.setAttribute('data-rendered', '');
  }

  // Budget pixels independently of device DPR. Read the perspective here
  // because mobile browser chrome can make the stage taller than 100svh.
  const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
    if (!width || !height) return;
    const focal = parseFloat(getComputedStyle(root).perspective);
    const budget = software ? 260000 : width < 768 ? 380000 : 960000;
    const ratio = Math.min(1, Math.sqrt(budget / (width * height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(pixelScale, 2 / canvas.width, 2 / canvas.height);
    gl.uniform2f(view, 2 * focal / width, -2 * focal / height);
    sized = true;
    paint();
  });
  // The lane starts hidden. Size its buffer using the full-stage parent
  // so entering the gate never has to allocate a new drawing buffer.
  observer.observe(root.parentElement!);

  Promise.all(images.map(image => image.decode())).then(() => {
    if (disposed) return;
    for (const image of images) {
      const texture = gl.createTexture();
      if (!texture) return;
      gl.activeTexture(gl.TEXTURE0 + textures.length);
      textures.push(texture);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    ready = gl.getError() === gl.NO_ERROR;
    paint();
  }).catch(() => { /* The CSS hall remains available without GPU textures. */ });

  function fallback() {
    ready = false;
    root.removeAttribute('data-rendered');
  }
  canvas.addEventListener('webglcontextlost', fallback);
  return {
    render(x: number, y: number, z: number, pitch: number, yawDegrees: number) {
      const yaw = yawDegrees * Math.PI / 180;
      if (pose[0] === x && pose[1] === y && pose[2] === z && pose[3] === pitch && pose[4] === yaw) return;
      pose = [x, y, z, pitch, yaw];
      paint();
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', fallback);
      fallback();
      textures.forEach(texture => gl.deleteTexture(texture));
      gl.deleteProgram(program);
    },
  };
}
