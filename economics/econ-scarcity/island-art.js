const ScarcityIslandArt = (() => {
  const background = document.createElement('canvas');
  const landscape = background.getContext('2d');
  const island = [[0, 2], [1, 2], [1, 0], [8, 0], [8, 1], [10, 1], [10, 6], [9, 6], [9, 8], [4, 8], [4, 9], [1, 9], [1, 7], [0, 7]];

  function xy(x, y, z = 0) {
    return [349 + (x - y) * 27, 64 + (x + y) * 12.5 - z];
  }

  function polygon(g, points, fill, stroke) {
    g.beginPath();
    points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = 1;
      g.stroke();
    }
  }

  function iso(g, points, fill, stroke) {
    polygon(g, points.map(p => xy(...p)), fill, stroke);
  }

  function prism(g, x, y, w, d, base, h, colors) {
    const a = [x, y, base + h], b = [x + w, y, base + h];
    const c = [x + w, y + d, base + h], e = [x, y + d, base + h];
    iso(g, [e, c, [x+w, y+d, base], [x, y+d, base]], colors[1]);
    iso(g, [b, c, [x+w, y+d, base], [x+w, y, base]], colors[2]);
    iso(g, [a, b, c, e], colors[0]);
  }

  function tree(g, x, y, size) {
    const [a, b] = xy(x, y);
    g.fillStyle = '#614837';
    g.fillRect(a - 2, b - 15 * size, 4, 16 * size);
    polygon(g, [[a - 11*size, b - 7*size], [a, b - 33*size], [a+11*size, b-7*size], [a, b-3*size]], '#27634e');
    polygon(g, [[a - 9*size, b - 10*size], [a, b - 33*size], [a + 2*size, b - 6*size]], '#5d9763');
  }

  function pizzaShop(g) {
    prism(g, 1.35, 4.6, 2.9, 2.3, 0, 46, ['#e3ae73', '#ddbb8b', '#ba8058']);
    const a = [1.18, 4.45, 49], b = [4.45, 4.45, 49];
    const c = [4.45, 7.05, 49], d = [1.18, 7.05, 49];
    const ridge = [[1.18, 5.75, 79], [4.45, 5.75, 79]];
    iso(g, [b, c, ridge[1]], '#a34433');
    iso(g, [d, c, ...ridge.slice().reverse()], '#ee8262', '#9f4936');
    iso(g, [a, b, ...ridge.slice().reverse()], '#ffad7c', '#9f4936');
    for (let i = 0; i < 4; i++) {
      const x = 1.36 + i * .73;
      iso(g, [[x, 6.91, 34], [x+.55, 6.91, 34], [x+.55, 6.91, 17], [x, 6.91, 17]], '#603a31');
      iso(g, [[x+.05, 6.92, 32], [x+.5, 6.92, 32], [x+.5, 6.92, 21], [x+.05, 6.92, 21]], '#ffd57c');
    }
    prism(g, 2, 4.7, .38, .48, 62, 27, ['#eba87c', '#91443d', '#713935']);
    const [x, y] = xy(3.3, 6.1, 63);
    g.fillStyle = '#743929';
    g.beginPath(); g.ellipse(x, y, 14, 9, .36, 0, Math.PI*2); g.fill();
    g.fillStyle = '#fbd38b';
    g.beginPath(); g.ellipse(x, y-1, 11, 7, .36, 0, Math.PI*2); g.fill();
    [[-5,-2], [0,1], [5,0]].forEach(([u,v]) => {
      g.fillStyle = '#b44339'; g.beginPath(); g.arc(x+u,y+v,1.7,0,Math.PI*2); g.fill();
    });
  }

  function robotShop(g) {
    prism(g, 6.05, 1.5, 3, 3.3, 0, 45, ['#a0ccd0', '#5d8595', '#729eab']);
    prism(g, 5.92, 1.37, 3.25, 3.55, 45, 5, ['#d0edf0', '#68a4ae', '#488899']);
    for (let i = 0; i < 4; i++) {
      const x = 6.2 + i * .67;
      iso(g, [[x, 4.82, 35], [x+.48, 4.82, 35], [x+.48, 4.82, 20], [x, 4.82, 20]], '#234b66');
      iso(g, [[x+.04, 4.83, 33], [x+.44, 4.83, 33], [x+.44, 4.83, 25], [x+.04, 4.83, 25]], '#9de1e8');
    }
    prism(g, 7.57, 2.28, .51, .6, 50, 12, ['#c1e8e9', '#488496', '#326372']);
    prism(g, 7.47, 2.18, .74, .8, 62, 18, ['#e3f2ed', '#9acbd0', '#689da9']);
    for (let i = 0; i < 2; i++) {
      const [x, y] = xy(7.59 + i * .4, 3, 73);
      g.fillStyle = '#144e66'; g.fillRect(x-2,y-2,5,4);
    }
    const [x, y] = xy(7.8, 2.6, 80);
    g.fillStyle = '#294f60'; g.fillRect(x-1,y-9,2,9);
    g.fillStyle = '#ffbf73'; g.beginPath(); g.arc(x,y-10,3,0,Math.PI*2);g.fill();
  }

  function paintBase(g, w, h, scale, offsetX, offsetY) {
    const sea = g.createLinearGradient(0, 0, w, h);
    sea.addColorStop(0, '#10434a');
    sea.addColorStop(.56, '#176468');
    sea.addColorStop(1, '#0c3945');
    g.fillStyle = sea;
    g.fillRect(0, 0, w, h);
    g.save(); g.translate(offsetX, offsetY); g.scale(scale, scale);
    g.lineWidth = 1;
    for (let j = 0; j < 17; j++) {
      for (let i = 0; i < 19; i++) {
        const x = -170 + i * 57 + (j%2)*27, y = -115 + j*33;
        g.strokeStyle = (i+j)%6 === 0 ? '#9bdacf52' : '#9bdacf26';
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x+8, y-3, x+16, y); g.stroke();
      }
    }
    const [cx, cy] = xy(4.9, 4.2);
    g.fillStyle = '#06303745';
    g.beginPath(); g.ellipse(cx+16, cy+34, 264, 100, -.02, 0, Math.PI*2); g.fill();
    iso(g, island.map(([x,y]) => [x-.16+(x/10)*.32,y-.16+(y/9)*.32,-21]), '#39968e', '#6cbb9f');
    for (let i = 0; i < island.length; i++) {
      const a = island[i], b = island[(i+1)%island.length];
      iso(g, [a,b,[...b,-18],[...a,-18]], i%2===0 ? '#748660' : '#516f55');
    }
    iso(g, island, '#81a568', '#c0cb90');
    for (let x=1; x<10; x++) for (let y=1; y<8; y++) {
      if ((x===9 && y>=6) || (y===7 && x===8)) continue;
      const c = (x*5+y*3)%3;
      iso(g, [[x+.08,y+.08],[x+.92,y+.08],[x+.92,y+.92],[x+.08,y+.92]], ['#86a86e','#789e63','#8bad73'][c]);
    }
    iso(g, [[1.2, 7.25], [5.55, 7.25], [5.55, 5.33], [9.4, 5.33], [9.4, 6], [6.19, 6], [6.19, 8], [1.2, 8]], '#cfb889', '#e3d0a4');
    iso(g, [[2.15, 1.13], [4.7, 1.13], [4.7, 3.05], [2.15,3.05]], '#567c53');
    for (let i = 0; i < 7; i++) {
      const x = 2.25+i*.35;
      iso(g, [[x,1.24],[x+.17,1.24],[x+.17,2.94],[x,2.94]], i%2===0 ? '#dbbd69' : '#a8c676');
    }
    [[1.5,2.9,1],[2.4,3.72,.82],[.75,4.3,1.1],[4.85,.65,1.1],[5.42,.65,.76],[9.55,1.55,.9],[9.62,3.36,.8]].forEach(p => tree(g,...p));
    pizzaShop(g);
    robotShop(g);
    [[8.8,6.49,1.12],[8.05,7.4,.87],[1.78,8.48,.89],[3.52,8.59,1.08]].forEach(p => tree(g,...p));
    for (let i=0; i<6; i++) {
      const x = 5+i*.24;
      iso(g, [[x,6.4],[x+.08,6.4],[x+.08,7],[x,7]], '#efddaa');
    }
    g.restore();
  }

  function draw(g, w, h, ratio, time, px, ry, crew, motion, storm) {
    const scale = Math.min(w / 680, h / 318);
    const offsetX = (w - 735 * scale) / 2 + scale * 28;
    const offsetY = (h - 345 * scale) * .7 + scale * 29;
    if (background.width !== Math.round(w*ratio) || background.height !== Math.round(h*ratio)) {
      background.width = Math.round(w*ratio);
      background.height = Math.round(h*ratio);
      landscape.setTransform(ratio,0,0,ratio,0,0);
      paintBase(landscape, w, h, scale, offsetX, offsetY);
    }
    g.drawImage(background, 0, 0, w, h);
    g.save(); g.translate(offsetX, offsetY); g.scale(scale, scale);
    const [chimneyX, chimneyY] = xy(2.2, 4.88, 89);
    for (let i=0; i<3; i++) {
      const t = motion ? (time*.38+i/3)%1 : i/3;
      g.fillStyle = `rgba(255,225,180,${(1-t)*Math.min(.6,px/100)})`;
      g.beginPath(); g.arc(chimneyX+t*21,chimneyY-t*37,4+t*7,0,Math.PI*2);g.fill();
    }
    const [x, y] = xy(6,6.4);
    g.strokeStyle = '#f4deb2'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x-24,y+10);g.lineTo(x+24,y-12);g.stroke();
    for (let i=0;i<7;i++) {
      const t = motion ? (i/7+time*.19)%1 : (i+.5)/7;
      const [u,v] = xy(2.7+t*5.4,7.63-Math.max(0,t-.35)*3);
      const robot = i/7 < crew;
      g.fillStyle = '#34544894'; g.beginPath();g.ellipse(u,v,4.8,2.2,0,0,Math.PI*2);g.fill();
      g.fillStyle = robot ? '#b9f3f5' : '#ffd385';g.fillRect(u-2.8,v-8,5.6,7);
      g.fillStyle = '#2d4550'; g.beginPath();g.arc(u,v-9,2.8,0,Math.PI*2);g.fill();
    }
    const [gateX, gateY] = xy(7.65,4.86,9);
    for (let i=0;i<4;i++) {
      const pulse = motion ? .7+.3*Math.sin(time*4-i) : 1;
      const intensity = Math.min(1, ry/50);
      g.fillStyle = `rgba(172,254,239,${.14+.86*pulse*intensity})`;
      g.fillRect(gateX+i*7,gateY+i*3,4,3);
    }
    if (storm > 0) {
      g.lineWidth = 1.5;
      g.strokeStyle = `rgba(210,238,255,${Math.min(.75, storm)})`;
      for (let i=0;i<36;i++) {
        const u = 105 + (i*59 + time*50)%525, v = 48 + (i*37 + time*190)%252;
        g.beginPath();g.moveTo(u,v);g.lineTo(u-9,v+17);g.stroke();
      }
    }
    g.restore();
  }
  return { draw };
})();

