/* Mandelbrot render worker: reference orbits and pixel strips (see mandel-core.js). */
importScripts('mandel-core.js');
let ref = null;
onmessage = e => {
  const m = e.data;
  if (m.type === 'ref'){
    const P = m.P, sh = BigInt(m.PM - P);
    const o = MBCore.refOrbit(BigInt(m.cx) >> sh, BigInt(m.cy) >> sh, P, m.maxIter);
    postMessage({ type: 'ref', gen: m.gen, zr: o.zr, zi: o.zi, len: o.len });
  } else if (m.type === 'setref'){
    ref = { zr: m.zr, zi: m.zi, len: m.len };
  } else if (m.type === 'tile'){
    if (m.job.pert && !ref){ postMessage({ type: 'tile', gen: -1 }); return; }
    const t = MBCore.tile(m.job, ref);
    if (m.job.probe){ postMessage({ type: 'probe', gen: m.gen, nus: t.nus }); return; }
    postMessage({ type: 'tile', gen: m.gen, y0: m.job.y0, y1: m.job.y1, step: m.job.step, cols: t.cols, rows: t.rows, maxed: t.maxed, buf: t.buf }, [t.buf.buffer]);
  }
};
