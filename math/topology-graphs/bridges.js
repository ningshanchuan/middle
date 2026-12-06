(Topo => {
  'use strict';

  const { $, $$, L, pair, show, pressed, mapLabel } = Topo;

  const landmarks = [[119, 42], [159, 142], [119, 237], [331, 142]];
  const house = [[89, 222], [311, 222], [309, 108], [91, 108], [200, 40]];
  const letters = 'ABCDE';
  const bridges = [
    { a: 0, b: 1, d: 'Q58 111 159 142', x: 102, y: 97 },
    { a: 0, b: 1, d: 'Q213 75 159 142', x: 172, y: 88 },
    { a: 0, b: 3, d: 'Q270 40 331 142', x: 239, y: 67 },
    { a: 1, b: 2, d: 'Q56 174 119 237', x: 105, y: 190 },
    { a: 1, b: 2, d: 'Q216 211 119 237', x: 177, y: 198 },
    { a: 1, b: 3, d: 'L331 142', x: 244, y: 142 },
    { a: 2, b: 3, d: 'Q274 244 331 142', x: 248, y: 219 },
  ].map((edge, i) => ({ ...edge, id: i + 1 }));

  function makeEdge(a, b) {
    const [ax, ay] = house[a];
    const [bx, by] = house[b];
    const mid = (a === 0 && b === 2) ? .37 : (a === 1 && b === 3) ? .37 : .5;
    return { a, b, id: a * house.length + b, d: `L${bx} ${by}`, x: ax + (bx - ax) * mid, y: ay + (by - ay) * mid };
  }

  const houseEdges = [[0,1], [1,2], [2,3], [0,3], [2,4], [3,4], [0,2], [1,3]].map(([a,b]) => makeEdge(a,b));

  const text = {
    preview: pair('Two islands in old Königsberg. Each number marks a bridge.', '这是柯尼斯堡旧城里的两座岛。每个数字都标着一座桥。'),
    river: pair('Find the numbered crossings between two islands and two riverbanks.', '找找连接两座岛和两岸的桥，每座桥都有编号。'),
    abstract: pair('Same crossings, simpler map. Each dot stands for a piece of land.', '简化后的图保留了桥的连接关系。每个点代表一块陆地。'),
    sketch: pair('Connect the lettered dots to make a puzzle.', '连接带字母的点，设计自己的一笔画谜题。'),
    pen: pair('The numbers mark lines you can trace. Crossed lines count separately.', '数字标出可以描画的线。交叉的两条线各算一条。'),
    crossed: pair('Crossings made', '已过的桥'),
    strokes: pair('Lines traced', '已描过的线'),
    first: pair('Choose a bridge number to cross. See how far you can get.', '选一个编号过桥，看看能走多远。'),
    custom: pair('Choose a line to trace. Can you use every line once?', '选一条线描画。能把每条线只画一遍吗？'),
    picked: pair('Starting point set. Try a line that touches it.', '起点选好了。试试与它相连的线。'),
    already: pair('You’ve used that line. Look for an unused one beside your dot.', '这条线已经走过了。找找与当前位置相连、还没走过的线。'),
    elsewhere: pair('That line starts elsewhere. Follow one touching your current dot.', '这条线不连着你所在的点。试试从当前位置出发的线。'),
    done: pair('★ You used every line exactly once!', '★ 你一笔走完了，每条线都只走了一次！'),
    dead: pair('You’ve used all the lines here. Undo a move or get a clue.', '这里的线都走过了。退一步，或者看看窍门。'),
    moved: pair('Nice crossing. Choose an unused line beside your dot.', '走过一条了！接着选与当前位置相连、还没走过的线。'),
    clue: pair('Four odd dots! A one-stroke walk has room for only two endpoints.', '有四个奇数度点！一笔画最多只有两个端点。'),
    guessedNo: pair('You spotted the trap! Four odd dots need endpoints. A walk has at most two.', '你猜中了！四个奇数度点都需要做端点。路线最多有两个端点。'),
    guessedYes: pair('Here’s the trap. Four odd dots need endpoints. A walk has at most two.', '难点在这里：四个奇数度点都需要做端点。路线最多有两个端点。'),
    repair: pair('Two dots have odd degree. Try starting at either dashed circle.', '有两个奇数度点。从任意一个虚线圆圈出发试试。'),
    circuit: pair('All degrees are even. A full walk can return to its start.', '所有点的度数都是偶数。一笔画完可以回到起点。'),
    tooMany: pair('More than two dots are odd. Try changing the design.', '奇数度点超过两个。试着改一下图。'),
    disconnected: pair('The lines split into groups. Add a link between them to make one walk.', '线分成了几组。把它们连在一起，才能一笔画完。'),
    house: pair('Can you draw this house in one stroke? Start at a bottom corner.', '能一笔画完这座小屋吗？试试从下面的一个角开始。'),
    draw: pair('Choose two dots to draw a line between them.', '选两个点，在它们之间画一条线。'),
    selected: pair('First dot selected. Choose another dot to join it.', '选好了第一个点。再选一个点来连线。'),
    added: pair('Line drawn. Add another or take the graph for a walk.', '连上了！再画一条，或者试走这张图。'),
    removed: pair('Line removed. Watch how the connections change.', '线删掉了。看看连接关系有什么变化。'),
    duplicate: pair('Those dots are already joined. Try another pair.', '这两个点已经相连了。换一对试试。'),
    empty: pair('Draw at least one line before you try the walk.', '先画出至少一条线，再试着走一走。'),
    restore: pair('Restore bridge 7', '放回第 7 座桥'),
    remove: pair('Remove bridge 7', '拿掉第 7 座桥'),
    map: pair('Show the river map', '显示河流地图'),
    graph: pair('Show dots and lines', '只看点和线'),
    edit: pair('Edit my graph', '修改我的图'),
    walk: pair('Walk my graph', '试走这张图'),
    crossingKeys: pair('Crossing numbers', '过桥编号'),
    lineKeys: pair('Line numbers', '线的编号'),
    dotKeys: pair('Starting points', '起点'),
    joinKeys: pair('Dots to join', '要连接的点'),
  };

  function edgeLabel(number, historical, editing, used) {
    const type = historical ? 'Bridge' : 'Line';
    const zh = historical ? '桥' : '线';
    return {
      en: `${editing ? 'Remove ' + type.toLowerCase() : type} ${number}${used ? ', already used' : ''}`,
      zh: `${editing ? '删除' : ''}${zh} ${number}${used ? '，已走过' : ''}`,
    };
  }

  function dotLabel(letter, degree, current) {
    return {
      en: `${current ? 'At' : 'Point'} ${letter}${degree == null ? '' : `, degree ${degree}`}`,
      zh: `${current ? '位于' : '点'} ${letter}${degree == null ? '' : `，度数 ${degree}`}`,
    };
  }

  const keep = ({ en, zh }) => pair(en, zh);
  const endpoints = Object.fromEntries(letters.split('').flatMap((a, i) => [...letters.slice(i + 1)].map(b =>
    [`${a}${b}`, pair(`${a} to ${b}`, `${a} 到 ${b}`)])));
  const total = (count, size) => `${count} / ${size}`;
  for (const historical of [false, true]) {
    for (let n = 1; n <= (historical ? 7 : 10); n++) {
      keep(edgeLabel(n, historical, false, false));
      keep(edgeLabel(n, historical, false, true));
      if (!historical) keep(edgeLabel(n, false, true, false));
    }
  }
  for (const letter of letters) {
    for (const current of [false, true]) {
      keep(dotLabel(letter, null, current));
      for (let degree = 0; degree <= 5; degree++) keep(dotLabel(letter, degree, current));
    }
  }
  for (let size = 1; size <= 10; size++) {
    for (let n = 0; n <= size; n++) pair(total(n, size), total(n, size));
  }

  const landscape = `<rect class="water" width="400" height="280"/>
    <path class="land" d="M-5-4H405V49C366 72 320 62 282 86C247 108 217 77 175 79C110 83 47 65-5 106Z"/>
    <path class="land" d="M-5 186C42 179 63 203 93 208C125 214 159 202 192 216C239 236 283 246 405 208V285H-5Z"/>
    <path class="land" d="M74 138C91 111 119 122 140 109C164 95 195 110 221 141C226 152 191 171 162 173C123 181 86 169 74 138Z"/>
    <path class="land" d="M272 152C285 124 320 103 355 101C385 100 391 123 389 152C387 177 351 180 323 183C300 184 274 173 272 152Z"/>
    <path class="ripple" d="M16 127h21m-26 8h13m16 29h22m-29 7h13m205-55h17m-25 69h26m-21 6h10m109 8h18m-31 7h13M31 89h20m315-10h14"/>
    <g fill="var(--topo-route)" opacity=".38">
    <path d="M41 44l8-15 8 15zm17 9 8-15 8 15zM46 247l8-15 8 15zm18-3 8-15 8 15zm244 15 9-17 9 17zM344 31l8-15 8 15zm19 7 8-15 8 15z"/>
    </g>`;

  function graphFacts(edges, size) {
    const neighbors = Array.from({ length: size }, () => []);
    edges.forEach(({ a, b }) => { neighbors[a].push(b); neighbors[b].push(a); });
    const degrees = neighbors.map(n => n.length);
    const odd = degrees.filter(n => n % 2).length;
    const visited = new Set();
    const first = degrees.findIndex(Boolean);
    const pending = first === -1 ? [] : [first];
    while (pending.length) {
      const dot = pending.pop();
      if (visited.has(dot)) continue;
      visited.add(dot);
      pending.push(...neighbors[dot]);
    }
    return { degrees, odd, connected: degrees.filter(Boolean).length === visited.size };
  }

  function bridgeLab() {
    const overlay = $('#bridge-overlay');
    const dots = $('#bridge-dots');
    const keys = $('#bridge-edges');
    let mode = 'bridges';
    let guess = null;
    let clue = false;
    let simple = false;
    let repaired = false;
    let editing = false;
    let edges = [];
    let position = null;
    let path = [];
    let feedback = text.first;

    function clearWalk(message) {
      position = null;
      path = [];
      feedback = message;
    }

    function modeBanner() {
      return mode === 'house' ? text.house : mode === 'custom' ? (editing ? text.draw : text.custom) : text.first;
    }

    function setup(next) {
      mode = next;
      editing = next === 'custom';
      if (next !== 'bridges') clue = false;
      clearWalk(modeBanner());
      render();
    }

    function board() {
      if (mode === 'bridges') return repaired ? bridges.slice(0, -1) : bridges;
      return mode === 'house' ? houseEdges : edges;
    }

    function clueText(facts) {
      if (!facts.connected) return text.disconnected;
      if (facts.odd === 0) return text.circuit;
      if (facts.odd === 2) return text.repair;
      return mode === 'bridges' ? text.clue : text.tooMany;
    }

    function selectDot(i) {
      if (editing && position != null && position !== i) {
        const [a, b] = [position, i].sort((x, y) => x - y);
        const edge = makeEdge(a, b);
        const duplicate = edges.some(e => e.id === edge.id);
        if (!duplicate) edges.push(edge);
        clearWalk(duplicate ? text.duplicate : text.added);
      } else if (editing && position === i) {
        clearWalk(text.draw);
      } else {
        clearWalk(editing ? text.selected : text.picked);
        position = i;
      }
      render();
    }

    function step(edge) {
      if (editing) {
        edges = edges.filter(e => e.id !== edge.id);
        clearWalk(text.removed);
      } else if (path.some(step => step.edge === edge.id)) {
        feedback = text.already;
      } else if (position != null && position !== edge.a && position !== edge.b) {
        feedback = text.elsewhere;
      } else {
        const facts = graphFacts(board(), mode === 'bridges' ? 4 : 5);
        const from = position ?? (clue && facts.degrees[edge.b] % 2 && !(facts.degrees[edge.a] % 2) ? edge.b : edge.a);
        position = from === edge.a ? edge.b : edge.a;
        path.push({ from, edge: edge.id });
        const onward = board().some(({ a, b, id }) => (a === position || b === position) && !path.some(step => step.edge === id));
        feedback = path.length === board().length ? text.done : onward ? text.moved : text.dead;
      }
      render();
    }

    function hit(key, label, badge, variant, action, elements) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.point = key;
      button.className = variant;
      button.setAttribute('aria-label', L(label));
      const span = document.createElement('span');
      span.setAttribute('aria-hidden', 'true');
      span.textContent = badge;
      button.append(span);
      button.addEventListener('click', action);
      elements.push(button);
    }

    function renderBoard(edges, facts, canWalk) {
      const historical = mode === 'bridges';
      const river = historical && !simple;
      const points = historical ? landmarks : house;
      const overlayNodes = [];
      const dotButtons = [];
      const edgeButtons = [];
      const focused = document.activeElement?.dataset.point;
      let picture = river ? landscape : '';
      edges.forEach((edge, index) => {
        const { a, b, id, d, x, y } = edge;
        const [ax, ay] = points[a];
        const line = `M${ax} ${ay}${d}`;
        const used = path.some(step => step.edge === id);
        const blocked = !editing && position != null && ![a, b].includes(position);
        picture += river ? `<path class="path-back" d="${line}"/><path class="path-deck" d="${line}"/>` : `<path class="line-graph" d="${line}"/>`;
        if (used) picture += `<path class="line-graph used" d="${line}"/>`;
        const number = historical ? id : index + 1;
        const badge = used ? `✓${number}` : String(number);
        const label = edgeLabel(number, historical, editing, used);
        const variant = used ? 'is-used' : blocked ? 'is-blocked' : position == null || editing ? '' : 'is-next';
        overlayNodes.push(mapLabel(x, y, badge, `track-minutes ${variant}`));
        if (!canWalk) return;
        hit(`edge${id}`, label, badge, variant, () => step(edge), edgeButtons);
        const button = edgeButtons.at(-1);
        button.querySelector('span').textContent = `${badge} · ${letters[a]}–${letters[b]}`;
        button.setAttribute('aria-description', L(endpoints[[letters[a], letters[b]].sort().join('')]));
      });
      points.forEach(([x, y], i) => {
        const showDegree = clue || (mode === 'custom' && !editing);
        const odd = showDegree && facts.degrees[i] % 2;
        const active = position === i;
        const variant = `${odd ? 'odd' : ''} ${active ? 'active' : ''}`;
        picture += `<circle class="bridge-dot ${variant}" cx="${x}" cy="${y}" r="17"/>`;
        overlayNodes.push(mapLabel(x, y, letters[i], `map-dot ${active ? 'is-current' : ''}`));
        if (canWalk) {
          const label = dotLabel(letters[i], showDegree ? facts.degrees[i] : null, active);
          hit(`dot${i}`, label, showDegree ? `${letters[i]} · ${facts.degrees[i]}` : letters[i],
            [odd ? 'is-odd' : '', active ? 'is-current' : ''].join(' '), () => selectDot(i), dotButtons);
          dotButtons.at(-1).setAttribute('aria-pressed', String(active));
          if (path.length) dotButtons.at(-1).disabled = true;
        }
      });
      $('#bridge-svg').innerHTML = picture;
      overlay.replaceChildren(...overlayNodes);
      dots.replaceChildren(...dotButtons);
      keys.replaceChildren(...edgeButtons);
      dots.setAttribute('aria-label', L(editing ? text.joinKeys : text.dotKeys));
      keys.setAttribute('aria-label', L(historical ? text.crossingKeys : text.lineKeys));
      if (focused) ($('#bridge-controls').querySelector(`[data-point="${focused}"]:not(:disabled)`) ||
        keys.firstElementChild || dots.firstElementChild)?.focus({ preventScroll: true });
    }

    function render() {
      const historical = mode === 'bridges';
      const canWalk = !historical || guess != null;
      const walking = canWalk && !editing;
      const current = board();
      const facts = graphFacts(current, historical ? 4 : 5);
      $('#bridge-controls').hidden = !canWalk;
      renderBoard(current, facts, canWalk);
      $('#bridge-prompt').hidden = !historical;
      $('#bridge-guess').hidden = !historical || canWalk;
      $('#bridge-actions').hidden = !walking;
      $('#bridge-undo').disabled = !path.length;
      $('#bridge-score').hidden = !walking;
      $('#bridge-position').hidden = !walking || position == null;
      $('#bridge-clue').hidden = !walking || (historical && path.length < 2 && !clue);
      $('#bridge-clue').setAttribute('aria-pressed', String(clue));
      $('#bridge-status').hidden = !canWalk;
      $('#bridge-rule').hidden = !clue || !walking;
      $('#bridge-unlocked').hidden = !historical || !clue || !canWalk;
      $('#bridge-graph').setAttribute('aria-pressed', String(simple));
      $('#bridge-repair').setAttribute('aria-pressed', String(repaired));
      $('#bridge-edit').hidden = mode !== 'custom';
      $('#bridge-more').hidden = guess == null;
      $('#bridge-clear').hidden = !editing;
      $('#bridge-more').querySelector('#bridge-edit > p').hidden = !editing;
      show('#bridge-caption', !canWalk ? text.preview : historical ? (simple ? text.abstract : text.river) : editing ? text.sketch : text.pen);
      show('#bridge-count', total(path.length, current.length));
      show('#bridge-count-label', historical ? text.crossed : text.strokes);
      show('#bridge-position', position == null ? null : dotLabel(letters[position], null, true));
      show('#bridge-status', feedback);
      show('#bridge-graph', simple ? text.map : text.graph);
      show('#bridge-repair', repaired ? text.restore : text.remove);
      show('#bridge-test', editing ? text.walk : text.edit);
      pressed('#bridge-modes button', 'mode', mode);
    }

    $$('#bridge-guess button').forEach(button => button.addEventListener('click', () => {
      guess = button.dataset.guess;
      render();
      keys.querySelector('button')?.focus({ preventScroll: true });
    }));
    $$('#bridge-modes button').forEach(button => button.addEventListener('click', () => setup(button.dataset.mode)));
    $('#bridge-undo').addEventListener('click', () => {
      position = path.pop().from;
      feedback = text.picked;
      render();
      if (!path.length) keys.firstElementChild?.focus({ preventScroll: true });
    });
    $('#bridge-reset').addEventListener('click', () => { clearWalk(modeBanner()); render(); });
    $('#bridge-clue').addEventListener('click', () => {
      clue = !clue;
      if (clue && mode === 'bridges' && !repaired && guess) {
        feedback = guess === 'no' ? text.guessedNo : text.guessedYes;
      } else {
        feedback = clue ? clueText(graphFacts(board(), mode === 'bridges' ? 4 : 5)) : path.length ? text.moved : modeBanner();
      }
      render();
      if ($('#bridge-clue').hidden) keys.firstElementChild?.focus({ preventScroll: true });
    });
    $('#bridge-graph').addEventListener('click', () => { simple = !simple; render(); });
    $('#bridge-repair').addEventListener('click', () => {
      repaired = !repaired;
      clearWalk(repaired ? text.repair : text.clue);
      render();
    });
    $('#bridge-clear').addEventListener('click', () => { edges = []; clearWalk(text.draw); render(); });
    $('#bridge-test').addEventListener('click', () => {
      if (editing && !edges.length) { feedback = text.empty; render(); return; }
      editing = !editing;
      clearWalk(editing ? text.draw : clueText(graphFacts(edges, house.length)));
      render();
    });
    Lab.onLang(render);
  }

  Object.assign(Topo, { bridgeLab });
})(window.TopoGraphs);
