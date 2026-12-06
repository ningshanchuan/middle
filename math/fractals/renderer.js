import { cpuImage, palettes } from './escape.js';

const vertex = `
attribute vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
`;

const singleOrbit = `
uniform vec2 uCenter, uJulia;

float escapeOrbit(vec2 offset, out float n) {
  vec2 p = uCenter + offset;
  vec2 c = uIsJulia == 1 ? uJulia : p;
  vec2 z = uIsJulia == 1 ? p : vec2(0.0);
  n = 0.0;
  if (uIsJulia == 0 && isInMainBulbs(c)) return 0.0;
  float mag2 = dot(z, z);
  for (int i = 0; i < 1200; i++) {
    if (i >= uIterations || mag2 > 256.0) break;
    z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
    mag2 = dot(z, z);
    n += 1.0;
  }
  return mag2;
}
`;

const doubleOrbit = `
uniform vec4 uCenter, uJulia;
uniform float uOne;
uniform int uProbe;

// Double-single pairs hold a rounded float and its residual. Multiplication
// by the runtime uniform 1 prevents contraction or reassociation of the
// rounded intermediates needed by the error-free transforms.
vec2 dfAdd(vec2 a, vec2 b) {
  float s = a.x + b.x;
  float v = s * uOne - a.x;
  float e = (a.x - (s * uOne - v)) + (b.x - v) + a.y + b.y;
  float hi = s + e;
  return vec2(hi, e - (hi * uOne - s));
}
vec2 dfSplit(float a) {
  float t = a * 4097.0;
  float hi = t * uOne - (t * uOne - a);
  return vec2(hi, a - hi);
}
vec2 dfMul(vec2 a, vec2 b) {
  vec2 p = dfSplit(a.x);
  vec2 q = dfSplit(b.x);
  float s = a.x * b.x;
  float e = ((p.x * q.x - s * uOne) + p.x * q.y + p.y * q.x) + p.y * q.y;
  e += a.x * b.y + a.y * b.x;
  float hi = s + e;
  return vec2(hi, e - (hi * uOne - s));
}
// The coordinate offsets are small enough to arrive as single floats.
// Pairwise addition keeps them separate from the large view centre.
float escapeOrbit(vec2 offset, out float n) {
  vec2 px = dfAdd(uCenter.xy, vec2(offset.x, 0.0));
  vec2 py = dfAdd(uCenter.zw, vec2(offset.y, 0.0));
  vec2 cx = uIsJulia == 1 ? uJulia.xy : px;
  vec2 cy = uIsJulia == 1 ? uJulia.zw : py;
  vec2 x = uIsJulia == 1 ? px : vec2(0.0);
  vec2 y = uIsJulia == 1 ? py : vec2(0.0);
  n = 0.0;
  // A margin keeps the fast interior test away from the float32 boundary.
  vec2 p = vec2(cx.x - 0.25, cy.x);
  float q = dot(p, p);
  vec2 lobe = vec2(cx.x + 1.0, cy.x);
  if (uIsJulia == 0 && (q * (q + p.x) < 0.25 * cy.x * cy.x - 1e-7
      || dot(lobe, lobe) < 0.0625 - 1e-7)) return 0.0;
  float mag2 = x.x * x.x + y.x * y.x;
  for (int i = 0; i < 1200; i++) {
    if (i >= uIterations || mag2 > 256.0) break;
    vec2 xy = dfMul(x, y);
    x = dfAdd(dfAdd(dfMul(x, x), -dfMul(y, y)), cx);
    y = dfAdd(xy * 2.0, cy);
    mag2 = x.x * x.x + y.x * y.x;
    n += 1.0;
  }
  return mag2;
}
bool probe() {
  float d = uOne / 8192.0;
  vec2 a = dfAdd(vec2(uOne, 0.0), vec2(d * d, 0.0));
  vec2 b = dfMul(vec2(uOne + d, 0.0), vec2(uOne - d, 0.0));
  return a.x == uOne && a.y == d * d && b.x == uOne && b.y == -d * d;
}
`;

