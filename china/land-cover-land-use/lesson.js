(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const show = (selector, text) => { $(selector).textContent = L(text); };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const scanLabels = {
    replay: pair('Replay scan', '重放扫描'),
    pause: pair('Pause scan', '暂停扫描'),
    swap: pair('Swap layers', '切换图层')
  };
  const voiceLabel = pair('Read-aloud voice', '朗读声音');

  function dragDivider(surface, change) {
    let drag;
    function update(x) {
      const { left, width } = surface.getBoundingClientRect();
      change(Math.max(0, Math.min(100, 100 * (x - left) / width)));
    }
    surface.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { id:event.pointerId, start:event.clientX, active:event.pointerType === 'mouse' };
      surface.setPointerCapture(drag.id);
      if (drag.active) update(event.clientX);
    });
    surface.addEventListener('pointermove', event => {
      if (event.pointerId !== drag?.id) return;
      drag.active ||= Math.abs(event.clientX - drag.start) > 5;
      if (drag.active) update(event.clientX);
    });
    surface.addEventListener('pointerup', event => {
      if (event.pointerId === drag?.id) update(event.clientX);
    });
    surface.addEventListener('lostpointercapture', () => { drag = null; });
  }

  function setupAtlas() {
    const atlas = $('#atlas');
    const slider = $('#map-reveal');
    const replay = $('#replay');
    const images = $$('img', atlas);
    let frame = 0;
    let handled = false;
    let inView = false;
    let loaded = false;

    function reveal(value) {
      atlas.style.setProperty('--reveal', `${value}%`);
      atlas.toggleAttribute('data-edge', value === 0 || value === 100);
      const percent = Math.round(value);
      if (+slider.value !== percent) slider.value = percent;
      const output = $('#reveal-value');
      if (output.value !== `${percent}%`) output.value = `${percent}%`;
    }

    function scanLabel() {
      show('#replay', reducedMotion.matches ? scanLabels.swap : frame ? scanLabels.pause : scanLabels.replay);
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      scanLabel();
    }

    function play() {
      handled = true;
      if (reducedMotion.matches) {
        reveal(+slider.value === 100 ? 0 : 100);
        return;
      }
      reveal(0);
      let start;
      function sweep(now) {
        start ??= now;
        const progress = Math.min(1, (now - start) / 1900);
        reveal(75 * progress * progress * (3 - 2 * progress));
        if (progress < 1) frame = requestAnimationFrame(sweep);
        else stop();
      }
      frame = requestAnimationFrame(sweep);
      scanLabel();
    }

    function startWhenReady() {
      if (!inView || !loaded || handled) return;
      if (reducedMotion.matches) {
        reveal(50);
        handled = true;
      } else play();
    }

    function scrub(value) {
      handled = true;
      if (frame) stop();
      reveal(value);
    }
    slider.addEventListener('input', () => scrub(+slider.value));
    $$('.lc-view', atlas).forEach(view => dragDivider(view, scrub));
    replay.addEventListener('click', () => { if (frame) stop(); else play(); });
    reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) stop(); else scanLabel(); });
    Lab.onLang(scanLabel);
    reveal(0);
    const watched = $('.lc-orbit-pair');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (!inView && frame) stop();
        startWhenReady();
      }, { threshold:.2 }).observe(watched);
    } else inView = true;
    Promise.allSettled(images.map(image => image.decode?.())).then(() => {
      loaded = true;
      startWhenReady();
    });
  }

  const cover = {
    T:{ mark:'▲', name:pair('Tree cover', '树木覆盖') },
    C:{ mark:'▧', name:pair('Cropland', '耕地') },
    G:{ mark:'✳', name:pair('Grassland', '草地') },
    W:{ mark:'≈', name:pair('Water', '水体') },
    B:{ mark:'▦', name:pair('Built-up', '建成区') }
  };
  const uses = {
    field:{ kind:'C', mark:'▤', name:pair('Crop production', '种植作物') },
    terrace:{ kind:'C', mark:'▥', name:pair('Possible terrace farming', '可能用于梯田耕作') },
    rice:{ kind:'C', mark:'▥', name:pair('Terraced rice farming', '梯田种稻') },
    habitat:{ kind:'T', mark:'◇', name:pair('Habitat protection', '保护栖息地') },
    timber:{ kind:'T', mark:'≡', name:pair('Timber production', '生产木材') },
    unknown:{ kind:'?', mark:'?', name:pair('Several uses possible', '可能有多种用途') }
  };
  const scenarios = {
    plain:{
      cells:['WTTBB', 'WWBGB', 'WWGCB', 'WWCCB', 'WCCCG'].join(''),
      slope:[0,7,6,2,1, 0,0,3,2,1, 0,0,2,2,1, 0,0,3,2,1, 0,2,3,2,3],
      rainByRow:[1150,1150,1190,1210,1210],
      start:18,
      notes:{
        D4:{ use:uses.field, text:pair('Sample farm log: workers sowed wheat here on broad, level fields.', '示例农事记录：这里地面平坦，连片田地上播种了小麦。') }
      }
    },
    hills:{
      cells:['TTTTT', 'TGCTT', 'TBCGT', 'TGCCT', 'TTBTT'].join(''),
      slope:[26,22,19,24,28, 24,18,17,23,25, 20,10,22,18,25, 21,16,19,15,24, 29,24,11,21,26],
      rainByRow:[1640,1640,1620,1580,1580],
      start:12,
      notes:{
        C3:{ use:uses.rice, text:pair('Sample visit: a grower showed us rice plants and a channel feeding the steps.', '实地走访示例：农户指给我们看稻苗和给梯田供水的沟渠。') },
        D2:{ use:uses.habitat, text:pair('Sample management plan: this wooded slope is set aside for wildlife habitat.', '示例管理记录：这片有林木的山坡留作野生动物的栖息地。') },
        E2:{ use:uses.timber, text:pair('Sample forestry log: workers planted this stand to harvest wood later.', '示例林业记录：这片树是人工栽植的，长成后用来生产木材。') }
      }
    }
  };
  const words = {
    inspect:pair('Inspect', '查看'),
    open:pair('Open field note', '打开实地记录'),
    close:pair('Close field note', '收起实地记录'),
    noNote:pair('No sample note here. A site visit or land-use record could help.', '这一格暂无示例记录。实地走访或土地利用档案可以补充线索。'),
    mismatch:pair('The original record describes a different cover. Check the new label before using that record.', '原记录描述的是另一种覆盖。请先核实新标注，再参考原记录。'),
    noteLink:pair('The field note supplies evidence of how people use this land.', '实地记录为判断这里的用途提供了证据。'),
    crop:pair('Crops suggest farming. Turn on slope to see how the shape of the land affects the fields.', '耕地提示这里可能在种植作物。打开坡度图层，看看地形对耕作的影响。'),
    gentle:pair('Low slopes make broad fields easier to work. A farm record could name the crop.', '坡度小，便于连片耕作。农事记录可以说明种了什么。'),
    steep:pair('Steep slopes make broad fields harder to work. Level steps could make farming possible.', '坡陡，连片耕作较难。把坡地修成一级级平地，就可能用来耕种。'),
    rain:pair('Rain gives a clue about water supply. Season, drainage, and irrigation matter too.', '降水提供了水源线索，降水季节、排水和灌溉也很重要。'),
    trees:pair('Trees could be managed for timber, shade, or wildlife habitat. Check a local record.', '这片林木可能用于生产木材、遮阴或保护野生动物的栖息地。可以查一查当地记录。'),
    grass:pair('Grass could cover a pasture, a sports field, or a meadow. Visit the site for clues.', '牧场、运动场和草甸都可能长草。实地看看才能找到更多线索。'),
    water:pair('Water could support fishing, recreation, or storage. The shape of the water alone cannot tell you how people use it.', '水体可能用于捕鱼、游憩或蓄水。仅凭水面的形状还难以判断。'),
    built:pair('Roofs and pavement are signs of a built-up area. A street map could tell homes from factories.', '屋顶和路面是建成区的特征。街区图可以帮助区分住宅与工厂。'),
    reset:pair('Practice map reset.', '练习图已恢复。')
  };
  const columns = ['A', 'B', 'C', 'D', 'E'];
  const coordinate = index => `${columns[index % 5]}${Math.floor(index / 5) + 1}`;
  const cellTitle = index => pair(`Cell ${coordinate(index)}`, `${coordinate(index)} 格`);
  const slopeText = value => pair(`${value}°`, `${value} 度`);
  const rainText = value => pair(`${value.toLocaleString('en-US')} mm per year`, `每年 ${value.toLocaleString('zh-CN')} 毫米`);

  function setupStudio() {
    const grid = $('#practice-map');
    const brushPanel = $('#brushes');
    const notesButton = $('#field-note-toggle');
    const layouts = Object.fromEntries(Object.entries(scenarios).map(([name, site]) => [name, {
      paint:[...site.cells], selected:site.start, opened:new Set()
    }]));
    const state = { site:'plain', mode:'cover', brush:null, slope:false, rain:false };
    const layout = () => layouts[state.site];
    const scenario = () => scenarios[state.site];
    let pointer = null;
    let lastPainted = null;

    function tag(text) {
      const axis = document.createElement('span');
      axis.className = 'lc-coordinate';
      axis.setAttribute('aria-hidden', 'true');
      axis.textContent = text;
      grid.append(axis);
    }

    tag('');
    columns.forEach(tag);
    const cells = Array.from({ length:25 }, (_, index) => {
      if (index % 5 === 0) tag(index / 5 + 1);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'lc-cell';
      button.dataset.index = index;
      button.innerHTML = '<span class="lc-cell-sign" aria-hidden="true"></span><span class="lc-cell-rain" aria-hidden="true"><i></i><i></i><i></i></span>';
      grid.append(button);
      return button;
    });

    const brushes = [
      { mark:'⌖', name:words.inspect, kind:'' },
      ...Object.entries(cover).map(([kind, entry]) => ({ ...entry, kind }))
    ].map(({ kind, mark, name }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'lc-control';
      button.dataset.kind = kind;
      button.innerHTML = '<span class="lc-brush-sign" aria-hidden="true"></span><span></span>';
      button.firstElementChild.textContent = mark;
      button.addEventListener('click', () => {
        state.brush = kind || null;
        if (kind) state.mode = 'cover';
        render();
      });
      brushPanel.append(button);
      return { button, name };
    });

    function interpretation(index) {
      const site = scenario();
      const kind = layout().paint[index];
      const note = site.notes[coordinate(index)];
      const opened = layout().opened.has(index);
      const changed = kind !== site.cells[index];
      if (opened && note && !changed) return { use:note.use, clue:words.noteLink, recorded:true };
      if (kind !== 'C') return { use:uses.unknown, clue:{ T:words.trees, G:words.grass, W:words.water, B:words.built }[kind] };
      if (!state.slope) return { use:uses.field, clue:state.rain ? words.rain : words.crop };
      if (site.slope[index] < 15) return { use:uses.field, clue:words.gentle };
      return { use:uses.terrace, clue:words.steep };
    }

    function rainBand(value) { return value >= 1600 ? 3 : value >= 1200 ? 2 : 1; }

    function renderCell(button, index) {
      const site = scenario();
      const selected = layout().selected === index;
      const kind = layout().paint[index];
      const entry = cover[kind];
      const finding = interpretation(index);
      const useView = state.mode === 'use';
      const displayed = useView ? finding.use : entry;
      const slope = site.slope[index];
      const rain = site.rainByRow[Math.floor(index / 5)];
      const spoken = [L(cellTitle(index)), L(displayed.name)];
      if (state.slope) spoken.push(L(slopeText(slope)));
      if (state.rain) spoken.push(L(rainText(rain)));
      button.dataset.kind = useView ? displayed.kind : kind;
      button.firstElementChild.textContent = displayed.mark;
      button.toggleAttribute('data-record', useView && !!finding.recorded);
      if (state.slope) button.dataset.slope = slope >= 15 ? 2 : slope >= 4 ? 1 : 0;
      else delete button.dataset.slope;
      if (state.rain) button.dataset.rain = rainBand(rain);
      else delete button.dataset.rain;
      button.setAttribute('aria-label', spoken.join(Lab.lang === 'zh' ? '，' : ', '));
      button.setAttribute('aria-pressed', String(selected));
      button.tabIndex = selected ? 0 : -1;
    }

    function renderInspector() {
      const index = layout().selected;
      const site = scenario();
      const kind = layout().paint[index];
      const opened = layout().opened.has(index);
      const note = site.notes[coordinate(index)];
      const finding = interpretation(index);
      show('#inspector-title', cellTitle(index));
      show('#cell-cover', cover[kind].name);
      $('#cell-slope-row').hidden = !state.slope;
      $('#cell-rain-row').hidden = !state.rain;
      show('#cell-slope', slopeText(site.slope[index]));
      show('#cell-rain', rainText(site.rainByRow[Math.floor(index / 5)]));
      show('#cell-use', finding.use.name);
      show('#cell-reason', finding.clue);
      $('#cell-rain-clue').hidden = !state.rain || finding.clue === words.rain;
      show('#cell-rain-clue', words.rain);
      notesButton.setAttribute('aria-expanded', String(opened));
      show('#field-note-toggle', opened ? words.close : words.open);
      $('#cell-note').hidden = !opened;
      show('#cell-note', !note ? words.noNote : kind === site.cells[index] ? note.text : words.mismatch);
    }

    function render() {
      $('#use-key').hidden = state.mode !== 'use';
      $('#slope-key').hidden = !state.slope;
      $('#rain-key').hidden = !state.rain;
      grid.classList.toggle('is-painting', Boolean(state.brush));
      cells.forEach(renderCell);
      renderInspector();
      $$('[data-site]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.site === state.site)));
      $$('[data-mode]', $('#views')).forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === state.mode)));
      $$('[data-layer]').forEach(button => button.setAttribute('aria-pressed', String(state[button.dataset.layer])));
      brushes.forEach(({ button, name }) => {
        button.lastElementChild.textContent = L(name);
        button.setAttribute('aria-pressed', String(button.dataset.kind === (state.brush || '')));
      });
    }

    function select(index, paint, announce = true) {
      const oldIndex = layout().selected;
      layout().selected = index;
      if (paint && state.brush) layout().paint[index] = state.brush;
      renderCell(cells[oldIndex], oldIndex);
      if (oldIndex !== index) renderCell(cells[index], index);
      renderInspector();
      if (announce) announceCell();
    }

    function announceCell() {
      const index = layout().selected;
      const label = state.mode === 'use' ? interpretation(index).use.name : cover[layout().paint[index]].name;
      show('#map-announcement', `${L(cellTitle(index))}${Lab.lang === 'zh' ? '，' : ', '}${L(label)}`);
    }
    function clearStatus() {
      show('#reset-status', '');
      show('#map-announcement', '');
    }
    function gridButton(target) { return target?.closest('.lc-cell'); }

    $('#studio').addEventListener('click', event => {
      if (event.target.closest('button')) clearStatus();
    }, true);
    grid.addEventListener('click', event => {
      const button = gridButton(event.target);
      if (button) select(+button.dataset.index, true);
    });
    grid.addEventListener('keydown', event => {
      const button = gridButton(event.target);
      if (!button) return;
      const index = +button.dataset.index;
      const row = Math.floor(index / 5), col = index % 5;
      const next = {
        ArrowLeft:row * 5 + Math.max(0, col - 1),
        ArrowRight:row * 5 + Math.min(4, col + 1),
        ArrowUp:Math.max(0, row - 1) * 5 + col,
        ArrowDown:Math.min(4, row + 1) * 5 + col
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      clearStatus();
      select(next, false, false);
      cells[next].focus();
    });
    grid.addEventListener('pointerdown', event => {
      const button = gridButton(event.target);
      if (!button || !state.brush || !event.isPrimary || event.button !== 0) return;
      clearStatus();
      pointer = event.pointerId;
      grid.setPointerCapture(pointer);
      lastPainted = +button.dataset.index;
      select(lastPainted, true, false);
    });
    grid.addEventListener('pointermove', event => {
      if (event.pointerId !== pointer) return;
      const button = gridButton(document.elementFromPoint(event.clientX, event.clientY));
      if (!button || !grid.contains(button) || +button.dataset.index === lastPainted) return;
      lastPainted = +button.dataset.index;
      select(lastPainted, true, false);
    });
    grid.addEventListener('lostpointercapture', event => {
      if (event.pointerId !== pointer) return;
      pointer = null;
      lastPainted = null;
      cells[layout().selected].focus({ preventScroll:true });
      announceCell();
    });

    $$('[data-site]').forEach(button => button.addEventListener('click', () => { state.site = button.dataset.site; render(); }));
    $$('[data-mode]', $('#views')).forEach(button => button.addEventListener('click', () => {
      state.mode = button.dataset.mode;
      if (state.mode === 'use') state.brush = null;
      render();
    }));
    $$('[data-layer]').forEach(button => button.addEventListener('click', () => {
      const layer = button.dataset.layer;
      state[layer] = !state[layer];
      render();
    }));
    notesButton.addEventListener('click', () => {
      const { opened, selected } = layout();
      if (opened.has(selected)) opened.delete(selected);
      else opened.add(selected);
      render();
      if (opened.has(selected)) show('#map-announcement', $('#cell-note').textContent);
    });
    $('#map-reset').addEventListener('click', () => {
      layout().paint = [...scenario().cells];
      layout().selected = scenario().start;
      layout().opened.clear();
      render();
      show('#reset-status', words.reset);
    });
    Lab.onLang(() => {
      if ($('#reset-status').textContent) show('#reset-status', words.reset);
      show('#map-announcement', '');
      render();
    });
  }

  const photo = {
    steps:pair('The curved banks separate one level step from the next. Each bank holds water in the field behind it.', '弯曲的田埂分隔一级级平整的稻田，也能把水留在田里。'),
    water:pair('Water reflects the sky in these bright strips. Later in the season, rice plants will hide much of the water.', '明亮的条带是映着天空的水面。再过些时候，长起来的水稻会遮住大片水面。'),
    trees:pair('Trees cover the higher slopes. Their roots help hold soil in place above the fields.', '较高的山坡上长着林木，树根能帮助稳住土壤。')
  };

  function setupCloseups() {
    const map = $('#pixel-map');
    const slider = $('#pixel-reveal');
    const output = $('#pixel-value');
    const fine = Array.from({ length:10 }, (_, row) => Array.from({ length:10 }, (_, col) => (
      row < 5 ? col === 3 : row === 5 ? col >= 3 && col <= 6 : col === 6
    )));
    const coarse = [0, 5].flatMap(row => [0, 5].map(col => {
      const cells = fine.slice(row, row + 5).flatMap(line => line.slice(col, col + 5));
      return cells.filter(Boolean).length > cells.length / 2;
    }));
    function drawGrid(selector, waterCells) {
      $(selector).replaceChildren(...waterCells.map(water => {
        const tile = document.createElement('i');
        tile.classList.toggle('water', water);
        return tile;
      }));
    }
    function split(value) {
      slider.value = Math.round(value);
      output.value = `${slider.value}%`;
      map.style.setProperty('--split', output.value);
      map.toggleAttribute('data-edge', value === 0 || value === 100);
      map.dataset.mostly = value < 22 ? 'coarse' : value > 78 ? 'fine' : '';
    }
    drawGrid('#pixel-fine', fine.flat());
    drawGrid('#pixel-coarse', coarse);
    slider.addEventListener('input', () => split(+slider.value));
    dragDivider(map, split);
    split(+slider.value);

    let feature = 'steps';
    const photoButtons = $$('.lc-photo-marker');
    function renderPhoto() {
      $('#terrace-photo').dataset.feature = feature;
      photoButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.feature === feature)));
      const label = $(`.lc-photo-marker[data-feature="${feature}"] .lc-sr`);
      show('#feature-title', pair(label.dataset.en, label.dataset.zh));
      show('#feature-detail', photo[feature]);
    }
    photoButtons.forEach(button => button.addEventListener('click', () => { feature = button.dataset.feature; renderPhoto(); }));
    Lab.onLang(renderPhoto);
  }

  function question(q, options, explain) { return { q, options, answer:0, explain }; }
  const quiz = [
    question(pair('A satellite map labels a patch as tree cover. What does the label tell you?', '卫星图把一块地标为树木覆盖。这个标签告诉我们什么？'), [
      pair('Trees cover the ground there.', '地面上长着树木。'), pair('The trees are grown for timber.', '树木用于生产木材。'), pair('The patch is a wildlife reserve.', '这里是野生动物保护区。')
    ], pair('Tree cover describes what is there. Timber production and habitat protection describe possible uses.', '树木覆盖说明地面上有什么。生产木材和保护栖息地是两种可能的用途。')),
    question(pair('On the WorldCover maps above, what does pink show?', '上方的 WorldCover 图中，粉色代表什么？'), [
      pair('Cropland', '耕地'), pair('Built-up areas', '建成区'), pair('Grassland', '草地')
    ], pair('The legend matches pink with cropland. It gives the meaning of each map color.', '图例把粉色和耕地对应起来。要知道颜色的含义，应先看图例。')),
    question(pair('A straight path is about twice as long as the 5 km scale bar. About how long is it?', '图上一段直路约有 5 千米比例尺线段的两倍长。它实际约长多少？'), [
      pair('10 km', '10 千米'), pair('2.5 km', '2.5 千米'), pair('50 km', '50 千米')
    ], pair('Two scale-bar lengths represent about 5 km + 5 km, or 10 km.', '一个比例尺线段约代表 5 千米。两个线段相加，约为 10 千米。')),
    question(pair('A 50 m pixel contains 20 crop cells and 5 water cells. Which class covers most of it?', '一个 50 米像元里，20 小格是耕地，5 小格是水。哪一类占多数？'), [
      pair('Cropland', '耕地'), pair('Water', '水体'), pair('Tree cover', '树木覆盖')
    ], pair('Cropland fills 20 of the 25 small squares. The larger pixel hides the narrow stream.', '25 个小格里有 20 格是耕地。把大格标成耕地后，细窄的水道就看不见了。')),
    question(pair('Which clues suggest broad crop fields on the lakeside plain?', '哪组线索最能说明湖滨平原上可能有连片农田？'), [
      pair('Cropland cover and gentle ground', '耕地覆盖、地势平缓'), pair('Tree cover and steep ground', '树木覆盖、坡度较陡'), pair('A built-up area and high rainfall', '建成区、降水较多')
    ], pair('Cropland suggests farming. Gentle ground makes it easier to work wide fields.', '耕地提示这里可能在种植作物。地势平缓，便于连片耕作。')),
    question(pair('Which clue best confirms that a steep cropland patch is used for terraced rice farming?', '哪条线索最能确认陡坡上的耕地用于梯田种稻？'), [
      pair('A grower shows rice on level steps fed by a channel.', '农户指给你看一级级稻田和供水沟渠。'), pair('The rainfall layer shows plenty of rain.', '降水图层显示这一带雨水多。'), pair('The cover legend colors all cropland pink.', '覆盖图图例把耕地标成粉色。')
    ], pair('The rice plants show what grows on the level steps. The channel shows how water reaches the fields.', '稻苗说明这些平整的梯田用来种稻，沟渠说明水怎样流进田里。')),
    question(pair('What does the rainfall layer add to the land-use investigation?', '降水图层为推断土地利用提供了什么线索？'), [
      pair('A clue about local water supply', '当地水源的一条线索'), pair('The exact crop in each field', '每块田种的作物'), pair('The purpose of each building', '每栋建筑的用途')
    ], pair('Rainfall helps explain growing conditions. Water timing, drainage, and irrigation also shape those conditions.', '降水有助于解释作物的生长条件。降水季节、排水和灌溉也会影响这些条件。')),
    question(pair('Two neighboring hillsides both have tree cover. Which evidence would tell their uses apart?', '相邻两块坡地都有树木。什么证据能区分它们的用途？'), [
      pair('A local plan that records protection and timber areas', '注明保护区和用材林的当地管理规划'), pair('A second copy of the same cover map', '同一张覆盖图的另一份副本'), pair('A scale bar that shows the distance between them', '用来量两地距离的比例尺')
    ], pair('Management records can show how people use each area, even where cover looks alike.', '即使地表覆盖相似，管理记录也能说明两地各自的用途。'))
  ];

  const notes = Object.values(scenarios).flatMap(site => Object.values(site.notes).map(note => note.text));
  const dynamicTexts = [
    ...Object.values(scanLabels), ...Object.values(words), ...Object.values(photo),
    ...Object.values(cover).map(entry => entry.name), ...Object.values(uses).map(entry => entry.name),
    ...Array.from({ length:25 }, (_, index) => cellTitle(index)), ...notes, voiceLabel, Lab.UI.theme
  ];
  const bilingualRows = texts => texts.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
  Lab.readAll(() => bilingualRows(dynamicTexts));
  const quizFeedback = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
  for (const { options, answer } of quiz) {
    const option = options[answer];
    quizFeedback.push(pair(Lab.UI.wrong.en + option.en, Lab.UI.wrong.zh + option.zh));
  }
  Lab.readAll(() => bilingualRows(quizFeedback));
  Lab.registerPool(() => bilingualRows(quiz.flatMap(({ q, options, explain }) => [q, ...options, explain])));

  function setupQuiz() {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count:quiz.length });
    const feedback = $('.feedback', host);
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    const next = $('.qnext', host);
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        feedback.dataset.readPara = JSON.stringify([feedback.textContent]);
        if (event.detail === 0) next.focus();
      } else if (event.target === next) {
        delete feedback.dataset.readPara;
        const question = $('.qtext', host);
        question.tabIndex = -1;
        question.focus();
      }
    });
    Lab.onLang(() => {
      if (feedback.textContent) feedback.dataset.readPara = JSON.stringify([feedback.textContent]);
    });
  }

  Lab.ready(() => {
    const footer = $('.lab-footer');
    const standard = footer?.querySelector(':scope > p');
    if (standard) {
      standard.textContent = 'PEP Geography · Grade 8 · Land resources';
      standard.dataset.en = standard.textContent;
      standard.dataset.zh = '人教版地理 · 八年级上册 · 土地资源';
    }
    Lab.translate(document);
    const plainText = html => {
      const template = document.createElement('template');
      template.innerHTML = html;
      return template.content.textContent;
    };
    const staticTexts = $$('[data-zh], [data-zh-html]').map(({ dataset }) => dataset.zhHtml != null
      ? pair(plainText(dataset.enHtml), plainText(dataset.zhHtml))
      : pair(dataset.en, dataset.zh));
    Lab.readAll(() => [
      ...bilingualRows(staticTexts),
      ...Lab.blockTexts($('.lc-hero')),
      ...Lab.blockTexts($('.lc-main'))
    ]);
    Lab.onLang(() => {
      for (const [selector, label] of [['.lab-voice', voiceLabel], ['.lab-theme', Lab.UI.theme]]) {
        const button = $(selector);
        if (!button) continue;
        button.title = L(label);
        button.setAttribute('aria-label', button.title);
      }
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
    });
    setupAtlas();
    setupStudio();
    setupCloseups();
    setupQuiz();
  });
})();
