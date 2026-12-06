(() => {
'use strict';

const { $, $$, L } = Lab;
const tr = (en, zh) => ({en, zh});
const byId = id => document.getElementById(id);
const set = (id, value) => { byId(id).textContent = L(value); };
const show = (id, visible = true) => { byId(id).hidden = !visible; };
const live = (id, message) => {
  const region = byId(id), copy = L(message);
  if (region.textContent !== copy) region.textContent = copy;
};
const press = (root, key, value) => {
  $$('button[' + key + ']', byId(root)).forEach(button => {
    button.setAttribute('aria-pressed', String(button.getAttribute(key) === String(value)));
  });
};
const choose = (root, key, select) => {
  $$('button[' + key + ']', byId(root)).forEach(button => {
    button.addEventListener('click', () => select(button.getAttribute(key)));
  });
};
const fmt = new Intl.NumberFormat('en-US');
const cm = count => L(tr(count + ' cm', count + ' 厘米'));
const bound = (n, round) => (round(n * 1e8) / 1e8).toFixed(8);
const tau = 2 * Math.PI;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ink = 'var(--pi-violet)', rule = 'var(--pi-board-rule)', lime = 'var(--pi-lime)';
const mint = 'var(--pi-mint)', peach = 'var(--pi-peach)';
const line = (x, y, x2, y2, style) => `<path d="M${x} ${y}L${x2} ${y2}" ${style}/>`;
const dot = (x, y, r, style) => `<circle cx="${x}" cy="${y}" r="${r}" ${style}/>`;
const label = (x, y, text, style = '') => `<text x="${x}" y="${y}" ${style}>${text}</text>`;
const axis = (x1, y1, x2, y2) => line(x1, y1, x2, y2, 'class="pi-axis" fill="none" stroke-width="1.5"');
const grid = (x1, y1, x2, y2) => line(x1, y1, x2, y2, 'class="pi-soft-line" fill="none" stroke-width="1"');

function animator() {
  let frame = 0;
  return {
    cancel() { cancelAnimationFrame(frame); },
    run(ms, draw, finish) {
      cancelAnimationFrame(frame);
      if (reduceMotion.matches) { draw(1); finish(); return; }
      const start = performance.now();
      function tick(now) {
        const p = Math.min(1, (now - start) / ms);
        draw(p * p * (3 - 2 * p));
        if (p < 1) frame = requestAnimationFrame(tick);
        else finish();
      }
      frame = requestAnimationFrame(tick);
    }
  };
}

const wheelCopy = {
  close:tr('Close! The green mark landed a little past three widths.', '很接近！绿印比三个直径多一点。'),
  high:tr('Your marker was farther out. The wheel went just past three widths.', '你的标记更远。车轮只滚了三个直径多一点。'),
  any:tr('The green mark landed a little past three widths.', '绿印落在三个直径再过去一点的地方。'),
  resize:tr('New wheel ready. Roll it to compare the two measurements.', '新车轮准备好了。再滚一圈，比较两次测量。'),
  earned:tr('★ Three wheel sizes, one ratio. Each turn travels about 3.14 diameters.', '★ 三种大小，同一个比值。每一圈都滚过约 3.14 个直径。'),
  cm:tr('cm', '厘米')
};
const wheel = { size:8, progress:0, guess:null, revealed:false, busy:false, sizes:new Set(), message:null };
const rollMotion = animator();
const wheelX = 56, ground = 150, scale = 10;
let wheelParts;

function makeWheel() {
  const r = wheel.size * scale / 2;
  const ruler = Array.from({length:35}, (_, cm) => {
    const x = wheelX + cm * scale;
    return line(x, ground, x, ground + (cm % 5 === 0 ? 23 : 11), `stroke="${cm % 5 === 0 ? '#e2d6fb' : '#9b8bbd'}"`)
      + (cm % 10 === 0 ? label(x, 195, cm, 'text-anchor="middle"') : '');
  }).join('');
  const spokes = Array.from({length:8}, (_, i) => {
    const a = i * tau / 8;
    return line(0, 0, r * .76 * Math.cos(a), r * .76 * Math.sin(a), 'stroke="#bca5f1" stroke-width="2" opacity=".6"');
  }).join('');
  byId('wheel').innerHTML = `
    <defs>
      <pattern id="wheel-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="${rule}"/></pattern>
      <radialGradient id="tire-ink"><stop stop-color="#684cb4"/><stop offset="1" stop-color="#39295d"/></radialGradient>
    </defs>
    <rect x="10" y="10" width="420" height="205" rx="11" fill="url(#wheel-grid)"/>
    <rect x="18" y="${ground}" width="404" height="57" rx="10" fill="#332653"/>
    ${ruler}${label(388, 195, L(wheelCopy.cm))}
    ${line(wheelX, ground, 409, ground, 'stroke="#bfa9ea" stroke-width="2"')}
    <g id="wheel-dist">
      ${dot(wheelX, ground, 5, `fill="${lime}"`)}
      <path id="wheel-trace" stroke="${lime}" stroke-width="4" stroke-linecap="round"/>
      <g id="wheel-finish"></g>
    </g><g id="wheel-target"></g>
    <g id="wheel-center"><g id="wheel-turn">
      ${dot(0, 0, r, 'fill="url(#tire-ink)" stroke="#bca5f1" stroke-width="3"')}
      ${dot(0, 0, r * .82, 'fill="none" stroke="#a181e3" stroke-width="1.4"')}
      ${spokes}
      ${dot(0, 0, 5, 'fill="#f7f1ff"')}
      ${dot(0, r, 6, 'fill="' + lime + '" stroke="#231a42" stroke-width="1.4"')}
    </g>
    <g id="wheel-width">
      ${line(-r, 0, r, 0, 'stroke="#fff" stroke-width="2"')}
      ${line(-r, -4, -r, 4, 'stroke="#fff" stroke-width="2"')}
      ${line(r, -4, r, 4, 'stroke="#fff" stroke-width="2"')}
    </g></g>`;
  wheelParts = Object.fromEntries(['finish','target','center','turn','width','trace'].map(k => [k, byId('wheel-' + k)]));
  const landing = wheelX + r * tau;
  let finish = dot(landing, ground, 5, `fill="${lime}"`);
  for (let width = 1; width <= 3; width++) {
    const x = wheelX + 2 * r * width;
    finish += line(x, ground - 10, x, ground + 6, 'stroke="#231a42" stroke-width="5"')
      + line(x, ground - 10, x, ground + 5, `stroke="${lime}" stroke-width="2"`);
  }
  wheelParts.finish.innerHTML = finish;
  paintWheelTarget();
  paintWheel();
}

function paintWheelTarget() {
  const x = wheelX + wheel.guess * wheel.size * scale;
  wheelParts.target.innerHTML = wheel.guess && !wheel.revealed
    ? line(x, 88, x, ground, 'stroke="#d1b9ff" stroke-width="2" stroke-dasharray="5 5"')
      + label(x, 81, '?', 'text-anchor="middle"') : '';
}

function paintWheel() {
  const r = wheel.size * scale / 2;
  const x = wheelX + r * tau * wheel.progress;
  wheelParts.center.setAttribute('transform', `translate(${x} ${ground - r})`);
  wheelParts.turn.setAttribute('transform', `rotate(${360 * wheel.progress})`);
  wheelParts.width.style.opacity = 1 - wheel.progress;
  wheelParts.trace.setAttribute('d', `M${wheelX} ${ground}H${x}`);
  wheelParts.finish.setAttribute('visibility', wheel.progress === 1 ? 'visible' : 'hidden');
}

function wheelGraph() {
  const x = v => 43 + v * 27.8;
  const y = v => 148 - v * 4;
  let graph = axis(43, 15, 43, 148) + axis(43, 148, 325, 148);
  for (const n of [0, 10, 20, 30]) {
    graph += grid(44, y(n), 325, y(n)) + label(34, y(n) + 5, n, 'text-anchor="end"');
  }
  for (const n of [0, 2, 4, 6, 8, 10]) graph += label(x(n), 172, n, 'text-anchor="middle"');
  if (wheel.sizes.size >= 2) graph += line(x(0), y(0), x(10), y(10 * Math.PI), `stroke="${ink}" stroke-width="2" stroke-dasharray="5 4"`);
  const items = [...wheel.sizes].sort((a, b) => a - b);
  for (const size of items) graph += dot(x(size), y(size * Math.PI), 5, `fill="${mint}" stroke="var(--surface)" stroke-width="1.5"`);
  byId('wheel-graph').innerHTML = graph;
  byId('wheel-data').replaceChildren(...items.map(n => {
    const li = document.createElement('li');
    li.textContent = cm(n) + ' → ' + cm((n * Math.PI).toFixed(2));
    return li;
  }));
}

function wheelLabels() {
  press('wheel-guess', 'data-guess', wheel.guess);
  show('wheel-more', wheel.revealed);
  show('wheel-plot', wheel.revealed);
  show('wheel-guess', !wheel.revealed);
  show('wheel-prompt', !wheel.revealed);
  show('wheel-roll', wheel.revealed);
  show('wheel-reset', wheel.revealed || wheel.busy);
  const readSize = cm(wheel.size);
  set('wheel-d', readSize);
  set('wheel-size-value', readSize);
  byId('wheel-size').setAttribute('aria-valuetext', readSize);
  set('wheel-c', wheel.progress === 1 ? cm((wheel.size * Math.PI).toFixed(2)) : '—');
  live('wheel-note', wheel.message);
  for (const control of [byId('wheel-roll'), ...$$('#wheel-guess button')]) {
    control.setAttribute('aria-disabled', String(wheel.busy));
  }
  wheelGraph();
}

function startWheel() {
  if (wheel.busy) return;
  wheel.busy = true;
  wheel.message = null;
  wheel.progress = 0;
  wheelLabels();
  rollMotion.run(1120, p => { wheel.progress = p; paintWheel(); }, () => {
    wheel.sizes.add(wheel.size);
    wheel.busy = false;
    wheel.message = wheel.sizes.size >= 3 ? wheelCopy.earned : wheel.revealed ? wheelCopy.any
      : wheel.guess === 3 ? wheelCopy.close : wheelCopy.high;
    wheel.revealed = true;
    paintWheelTarget();
    paintWheel();
    const advance = byId('wheel-guess').contains(document.activeElement);
    wheelLabels();
    if (advance) byId('wheel-roll').focus({preventScroll:true});
  });
}

const pizzaCopy = {
  arrange:tr('Line up the slices →', '把切片排开 →'),
  reset:tr('Reset the pizza', '拼回披萨'),
  rough:tr('See the bumps along the crust? Try slicing the same pizza thinner.', '看到饼边上的弯边了吗？试试把同一张披萨切得更细。'),
  fine:tr('★ Smaller bumps, straighter edges. The same pizza almost fills a rectangle.', '★ 弯边变小，边缘变直。同一张披萨几乎填满了长方形。'),
  fineSurprise:tr('★ Look closely. The thinner slices leave much smaller bumps.', '★ 仔细看。切得更细，饼边上的弯边也变小了。'),
  eight:tr('Back to 8 slices', '换回 8 片'),
  thirtyTwo:tr('Try 32 slices again', '再试 32 片'),
  height:tr('radius', '半径'),
  width:tr('half the rim', '半个周长')
};
const pizza = { slices:8, progress:0, arranged:false, moving:false, guess:null };
const pizzaMotion = animator();
const pizzaCenter = [220, 120], pizzaR = 89;
let slices, pizzaGuides;

function makePizza() {
  const n = pizza.slices, a = Math.PI / n, w = pizzaR * Math.sin(a), h = pizzaR * Math.cos(a);
  const left = 220 - n * w / 2, right = 220 + n * w / 2;
  const arc = `M${-w} ${h}A${pizzaR} ${pizzaR} 0 0 0 ${w} ${h}`;
  const slicesHTML = Array.from({length:n}, (_, i) => {
    const fill = i % 2 ? '#ffce8a' : '#ffe0a6';
    const topping = n === 8 ? dot(i % 3 - 1, 48 + i % 3 * 8, 6, 'fill="#ab3e3c"')
      + dot(-w / 3, 65, 3.5, 'fill="#258662"') : '';
    return `<g><path d="M0 0L${-w} ${h}A${pizzaR} ${pizzaR} 0 0 0 ${w} ${h}Z" fill="${fill}" stroke="#ac5937" stroke-width=".9"/>
      <path d="${arc}" fill="none" stroke="#c16c2d" stroke-width="6"/>${topping}</g>`;
  }).join('');
  byId('pizza-art').innerHTML = `<defs><pattern id="pizza-dots" width="18" height="18" patternUnits="userSpaceOnUse">
    <circle cx="2" cy="2" r="1" fill="${peach}" opacity=".23"/></pattern></defs>
    <rect x="8" y="8" width="424" height="229" rx="28" fill="url(#pizza-dots)"/>
    <circle id="pizza-plate" cx="220" cy="120" r="102" fill="var(--surface)" fill-opacity=".55" stroke="${peach}" stroke-opacity=".25" stroke-width="2"/>
    <g id="pizza-slices">${slicesHTML}</g><g id="pizza-guides">
    ${line(left, 192, right, 192, `stroke="${peach}" stroke-width="1.5"`)}
    ${line(left, 186, left, 198, `stroke="${peach}" stroke-width="1.5"`)}
    ${line(right, 186, right, 198, `stroke="${peach}" stroke-width="1.5"`)}
    ${label(220, 217, L(pizzaCopy.width), `fill="${peach}" text-anchor="middle" style="fill:${peach}"`)}
    ${line(374, 77, 374, 163, `stroke="${peach}" stroke-width="1.5"`)}
    ${line(369, 77, 379, 77, `stroke="${peach}" stroke-width="1.5"`)}
    ${line(369, 163, 379, 163, `stroke="${peach}" stroke-width="1.5"`)}
    ${label(408, 126, L(pizzaCopy.height), `text-anchor="middle" style="fill:${peach}"`)}
    </g>`;
  slices = [...byId('pizza-slices').children];
  pizzaGuides = byId('pizza-guides');
  paintPizza();
}

function paintPizza() {
  const [cx, cy] = pizzaCenter;
  const n = pizza.slices, p = pizza.progress;
  const w = pizzaR * Math.sin(Math.PI / n), h = pizzaR * Math.cos(Math.PI / n);
  slices.forEach((slice, i) => {
    const bottomCrust = i % 2 === 0;
    const x = (i - (n - 1) / 2) * w;
    const y = bottomCrust ? -h / 2 : h / 2;
    const a = 360 * i / n;
    const b = bottomCrust ? (a <= 180 ? 0 : 360) : 180;
    slice.setAttribute('transform', `translate(${cx + x * p} ${cy + y * p}) rotate(${a + (b - a) * p})`);
  });
  pizzaGuides.style.opacity = n === 32 ? Math.max(0, p * 3 - 2) : 0;
  byId('pizza-plate').style.opacity = 1 - p;
}

function pizzaLabels() {
  const ready = pizza.arranged && !pizza.moving;
  set('pizza-move', pizza.arranged ? pizzaCopy.reset : pizzaCopy.arrange);
  set('pizza-finer', pizza.slices === 32 ? pizzaCopy.eight : pizzaCopy.thirtyTwo);
  byId('pizza-move').setAttribute('aria-disabled', String(pizza.moving));
  show('pizza-prompt', !pizza.arranged);
  show('pizza-predict', ready && !pizza.guess);
  show('pizza-finer', ready && !!pizza.guess);
  show('pizza-why', ready && pizza.slices === 32);
  live('pizza-note', ready ? (pizza.slices === 8 ? pizzaCopy.rough
    : pizza.guess === 'same' ? pizzaCopy.fineSurprise : pizzaCopy.fine) : null);
}

function movePizza() {
  if (pizza.moving) return;
  pizza.arranged = !pizza.arranged;
  pizza.moving = true;
  pizzaLabels();
  pizzaMotion.run(850, p => {
    pizza.progress = pizza.arranged ? p : 1 - p;
    paintPizza();
  }, () => {
    pizza.moving = false;
    if (!pizza.arranged) {
      pizza.slices = 8;
      pizza.guess = null;
      makePizza();
    }
    pizzaLabels();
  });
}

const polygonCopy = {
  yes:tr('The outside shrinks! The inside grows. They squeeze the same circle.', '外圈果然变短了！内圈则变长。它们越贴越紧。'),
  no:tr('Look at the dashed outside edge. It shrank while the inside grew.', '看外圈的虚线：它缩短了，内圈的实线却变长了。'),
  tighter:tr('The gap got tighter. See how closely both loops hug the circle?', '两圈之间的空隙变小了。看看它们现在贴得有多紧。'),
  wider:tr('Fewer sides leave more space between the loops.', '边数少了，两圈之间的空隙也变大了。'),
  end:tr('★ 3,072 sides! The two bounds agree through the first five decimal digits.', '★ 到了 3072 条边！上下界的小数前五位相同。'),
  whole:tr('Whole circle', '整个圆'),
  detail:tr('Edge zoom', '局部放大')
};
const polygon = { level:0, message:null, seen:false };
const sideCount = () => 6 * 2 ** polygon.level;

function polygonPath(n, outside) {
  const r = 84 / (outside ? Math.cos(Math.PI / n) : 1);
  return Array.from({length:n}, (_, i) => {
    const a = (i + .5) * tau / n - Math.PI / 2;
    return (120 + r * Math.cos(a)).toFixed(3) + ',' + (129 + r * Math.sin(a)).toFixed(3);
  }).join(' ');
}

function renderPolygon() {
  const n = sideCount(), a = Math.PI / n;
  const outer = `stroke="${peach}" stroke-width="2.1" stroke-dasharray="5 4"`;
  const inner = `stroke="${ink}" stroke-width="2.2"`;
  const rim = `stroke="${mint}" stroke-width="3"`;
  const detail = Array.from({length:17}, (_, i) => {
    const u = (i - 8) / 8;
    const sag = (1 - Math.sqrt(1 - (u * Math.sin(a)) ** 2)) / (1 - Math.cos(a));
    return `${256 + i * 9},${109 + sag * 59}`;
  }).join(' ');
  byId('polygon-art').innerHTML = `
    <rect x="14" y="23" width="212" height="215" rx="16" fill="var(--surface)" fill-opacity=".6" />
    <rect x="241" y="63" width="170" height="145" rx="15" fill="var(--surface)" fill-opacity=".64" />
    <circle cx="120" cy="129" r="84" fill="var(--pi-mint-bg)" ${rim}/>
    <polygon points="${polygonPath(n, true)}" fill="none" ${outer}/>
    <polygon points="${polygonPath(n, false)}" fill="none" ${inner}/>
    ${dot(120, 129, 3.5, `fill="${ink}"`)}
    ${line(120, 44, 241, 97, `stroke="${ink}" stroke-width="1.4" stroke-dasharray="3 5" opacity=".75"`)}
    ${line(256, 109, 400, 109, outer)}
    <polyline points="${detail}" fill="none" ${rim}/>
    ${line(256, 168, 400, 168, inner)}
    ${dot(328, 109, 4, `fill="${peach}"`)}
    ${dot(256, 168, 4, `fill="${ink}"`)}${dot(400, 168, 4, `fill="${ink}"`)}
    ${label(120, 264, L(polygonCopy.whole), 'text-anchor="middle"')}
    ${label(326, 232, L(polygonCopy.detail), 'text-anchor="middle"')}`;
  const low = n * Math.sin(a), high = n * Math.tan(a);
  const count = fmt.format(n);
  set('polygon-count', count);
  byId('polygon-level').value = polygon.level;
  byId('polygon-level').setAttribute('aria-valuetext', L(tr(`${count} sides`, `${count} 条边`)));
  set('polygon-low', bound(low, Math.floor));
  set('polygon-high', bound(high, Math.ceil));
  set('polygon-gap', (high - low).toFixed(8));
  byId('polygon-meter').style.width = `${100 * Math.sqrt((high - low) / (6 * Math.tan(Math.PI / 6) - 3))}%`;
  show('polygon-guess', !polygon.seen);
  show('polygon-prompt', !polygon.seen);
  show('polygon-control', polygon.seen);
  show('polygon-why', polygon.seen);
  show('polygon-step', polygon.seen && polygon.level < 9);
  show('polygon-reset', polygon.seen);
  live('polygon-note', polygon.message);
}

function setPolygon(level, guess) {
  const active = document.activeElement;
  polygon.message = level === 9 ? polygonCopy.end : guess === 'inner' ? polygonCopy.no
    : guess === 'outer' ? polygonCopy.yes : level < polygon.level ? polygonCopy.wider : polygonCopy.tighter;
  polygon.seen = true;
  polygon.level = level;
  renderPolygon();
  if (byId('polygon-guess').contains(active)) byId('polygon-step').focus({preventScroll:true});
  if (level === 9 && active === byId('polygon-step')) byId('polygon-reset').focus({preventScroll:true});
}
const chanceCopy = {
  dart:{
    prompt:tr('Twenty-four darts land randomly on this square. Will over half land inside the circle?', '24 支飞镖随机落在正方形内。落在圆里的会超过一半吗？'),
    ready:tr('Each dart can land anywhere on the square. Look at the round target.', '每支飞镖都可能落在正方形的任意位置。看看圆形靶心。'),
    caption:tr('Recent darts appear here. Filled dots hit the circle. Rings landed outside.', '图中显示最近投出的飞镖。实心点在圆内，空心点在圆外。'),
    more:tr('Throw 500 more', '再投 500 支'),
    hits:tr('Inside', '落在圆内'),
    answer:tr('In the long run, over half should hit the circle.', '试验次数很多时，通常会有超过一半落在圆内。'),
    why:tr('Random darts trace out how much of the square is covered. The circle covers π/4. Multiply the hit fraction by four.', '随机投掷时，命中比例接近圆占正方形的面积比例，也就是 π/4。把命中比例乘以 4，就能估算 π。')
  },
  needle:{
    prompt:tr('Drop 24 virtual needles on this striped mat. Will over half touch a line?', '往条纹垫上虚拟投针 24 次。碰线的会超过一半吗？'),
    ready:tr('Each virtual needle is half a stripe wide. Look for needles that touch a line.', '虚拟针的长度是条纹宽度的一半。注意哪些针碰到了线。'),
    caption:tr('Look at the latest needles. Thick needles touched a line. Thin ones missed.', '图中显示最近投出的针。粗针碰到了线，细针没有碰线。'),
    more:tr('Drop 500 more', '再投 500 根'),
    hits:tr('Crossings', '碰线次数'),
    answer:tr('In the long run, under half should cross a line.', '试验次数很多时，通常会有不到一半碰到线。'),
    why:tr('Each needle is half a stripe wide. The crossing chance is 1/π. Divide drops by crossings.', '针长是线间距的一半，碰线概率为 1/π。用总次数除以碰线次数，就能估算 π。')
  },
  over:tr('In this batch, over half hit.', '这一批超过一半命中。'),
  half:tr('In this batch, exactly half hit.', '这一批刚好一半命中。'),
  under:tr('In this batch, under half hit.', '这一批不到一半命中。'),
  called:tr('You called this batch!', '这一批被你猜中了！'),
  later:tr('Watch how the estimate moves as more results come in.', '留意次数增加后，估计值怎样变化。'),
  milestone:tr('★ Over 500 trials! Open the graph to see how the estimate changed.', '★ 已投了 500 多次！打开图表，看看估计值怎么变。'),
  zero:tr('No needles crossed yet. Drop more to get an estimate.', '还没有针碰到线。再投一些，就能估算了。'),
  goal:tr('★ You sampled 20,000 throws. Reset to see a different path.', '★ 已完成两万次试验。重置后可以看看另一条曲线。'),
  finalDarts:tr('Throw the last batch', '投完最后一批'),
  finalNeedles:tr('Drop the last batch', '投完最后一批')
};
const chanceLimit = 20000;
const chance = { kind:'dart', total:0, hits:0, marks:[], points:[], estimate:null, message:null, unlocked:false };
const boardX = 105, boardY = 20, boardSize = 230;
const stripes = {x:55, y:39, width:330, spacing:48, count:4};
const drops = () => chance.kind === 'needle';

function chanceBase() {
  if (!drops()) {
    const midX = boardX + boardSize / 2, midY = boardY + boardSize / 2;
    let target = `<rect x="105" y="20" width="230" height="230" rx="2" fill="var(--surface)" stroke="${mint}" stroke-width="2"/>`;
    target += dot(midX, midY, 115, `fill="var(--pi-mint-bg)" stroke="${mint}" stroke-width="2"`);
    for (const r of [24, 54, 84]) target += dot(midX, midY, r, `fill="none" stroke="${mint}" opacity=".24" stroke-width="1.5"`);
    return target + dot(midX, midY, 7, `fill="${mint}" opacity=".42"`);
  }
  const h = stripes.spacing * stripes.count;
  let floor = `<rect x="33" y="18" width="374" height="234" rx="16" fill="var(--surface)"/>`;
  for (let i = 0; i <= stripes.count; i++) {
    const y = stripes.y + i * stripes.spacing;
    if (i < stripes.count && i % 2 === 0) floor += `<rect x="38" y="${y}" width="364" height="${stripes.spacing}" fill="var(--pi-mint-bg)"/>`;
    floor += line(38, y, 402, y, `stroke="${mint}" stroke-width="1.5"`);
  }
  return floor + line(39, stripes.y, 39, stripes.y + h, `stroke="${mint}" stroke-width="1" opacity=".35"`);
}

function dart() {
  const x = Math.random(), y = Math.random();
  return {
    x:boardX + x * boardSize,
    y:boardY + y * boardSize,
    valid:(x - .5) ** 2 + (y - .5) ** 2 <= .25
  };
}

function needle() {
  // A uniform point in a disk gives a uniform direction when normalized.
  let vx, vy, norm;
  do {
    vx = 2 * Math.random() - 1;
    vy = 2 * Math.random() - 1;
    norm = Math.hypot(vx, vy);
  } while (norm === 0 || norm > 1);
  const x = stripes.x + stripes.width * Math.random();
  const y = stripes.y + stripes.spacing * stripes.count * Math.random();
  const dx = vx * stripes.spacing / (4 * norm), dy = vy * stripes.spacing / (4 * norm);
  const below = Math.floor((y - Math.abs(dy) - stripes.y) / stripes.spacing);
  const above = Math.floor((y + Math.abs(dy) - stripes.y) / stripes.spacing);
  return { x, y, dx, dy, valid:below !== above };
}

function renderChanceBoard() {
  const sample = chance.marks.map(mark => drops()
    ? line(mark.x - mark.dx, mark.y - mark.dy, mark.x + mark.dx, mark.y + mark.dy,
      mark.valid ? `stroke="${mint}" stroke-width="3.3" stroke-linecap="round"`
        : `stroke="${peach}" stroke-width="1.25" opacity=".8"`)
    : dot(mark.x, mark.y, mark.valid ? 2.9 : 3.2, mark.valid ? `fill="${mint}"`
      : `fill="none" stroke="${peach}" stroke-width="1.5"`)).join('');
  byId('chance-art').innerHTML = chanceBase() + `<g class="pi-new-marks">${sample}</g>`;
}

function renderChanceGraph() {
  const points = chance.points.filter(point => point.value != null);
  const min = Math.min(3.045, ...points.map(p => p.value));
  const max = Math.max(3.24, ...points.map(p => p.value));
  const x = n => 68 + 268 * n / Math.max(1, chance.total);
  const y = n => 133 - (n - min) / (max - min) * 101;
  const ticks = [min, max];
  let graph = axis(68, 18, 68, 147) + axis(68, 147, 336, 147)
    + line(68, y(Math.PI), 336, y(Math.PI), `stroke="${peach}" stroke-width="1.55" stroke-dasharray="5 5"`)
    + label(340, y(Math.PI) + 6, 'π')
    + label(68, 173, '0', 'text-anchor="middle"')
    + label(336, 173, fmt.format(chance.total), 'text-anchor="end"');
  for (const v of ticks) {
    graph += grid(69, y(v), 336, y(v)) + label(58, y(v) + 6, v.toFixed(2), 'text-anchor="end"');
  }
  if (points.length) {
    const last = points[points.length - 1];
    const xy = points.map(p => `${x(p.n).toFixed(2)},${y(p.value).toFixed(2)}`).join(' ');
    graph += `<polyline points="${xy}" fill="none" stroke="${mint}" stroke-width="2.4" stroke-linejoin="round"/>`
      + dot(x(last.n), y(last.value), 5, `fill="${mint}" stroke="var(--surface)" stroke-width="1.6"`);
  }
  byId('chance-graph').innerHTML = graph;
}

function renderChance() {
  const copy = chanceCopy[chance.kind], started = chance.total > 0;
  const capped = chance.total >= chanceLimit;
  show('chance-switch', chance.unlocked);
  for (const button of $$('#chance-switch button')) button.hidden = button.dataset.kind === chance.kind;
  show('chance-guess', !started);
  set('chance-caption', started ? copy.caption : copy.ready);
  set('chance-prompt', copy.prompt);
  show('chance-prompt', !started);
  set('chance-more', chanceLimit - chance.total >= 500 ? copy.more : drops() ? chanceCopy.finalNeedles : chanceCopy.finalDarts);
  show('chance-more', started && !capped);
  show('chance-reset', started);
  show('chance-stats', started);
  show('chance-history', started);
  set('chance-why', copy.why);
  set('chance-hit-label', copy.hits);
  set('chance-total', fmt.format(chance.total));
  set('chance-hits', fmt.format(chance.hits));
  set('chance-estimate', chance.estimate == null ? '—' : chance.estimate.toFixed(3));
  live('chance-note', chance.message);
  renderChanceBoard();
  renderChanceGraph();
}

function runChance(batch, guess) {
  const first = !chance.total;
  const count = Math.min(chanceLimit - chance.total, batch);
  if (!count) return;
  const active = document.activeElement;
  const draw = drops() ? needle : dart;
  const marks = [];
  for (let i = 0; i < count; i++) {
    const mark = draw();
    if (i >= count - (drops() ? 52 : 260)) marks.push(mark);
    chance.total++;
    if (mark.valid) chance.hits++;
    chance.estimate = drops() ? (chance.hits ? chance.total / chance.hits : null) : 4 * chance.hits / chance.total;
    const stride = chance.total <= 500 ? 10 : 50;
    if (chance.total % stride === 0 || i === count - 1) chance.points.push({n:chance.total, value:chance.estimate});
  }
  chance.marks = marks;
  chance.unlocked = true;
  if (chance.total === chanceLimit) chance.message = chanceCopy.goal;
  else if (first) {
    const actual = chance.hits * 2 === chance.total ? 'half' : chance.hits * 2 > chance.total ? 'over' : 'under';
    chance.message = chanceFeedback(chance.kind, actual, guess);
  } else if (chance.estimate == null) chance.message = chanceCopy.zero;
  else chance.message = chance.total === 524 ? chanceCopy.milestone : chanceCopy.later;
  renderChance();
  if (first && byId('chance-guess').contains(active)) byId('chance-more').focus({preventScroll:true});
  if (chance.total === chanceLimit && active === byId('chance-more')) byId('chance-reset').focus({preventScroll:true});
}

function chanceFeedback(kind, result, guess) {
  const response = guess === result ? chanceCopy.called : null;
  const parts = [response, chanceCopy[result], chanceCopy[kind].answer].filter(Boolean);
  return tr(parts.map(p => p.en).join(' '), parts.map(p => p.zh).join(''));
}

function resetChance(kind) {
  Object.assign(chance, {kind, total:0, hits:0, marks:[], points:[], estimate:null, message:null});
  byId('chance-history').open = false;
  renderChance();
}

const digitCopy = {
  loading:tr('Opening the million-digit file…', '正在读取一百万位数字……'),
  invalid:tr('Enter one to twelve digits, like 0314.', '请输入 1 到 12 位数字，例如 0314。'),
  none:tr('No match in these million digits. Try a shorter string.', '这一百万位里没找到。试试更短的一串。'),
  error:tr('The digit file didn’t load. Tap Find it to try again.', '数字文件没能加载。点“找一找”再试一次。'),
  wrap:tr('Back to the first match.', '回到了第一处匹配。'),
  start:tr('Start at 3.14. The digits keep going.', '从 3.14 开始，后面的数字还会继续。'),
  match:tr('The highlighted digits are your match.', '高亮的数字就是你找到的那一串。')
};
const digit = { promise:null, busy:false, query:'', index:-1, body:'', message:null, wrapped:false, played:false };
const digitAsset = new URL('pi-million.bin', document.currentScript.src);

function loadDigits() {
  if (!digit.promise) {
    digit.promise = fetch(digitAsset).then(response => {
      if (!response.ok) throw new Error('Digit file unavailable');
      return response.arrayBuffer();
    }).then(buffer => {
      const packed = new Uint8Array(buffer);
      if (packed.length !== 500000) throw new Error('Unexpected digit file size');
      const sections = [];
      for (let i = 0; i < packed.length; i += 8192) {
        let chunk = '';
        for (let j = i; j < Math.min(i + 8192, packed.length); j++) {
          const byte = packed[j];
          chunk += String.fromCharCode(48 + (byte >> 4), 48 + (byte & 15));
        }
        sections.push(chunk);
      }
      const digits = sections.join('');
      if (!/^141592653589793/.test(digits) || /\D/.test(digits)) throw new Error('Invalid digit file');
      return digits;
    }).catch(error => { digit.promise = null; throw error; });
  }
  return digit.promise;
}

function digitResult() {
  if (digit.index < 0) return digit.message;
  const number = fmt.format(digit.index + 1);
  return tr(`Starts at decimal place ${number}.${digit.wrapped ? ' ' + digitCopy.wrap.en : ''}`,
    `从小数点后的第 ${number} 位开始。${digit.wrapped ? digitCopy.wrap.zh : ''}`);
}

function renderDigits() {
  const found = digit.index >= 0;
  live('digit-note', digitResult());
  show('digit-next', found);
  show('digit-snippet', found);
  show('digit-pattern', !found);
  set('digit-caption', found ? digitCopy.match : digitCopy.start);
  show('digit-options', digit.played);
  show('digit-why', digit.played);
  byId('digit-search').setAttribute('aria-disabled', String(digit.busy));
  if (!found) return;
  const end = digit.index + digit.query.length;
  const before = digit.body.slice(Math.max(0, digit.index - 6), digit.index);
  const after = digit.body.slice(end, end + 6);
  const mark = document.createElement('mark');
  mark.textContent = digit.query;
  byId('digit-snippet').replaceChildren(digit.index > 6 ? '…' + before : '3.' + before, mark,
    after + (end + after.length < digit.body.length ? '…' : ''));
}

const digitQuery = input => input.value.trim().replace(/[０-９]/g, d => String(d.charCodeAt(0) - 65296));

async function findDigits(next = false) {
  if (digit.busy) return;
  const input = byId('digit-query');
  const query = digitQuery(input);
  if (!/^\d{1,12}$/.test(query)) {
    Object.assign(digit, { index:-1, message:digitCopy.invalid });
    input.setAttribute('aria-invalid', 'true');
    renderDigits();
    input.focus();
    return;
  }
  input.removeAttribute('aria-invalid');
  const start = next && query === digit.query ? digit.index + 1 : 0;
  if (!digit.body) {
    Object.assign(digit, {busy:true, index:-1, message:digitCopy.loading});
    renderDigits();
    try { digit.body = await loadDigits(); }
    catch {
      Object.assign(digit, {busy:false, index:-1, message:digitCopy.error});
      renderDigits();
      return;
    }
    digit.busy = false;
    if (digitQuery(input) !== query) {
      digit.message = null;
      renderDigits();
      return;
    }
  }
  const hit = digit.body.indexOf(query, start);
  const wrapped = hit < 0 && start > 0;
  digit.query = query;
  digit.index = wrapped ? digit.body.indexOf(query) : hit;
  digit.wrapped = wrapped;
  digit.played = true;
  digit.message = digit.index >= 0 ? null : digitCopy.none;
  renderDigits();
}

const spaceCopy = {
  ok:tr('Exactly! JPL uses 15 decimal places for that work.', '猜对了！这类计算用 15 位小数。'),
  high:tr('That is more than JPL needs. Fifteen decimal places are enough.', '比实际需要的多。这类计算用 15 位小数就够了。')
};
let precision = null;

function renderSpace() {
  press('space-guess', 'data-precision', precision);
  live('space-note', precision == null ? null : precision === 15 ? spaceCopy.ok : spaceCopy.high);
  show('space-reset', precision != null);
  show('space-why', precision != null);
  set('space-number', precision == null ? '?' : '15');
}

const questions = [
  [tr('A wheel is 10 cm across. How far does it roll in one turn?', '一个车轮直径是 10 厘米。它滚一圈有多远？'),
    [tr('About 31.4 cm', '约 31.4 厘米'), tr('Exactly 30 cm', '正好 30 厘米'), tr('About 3.14 cm', '约 3.14 厘米'), tr('About 62.8 cm', '约 62.8 厘米')],
    tr('One turn travels one circumference. Multiply the diameter, 10 cm, by pi.', '滚一圈走过一个周长。用直径 10 厘米乘圆周率。')],
  [tr('A wheel’s diameter doubles. What happens to its circumference?', '车轮的直径变为原来的两倍。周长会怎样？'),
    [tr('It doubles.', '变为两倍。'), tr('It stays the same.', '不变。'), tr('It triples.', '变为三倍。'), tr('It quadruples.', '变为四倍。')],
    tr('The ratio stays pi. Doubling the diameter doubles the distance around.', '周长和直径的比值始终是 π。直径变为两倍，周长也变为两倍。')],
  [tr('With many thin pizza slices, what does the new shape’s base approach?', '披萨切成很多细片后，拼成的图形的底边接近多长？'),
    [tr('Half the circumference', '周长的一半'), tr('The whole circumference', '整个周长'), tr('The radius', '半径'), tr('The diameter', '直径')],
    tr('Half the crust lines the base. The height approaches the radius, giving area π × radius².', '一半饼边排在底边。高接近半径，因此圆面积等于 π 乘半径的平方。')],
  [tr('What happens when both polygons gain more sides?', '内外两个正多边形的边数都增加时，会怎样？'),
    [tr('The lower bound rises and the upper bound falls.', '下界升高，上界降低。'), tr('Both bounds fall.', '上下界都降低。'), tr('Both bounds rise.', '上下界都升高。'), tr('The bounds move farther apart.', '两条界限离得更远。')],
    tr('The inside perimeter grows toward the circle. The outside perimeter shrinks toward it.', '内圈的周长变大，外圈的周长变小。两者都更接近圆的周长。')],
  [tr('Where does Zu Chongzhi’s fraction 355/113 land?', '祖冲之的密率 355/113 落在哪里？'),
    [tr('Just above 3.1415927', '略大于 3.1415927'), tr('Exactly at pi', '正好等于 π'), tr('Just below 3.1415926', '略小于 3.1415926'), tr('Exactly at 3.14', '正好等于 3.14')],
    tr('355/113 is about 3.14159292. It is close to pi and just above Zu’s upper bound.', '355/113 约为 3.14159292。它很接近 π，也比祖冲之的上界略大。')],
  [tr('On our square board, 78 of 100 random darts hit the circle. What’s your pi estimate?', '在这块正方形飞镖盘上，随机投 100 支飞镖，78 支落在圆内。π 的估计值是多少？'),
    [tr('3.12', '3.12'), tr('0.78', '0.78'), tr('7.8', '7.8'), tr('Exactly π', '正好等于 π')],
    tr('The hit fraction is 78/100. Multiply by four to get 3.12.', '命中比例是 78/100。乘以 4，得到 3.12。')],
  [tr('One in three short needles crosses a line. The needles are half a stripe wide. What’s your pi estimate?', '碰线的短针占三分之一。针长是条纹宽度的一半。π 的估计值是多少？'),
    [tr('3', '3'), tr('1/3', '1/3'), tr('6', '6'), tr('1.5', '1.5')],
    tr('Here needles are half the line spacing. Divide the total by crossings to get three.', '这里针长是线间距的一半。总次数除以碰线次数，得到 3。')],
  [tr('You found six 9s in a row. Can pi still be irrational?', '你找到了连续六个 9。π 还能是无理数吗？'),
    [tr('Yes. A short run can repeat.', '能。短短一串数字可以重复。'), tr('No. No two digits may match.', '不能。有两个数字相同就不行。'), tr('No. Six 9s make pi a fraction.', '不能。六个 9 会让 π 变成分数。'), tr('Only if the 9s are at the end.', '只有六个 9 在末尾才行。')],
    tr('Irrational decimals can repeat short groups. They never settle into a block that repeats forever.', '无理数的小数里可以有重复的短串，但不会从某处开始一直循环。')],
  [tr('What matters when deciding how many decimal places of pi to use?', '决定 π 取几位小数时，应该考虑什么？'),
    [tr('The size of the circle and the error you can accept', '圆的大小，以及能接受多大的误差'), tr('Always use a million places.', '一律用一百万位。'), tr('Always use just two places.', '一律只用两位。'), tr('Always use 355/113.', '一律用 355/113。')],
    tr('For a larger diameter, the same pi rounding causes a bigger circumference error. Choose for the job.', 'π 的取值相同时，直径越大，周长误差越大。要按实际需要选择位数。')]
].map(([q, options, explain]) => ({q, options, explain, answer:0}));

const rows = pairs => pairs.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
const imageDescriptions = {
  'liu-image':tr('An inscribed polygon and the thin strips around it', '圆内接多边形，以及边缘与圆之间的细长区域'),
  'zu-image':tr('A statue of Zu Chongzhi at Beijing Ancient Observatory', '北京古观象台的祖冲之像')
};
const title = tr('Chasing Pi: The Number in Every Circle', '追寻圆周率π');
const voiceLabel = tr('Read-aloud voice', '朗读声音');

Lab.ready(() => {
  // The shared catalog hides upcoming topics from the hub until publication.
  const crumb = $('.lab-nav .crumb');
  if (!Lab.topic && crumb) {
    const item = document.createElement('span');
    item.className = 't';
    const name = document.createElement('span');
    name.dataset.zh = '追寻圆周率π';
    name.textContent = 'Chasing Pi';
    item.append('/ ', name);
    crumb.append(item);
    Lab.translate(crumb);
  }
  // Include every fixed instruction and state, even inside unrevealed panels.
  const markup = document.createElement('template');
  const plain = html => {
    markup.innerHTML = html;
    return markup.content.textContent;
  };
  const fixed = $$('[data-zh],[data-zh-html]', document.querySelector('.pi-page')).map(el => ({
    en:el.dataset.en ?? (el.dataset.enHtml ? plain(el.dataset.enHtml) : el.textContent),
    zh:el.dataset.zh ?? plain(el.dataset.zhHtml)
  }));
  const messages = Object.values(chanceCopy).flatMap(copy => copy.en ? [copy] : Object.values(copy));
  for (const kind of ['dart','needle']) {
    for (const result of ['over','half','under']) {
      messages.push(chanceFeedback(kind, result), chanceFeedback(kind, result, result));
    }
  }
  const measurements = [];
  for (let d = 4; d <= 10; d++) {
    const c = (d * Math.PI).toFixed(2);
    measurements.push(tr(d + ' cm', d + ' 厘米'), tr(c + ' cm', c + ' 厘米'), tr(d + ' cm → ' + c + ' cm', d + ' 厘米 → ' + c + ' 厘米'));
  }
  for (let i = 0; i <= 9; i++) {
    const n = 6 * 2 ** i, a = Math.PI / n;
    const low = n * Math.sin(a), high = n * Math.tan(a);
    const count = fmt.format(n);
    measurements.push(tr(`${count} sides`, `${count} 条边`));
    for (const v of [count, bound(low, Math.floor), bound(high, Math.ceil), (high - low).toFixed(8)]) measurements.push(tr(v, v));
  }
  Lab.readAll(() => rows([
    ...fixed, ...Object.values(wheelCopy), ...Object.values(pizzaCopy), ...Object.values(polygonCopy),
    ...messages, ...Object.values(digitCopy), ...Object.values(spaceCopy), ...measurements, ...Object.values(imageDescriptions),
    title, voiceLabel, Lab.UI.theme,
    tr('3.1415926 < π < 3.1415927', '3.1415926 < π < 3.1415927'),
    tr('CC BY-SA 3.0', 'CC BY-SA 3.0'),
    ...[0, 2, 4, 6, 8, 10, 15, 20, 30, 100, '3.14', 'π', '?', '—'].map(n => tr(String(n), String(n))),
    ...$$('#digit-pattern > div').map(el => tr(el.textContent, el.textContent)),
    ...[digitResult()].filter(Boolean)
  ]).concat($$('#digit-snippet, #chance-stats b, #chance-graph text').flatMap(el =>
    el.closest('[hidden]') ? [] : rows([tr(el.textContent, el.textContent)]))));
  const quizCounters = [];
  for (let i = 0; i <= questions.length; i++) {
    const total = questions.length;
    const score = text => text.replace('{s}', i).replace('{t}', total);
    quizCounters.push(tr(score(Lab.UI.done.en), score(Lab.UI.done.zh)));
    if (i > 0) {
      const count = text => text.replace('{n}', i).replace('{t}', total);
      quizCounters.push(tr(count(Lab.UI.q.en), count(Lab.UI.q.zh)));
    }
  }
  const allTexts = rows(questions.flatMap(q => [q.q, ...q.options, q.explain, tr(
    Lab.UI.wrong.en + q.options[q.answer].en, Lab.UI.wrong.zh + q.options[q.answer].zh
  )]).concat([Lab.UI.right, Lab.UI.nextQ, Lab.UI.again], quizCounters));
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool([...allTexts]);
  const quiz = byId('pi-quiz');
  Lab.quiz(quiz, questions, {count:questions.length, pool:questions});
  $('.qtext', quiz).tabIndex = -1;
  $('.feedback', quiz).setAttribute('role', 'status');
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) $('.qnext', quiz).focus();
    if (event.target.closest('.qnext')) $('.qtext', quiz).focus();
  });

  choose('wheel-guess', 'data-guess', guess => {
    if (wheel.busy) return;
    wheel.guess = Number(guess);
    paintWheelTarget();
    startWheel();
  });
  byId('wheel-roll').addEventListener('click', startWheel);
  byId('wheel-reset').addEventListener('click', () => {
    rollMotion.cancel();
    Object.assign(wheel, {size:8, progress:0, guess:null, revealed:false, busy:false, sizes:new Set(), message:null});
    byId('wheel-size').value = 8;
    byId('wheel-plot').open = false;
    makeWheel();
    wheelLabels();
    $('#wheel-guess button').focus({preventScroll:true});
  });
  byId('wheel-size').addEventListener('input', event => {
    rollMotion.cancel();
    Object.assign(wheel, {size:Number(event.target.value), progress:0, busy:false, message:wheelCopy.resize});
    makeWheel();
    wheelLabels();
  });
  byId('pizza-move').addEventListener('click', movePizza);
  choose('pizza-guess', 'data-guess', guess => {
    pizza.guess = guess;
    pizza.slices = 32;
    makePizza();
    pizzaLabels();
    byId('pizza-finer').focus({preventScroll:true});
  });
  byId('pizza-finer').addEventListener('click', () => {
    pizza.slices = pizza.slices === 8 ? 32 : 8;
    makePizza();
    pizzaLabels();
  });
  choose('polygon-guess','data-guess', guess => setPolygon(1, guess));
  byId('polygon-step').addEventListener('click', () => setPolygon(Math.min(9, polygon.level + 1)));
  byId('polygon-reset').addEventListener('click', () => {
    Object.assign(polygon, {level:0, message:null, seen:false});
    byId('polygon-control').open = false;
    renderPolygon();
    $('#polygon-guess button').focus({preventScroll:true});
  });
  byId('polygon-level').addEventListener('input', event => setPolygon(Number(event.target.value)));
  choose('squeeze', 'data-poly-jump', jump => {
    setPolygon(Number(jump));
    byId('polygon-control').open = true;
    byId('polygon-level').focus();
  });
  byId('zu-fraction').addEventListener('click', event => {
    const open = byId('zu-note').hidden;
    show('zu-note', open);
    event.currentTarget.setAttribute('aria-expanded', String(open));
  });
  const restartChance = kind => {
    resetChance(kind);
    $('#chance-guess button').focus({preventScroll:true});
  };
  choose('chance-switch','data-kind', restartChance);
  choose('chance-guess','data-guess', guess => runChance(24, guess));
  byId('chance-more').addEventListener('click', () => runChance(500));
  byId('chance-reset').addEventListener('click', () => restartChance(chance.kind));
  byId('digit-form').addEventListener('submit', event => { event.preventDefault(); findDigits(); });
  byId('digit-next').addEventListener('click', () => findDigits(true));
  byId('digit-nines').addEventListener('click', () => {
    byId('digit-query').value = '999999';
    findDigits();
  });
  byId('digit-reset').addEventListener('click', () => {
    const field = byId('digit-query');
    field.value = '0314';
    field.removeAttribute('aria-invalid');
    Object.assign(digit, {index:-1, message:null, played:false});
    $('.pi-digit-detail', byId('digit-why')).open = false;
    renderDigits();
    field.focus({preventScroll:true});
  });
  byId('digit-query').addEventListener('input', event => {
    event.target.removeAttribute('aria-invalid');
    Object.assign(digit, {index:-1, message:null});
    renderDigits();
  });
  choose('space-guess','data-precision', value => { precision = Number(value); renderSpace(); });
  byId('space-reset').addEventListener('click', () => {
    precision = null;
    renderSpace();
    $('#space-guess button').focus({preventScroll:true});
  });

  Lab.onLang(() => {
    document.title = `${L(title)} · ${L(Lab.UI.home)}`;
    for (const [id, copy] of Object.entries(imageDescriptions)) byId(id).alt = L(copy);
    for (const [selector, copy] of [['.lab-voice', voiceLabel], ['.lab-theme', Lab.UI.theme]]) {
      const button = $(selector);
      if (!button) continue;
      button.title = L(copy);
      button.setAttribute('aria-label', L(copy));
    }
    makeWheel();
    wheelLabels();
    makePizza();
    pizzaLabels();
    renderPolygon();
    renderChance();
    renderDigits();
    renderSpace();
  });
});
})();
