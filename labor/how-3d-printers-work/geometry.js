/* Small, teaching-only slicer. Coordinates and distances are in millimeters. */
window.PrintGeometry = (() => {
  const width = 0.42;
  const rect = (x, y, w, d) => [[x,y],[x+w,y],[x+w,y+d],[x,y+d]];
  const polar = (count, radius, direction = 1) => Array.from({length:count}, (_, i) => {
    const a = direction * i * Math.PI * 2 / count;
    return [Math.cos(a) * radius(i), Math.sin(a) * radius(i)];
  });
  const edges = poly => poly.map((p, i) => [p, poly[(i + 1) % poly.length]]);
  const distance = (a,b) => Math.hypot(b[0]-a[0], b[1]-a[1]);
  const gear = [polar(48, i => [11, 14, 14, 11][i % 4]), polar(32, () => 4.6, -1)];
  const bridgeFoot = [rect(-15,-6,5,12), rect(10,-6,5,12)];
  const bridgeTop = [rect(-15,-6,30,12)];

  function blockContours(heights, z) {
    const exposed = [];
    for (let i = 0; i < heights.length; i++) {
      if (heights[i] < z) continue;
      const x = i % 4, y = Math.floor(i / 4);
      const neighbors = [y > 0 ? i-4 : -1, x < 3 ? i+1 : -1, y < 3 ? i+4 : -1, x > 0 ? i-1 : -1];
      edges(rect(x,y,1,1)).forEach(([a,b], dir) => {
        if (!(heights[neighbors[dir]] >= z)) exposed.push({a,b,dir});
      });
    }
    const loops = [];
    while (exposed.length) {
      const start = exposed.shift();
      const corners = [start.a];
      let edge = start;
      while (distance(edge.b, start.a)) {
        const next = [1,0,3].map(turn => (edge.dir + turn) % 4).map(dir =>
          exposed.findIndex(candidate => candidate.dir === dir && !distance(candidate.a, edge.b))).find(i => i >= 0);
        if (next === undefined) break;
        const outgoing = exposed.splice(next, 1)[0];
        if (outgoing.dir !== edge.dir) corners.push(edge.b);
        edge = outgoing;
      }
      if (edge.dir === start.dir) corners.shift();
      if (corners.length >= 4) loops.push(corners.map(p => p.map(v => (v - 2) * 5.6)));
    }
    return loops;
  }

  function shape(model, blocks) {
    if (model === 'cup') return {top:12, contours(z) {
      const radius = 9 + z * .31;
      const outer = polar(48, () => radius);
      return z <= 1.6 ? [outer] : [outer, polar(48, () => radius - 2.8, -1)];
    }};
    if (model === 'gear') return {top:5.4, contours:() => gear};
    if (model === 'bridge') return {top:10.8, contours:z => z > 7.2 ? bridgeTop : bridgeFoot};
    return {top:Math.max(...blocks), contours:z => blockContours(blocks,z)};
  }

  // Trace the printable side of each contour. The hole windings point into the surrounding plastic.
  function inset(poly, amount) {
    return poly.map((p,i) => {
      const prev = poly[(i + poly.length - 1) % poly.length], next = poly[(i + 1) % poly.length];
      const a = distance(prev,p), b = distance(p,next);
      const n1 = [(prev[1]-p[1])/a,(p[0]-prev[0])/a];
      const n2 = [(p[1]-next[1])/b,(next[0]-p[0])/b];
      const f = amount / (1 + n1[0]*n2[0] + n1[1]*n2[1]);
      return [p[0]+f*(n1[0]+n2[0]),p[1]+f*(n1[1]+n2[1])];
    });
  }

  // Scan in a rotated frame, pairing edge crossings so lines stop at holes and outside walls.
  function hatch(contours, angle, spacing) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rotated = contours.flatMap(poly => edges(poly.map(([x,y]) => [x*c+y*s,y*c-x*s])));
    const unrotate = (x,y) => [x*c-y*s,x*s+y*c];
    const from = Math.min(...rotated.map(([a]) => a[1]));
    const to = Math.max(...rotated.map(([a]) => a[1]));
    const lines = [];
    for (let y = from + spacing / 2, row = 0; y < to; y += spacing, row++) {
      const cuts = rotated.filter(([a,b]) => (a[1] <= y) !== (b[1] <= y))
        .map(([a,b]) => a[0] + (y-a[1])*(b[0]-a[0])/(b[1]-a[1])).sort((a,b) => a-b);
      const line = [];
      for (let i = 0; i + 1 < cuts.length; i += 2) {
        if (cuts[i+1] - cuts[i] > .04) line.push([unrotate(cuts[i],y),unrotate(cuts[i+1],y)]);
      }
      lines.push(...(row % 2 ? line.reverse().map(pair => pair.reverse()) : line));
    }
    return lines;
  }

  function slice(body, settings) {
    const {height, infill, walls, pattern} = settings;
    const count = Math.ceil(body.top / height - 1e-8);
    let tip = [-17,-12], totalSeconds = 50;
    const layers = Array.from({length:count}, (_, i) => {
      const low = i * height, z = Math.min(body.top, low + height);
      const sample = (low + z) / 2;
      const contours = body.contours(sample);
      const paths = [];
      function move(end, kind) {
        const length = distance(tip,end);
        if (length < 1e-6) return;
        const feed = kind === 'travel' ? 75 : 42;
        const e = kind === 'travel' ? 0 : length * width * (z-low) / (Math.PI * .875 ** 2);
        paths.push({from:tip,to:end,kind,e,feed});
        totalSeconds += length / feed + (kind === 'travel' ? .08 : .015);
        tip = end;
      }
      for (let w = 0; w < walls; w++) {
        contours.forEach(poly => {
          const boundary = inset(poly,(w+.5)*width);
          move(boundary[0], 'travel');
          for (const [,end] of edges(boundary)) move(end, 'wall');
        });
      }
      const inner = contours.map(poly => inset(poly,walls * width));
      const cupFloor = body.top === 12 && sample > 1 && sample <= 1.6;
      const bridgeDeck = body.top === 10.8 && sample > 7.2 && sample <= 7.8;
      const solid = sample < .6 || body.top - sample < .6 || cupFloor || bridgeDeck;
      // Lay the first bridge skin along the span, starting and ending over the feet.
      const angle = bridgeDeck ? 0 : Math.PI * (i % 2 ? .75 : .25);
      const grid = pattern === 'grid' && !solid;
      const spacing = solid ? width : width * (grid ? 2 : 1) * 100 / infill;
      const lines = hatch(inner, angle, spacing);
      if (grid) lines.push(...hatch(inner, angle + Math.PI/2, spacing));
      for (const [start,end] of lines) { move(start, 'travel'); move(end, 'fill'); }
      totalSeconds += .65;
      return {z,low,contours,paths};
    });
    return {layers, minutes:Math.round(totalSeconds / 6) / 10};
  }

  const hook = [[0,0],[3,0],[3,8],[12,8],[12,11],[0,11]];
  function overhang(degrees) {
    const angle = degrees * Math.PI / 180;
    const rotated = hook.map(([x,z]) => [x*Math.cos(angle)-z*Math.sin(angle),x*Math.sin(angle)+z*Math.cos(angle)]);
    const base = Math.min(...rotated.map(p => p[1]));
    const points = rotated.map(([x,z]) => [x,z-base]);
    const outline = edges(points);
    const risky = outline.filter(([a,b]) => b[0]-a[0] > Math.abs(b[1]-a[1]) + 1e-6 && Math.max(a[1],b[1]) > .001);
    const columns = risky.flatMap(([a,b]) => {
      const count = Math.max(1,Math.floor((b[0]-a[0])/.65));
      return Array.from({length:count}, (_,i) => {
        const t = (i+.5)/count;
        const x = a[0] + (b[0]-a[0])*t, roof = a[1]+(b[1]-a[1])*t;
        const rest = outline.filter(([p,q]) => (p[0] <= x) !== (q[0] <= x))
          .map(([p,q]) => p[1]+(x-p[0])*(q[1]-p[1])/(q[0]-p[0])).filter(z => z < roof-.001);
        return [[x,Math.max(0,...rest)],[x,roof]];
      });
    });
    return {points,risky,columns};
  }

  return {rect, edges, shape, slice, overhang};
})();
