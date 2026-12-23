(() => {
  'use strict';

  const asset = 'sahel-restoration-evidence/';
  const el = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const copy = {
    play: pair('Play', '播放'),
    pause: pair('Pause', '暂停'),
    year: pair('Year {n}', '第 {n} 年'),
    studyYear: pair('Study year', '研究年份'),
    fieldPhotos: pair('Field photographs', '实地照片'),
    points: pair('percentage points', '个百分点'),
    rank: pair('Rank {n}', '第 {n} 名'),
    speechUnavailable: pair('The browser voice could not read this snapshot. Turn on Rainfall and Cover comparison to see the numbers.', '浏览器语音暂时无法朗读。打开“降雨量”和“覆盖率对照”即可查看数据。'),
    voiceSettings: pair('Read-aloud voice settings', '朗读声音设置'),
    speech: pair(
      'Model year {year}, end of the rainy season. Both fields had {rain} millimeters of rain. Plant cover was {a} percent in Field A and {b} percent in Field B.',
      '模型第 {year} 年，雨季末。两块地的降雨量都是 {rain} 毫米。甲地植被覆盖率为百分之 {a}，乙地为百分之 {b}。'
    ),
    soilLow: pair('More rain strikes bare soil. The model shows more splash and runoff.', '更多雨滴直接打在裸土上。图中飞溅更强，径流也更多。'),
    soilMiddle: pair('Covered strips soften some raindrops. Exposed strips can still lose soil.', '有草和落叶的地面能缓冲一部分雨滴。裸露的地方仍可能流失土壤。'),
    soilHigh: pair('Grass and litter slow the water and soften its impact. Less soil may wash away.', '草和落叶能减慢水流、缓冲雨滴。被冲走的土壤可能更少。'),
    soilValue: pair('{n} of 10', '10 份中覆盖 {n} 份'),
    matched: pair('The season matches the earlier images, so the comparison can show change over time.', '观测季节与之前的影像一致，更容易看出长期变化。'),
    dry: pair('A dry-season visit shows what lasts without recent rain. Use another dry-season visit as your baseline.', '旱季回访能看出哪些植被在少雨时还在。用另一次旱季记录作对照。')
  };

  const snapshots = [
    { rain: 290, a: [24, 6], b: [24, 6], note: pair(
      'Both fields started with the same cover. Researchers tagged shoots at both sites. Farmers began protecting the shoots at A.',
      '两地起初的覆盖率相同。调查人员给两地的萌芽做了标记。甲地的农民开始保护这些萌芽。'
    ) },
    { rain: 450, a: [57, 10], b: [54, 6], note: pair(
      'Fresh grass spread across both fields. The protected shoots at A were still growing.',
      '两块地都长出了大片新草。甲地受到保护的萌芽还在生长。'
    ) },
    { rain: 290, a: [42, 24], b: [24, 6], note: pair(
      'Less new grass grew this year. Several tagged shoots at A had become shrubs or young trees.',
      '这一年新长的草少了。甲地有些带标记的萌芽已经长成灌木或小树。'
    ) },
    { rain: 440, a: [64, 28], b: [52, 6], note: pair(
      'Fresh grass filled gaps at both sites again. At A, crowns above some tagged stems had widened.',
      '两地的新草再次填满空隙。甲地一些带标记的枝干上，树冠已变宽。'
    ) }
  ];

  // Anyamba et al. (2014), Table 1. Rank 1 is greenest or wettest.
  const regional = {
    1984: { greenness: 32, rain: 32, note: pair(
      'In the study, 1984 was the driest and least green season. Both markers land at the left end.',
      '在这项研究中，1984 年的雨量和植被绿度都排在末位。两个标记都落在最左端。'
    ) },
    1994: { greenness: 1, rain: 5, note: pair(
      '1994 was the greenest season in the study. Switch to 1984 and watch both markers move.',
      '1994 年的植被绿度排名第一。切到 1984 年，看看两个标记怎样移动。'
    ) },
    2012: { greenness: 3, rain: 2, note: pair(
      '2012 was wetter than 1994. Both years were unusually green, but 1994 ranked first for greenness.',
      '2012 年的雨量比 1994 年多。两年的植被绿度都很高，其中 1994 年排名第一。'
    ) }
  };
  const photos = {
    survey: { file: 'FMNR_3_example.png', alt: pair('Two people survey small trees scattered across a sandy field.', '两个人在沙质田地里查看零星分布的小树。'), text: pair(
      'Look at the small shoots in the field. Even where the ground looks bare, roots can still be alive.',
      '看看田里冒出的小枝条。看起来光秃的地面下，也可能藏着活根。'
    ) },
    stems: { file: 'FMNR_example_5.png', alt: pair('Two people examine several upright stems growing together at the base.', '两个人俯身查看从同一个基部长出的几根枝条。'), text: pair(
      'Look for the stems growing from the base. Farmers keep some healthy stems so they can grow into shrubs or trees.',
      '留意从基部长出来的枝条。农民会选留健壮的枝条，让它们长成灌木或树。'
    ) }
  };
  const notebook = {
    shoots: {
      matched: pair('At the next rainy season’s end, count surviving tagged shoots in both fields.', '下一个雨季末，数一数两块地里还活着的标记萌芽。'),
      dry: pair('At the next dry season’s end, count surviving tagged shoots in both fields.', '下一个旱季末，数一数两块地里还活着的标记萌芽。'),
      use: pair('Tagged shoots show whether the same stems survived between visits.', '有标记，就能认出上次记录的枝条是否还活着。')
    },
    soil: {
      matched: pair('At the next rainy season’s end, record bare soil along the same line in each field.', '下一个雨季末，在两块地各自原有的样线上记录裸土。'),
      dry: pair('At the next dry season’s end, record bare soil along the same line in each field.', '下一个旱季末，在两块地各自原有的样线上记录裸土。'),
      use: pair('Bare soil records how much ground is exposed to wind and rain.', '记录裸土能了解多少地面直接暴露在风雨中。')
    },
    rain: {
      matched: pair('At the next rainy season’s end, collect rain-gauge records from both fields and compare storm dates.', '下一个雨季末，收集两地的雨量记录，对照下雨的日期。'),
      dry: pair('At the next dry season’s end, review the previous rainy season’s gauge records from both fields.', '下一个旱季末，核对两地上一雨季的雨量记录。'),
      use: pair('Rain gauges add timing to the total. A few big storms and steady rain can affect plants differently.', '雨量记录能补上时间信息。几场大雨与持续小雨，对植物的影响可能不同。')
    }
  };

  const questions = [
    {
      q: pair('Where is the Sahel?', '萨赫勒地带在哪里？'),
      options: [pair('Along the southern edge of the Sahara', '撒哈拉沙漠南缘'), pair('In the middle of the Sahara', '撒哈拉沙漠中央'), pair('South of the Congo Basin', '刚果盆地以南'), pair('Along the Mediterranean coast', '地中海沿岸')],
      answer: 0, explain: pair('The Sahel is a semiarid belt between the Sahara and wetter savannas to the south.', '萨赫勒是撒哈拉沙漠与南面较湿润的热带稀树草原之间的半干旱地带。')
    },
    {
      q: pair('Which images make the fairest comparison of vegetation across years?', '比较不同年份的植被时，哪组影像最可比？'),
      options: [pair('Dry season one year and rainy season the next', '一年旱季，另一年雨季'), pair('End of the rainy season in both years', '两年都在雨季末'), pair('The greenest-looking image from each field', '每块地看起来最绿的影像'), pair('Two images of different fields in one month', '同一个月两块不同样地的影像')],
      answer: 1, explain: pair('Match the season so the usual wet–dry cycle has less effect on the comparison.', '对齐季节，可以减少正常的干湿季交替对比较的影响。')
    },
    {
      q: pair('Rain increases and both fields green up. What explanation should you check first?', '雨量增加后，两块地都变绿了。先核对哪一种解释？'),
      options: [pair('Both fields lost their topsoil', '两块地都流失了表土'), pair('All the new green plants are trees', '新出现的绿色植物全是树'), pair('More rain helped plants grow in both fields', '雨水增多促进了两地的植物生长'), pair('The rainy season ended earlier at both fields', '两地的雨季都提前结束了')],
      answer: 2, explain: pair('Extra rain can help plants grow at both sites.', '雨水增多能促进两地的植物生长。')
    },
    {
      q: pair('In Year 3, Field A has 42% cover and Field B has 24%. What is the gap?', '第 3 年甲地覆盖率为 42%，乙地为 24%。两地相差多少？'),
      options: [pair('24 percentage points', '24 个百分点'), pair('66 percentage points', '66 个百分点'), pair('42 percentage points', '42 个百分点'), pair('18 percentage points', '18 个百分点')],
      answer: 3, explain: pair('Subtract the two percentages. The difference between 42% and 24% is 18 percentage points.', '用 42% 减去 24%，得到 18 个百分点。')
    },
    {
      q: pair('What field evidence most directly supports protected regrowth at Field A?', '哪条实地证据最直接支持甲地的自然再生？'),
      options: [pair('Tagged shoots survived and developed woody stems', '有标记的萌芽存活，并长出了木质枝干'), pair('Both fields looked greener in the wettest year', '雨最多的一年，两地都更绿'), pair('Satellite greenness rose somewhere in the region', '该地区某处的卫星绿度升高'), pair('Field A recorded the same rainfall as Field B', '甲地和乙地测到同样多的雨')],
      answer: 0, explain: pair('Tags help observers follow the same shoots over time and see what survived.', '标记帮助调查者多次追踪同一批萌芽，确认它们是否存活。')
    },
    {
      q: pair('How can a layer of grass and leaf litter help protect topsoil?', '草和落叶形成的覆盖层怎样保护表土？'),
      options: [pair('It raises the amount of rain', '增加降雨量'), pair('It cushions raindrops and slows runoff', '缓冲雨滴，减慢地表径流'), pair('It makes the slope steeper', '让坡面变陡'), pair('It moves soil downhill faster', '让土壤更快向坡下移动')],
      answer: 1, explain: pair('With less splash and slower runoff, water can carry away less soil.', '雨滴飞溅减弱，地表水流变慢，随水流失的土壤可能更少。')
    },
    {
      q: pair('Which change is an example of desertification?', '哪一种变化属于荒漠化？'),
      options: [pair('Grass turns brown for part of one dry season', '一段旱季里草暂时变黄'), pair('Rain adds water to a seasonal pond', '降雨使季节性水塘的水增加'), pair('Dry farmland loses topsoil and supports fewer crops over many years', '旱区耕地长期流失表土，能长出的作物越来越少'), pair('Flowers bloom after a storm', '一场雨后开花')],
      answer: 2, explain: pair('Desertification is the degradation of land in dry areas. Long-term soil loss can reduce the land’s productivity.', '荒漠化是旱区的土地退化。长期流失表土会降低土地的生产能力。')
    },
    {
      q: pair('Which conclusion fits the two model fields and their field notes?', '哪条结论符合这两块模型样地及其实地记录？'),
      options: [pair('Protected regrowth explains every green patch in the Sahel', '萨赫勒所有地方变绿都是因为萌芽受到保护'), pair('Rainfall has no effect on vegetation cover', '降雨对植被覆盖率没有影响'), pair('One pair of fields can measure restoration across an entire country', '一对样地就能衡量整个国家的恢复情况'), pair('Protected shoots likely helped Field A keep more cover in Year 3', '第 3 年，受保护的萌芽可能帮助甲地保持了更多植被')],
      answer: 3, explain: pair('The matched observations support a local explanation. More sites and years can test how far it applies.', '配对观测支持针对这两块地的解释。增加样地和观测年份，才能检验结论的适用范围。')
    }
  ];

  function randomFrom(seed) {
    let state = seed;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  // Each diagram represents 100 equal areas. Crowns and grass occupy different cells.
  function makeTerrain(canvas, seed) {
    const ctx = canvas.getContext('2d');
    const base = document.createElement('canvas');
    const ground = base.getContext('2d');
    const rand = randomFrom(seed);
    const columns = 10;
    const cells = Array.from({ length: 100 }, (_, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);
      return {
        col, row, x: col + .24 + rand() * .52, y: row + .24 + rand() * .52,
        shrubRank: rand() + Math.sin(col * .8 - row * .44) * .25,
        grassRank: rand() + Math.cos(col * .62 + row * .78) * .27,
        shade: Math.floor(rand() * 4), crown: .18 + rand() * .17, tilt: rand() * Math.PI
      };
    });
    const shrubs = [...cells].sort((a, b) => a.shrubRank - b.shrubRank);
    const grass = [...cells].sort((a, b) => a.grassRank - b.grassRank);
    const flecks = Array.from({ length: 1900 }, () => [rand(), rand(), rand(), rand()]);
    const grasses = ['#879755', '#9dab63', '#768b4a', '#a3a864'];
    const crowns = ['#38634a', '#4e7447', '#36684b', '#577b49'];
    let width = 0;
    let height = 0;

    function size() {
      if (!ctx || !ground) return false;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const h = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (w === width && h === height) return true;
      width = canvas.width = base.width = w;
      height = canvas.height = base.height = h;
      const shade = ground.createLinearGradient(0, 0, w * .77, h);
      shade.addColorStop(0, '#d2ac73');
      shade.addColorStop(.5, '#bc8e57');
      shade.addColorStop(1, '#dbb984');
      ground.fillStyle = shade;
      ground.fillRect(0, 0, w, h);

      for (let row = -1; row < 12; row++) {
        const y = row * h / 10;
        ground.beginPath();
        ground.moveTo(-w * .06, y + h * .11);
        ground.bezierCurveTo(w * .24, y - h * .05, w * .58, y + h * .13, w * 1.04, y - h * .04);
        ground.strokeStyle = row % 3 === 0 ? '#fbdfaa70' : '#79653b33';
        ground.lineWidth = Math.max(1, h * .006);
        ground.stroke();
      }
      for (const [x, y, tone, size] of flecks) {
        ground.fillStyle = tone > .54 ? '#f7dfac5c' : '#5e412f42';
        ground.fillRect(x * w, y * h, .8 + size * w * .0025, .7 + size * h * .004);
      }
      return true;
    }

    function types([cover, woody]) {
      const choices = new Map(shrubs.slice(0, woody).map(cell => [cell, 'shrub']));
      grass.filter(cell => !choices.has(cell)).slice(0, cover - woody).forEach(cell => choices.set(cell, 'grass'));
      return choices;
    }

    function plant(cell, kind, growth) {
      if (!kind || growth < .008) return;
      const dx = width / 10;
      const dy = height / 10;
      const x = cell.x * dx;
      const y = cell.y * dy;
      ctx.globalAlpha = growth;
      if (kind === 'grass') {
        ctx.fillStyle = grasses[cell.shade];
        ctx.beginPath();
        ctx.moveTo((cell.col + .02) * dx, y + dy * .36);
        ctx.quadraticCurveTo(x + dx * .12, y - dy * .58, (cell.col + .98) * dx, y - dy * .18);
        ctx.quadraticCurveTo(x + dx * .52, y + dy * .49, (cell.col + .02) * dx, y + dy * .36);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - dx * .22, y + dy * .16);
        ctx.lineTo(x - dx * .29, y - dy * .05);
        ctx.moveTo(x, y + dy * .13);
        ctx.lineTo(x + dx * .05, y - dy * .19);
        ctx.moveTo(x + dx * .20, y + dy * .12);
        ctx.lineTo(x + dx * .33, y - dy * .09);
        ctx.lineWidth = Math.max(1, dy * .045);
        ctx.strokeStyle = '#e7de9a9e';
        ctx.stroke();
      } else {
        const radius = Math.min(dx, dy) * cell.crown * (.66 + .34 * growth);
        ctx.fillStyle = '#372e2865';
        ctx.beginPath();
        ctx.ellipse(x + radius * .59, y + radius * .48, radius * 1.62, radius * .82, .3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crowns[cell.shade];
        ctx.beginPath();
        for (let lobe = 0; lobe < 5; lobe++) {
          const angle = cell.tilt + lobe * Math.PI * .4;
          const cx = x + Math.cos(angle) * radius * .5;
          const cy = y + Math.sin(angle) * radius * .46;
          ctx.moveTo(cx + radius * .77, cy);
          ctx.arc(cx, cy, radius * .77, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.fillStyle = '#a1b96caa';
        ctx.beginPath();
        ctx.ellipse(x - radius * .29, y - radius * .35, radius * .49, radius * .27, cell.tilt, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function draw(from, to, progress, wetness) {
      if (!size()) return;
      ctx.drawImage(base, 0, 0);
      ctx.fillStyle = `rgba(52, 72, 38, ${wetness * .14})`;
      ctx.fillRect(0, 0, width, height);
      cells.forEach(cell => {
        const before = from.get(cell);
        const after = to.get(cell);
        if (before === after) plant(cell, after, 1);
        else {
          plant(cell, before, 1 - progress);
          plant(cell, after, progress);
        }
      });
    }
    return { types, draw };
  }

  Lab.ready(() => {
    // Direct lesson previews also have a page crumb while the catalog entry is marked coming soon.
    const crumb = document.querySelector('.lab-nav .crumb');
    if (crumb && !crumb.querySelector('.t')) {
      const title = document.querySelector('.sahel-hero h1');
      const currentPage = document.createElement('span');
      const label = document.createElement('span');
      currentPage.className = 't';
      currentPage.setAttribute('aria-current', 'page');
      label.dataset.en = title.dataset.en;
      label.dataset.zh = title.dataset.zh;
      label.textContent = Lab.L(pair(label.dataset.en, label.dataset.zh));
      currentPage.append('/ ', label);
      crumb.append(currentPage);
    }

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fields = document.querySelector('.field-pair');
    const slider = el('snapshot');
    const terrains = [makeTerrain(el('field-a'), 5127), makeTerrain(el('field-b'), 2761)];
    const states = snapshots.map(s => [terrains[0].types(s.a), terrains[1].types(s.b)]);
    let current = Number(slider.value);
    let active = !motion.matches;
    let inView = !('IntersectionObserver' in window);
    let timer;
    let frame;
    let voiceRequest = 0;
    let shownYear = '1994';
    let shownPhoto = 'stems';

    function setText(id, value) {
      const text = typeof value === 'string' ? value : Lab.L(value);
      const node = el(id);
      if (node.dataset.sahelText === text) return;
      node.dataset.sahelText = text;
      node.textContent = text;
    }

    function showTerrain(previous = current, animate = false) {
      cancelAnimationFrame(frame);
      const fromRain = snapshots[previous].rain;
      const toRain = snapshots[current].rain;
      const start = performance.now();
      const draw = now => {
        const t = animate ? Math.min(1, Math.max(0, (now - start) / 590)) : 1;
        const ease = 1 - Math.pow(1 - t, 3);
        const wetness = (fromRain + (toRain - fromRain) * ease - 270) / 200;
        terrains.forEach((terrain, index) => terrain.draw(states[previous][index], states[current][index], ease, wetness));
        if (t < 1) frame = requestAnimationFrame(draw);
      };
      draw(start);
    }

    function renderSnapshot() {
      const { rain, a, b, note } = snapshots[current];
      const year = current + 1;
      const label = Lab.fmt(copy.year, { n: year });
      setText('snapshot-value', label);
      slider.setAttribute('aria-valuetext', label);
      setText('rain-value', Lab.lang === 'zh' ? `${rain} 毫米` : `${rain} mm`);
      setText('cover-a', `${a[0]}%`);
      setText('cover-b', `${b[0]}%`);
      setText('cover-gap', `${a[0] - b[0]} ${Lab.L(copy.points)}`);
      setText('field-note-text', note);
      el('rain-a').style.width = el('rain-b').style.width = `${rain / 5}%`;
      el('cover-bar-a').style.width = `${a[0]}%`;
      el('cover-bar-b').style.width = `${b[0]}%`;
    }

    function setSnapshot(next, animate = true) {
      const previous = current;
      current = next;
      slider.value = current;
      renderSnapshot();
      showTerrain(previous, animate && previous !== current && !motion.matches);
    }

    function schedule() {
      clearTimeout(timer);
      if (!active || !inView || document.hidden) return;
      timer = setTimeout(() => {
        if (!Lab.speaking()) setSnapshot((current + 1) % snapshots.length);
        schedule();
      }, 2600);
    }

    function renderPlay() {
      setText('play-icon', active ? 'Ⅱ' : '▶');
      setText('play-text', active ? copy.pause : copy.play);
    }

    function setActive(value) {
      active = value;
      renderPlay();
      schedule();
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        schedule();
      }, { threshold: .15 }).observe(fields);
    }
    if ('ResizeObserver' in window) new ResizeObserver(() => showTerrain()).observe(el('field-a'));
    else window.addEventListener('resize', () => showTerrain());
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', () => {
      if (motion.matches) {
        setActive(false);
        showTerrain();
      }
    });

    slider.addEventListener('focus', () => setActive(false));
    slider.addEventListener('input', () => {
      setActive(false);
      setSnapshot(Number(slider.value), false);
    });
    el('play').addEventListener('click', () => setActive(!active));
    el('listen').addEventListener('click', event => {
      // Live values are spoken on request and skipped by the synthetic clip crawler.
      setActive(false);
      const status = el('listen-status');
      const request = ++voiceRequest;
      status.hidden = true;
      const showUnavailable = () => {
        if (request !== voiceRequest) return;
        status.hidden = false;
        setText('listen-status', copy.speechUnavailable);
      };
      if (!window.speechSynthesis) return showUnavailable();
      const { rain, a, b } = snapshots[current];
      // The generated sentence uses the browser voice.
      speakLiveValue(Lab.fmt(copy.speech, { year: current + 1, rain, a: a[0], b: b[0] }), {
        inner: true,
        onend(ok) { if (!ok) showUnavailable(); }
      });
    });

    const layers = [
      ['rain-toggle', [el('rain-panel')]],
      ['cover-toggle', [...document.querySelectorAll('[data-cover]')]],
      ['note-toggle', [el('note-panel')]]
    ];
    layers.forEach(([id, targets]) => {
      const input = el(id);
      input.setAttribute('aria-controls', targets.map((target, index) => {
        if (!target.id) target.id = `cover-panel-${index}`;
        return target.id;
      }).join(' '));
      const show = () => targets.forEach(target => { target.hidden = !input.checked; });
      input.addEventListener('change', () => { setActive(false); show(); });
      show();
    });

    function setupSwitcher(container, dataKey, select) {
      const buttons = [...container.querySelectorAll('button')];
      buttons.forEach(button => button.addEventListener('click', () => {
        buttons.forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate === button)));
        select(button.dataset[dataKey]);
      }));
    }
    function renderRegional() {
      const { greenness, rain, note } = regional[shownYear];
      for (const [id, rank] of [['green', greenness], ['rain', rain]]) {
        el(`${id}-marker`).style.left = `${(32 - rank) / 31 * 100}%`;
        setText(`${id}-rank`, Lab.fmt(copy.rank, { n: rank }));
      }
      setText('regional-note', note);
      el('map-years').setAttribute('aria-label', Lab.L(copy.studyYear));
    }
    function renderPhoto() {
      const photo = el('field-photo');
      const item = photos[shownPhoto];
      const file = `${asset}field-${shownPhoto}.png`;
      if (photo.getAttribute('src') !== file) photo.src = file;
      photo.alt = Lab.L(item.alt);
      el('photo-source').href = `https://commons.wikimedia.org/wiki/File:${item.file}`;
      setText('photo-text', item.text);
      el('photo-controls').setAttribute('aria-label', Lab.L(copy.fieldPhotos));
    }
    setupSwitcher(el('map-years'), 'mapYear', year => { shownYear = year; renderRegional(); });
    setupSwitcher(el('photo-controls'), 'photo', photo => { shownPhoto = photo; renderPhoto(); });

    const stripOrder = [4, 0, 7, 2, 9, 5, 1, 8, 3, 6];
    const strips = stripOrder.map(() => el('soil-plants').appendChild(document.createElement('i')));
    function renderSoil() {
      const value = Number(el('soil-cover').value);
      strips.forEach((strip, index) => strip.classList.toggle('covered', stripOrder[index] < value));
      const readout = Lab.fmt(copy.soilValue, { n: value });
      setText('soil-value', readout);
      el('soil-cover').setAttribute('aria-valuetext', readout);
      el('soil-flow').style.scale = 1 - value * .055;
      el('soil-splash').style.opacity = 1 - value * .09;
      setText('soil-note', value < 4 ? copy.soilLow : value < 8 ? copy.soilMiddle : copy.soilHigh);
    }
    el('soil-cover').addEventListener('input', renderSoil);

    function renderNotebook() {
      const measure = notebook[el('measure').value];
      const visit = el('visit').value;
      setText('notebook-entry', measure[visit]);
      setText('notebook-reason', `${Lab.L(measure.use)} ${Lab.L(copy[visit])}`);
    }
    el('measure').addEventListener('change', renderNotebook);
    el('visit').addEventListener('change', renderNotebook);

    function translateExhibits() {
      const title = document.querySelector('.sahel-hero h1');
      document.title = `${Lab.L(title.dataset)} · ${Lab.L(Lab.UI.home)}`;
      for (const [selector, label] of [
        ['.lab-nav .home', Lab.UI.home], ['.lab-nav .crumb a', Lab.subject],
        ['.lab-voice', copy.voiceSettings], ['.lab-theme', Lab.UI.theme]
      ]) {
        const control = document.querySelector(selector);
        if (!control || !label) continue;
        control.title = Lab.L(label);
        control.setAttribute('aria-label', control.title);
      }
      voiceRequest++;
      if (!el('listen-status').hidden) setText('listen-status', copy.speechUnavailable);
      renderPlay();
      renderSnapshot();
      renderRegional();
      renderPhoto();
      renderSoil();
      renderNotebook();
    }
    Lab.onLang(translateExhibits);
    showTerrain();
    schedule();

    const both = values => values.flatMap(value => [[value.en, 'en'], [value.zh, 'zh']]);
    Lab.readAll(() => {
      const staticText = [...document.querySelectorAll('.sahel [data-en][data-zh], .sahel-hero [data-en][data-zh]')]
        .filter(node => !node.closest('[data-noread]'))
        .map(node => pair(node.dataset.en, node.dataset.zh));
      const notebookReasons = Object.values(notebook).flatMap(item => ['matched', 'dry'].map(key => pair(
        `${item.use.en} ${copy[key].en}`, `${item.use.zh} ${copy[key].zh}`
      )));
      return both([
        ...staticText, copy.play, copy.pause, copy.studyYear, copy.fieldPhotos,
        copy.soilLow, copy.soilMiddle, copy.soilHigh, copy.speechUnavailable,
        ...snapshots.map(s => s.note), ...Object.values(regional).map(item => item.note),
        ...Object.values(photos).flatMap(item => [item.text, item.alt]),
        ...Object.values(notebook).flatMap(item => [item.matched, item.dry]), ...notebookReasons
      ]);
    });
    if (Lab.collectAll) {
      const { right, wrong, nextQ, again } = Lab.UI;
      const feedback = questions.map(q => pair(
        wrong.en + q.options[q.answer].en,
        wrong.zh + q.options[q.answer].zh
      ));
      Lab.registerPool(both([right, nextQ, again, ...feedback, ...questions.flatMap(q => [q.q, ...q.options, q.explain])]));
    }
    const quiz = el('quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const question = quiz.querySelector('.qtext');
    const feedback = quiz.querySelector('.feedback');
    quiz.querySelector('.explain').id = 'quiz-explanation';
    feedback.setAttribute('aria-describedby', 'quiz-explanation');
    question.tabIndex = feedback.tabIndex = -1;
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus({ preventScroll: true });
      if (event.target.closest('.qnext')) question.focus();
    });
  });
})();

// Live values use the browser voice and never enter the recording inventory.
function speakLiveValue(text, options = {}) {
  if (Lab.collectAll || window.__cap) { options.onend?.(true); return null; }
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { options.onend?.(false); return null; }
  Lab.stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options.lang || Lab.lang;
  const voice = Lab.voiceFor?.(lang);
  utterance.lang = voice?.lang || (lang === 'zh' ? 'zh-CN' : 'en-US');
  if (voice) utterance.voice = voice;
  utterance.rate = (options.rate || .95) * (Lab.speakRate?.() || 1);
  utterance.onend = () => options.onend?.(true);
  utterance.onerror = () => options.onend?.(false);
  const speak = window.SpeechSynthesis?.prototype.speak || synth.speak;
  speak.call(synth, utterance);
  return utterance;
}
