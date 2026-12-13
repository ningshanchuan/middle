/* Mandelbrot arithmetic, shared by the workers (importScripts) and the main-thread fallback.
   Shallow views iterate z → z² + c in ordinary doubles. Deep views use perturbation: one reference orbit Z_n at the
   centre is computed in BigInt fixed point with as many bits as the zoom needs; every pixel then iterates only its
   small difference δ_n from that orbit, δ → 2·Z·δ + δ² + δc, in doubles. When the difference grows larger than the
   full value (or the reference orbit ends) the pixel is "rebased": δ becomes the full value and the reference restarts
   at Z_0. That keeps every pixel accurate far beyond the 16 digits of a double. */
(function(G){
  const BAIL = 65536, LN2 = Math.log(2), LUTN = 2048, lut = new Uint8Array(LUTN * 3);
  (function(){   // calm cyclic palette: night blue → indigo → teal → cream → amber → rust → night blue
    const stops = [[9, 14, 44], [32, 44, 122], [36, 132, 150], [150, 214, 196], [246, 236, 200], [236, 172, 84], [150, 70, 60], [38, 22, 62], [9, 14, 44]];
    for (let i = 0; i < LUTN; i++){ const t = i / LUTN * (stops.length - 1), k = Math.floor(t), f = t - k, s = f * f * (3 - 2 * f), a = stops[k], b = stops[k + 1];
      for (let c = 0; c < 3; c++) lut[i * 3 + c] = Math.round(a[c] + (b[c] - a[c]) * s); }
  })();
  const IN = [5, 8, 24];
  /* colour: steps beyond the scene's own background level (base), on a log scale set by the scene's spread, so every depth
     uses the whole palette and the far outside stays night blue */
  let cBase = 0, cInv = 1, probe = null, pi = 0;
  function paint(buf, o, n, mag){
    if (probe){ probe[pi++] = n < 0 ? -1 : n + 1 - Math.log(Math.log(mag) * .5 / LN2) / LN2; return; }
    if (n < 0){ buf[o] = IN[0]; buf[o + 1] = IN[1]; buf[o + 2] = IN[2]; buf[o + 3] = 255; return; }
    const nu = n + 1 - Math.log(Math.log(mag) * .5 / LN2) / LN2, d = Math.max(0, (nu - cBase) * cInv);
    const v = (Math.log(1 + 3 * d) * .21 + d * .004) * LUTN, i = (((v | 0) % LUTN) + LUTN) % LUTN * 3;
    buf[o] = lut[i]; buf[o + 1] = lut[i + 1]; buf[o + 2] = lut[i + 2]; buf[o + 3] = 255;
  }
  /* reference orbit at the centre; cr, ci are BigInt fixed point with P fractional bits */
  function refOrbit(cr, ci, P, maxIter){
    const Pn = BigInt(P), P1 = Pn - 1n, inv = Math.pow(2, -P), zr = new Float64Array(maxIter + 1), zi = new Float64Array(maxIter + 1);
    let x = 0n, y = 0n, len = 0;
    for (let i = 0; i <= maxIter; i++){
      const a = Number(x) * inv, b = Number(y) * inv; zr[i] = a; zi[i] = b; len = i + 1;
      if (a * a + b * b > 1e6) break;
      const x2 = (x * x) >> Pn, y2 = (y * y) >> Pn, xy = (x * y) >> P1;
      x = x2 - y2 + cr; y = xy + ci;
    }
    return { zr, zi, len };
  }
  /* one strip of pixels. job: {w, h, y0, y1, step, px, maxIter, pert, cx, cy}; ref: {zr, zi, len} when job.pert */
  function tile(job, ref){
    const { w, h, y0, y1, step, px, maxIter } = job, cols = Math.ceil(w / step), rows = Math.ceil((y1 - y0) / step);
    const buf = job.probe ? null : new Uint8ClampedArray(cols * rows * 4), half = step / 2;
    let maxed = 0, o = 0;
    cBase = job.base || 0; cInv = 1 / (job.spread || 1); probe = job.probe ? new Float32Array(cols * rows) : null; pi = 0;
    if (!job.pert){
      const cx = job.cx, cy = job.cy;
      for (let r = 0; r < rows; r++){
        const ci = cy - (y0 + r * step + half - h / 2) * px;
        for (let c = 0; c < cols; c++, o += 4){
          const cr = cx + (c * step + half - w / 2) * px, q = (cr - .25) * (cr - .25) + ci * ci;
          if (q * (q + cr - .25) <= .25 * ci * ci || (cr + 1) * (cr + 1) + ci * ci <= .0625){ paint(buf, o, -1, 0); continue; }
          let x = 0, y = 0, x2 = 0, y2 = 0, n = 0;
          while (x2 + y2 <= BAIL && n < maxIter){ y = 2 * x * y + ci; x = x2 - y2 + cr; x2 = x * x; y2 = y * y; n++; }
          if (x2 + y2 <= BAIL){ maxed++; paint(buf, o, -1, 0); } else paint(buf, o, n, x2 + y2);
        }
      }
    } else {
      const Zr = ref.zr, Zi = ref.zi, last = ref.len - 1;
      for (let r = 0; r < rows; r++){
        const dci = -(y0 + r * step + half - h / 2) * px;
        for (let c = 0; c < cols; c++, o += 4){
          const dcr = (c * step + half - w / 2) * px;
          let dr = 0, di = 0, m = 0, n = 0, mag = 0, out = false;
          while (n < maxIter){
            const zr = Zr[m], zi = Zi[m];
            const tr = 2 * (zr * dr - zi * di) + dr * dr - di * di + dcr;
            di = 2 * (zr * di + zi * dr) + 2 * dr * di + dci; dr = tr; m++; n++;
            const fr = Zr[m] + dr, fi = Zi[m] + di; mag = fr * fr + fi * fi;
            if (mag > BAIL){ out = true; break; }
            if (mag < dr * dr + di * di || m >= last){ dr = fr; di = fi; m = 0; }
          }
          if (out) paint(buf, o, n, mag); else { maxed++; paint(buf, o, -1, 0); }
        }
      }
    }
    const nus = probe; probe = null;
    return { buf, cols, rows, maxed, nus };
  }
  G.MBCore = { refOrbit, tile };
})(typeof self !== 'undefined' ? self : window);