const fragment = deep => `
precision highp float;
uniform vec2 uSize;
uniform float uSpan, uColorScale;
uniform int uIterations, uIsJulia;
uniform vec3 uColor[6];

vec3 colorAt(float t) {
  if (t < 1.0) return mix(uColor[0], uColor[1], t);
  if (t < 2.0) return mix(uColor[1], uColor[2], t - 1.0);
  if (t < 3.0) return mix(uColor[2], uColor[3], t - 2.0);
  if (t < 4.0) return mix(uColor[3], uColor[4], t - 3.0);
  return mix(uColor[4], uColor[5], t - 4.0);
}
bool isInMainBulbs(vec2 c) {
  vec2 p = c - vec2(0.25, 0.0);
  float q = dot(p, p);
  vec2 lobe = c + vec2(1.0, 0.0);
  return q * (q + p.x) < 0.25 * c.y * c.y || dot(lobe, lobe) < 0.0625;
}
${deep ? doubleOrbit : singleOrbit}
void main() {
  ${deep ? 'if (uProbe == 1) { gl_FragColor = vec4(float(probe()), 0.0, 0.0, 1.0); return; }' : ''}
  vec3 interior = vec3(6.0, 13.0, 24.0) / 255.0;
  float n;
  float mag2 = escapeOrbit((gl_FragCoord.xy - 0.5 * uSize) * (uSpan / uSize.y), n);
  if (mag2 <= 256.0) {
    gl_FragColor = vec4(interior, 1.0);
    return;
  }
  float smoothCount = max(0.0, n + 1.0 - log2(0.5 * log(mag2)));
  float raw = log2(1.0 + smoothCount * 0.72 * uColorScale);
  float band = 0.5 - 0.5 * cos(raw * 6.9);
  float shade = clamp(4.8 * (1.0 - exp(-raw * 0.27)) - 0.34 * band, 0.0, 4.999);
  float glow = 1.0 + 0.10 * pow(1.0 - band, 8.0);
  gl_FragColor = vec4(glow * colorAt(shade), 1.0);
}
`;

function pipeline(gl, deep = false) {
  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment(deep)]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      return null;
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.bindAttribLocation(program, 0, 'aPosition');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const uniforms = {};
  for (const name of ['Size','Center','Julia','Span','Iterations','IsJulia','Color[0]','ColorScale','One','Probe']) {
    const location = gl.getUniformLocation(program, 'u' + name);
    uniforms[name] = location;
  }
  if (deep) {
    gl.uniform1f(uniforms.One, 1);
    gl.uniform1i(uniforms.Probe, 1);
    gl.viewport(0, 0, 1, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const result = new Uint8Array(4);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, result);
    gl.uniform1i(uniforms.Probe, 0);
    if (result[0] !== 255) {
      gl.deleteProgram(program);
      return null;
    }
  }
  return { program, uniforms };
}
const paletteRGB = Object.fromEntries(Object.entries(palettes).map(([name, colors]) => [name, new Float32Array(colors.flat().map(n => n / 255))]));

function pair(x) {
  const hi = Math.fround(x);
  return [hi, x - hi];
}

