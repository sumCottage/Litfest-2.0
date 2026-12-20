// The mobile street shares the CSS camera's coordinates (svh, positive Y down).
// Project four textured rectangles into a single viewport-sized buffer. The
// moving clock and the letter stay in the DOM at full device resolution.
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
  if (plane == 0) {
    position = vec3(64.0*p.x-32.0, 26.0, 301.0*p.y-300.0);
    uv.y = (position.z+369.0)/370.0;
  } else if (plane == 1) {
    position = vec3(64.0*p.x-32.0, 110.0*p.y-84.0, -300.0);
    uv.x = position.x/92.0+0.25;
  } else {
    position = vec3(plane == 2 ? -32.0 : 32.0, 110.0*p.y-84.0, 300.0*p.x-300.0);
    uv.x = (position.z+368.0)/368.0;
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
uniform highp int plane;
in vec2 uv;
out vec4 color;
void main() {
  // The last quarter of the left texture is the unshaded facade tile.
  if (plane == 1) {
    color = texture(artwork, vec2(0.75 + fract(uv.x)*0.25, uv.y));
    color.rgb *= 0.8;
  } else {
    color = texture(artwork, uv);
  }
  vec2 screen = gl_FragCoord.xy * pixelScale - 1.0;
  float radius = length(screen) * 0.707107;
  float shade = 0.33 * smoothstep(0.30, 0.72, radius)
              + 0.53 * smoothstep(0.72, 1.0, radius);
  color.rgb = mix(color.rgb, vec3(0.01, 0.06, 0.09), shade) * color.a;
}`;

export function createLaneRenderer(root: HTMLElement, canvas: HTMLCanvasElement) {
  if (!matchMedia('(max-width: 767px), (pointer: coarse)').matches) return;
  const gl = canvas.getContext('webgl2', {
    antialias: false, depth: false, stencil: false, powerPreference: 'low-power',
  });
  if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 3700) return;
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
    for (let i = 0; i < 4; i++) {
      gl.uniform1i(plane, i);
      gl.uniform1i(artwork, i === 0 ? 0 : i === 3 ? 2 : 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (!root.hasAttribute('data-rendered')) root.setAttribute('data-rendered', '');
  }

  // Budget pixels independently of device DPR. Read the perspective here
  // because mobile browser chrome can make the stage taller than 100svh.
  const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
    if (!width || !height) return;
    const focal = parseFloat(getComputedStyle(root).perspective);
    const ratio = Math.min(1, Math.sqrt(380000 / (width * height)));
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

  const images = ['ground', 'left', 'right'].map(side =>
    root.querySelector<HTMLImageElement>(`[data-street="${side}"]`)!);
  Promise.all(images.map(image => image.decode())).then(() => {
    if (disposed) return;
    for (const image of images) {
      const texture = gl.createTexture();
      if (!texture) return;
      gl.activeTexture(gl.TEXTURE0 + textures.length);
      textures.push(texture);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    ready = gl.getError() === gl.NO_ERROR;
    paint();
  }).catch(() => { /* The CSS street remains available without GPU textures. */ });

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
