(Topo => {
  'use strict';

  const { $, $$, L, pair, show, pressed, animate, ease } = Topo;

  const add = (a, b) => a.map((x, i) => x + b[i]);
  const subtract = (a, b) => a.map((x, i) => x - b[i]);
  const scale = (v, factor) => v.map(x => x * factor);
  const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
  const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a];
  const norm = v => scale(v, 1 / Math.hypot(...v));

  function mesh(vertices, faces) {
    const radius = Math.max(...vertices.map(v => Math.hypot(...v)));
    const edges = new Map();
    const outward = faces.map(face => {
      const [a, b, c] = face.map(i => vertices[i]);
      return dot(cross(subtract(b, a), subtract(c, a)), a) < 0 ? [...face].reverse() : face;
    });
    outward.forEach(face => face.forEach((a, i) => {
      const b = face[(i + 1) % face.length];
      const ends = a < b ? [a, b] : [b, a];
      edges.set(ends.join('-'), ends);
    }));
    return { vertices: vertices.map(v => scale(v, 1 / radius)), faces: outward, edges: [...edges.values()] };
  }

  function icosahedron() {
    const g = (1 + Math.sqrt(5)) / 2;
    const v = [];
    for (const i of [-1, 1]) for (const j of [-g, g]) v.push([0, i, j], [j, 0, i], [i, j, 0]);
    const faces = [];
    v.forEach((a, i) => v.slice(i + 1).forEach((b, off) => {
      const j = i + 1 + off;
      if (Math.abs(Math.hypot(...subtract(a, b)) - 2) > .001) return;
      for (let k = j + 1; k < v.length; k++) {
        if ([a, b].every(p => Math.abs(Math.hypot(...subtract(p, v[k])) - 2) < .001)) faces.push([i, j, k]);
      }
    }));
    return mesh(v, faces);
  }

  function truncate(ico) {
    const { vertices, faces, edges } = ico;
    const points = [];
    const index = new Map();
    edges.flatMap(([a, b]) => [[a, b], [b, a]]).forEach(([a, b]) => {
      index.set(`${a}-${b}`, points.length);
      points.push(scale(add(scale(vertices[a], 2), vertices[b]), 1 / 3));
    });
    const pentagons = vertices.map((center, i) => {
      const neighbors = edges.filter(edge => edge.includes(i)).map(([a, b]) => a === i ? b : a);
      const u = norm(cross(center, [1, 0, 0]));
      const v = cross(center, u);
      const angle = j => Math.atan2(dot(vertices[j], v), dot(vertices[j], u));
      return neighbors.sort((a, b) => angle(a) - angle(b)).map(j => index.get(`${i}-${j}`));
    });
    const hexagons = faces.map(([a, b, c]) => [[a,b], [b,a], [b,c], [c,b], [c,a], [a,c]].map(e => index.get(e.join('-'))));
    return mesh(points, [...pentagons, ...hexagons]);
  }

  const ico = icosahedron();
  const shapes = [
    { name: pair('Cube', '正方体'), model: mesh([[-1,-1,-1], [1,-1,-1], [1,1,-1], [-1,1,-1], [-1,-1,1], [1,-1,1], [1,1,1], [-1,1,1]],
      [[0,1,2,3], [4,5,6,7], [0,4,7,3], [1,5,6,2], [0,1,5,4], [3,2,6,7]]) },
    { name: pair('Tetrahedron', '正四面体'), model: mesh([[1,1,1], [1,-1,-1], [-1,1,-1], [-1,-1,1]], [[0,1,2], [0,1,3], [1,2,3], [2,0,3]]) },
    { name: pair('Icosahedron', '正二十面体'), model: ico },
    { name: pair('Soccer ball', '足球'), model: truncate(ico) },
  ];

  function equation(model) {
    const { vertices: { length: v }, edges: { length: e }, faces: { length: f } } = model;
    return `${v} − ${e} + ${f} = ${v - e + f}`;
  }

  shapes.forEach(({ model }) => {
    const en = equation(model);
    pair(en, en);
  });

  const messages = {
    yes: pair('Eight corners! Light them up to check your guess.', '八个角！把它们点亮，验证你的猜想。'),
    try: pair('Take a spin. Count four corners on top and four below.', '转一转：数数上面四个角和下面四个角。'),
    v: pair('The dots mark corners. Hollow dots show the ones behind the solid.', '圆点标出顶点。空心圆点表示藏在背面的顶点。'),
    e: pair('Solid lines mark edges in view. Dashed lines show edges behind them.', '实线标出看得见的棱，虚线标出藏在背面的棱。'),
    f: pair('The colored patches are faces. Turn the solid to see the back.', '彩色的一块块就是面。转动立体看看背面。'),
    pattern: pair('★ You found all three counts. Try the same calculation on a different shape.', '★ 三类都数齐了。换个立体，再试试同样的算法。'),
    compare: pair('Try the corners first. Will this shape give 2, too?', '先数顶点。这次算出来也会是 2 吗？'),
  };

  const types = ['v', 'e', 'f'];
  const partNames = [
    pair('Corners (vertices)', '顶点（角）'),
    pair('Seams (edges)', '棱（面的交界）'),
    pair('Flat sides (faces)', '面（平面部分）'),
  ];
  const tallies = shapes.map(({ model }) => [model.vertices.length, model.edges.length, model.faces.length]
    .map((n, i) => pair(`${partNames[i].en} · ${n}`, `${partNames[i].zh} · ${n}`)));
  const home = [-.63, .48];

  // Orthographic projection with a shared camera, used by the solid and strip models.
  function project([x, y, z], yaw, pitch) {
    const u = x * Math.cos(yaw) + z * Math.sin(yaw);
    const depth = z * Math.cos(yaw) - x * Math.sin(yaw);
    return [u, y * Math.cos(pitch) - depth * Math.sin(pitch), y * Math.sin(pitch) + depth * Math.cos(pitch)];
  }

  function solidLab() {
    let current = 0;
    let [yaw, pitch] = home;
    let guessed = false;
    let unlocked = false;
    let focus = null;
    let counted = new Set();
    let turned = false;
    let feedback = messages.yes;
    let drag = null;
    let cancel = () => {};
    const svg = $('#solid-svg');

    function draw() {
      const model = shapes[current].model;
      const vertices = model.vertices.map(v => project(v, yaw, pitch));
      const xy = i => `${(200 + 110 * vertices[i][0]).toFixed(2)} ${(139 - 110 * vertices[i][1]).toFixed(2)}`;
      const faceData = model.faces.map((face, index) => {
        const [a, b, c] = face.map(i => vertices[i]);
        const normal = norm(cross(subtract(b, a), subtract(c, a)));
        const visible = normal[2] >= 0;
        return { face, index, normal, visible };
      });
      let drawing = '<ellipse class="topo-solid-shadow" cx="200" cy="252" rx="98" ry="10"/><ellipse class="topo-orbit" cx="200" cy="247" rx="145" ry="16"/>';
      const frontVertices = new Set();
      const frontEdges = new Set();
      for (const { face, index, normal, visible } of faceData) {
        if (!visible) continue;
        face.forEach((a, i) => {
          frontVertices.add(a);
          frontEdges.add([a, face[(i + 1) % face.length]].sort((p, q) => p - q).join('-'));
        });
        const light = Math.round(40 + 25 * Math.max(0, dot(normal, [-.43,.64,.64])));
        const hue = current === 3 ? (face.length === 5 ? 216 : 157) : [160,177,191,209,165,184][index % 6];
        drawing += `<polygon class="topo-solid-face ${focus === 'f' ? 'accented' : ''}" style="--hue:${hue};--light:${light}%" points="${face.map(xy).join(' ')}"/>`;
      }
      if (focus === 'e') {
        model.edges.forEach(([a, b]) => {
          const side = frontEdges.has(`${a}-${b}`) ? '' : 'back';
          drawing += `<path class="topo-solid-edge ${side}" d="M${xy(a)} L${xy(b)}"/>`;
        });
      }
      if (focus === 'v') {
        vertices.forEach((_, i) => {
          const [cx, cy] = xy(i).split(' ');
          const side = frontVertices.has(i) ? '' : 'back';
          drawing += `<circle class="topo-solid-vertex ${side}" cx="${cx}" cy="${cy}" r="${current === 3 ? 3 : 5}"/>`;
        });
      }
      svg.innerHTML = drawing;
    }

    function render() {
      const { name, model } = shapes[current];
      const countedAll = counted.size === types.length;
      svg.setAttribute('aria-label', L(name));
      $('#solid-guess').hidden = guessed;
      $('#solid-prompt').hidden = guessed;
      $('#solid-home').hidden = !guessed && !turned;
      $('#solid-tools').hidden = !guessed;
      $('#solid-status').hidden = !guessed;
      $('#solid-equation').hidden = !countedAll;
      $('#solid-why').hidden = !countedAll;
      $('#solid-more').hidden = !unlocked;
      types.forEach((type, i) => {
        const id = `#solid-${type}`;
        $(id).hidden = i > counted.size;
        show(id, counted.has(type) ? tallies[current][i] : partNames[i]);
      });
      show('#solid-equation', equation(model));
      show('#solid-status', feedback);
      pressed('#solid-parts button', 'part', focus);
      pressed('#solid-shapes button', 'solid', current);
      $$('#solid-shapes button').forEach((button, i) => show(`#${button.id}`, shapes[i].name));
      draw();
    }

    shapes.forEach((shape, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = `solid-option-${index}`;
      button.dataset.solid = index;
      button.addEventListener('click', () => {
        current = index;
        focus = null;
        counted = new Set();
        feedback = messages.compare;
        render();
      });
      $('#solid-shapes').append(button);
    });

    $$('#solid-guess button').forEach(button => button.addEventListener('click', () => {
      guessed = true;
      feedback = Number(button.dataset.count) === 8 ? messages.yes : messages.try;
      render();
      $('#solid-parts button').focus({ preventScroll: true });
    }));
    $$('#solid-parts button').forEach(button => button.addEventListener('click', () => {
      focus = button.dataset.part;
      const completed = counted.size === 2 && !counted.has(focus);
      counted.add(focus);
      if (completed) unlocked = true;
      feedback = completed ? messages.pattern : messages[focus];
      render();
    }));

    function turn(toYaw, toPitch) {
      cancel();
      const start = yaw;
      const tilt = pitch;
      cancel = animate(400, time => {
        yaw = start + (toYaw - start) * ease(time);
        pitch = tilt + (toPitch - tilt) * ease(time);
        draw();
      });
    }
    $('#solid-turn').addEventListener('click', () => {
      turned = true;
      $('#solid-home').hidden = false;
      turn(yaw + Math.PI / 3, pitch);
    });
    $('#solid-home').addEventListener('click', () => {
      cancel();
      current = 0;
      [yaw, pitch] = home;
      guessed = false;
      unlocked = false;
      turned = false;
      focus = null;
      counted = new Set();
      $('#solid-more').open = false;
      render();
      $('#solid-guess button').focus({ preventScroll: true });
    });
    const stage = $('#solid-stage');
    stage.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      cancel();
      drag = { x: event.clientX, y: event.clientY, id: event.pointerId, yaw, pitch };
      stage.setPointerCapture(event.pointerId);
    });
    stage.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      turned = true;
      $('#solid-home').hidden = false;
      yaw = drag.yaw + (event.clientX - drag.x) * .014;
      pitch = Math.max(-1.4, Math.min(1.4, drag.pitch + (event.clientY - drag.y) * .012));
      draw();
    });
    stage.addEventListener('lostpointercapture', () => { drag = null; });
    Lab.onLang(render);
  }

  Object.assign(Topo, { project, solidLab });
})(window.TopoGraphs);