export function createRenderer(canvas, onCPU) {
  const parent = canvas.parentElement;
  let gl, fast, deep, cpu, context, worker;
  let pending, queued, latest, precision, epoch = 0;
  let visible = true;
  let size = [0, 0];
  const measure = () => {
    const rect = canvas.getBoundingClientRect();
    size = [rect.width, rect.height];
  };
  function cpuMode() {
    if (cpu) return;
    cpu = document.createElement('canvas');
    cpu.className = 'fr-cpu';
    cpu.setAttribute('aria-hidden', 'true');
    cpu.style.visibility = 'hidden';
    canvas.after(cpu);
    context = cpu.getContext('2d', { alpha: false });
    try {
      worker = new Worker(new URL('./escape-worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }) => {
        if (visible && precision === 'double' && pending?.epoch === epoch) put(data);
        pending = null;
        const next = queued;
        queued = null;
        if (next && visible) runCPU(next);
      };
      worker.onerror = event => {
        event.preventDefault();
        worker.terminate();
        worker = null;
        pending = queued = null;
        if (latest && visible) draw(latest);
      };
    } catch { worker = null; }
  }
  function put({ width, height, pixels }) {
    if (cpu.width !== width) cpu.width = width;
    if (cpu.height !== height) cpu.height = height;
    context.putImageData(new ImageData(pixels, width, height), 0, 0);
    cpu.style.visibility = 'visible';
  }
  function runCPU(job) {
    if (worker && pending) { queued = job; return; }
    if (worker) { pending = job; worker.postMessage(job); }
    else put({ ...job, pixels: cpuImage(job) });
  }

  try {
    gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false });
    if (gl && gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision >= 23) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.enableVertexAttribArray(0);
      fast = pipeline(gl);
    }
  } catch { fast = null; }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    fast = deep = null;
    if (latest) draw(latest);
  });

  function setPrecision(next) {
    if (next === precision) return;
    precision = next;
    epoch++;
    queued = null;
    const usingCPU = next === 'double';
    parent.dataset.renderer = usingCPU ? 'cpu' : 'gpu';
    parent.dataset.precision = next;
    if (!usingCPU && cpu) cpu.style.visibility = 'hidden';
    onCPU?.(usingCPU);
  }

  function draw(job) {
    latest = job;
    if (!visible) return;
    const [cssWidth, cssHeight] = size;
    if (!cssWidth || !cssHeight) return;
    const maxWidth = job.maxWidth || 920;
    const density = Math.max(job.minDensity || 0,
      Math.min(devicePixelRatio, job.moving ? 1 : 1.35, maxWidth / cssWidth) * (job.quality || 1));
    const pixelSpan = job.view.span / Math.ceil(cssHeight * density);
    const needsDeep = Math.min(pixelSpan, (job.julia?.span ?? Infinity) / 600) < 3e-7;
    const sizeOfCoordinate = Math.max(1, Math.abs(job.view.x), Math.abs(job.view.y));
    // Switch to JS doubles while df64 still has several representable values per pixel.
    const needsDouble = pixelSpan < sizeOfCoordinate * 2 ** -44 || (job.julia?.span ?? Infinity) < 1e-10;
    if (fast && needsDeep && !needsDouble && deep === undefined) deep = pipeline(gl, true);
    const active = needsDouble ? null : needsDeep ? deep : fast;
    if (!active) {
      cpuMode();
      setPrecision('double');
      const cpuDensity = Math.max(job.minDensity || 0, Math.min(density,
        (job.moving ? 310 : needsDeep && worker ? 920 : 410) / cssWidth));
      runCPU({ ...job, epoch, width: Math.ceil(cssWidth * cpuDensity), height: Math.ceil(cssHeight * cpuDensity) });
      return;
    }
    setPrecision(needsDeep ? 'df64' : 'float32');
    const { program, uniforms } = active;
    const width = Math.ceil(cssWidth * density);
    const height = Math.ceil(cssHeight * density);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    gl.viewport(0, 0, width, height);
    gl.useProgram(program);
    gl.uniform2f(uniforms.Size, width, height);
    const jx = job.julia?.x ?? 0, jy = job.julia?.y ?? 0;
    if (needsDeep) {
      gl.uniform4f(uniforms.Center, ...pair(job.view.x), ...pair(job.view.y));
      gl.uniform4f(uniforms.Julia, ...pair(jx), ...pair(jy));
    } else {
      gl.uniform2f(uniforms.Center, job.view.x, job.view.y);
      gl.uniform2f(uniforms.Julia, jx, jy);
    }
    gl.uniform1f(uniforms.Span, job.view.span);
    gl.uniform1f(uniforms.ColorScale, job.colorScale ?? 1);
    gl.uniform1i(uniforms.Iterations, job.iterations);
    gl.uniform1i(uniforms.IsJulia, Number(Boolean(job.julia)));
    if (active.palette !== job.palette) {
      gl.uniform3fv(uniforms['Color[0]'], paletteRGB[job.palette]);
      active.palette = job.palette;
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  measure();
  new ResizeObserver(() => { measure(); if (latest) draw(latest); }).observe(parent);
  return {
    draw,
    get cpu() { return precision === 'double'; },
    get busy() { return Boolean(pending); },
    set visible(next) { visible = next; if (!next) queued = null; else if (latest) draw(latest); }
  };
}
