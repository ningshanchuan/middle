(Topo => {
  'use strict';

  const { $, $$, L, pair, show, pressed, animate, ease } = Topo;

  const mug = {
    name: pair('Mug', '带把手的杯子'),
    holes: 1,
    outline: 'M200 57C227 57 249 61 255 81L258 91C287 80 324 92 325 130C326 157 301 182 256 183C247 211 227 221 185 222C128 223 100 208 94 184L78 84C73 65 124 53 200 57Z',
    openings: ['M284 108C312 108 315 134 301 147C289 158 276 163 258 159L259 117C265 113 274 108 284 108Z'],
    detail: '<path d="M91 79C113 102 218 104 244 79C226 62 122 61 91 79Z" fill="#1a575a" opacity=".72"/><path d="M98 81C134 86 206 86 237 79" fill="none" stroke="#b4ebd1" stroke-width="2.5" opacity=".72"/>',
    hue: 166,
    why: pair('The handle is a tunnel. The bowl of the mug has a bottom.', '杯把中间的洞能穿过去。盛水的杯身有底。'),
  };
  const donut = {
    name: pair('Donut', '甜甜圈'),
    holes: 1,
    outline: 'M200 51C268 51 316 91 316 137C316 182 266 222 200 222C134 222 84 182 84 137C84 91 133 51 200 51Z',
    openings: ['M200 112C224 112 241 124 241 137C241 151 224 164 200 164C177 164 159 151 159 137C159 124 177 112 200 112Z'],
    detail: '<path d="M128 103l8 9m24-26l8-5m58 4 8 9m35 13 9 1m-145 63 9-4m78 19 10-3m36-16 7-8m-91 26 6 8" stroke="#fff5c7" stroke-width="5" stroke-linecap="round"/>',
    hue: 24,
    why: pair('The center hole goes all the way through, just like the mug handle.', '中间的洞能穿过去，和杯把的洞一样。'),
  };
  const shapes = [
    mug, donut,
    {
      name: pair('Basketball', '篮球'), holes: 0, hue: 29,
      outline: 'M200 45A91 91 0 1 1 200 227A91 91 0 1 1 200 45Z', openings: [],
      detail: '<path d="M121 92Q220 103 282 174M147 209Q164 127 250 60M109 140Q204 124 288 123M186 46Q234 133 212 226" stroke="#4d3430" stroke-width="4" fill="none"/>',
      why: pair('A basketball has air inside. There’s no tunnel through its shell.', '篮球里面有空气，但球壳没有能穿过去的洞。'),
    },
    {
      name: pair('Block letter A', '空心大写字母 A'), holes: 1, hue: 226,
      outline: 'M169 52H226L298 221H243L229 185H164L149 221H101Z',
      openings: ['M197 97L174 151H218Z'],
      detail: '<path d="M172 61H217L224 78H177L123 214H112Z" fill="#fff6ec" opacity=".29"/>',
      why: pair('The opening inside this letter goes through. The space below opens to the outside.', '字母中间的洞能穿过去。下方是敞开的，不算洞。'),
    },
    {
      name: pair('Block letter B', '空心大写字母 B'), holes: 2, hue: 165,
      outline: 'M126 53H207C265 53 282 76 282 102Q282 128 260 135Q291 148 291 173C291 205 264 221 210 221H126Z',
      openings: ['M173 84H201Q234 84 234 105Q234 124 201 124H173Z', 'M173 151H206Q242 151 242 170Q242 190 208 190H173Z'],
      detail: '<path d="M137 62H209Q255 62 266 85Q245 72 208 74H148V209H137Z" fill="#fff6ec" opacity=".34"/>',
      why: pair('This B has two separate holes. Each one goes through.', '这个 B 有两个分开的洞，都能穿过去。'),
    },
    {
      name: pair('Empty glasses frame', '无镜片眼镜框'), holes: 2, hue: 260,
      outline: 'M58 107Q66 83 127 83Q182 83 197 106Q200 101 203 106Q219 83 274 83Q335 83 342 107L334 153Q326 194 275 194Q223 194 211 150L200 124L188 150Q177 194 125 194Q74 194 66 153Z',
      openings: ['M79 120Q81 103 124 103Q166 103 174 120L166 153Q161 175 125 175Q91 175 86 149Z', 'M226 120Q234 103 275 103Q319 103 322 120L315 149Q310 175 275 175Q241 175 234 153Z'],
      detail: '<path d="M86 95q29-12 58-3m95 2q31-11 65-1" stroke="#fff6ec" stroke-width="4" stroke-linecap="round" opacity=".65" fill="none"/>',
      why: pair('With the lenses out, each frame has one open hole.', '没有镜片时，两个镜框各有一个洞。'),
    },
  ];

  const text = {
    fewer: pair('Look for another opening. Can a string pass all the way through it?', '再找找有没有别的洞。绳子能从那里穿过去吗？'),
    more: pair('Try fewer. Count openings where a string can go in and come out.', '试试少算一点。绳子能从另一边穿出来的开口才算。'),
    done: pair('★ All sorted! Try changing the mug’s shape.', '★ 全部归类成功！试试给杯子变个形。'),
    morph: pair('★ The hole stayed open. The mug and donut are equivalent in topology.', '★ 洞一直开着。杯子和甜甜圈在拓扑上是等价的。'),
    reveal: pair('★ Watch the hole again. It moves to the center and stays open.', '★ 再看看这个洞。它移到了中间，而且一直开着。'),
    stretching: pair('Watch the handle hole slide toward the center.', '看杯把上的洞怎样移到中间。'),
    returning: pair('Watch the center hole slide back into the handle.', '看中间的洞怎样移回杯把。'),
    stretch: pair('Stretch into a donut', '拉成甜甜圈'),
    stretchBack: pair('Stretch back into a mug', '拉回杯子的形状'),
    caption: pair('Count holes a string can pass through. Choose a bin or drag the shape.', '只数绳子能穿过去的洞。选择一个篮子，或者把图形拖进去。'),
    watch: pair('Look for the tunnel as the shape changes.', '形状在变，盯住那个能穿过去的洞。'),
  };

  function sample(svg, path, count) {
    const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    curve.setAttribute('d', path);
    svg.append(curve);
    const length = curve.getTotalLength();
    const samples = Array.from({ length: count }, (_, i) => curve.getPointAtLength(length * i / count));
    curve.remove();
    return samples;
  }

  function interpolate(shapeA, shapeB, t) {
    return shapeA.map((a, i) => {
      const b = shapeB[i];
      return `${i ? 'L' : 'M'}${(a.x + (b.x - a.x) * t).toFixed(1)} ${(a.y + (b.y - a.y) * t).toFixed(1)}`;
    }).join('') + 'Z';
  }

  function sorterLab() {
    const svg = $('#sort-svg');
    const drag = $('#sort-drag');
    const bins = $$('#sort-bins button');
    let touchDrag = null;
    const morphShapes = [mug, donut].map(shape => [sample(svg, shape.outline, 180), sample(svg, shape.openings[0], 80)]);
    let current = 0;
    let solved = null;
    let tried = false;
    let unlocked = false;
    let feedback = null;
    let morph = null;
    let prediction = null;
    let busy = false;
    let cancel = () => {};

    function draw() {
      const card = morph == null ? shapes[current] : morph < .5 ? mug : donut;
      const paths = morph == null ? [card.outline, ...card.openings] : morphShapes[0].map((path, i) => interpolate(path, morphShapes[1][i], morph));
      const detail = morph == null || morph === 0 || morph === 1 ? card.detail : '';
      const hue = morph == null ? card.hue : mug.hue + (donut.hue - mug.hue) * morph;
      svg.innerHTML = `<defs><linearGradient id="sort-icing" x2=".8" y2="1"><stop stop-color="hsl(${hue} 70% 76%)"/><stop offset=".58" stop-color="hsl(${hue} 52% 57%)"/><stop offset="1" stop-color="hsl(${hue} 49% 40%)"/></linearGradient></defs>
        <ellipse cx="200" cy="228" rx="116" ry="11" class="topo-solid-shadow"/>
        <path d="${paths.join(' ')}" fill-rule="evenodd" fill="url(#sort-icing)" stroke="#284758" stroke-width="2.4" stroke-linejoin="round"/>${detail}`;
      show('#sort-name', card.name);
    }

    function render() {
      const final = current === shapes.length - 1 && solved != null;
      $('#sort-bins').hidden = morph != null;
      $('#sort-prompt').hidden = morph != null;
      $('#sort-actions').hidden = !tried && morph == null;
      $('#sort-next').hidden = solved == null || final || morph != null;
      $('#sort-more').hidden = !unlocked;
      $('#sort-status').hidden = !feedback;
      $('#sort-morph-predict').hidden = prediction != null;
      $('#sort-morph-actions').hidden = prediction == null;
      $('#sort-why').hidden = morph == null || busy;
      $('#sort-back').hidden = morph == null;
      $('#sort-morph').setAttribute('aria-disabled', String(busy));
      drag.draggable = morph == null && solved == null;
      bins.forEach(bin => { bin.disabled = solved != null; });
      pressed('#sort-bins button', 'holes', solved);
      show('#sort-morph', morph === 1 ? text.stretchBack : text.stretch);
      show('#sort-status', feedback);
      show('#sort-caption', morph == null ? text.caption : text.watch);
      draw();
    }

    function sort(choice) {
      if (morph != null || solved != null) return;
      tried = true;
      const shape = shapes[current];
      if (choice === shape.holes) {
        solved = choice;
        unlocked = true;
        feedback = current === shapes.length - 1 ? text.done : shape.why;
      } else feedback = choice < shape.holes ? text.fewer : text.more;
      render();
      if (solved != null) $(current === shapes.length - 1 ? '#sort-reset' : '#sort-next').focus({ preventScroll: true });
    }

    bins.forEach(bin => {
      const choice = Number(bin.dataset.holes);
      bin.addEventListener('click', () => sort(choice));
      bin.addEventListener('dragover', event => {
        if (!event.dataTransfer.types.includes('application/x-topology-shape') || bin.disabled) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        bin.classList.add('drop-over');
      });
      bin.addEventListener('dragleave', () => bin.classList.remove('drop-over'));
      bin.addEventListener('drop', event => {
        if (!event.dataTransfer.types.includes('application/x-topology-shape')) return;
        event.preventDefault();
        bin.classList.remove('drop-over');
        sort(choice);
      });
    });
    drag.addEventListener('dragstart', event => {
      event.dataTransfer.setData('application/x-topology-shape', 'shape');
      event.dataTransfer.effectAllowed = 'move';
      drag.classList.add('is-dragging');
    });
    drag.addEventListener('dragend', () => {
      drag.classList.remove('is-dragging');
      bins.forEach(bin => bin.classList.remove('drop-over'));
    });
    function finishTouch(event) {
      if (event.pointerId !== touchDrag?.id) return;
      const bin = touchDrag.bin;
      touchDrag.preview.remove();
      touchDrag = null;
      drag.classList.remove('is-dragging');
      bins.forEach(item => item.classList.remove('drop-over'));
      if (event.type === 'pointerup' && bin) sort(Number(bin.dataset.holes));
    }
    drag.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch' || !event.isPrimary || !drag.draggable) return;
      const preview = svg.cloneNode(true);
      preview.removeAttribute('id');
      preview.removeAttribute('aria-labelledby');
      preview.setAttribute('aria-hidden', 'true');
      preview.classList.add('topo-touch-preview');
      const gradient = preview.querySelector('linearGradient');
      gradient.id = 'sort-touch-icing';
      preview.querySelector('[fill-rule]').setAttribute('fill', 'url(#sort-touch-icing)');
      document.body.append(preview);
      touchDrag = { id: event.pointerId, preview, bin: null };
      drag.setPointerCapture(event.pointerId);
      drag.classList.add('is-dragging');
      moveTouch(event);
    });
    function moveTouch(event) {
      if (event.pointerId !== touchDrag?.id) return;
      const { clientX, clientY } = event;
      touchDrag.preview.style.transform = `translate3d(${clientX - 42}px, ${clientY - 38}px, 0)`;
      touchDrag.bin = document.elementFromPoint(clientX, clientY)?.closest('#sort-bins button');
      bins.forEach(bin => bin.classList.toggle('drop-over', bin === touchDrag.bin));
    }
    drag.addEventListener('pointermove', moveTouch);
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) drag.addEventListener(name, finishTouch);
    $('#sort-next').addEventListener('click', () => {
      current++;
      solved = null;
      feedback = null;
      render();
      bins[0].focus({ preventScroll: true });
    });
    $('#sort-reset').addEventListener('click', () => {
      cancel();
      morph = null;
      prediction = null;
      busy = false;
      current = 0;
      solved = null;
      tried = false;
      unlocked = false;
      feedback = null;
      $('#sort-more').open = false;
      render();
      bins[0].focus({ preventScroll: true });
    });
    let beforeMorph = null;
    $$('#sort-morph-predict button').forEach(button => button.addEventListener('click', () => {
      prediction = button.dataset.open;
      $('#sort-morph').click();
      $('#sort-morph').focus({ preventScroll: true });
    }));
    $('#sort-morph').addEventListener('click', () => {
      if (busy) return;
      if (morph == null) beforeMorph = feedback;
      const start = morph ?? 0;
      const to = start === 1 ? 0 : 1;
      morph = start;
      busy = true;
      feedback = to ? text.stretching : text.returning;
      render();
      cancel = animate(850, t => { morph = start + (to - start) * ease(t); draw(); }, () => {
        busy = false;
        feedback = prediction === 'no' && to === 1 ? text.reveal : text.morph;
        render();
      });
    });
    $('#sort-back').addEventListener('click', () => {
      cancel();
      morph = null;
      prediction = null;
      busy = false;
      feedback = beforeMorph;
      render();
      $('#sort-morph-predict button').focus({ preventScroll: true });
    });
    Lab.onLang(render);
  }

  Object.assign(Topo, { sorterLab });
})(window.TopoGraphs);
