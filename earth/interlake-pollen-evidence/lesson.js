(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const words = (en, zh) => ({en, zh});
  const taxa = {
    elm: words('Elm', '榆属'),
    ash: words('Ash', '白蜡树属'),
    artemisia: words('Artemisia', '蒿属')
  };
  const sites = {
    s: words('Sihailongwan', '四海龙湾'),
    x: words('Xiaolongwan', '小龙湾')
  };
  // Sihailongwan: rounded readings of the solid silhouettes in Stebich et al. (2009), Fig. 3.
  // Xiaolongwan: Zenodo 8053801, Pollen percentage rows 183, 122, 82. Convert b2k to BP by subtracting 50 years.
  const windows = [
    {
      label: words('Cold period', '寒冷时期'), older: 16700, later: 14800,
      ages: [15200, 15207], shares: [[null, null, 25], [1.3, 1.3, 30.3]]
    },
    {
      label: words('Milder period', '转暖时期'), older: 14450, later: 12800,
      ages: [13200, 13212], shares: [[20, 20, 10], [23.9, 11.1, 17.6]]
    },
    {
      label: words('Cold returns', '再度转冷'), older: 12680, later: 11650,
      ages: [12200, 12193], shares: [[null, null, 15], [2.7, 2.1, 20.9]]
    }
  ];
  const copy = {
    pause: words('Pause motion', '暂停动画'),
    resume: words('Resume motion', '播放动画'),
    empty: words('Pin a comparison, then move to another layer to keep both in view.', '先记下一组数据，再换一个层位，便能把两组数据摆在一起。'),
    pinned: words('Evidence pinned. Try a second period to compare the change.', '证据已记下。再选一个时段，就能对照变化。'),
    duplicate: words('This comparison is already pinned.', '这组对照已经记下了。'),
    removed: words('Evidence removed.', '已移除这条证据。'),
    remove: words('Remove note', '移除笔记'),
    speechUnavailable: words('A voice is unavailable in this browser. The sample ages and shares are shown above.', '这个浏览器无法朗读。样本年代与占比都列在上方。'),
    speechInterrupted: words('Playback stopped. You can read the sample ages and shares above.', '朗读已停止。样本年代与占比都列在上方。'),
    hiddenBands: words('The points show estimated ages. Turn on the bands to see the ranges.', '图上的点显示估计年代。打开年代范围，看看可能的年代。'),
    both: words('The probe crosses both bands. The two changes could be close in time.', '探针同时穿过两条年代范围。两处变化的时间可能接近。'),
    single: words('The probe crosses one band. Slide toward the dotted strip to find ages that fit both.', '探针只穿过一条带。移向点纹处，就能找到同时落在两条带内的年代。'),
    neither: words('The probe is outside both bands. Slide toward a band to inspect the estimated ages.', '探针位于两条年代范围之外。把它移向条带，看看可能的年代。'),
    s: words('About 0.5 square kilometers. Martina Stebich, Jiaqi Liu, and colleagues studied cores collected here in 2001.', '湖面约 0.5 平方千米。玛蒂娜·施泰比希、刘嘉麒等人研究了 2001 年在这里采集的岩芯。'),
    x: words('About 0.08 square kilometers. Deke Xu and colleagues studied a core collected here in 2006.', '湖面约 0.08 平方千米。徐德克等人研究了 2006 年在这里采集的岩芯。')
  };
  const asRows = items => items.flatMap(item => Object.entries(item).map(([lang, value]) => [value, lang]));
  const format = value => value.toLocaleString('en-US');

  const questions = [
    {
      q: words('How did ancient elm pollen reach the layers of lake mud?', '古老的榆属花粉怎样进入湖底的泥层？'),
      options: [words('Wind carried it to the lake, where it sank and was buried.', '风把花粉带到湖面，花粉下沉后被泥沙掩埋。'), words('The pollen grew from the mud.', '花粉从泥里长出来。'), words('The pollen formed when the mud dried.', '泥层变干时形成了花粉。')],
      answer: 0,
      explain: words('Pollen starts on land plants. Some grains arrive at the lake and are preserved in sediment.', '花粉来自陆生植物。部分花粉到达湖里，被沉积物保存下来。')
    },
    {
      q: words('In one sample, 175 of 731 land-plant grains were elm. About what share was elm?', '一个样本中，731 颗陆生植物花粉有 175 颗来自榆属。榆属花粉约占多少？'),
      options: [words('About 24%', '约 24%'), words('About 4%', '约 4%'), words('About 75%', '约 75%')],
      answer: 0,
      explain: words('Divide 175 by 731 and multiply by 100. That gives about 24 percent.', '用 175 除以 731，再乘以 100，得到的百分数约为 24%。')
    },
    {
      q: words('What can a rise in elm pollen share suggest?', '榆属花粉占比上升可能说明什么？'),
      options: [words('Elm may have become more common nearby.', '附近的榆树可能变多了。'), words('The same percentage of the land was covered by elm.', '榆林占地比例等于花粉百分比。'), words('Elm always grows beside water.', '榆树总是长在水边。')],
      answer: 0,
      explain: words('Pollen is an indirect clue. Plants differ in how much pollen they make and how far it travels.', '花粉是间接证据。不同植物的花粉产量和传播距离都有差异。')
    },
    {
      q: words('Which comparison best tests whether elm changed at both lakes?', '怎样对照，才能检验两座湖的榆属花粉是否都发生了变化？'),
      options: [words('Compare elm shares across the same periods at both lakes.', '对照两湖相同时段的榆属花粉占比。'), words('Compare elm at one lake with ash at the other.', '对照一座湖的榆属和另一座湖的白蜡树属。'), words('Compare the two cores at the same depth only.', '只对照两根岩芯深度相同的层位。')],
      answer: 0,
      explain: words('Use the same pollen type and matching periods. Sediment can build at different rates in the two lakes.', '要对照同类花粉和共同的时段。两座湖的沉积速度可能不同。')
    },
    {
      q: words('How do researchers estimate the ages of the core layers?', '研究者怎样估算岩芯各层的年代？'),
      options: [words('Count annual layers and use dated plant remains.', '数年纹，并用植物残体的测年结果作参照。'), words('Measure only the width of the tube.', '只量取芯管的宽度。'), words('Count how many kinds of pollen each layer contains.', '只数各层中有多少种花粉。')],
      answer: 0,
      explain: words('Yearly layers give time intervals. Radiocarbon dates on plant remains help place layers on a calendar.', '年纹给出时间间隔。植物残体的碳-14 年代帮助确定泥层在时间轴上的位置。')
    },
    {
      q: words('The age estimates differ, but their bands overlap. What can we say?', '两个年代估计值不同，范围却有重叠。可以得出什么判断？'),
      options: [words('The changes could have occurred close together.', '两处变化可能在相近的时间发生。'), words('They happened in exactly the same year.', '两处变化一定发生在同一年。'), words('The larger lake must have recorded the change first.', '面积较大的湖一定更早记录了变化。')],
      answer: 0,
      explain: words('Some ages fit both ranges. Overlap leaves exact timing unresolved, especially when different signs mark each change.', '有些年代同时落在两边的范围内。两项研究用的变化标志也不同，确切时间还有待确定。')
    },
    {
      q: words('Elm and ash rise and fall at both lakes in the shared periods. What does that support?', '在相同的几个时段里，两湖的榆属和白蜡树属花粉都先增后减。这支持什么推断？'),
      options: [words('Vegetation probably changed across the surrounding region.', '周围较大范围的植被很可能也发生了变化。'), words('A fire at one lake explains both records by itself.', '一处湖边的火灾足以解释两份记录。'), words('Both lakes had identical forests.', '两座湖周围的森林完全相同。')],
      answer: 0,
      explain: words('The repeated pattern supports a regional shift. Other records can help test its cause and extent.', '两处记录有相似变化，支持区域植被发生变化的推断。其他资料能帮助检验原因和变化范围。')
    },
    {
      q: words('What new evidence could help separate a local fire from a regional shift?', '什么新证据能帮助区分局地火灾与区域植被变化？'),
      options: [words('Pollen and charcoal records from another independently dated lake.', '另一座独立定年的湖泊留下的花粉和木炭记录。'), words('A larger photo of the same core.', '把同一根岩芯的照片再放大。'), words('A second count at the same spot using the same grains.', '在同一处把同一批花粉再数一遍。')],
      answer: 0,
      explain: words('Charcoal helps track fire. A separately dated core tests whether the vegetation change appears at another site.', '木炭提供火灾的线索。独立定年的岩芯能检验另一处是否也出现了相似的植被变化。')
    }
  ];

  Lab.ready(() => {
    // The publishing pass clears the catalog flag. Use its existing title on direct previews too.
    const pending = Lab.subject?.soon?.find(item => item.id === document.body.dataset.topic);
    const crumb = document.querySelector('.lab-nav .crumb');
    if (!Lab.topic && pending && crumb) {
      const topic = document.createElement('span');
      topic.className = 't';
      const title = document.createElement('span');
      title.dataset.zh = pending.zh;
      title.dataset.en = pending.en;
      title.textContent = Lab.L(pending);
      topic.append('/ ', title);
      crumb.append(topic);
    }
    const windowInput = $('pollen-window');
    const notes = $('pollen-notes');
    const bands = $('pollen-bands');
    const probe = $('pollen-probe');
    const zoom = $('pollen-zoom');
    const motion = $('pollen-motion');
    const heading = document.querySelector('.pollen-hero h1');
    const title = words(heading.textContent, heading.dataset.zhHtml.replace(/<\/?em>/g, ''));
    const speak = $('pollen-speak');
    const speechStatus = $('pollen-speech-status');
    const filters = [...document.querySelectorAll('[name="pollen-type"]')];
    const mapButtons = [...document.querySelectorAll('[data-lake]')];
    const saved = [];
    let taxon = 'elm';
    let place = 's';
    let noteStatus = copy.empty;
    let speechRequest = 0;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let animated = !reduced.matches;
    const scene = createScene($('pollen-scene'), animated);
    const ageValue = n => Lab.lang === 'zh' ? `距公元 1950 年 ${format(n)} 年` : `${format(n)} years before 1950`;
    const roundedShare = value => value === null ? '<5%' : `≈${value}%`;
    const chosenValues = (index, key) => {
      const column = Object.keys(taxa).indexOf(key);
      return windows[index].shares.map(row => row[column]);
    };

    function updateSample() {
      const index = Number(windowInput.value);
      const period = windows[index];
      const ages = `${format(period.older)}–${format(period.later)} BP`;
      $('pollen-period').textContent = ages;
      windowInput.setAttribute('aria-valuetext', Lab.lang === 'zh'
        ? `${period.label.zh}，距公元 1950 年 ${format(period.older)} 至 ${format(period.later)} 年`
        : `${period.label.en}, ${format(period.older)} to ${format(period.later)} years before 1950`);
      const [a, b] = chosenValues(index, taxon);
      $('pollen-age-a').textContent = `≈${format(period.ages[0])} BP`;
      $('pollen-age-b').textContent = `${format(period.ages[1])} BP`;
      $('pollen-share-a').textContent = roundedShare(a);
      $('pollen-share-b').textContent = `${b}%`;
      $('pollen-meter-a').toggleAttribute('data-trace', a === null);
      $('pollen-meter-a').style.setProperty('--share', `${(a ?? 5) / 40 * 100}%`);
      $('pollen-meter-b').style.setProperty('--share', `${b / 40 * 100}%`);
      scene.select(index, taxon);
    }

    function noteTitle({index, key}, lang) {
      return `${windows[index].label[lang]} · ${taxa[key][lang]}`;
    }

    function updateNotes() {
      notes.replaceChildren(...saved.map((entry, i) => {
        const li = document.createElement('li');
        const [a, b] = chosenValues(entry.index, entry.key);
        const body = document.createElement('div');
        const title = document.createElement('h4');
        const text = document.createElement('p');
        title.textContent = noteTitle(entry, Lab.lang);
        text.setAttribute('data-noread', '');
        text.textContent = `${Lab.L(sites.s)} ${roundedShare(a)} · ${Lab.L(sites.x)} ${b}%`;
        body.append(title, text);
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'pollen-button';
        remove.textContent = Lab.L(copy.remove);
        remove.setAttribute('aria-label', `${Lab.L(copy.remove)} · ${title.textContent}`);
        remove.addEventListener('click', () => {
          saved.splice(i, 1);
          noteStatus = copy.removed;
          updateNotes();
          (notes.children[Math.min(i, notes.children.length - 1)]?.querySelector('button') || $('pollen-pin')).focus();
        });
        li.append(body, remove);
        return li;
      }));
      $('pollen-pin-status').textContent = Lab.L(noteStatus);
    }

    function updateTiming() {
      const offset = Number(probe.value);
      const year = 15000 - offset;
      const s = year >= 14450 && year <= 14740;
      const x = year >= 14700 && year <= 14900;
      $('pollen-age-chart').style.setProperty('--probe', `${offset / 7}%`);
      $('pollen-age-chart').dataset.showBands = String(bands.checked);
      $('pollen-probe-age').textContent = `${format(year)} BP`;
      probe.setAttribute('aria-valuetext', ageValue(year));
      const tip = !bands.checked ? copy.hiddenBands : s && x ? copy.both : s || x ? copy.single : copy.neither;
      const note = $('pollen-time-note');
      if (note.textContent !== Lab.L(tip)) note.textContent = Lab.L(tip);
    }

    function updateMap() {
      for (const button of mapButtons) button.setAttribute('aria-pressed', String(button.dataset.lake === place));
      $('pollen-site-note').textContent = Lab.L(copy[place]);
    }

    function updateMotion(settle = false) {
      motion.textContent = Lab.L(animated ? copy.pause : copy.resume);
      scene.motion(animated, settle);
    }

    function updateZoom() {
      const scale = Number(zoom.value).toFixed(1).replace(/\.0$/, '');
      $('pollen-micro').style.setProperty('--zoom', zoom.value);
      $('pollen-magnification').textContent = `${scale}×`;
      zoom.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `${scale} 倍` : `${scale} times`);
    }

    windowInput.addEventListener('input', updateSample);
    filters.forEach(button => button.addEventListener('change', () => {
      taxon = button.value;
      updateSample();
    }));
    $('pollen-pin').addEventListener('click', () => {
      const index = Number(windowInput.value);
      const duplicate = saved.some(item => item.index === index && item.key === taxon);
      if (!duplicate) saved.push({index, key: taxon});
      noteStatus = duplicate ? copy.duplicate : copy.pinned;
      updateNotes();
    });
    speak.disabled = !window.speechSynthesis;
    speak.addEventListener('click', () => {
      const index = Number(windowInput.value);
      const [a, b] = chosenValues(index, taxon);
      const [older, later] = windows[index].ages;
      const name = Lab.L(taxa[taxon]);
      // Use the shared speech controls with a live string that is excluded from collection.
      const text = Lab.lang === 'zh'
        ? `${name}花粉。四海龙湾，约距公元一九五零年 ${older} 年，${a === null ? '低于百分之五' : `约占百分之 ${a}`}。小龙湾，距公元一九五零年 ${later} 年，占百分之 ${b}。`
        : `${name} pollen. Sihailongwan, about ${older} years before nineteen fifty, ${a === null ? 'less than five percent' : `about ${a} percent`}. Xiaolongwan, ${later} years before nineteen fifty, ${b} percent.`;
      const request = ++speechRequest;
      speechStatus.textContent = '';
      Lab.speak(text, {onend: ok => {
        if (request === speechRequest && !ok) speechStatus.textContent = Lab.L(copy.speechInterrupted);
      }});
    });
    bands.addEventListener('change', updateTiming);
    probe.addEventListener('input', updateTiming);
    zoom.addEventListener('input', updateZoom);
    mapButtons.forEach(button => button.addEventListener('click', () => {
      place = button.dataset.lake;
      updateMap();
    }));
    motion.addEventListener('click', () => {
      animated = !animated;
      updateMotion();
    });
    reduced.addEventListener('change', () => {
      animated = !reduced.matches;
      updateMotion(reduced.matches);
    });

    const images = [...document.querySelectorAll('[data-alt-zh]')];
    images.forEach(img => { img.dataset.altEn = img.alt; });
    Lab.onLang(() => {
      const zh = Lab.lang === 'zh';
      document.title = `${Lab.L(title)} · ${Lab.L(Lab.UI.home)}`;
      const themeButton = document.querySelector('.lab-theme');
      themeButton.title = Lab.L(Lab.UI.theme);
      themeButton.setAttribute('aria-label', themeButton.title);
      document.querySelector('.lab-voice').setAttribute('aria-label', zh ? '朗读声音' : 'Read-aloud voice');
      document.querySelectorAll('.lab-lang button').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      });
      images.forEach(img => { img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn; });
      speechRequest++;
      speechStatus.textContent = speak.disabled ? Lab.L(copy.speechUnavailable) : '';
      updateSample();
      updateTiming();
      updateZoom();
      updateNotes();
      updateMotion();
      updateMap();
    });
    const quiz = $('quiz');
    Lab.quiz(quiz, questions, {count: questions.length});
    const quizPrompt = quiz.querySelector('.qtext');
    const quizNext = quiz.querySelector('.qnext');
    quizPrompt.tabIndex = -1;
    quiz.querySelector('.feedback').setAttribute('role', 'status');
    quiz.querySelector('.explain').id = 'pollen-quiz-explanation';
    quizNext.setAttribute('aria-describedby', 'pollen-quiz-explanation');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizNext.focus();
      if (event.target.closest('.qnext')) quizPrompt.focus();
    });
    Lab.readAll(() => {
      // Lab scans ordinary visible prose. Include labels and text in closed disclosures here.
      const labels = [...document.querySelectorAll('main :is(button, label, legend, span, strong, small, summary, a, details p)[data-zh]')];
      const noteTitles = windows.flatMap((_, index) => Object.keys(taxa).map(key =>
        words(noteTitle({index, key}, 'en'), noteTitle({index, key}, 'zh'))));
      return asRows([
        ...Object.values(copy), ...Object.values(taxa), ...Object.values(sites), ...windows.map(item => item.label),
        ...noteTitles,
        ...labels.filter(el => !el.closest('[data-noread]')).map(el => words(el.dataset.en || el.textContent, el.dataset.zh))
      ]);
    });
    if (Lab.collectAll) {
      const {right, wrong, q, done, nextQ, again} = Lab.UI;
      const withCount = (label, key, value) => {
        const fill = text => text.replace(key, value).replace('{t}', questions.length);
        return words(fill(label.en), fill(label.zh));
      };
      const counters = questions.map((_, index) => withCount(q, '{n}', index + 1));
      const scores = Array.from({length: questions.length + 1}, (_, score) => withCount(done, '{s}', score));
      Lab.registerPool(asRows([
        right, nextQ, again, ...counters, ...scores,
        ...questions.flatMap(({q, options, explain, answer}) => [
          q, ...options, explain, words(wrong.en + options[answer].en, wrong.zh + options[answer].zh)
        ])
      ]));
    }
  });

  function createScene(canvas, animated) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return {select() {}, motion() {}};

    const themes = [
      {sky: '#89a89e', haze: '#c9ccad', ridge: '#527d76', shore: '#354f41', leaf: '#8daa78', trees: .28},
      {sky: '#7eb7ac', haze: '#e5d69a', ridge: '#468579', shore: '#2b6049', leaf: '#afc477', trees: .85},
      {sky: '#84a7a7', haze: '#c9d2ae', ridge: '#4c7a75', shore: '#365749', leaf: '#98b196', trees: .45}
    ];
    const grainColors = {elm: '#ffe4a1', ash: '#cff1ad', artemisia: '#ffd2a4'};
    const grainTilt = {elm: .2, ash: 1.1, artemisia: 0};
    const sediment = ['#b79265', '#634733', '#9f774e', '#c19a6d', '#5b4836', '#806047', '#aa7a50'];
    const noise = n => {
      const value = Math.sin(n * 214.241 + 1.09) * 43758.5453;
      return value - Math.floor(value);
    };
    const lerp = (a, b, t) => a + (b - a) * t;
    const cache = themes.map(() => document.createElement('canvas'));
    let width = 1;
    let height = 1;
    let ratio = 1;
    let visible = false;
    let frame = 0;
    let last = 0;
    let clock = animated ? 0 : 4;
    let lift = animated ? .14 : 1;
    let weights = [1, 0, 0];
    let layer = 0;
    let selected = 0;
    let selectedTaxon = 'elm';

    function ellipse(c, x, y, rx, ry, color) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
      c.fill();
    }

    function gradient(c, y1, y2, stops) {
      const fill = c.createLinearGradient(0, y1, 0, y2);
      stops.forEach(([position, color]) => fill.addColorStop(position, color));
      return fill;
    }

    function ridge(c, w, h, index, y, amp, color) {
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= 1.02; x += .014) {
        const contour = Math.sin(x * 7.8 + index) * .65 + Math.cos(x * 17 + index * 2) * .24 + Math.sin(x * 30) * .11;
        c.lineTo(x * w, (y + amp * contour) * h);
      }
      c.lineTo(w, h);
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }

    function tree(c, x, y, size, broadleaf, dark, leaf) {
      const w = size * .44;
      c.fillStyle = dark;
      c.fillRect(x - .7, y - size * .45, 1.4, size * .47);
      if (broadleaf) {
        ellipse(c, x, y - size * .68, w, size * .33, leaf);
        ellipse(c, x + w * .4, y - size * .55, w * .75, size * .24, dark);
        ellipse(c, x - w * .33, y - size * .72, w * .56, size * .24, leaf);
        return;
      }
      for (let j = 0; j < 3; j++) {
        const top = y - size + j * size * .19;
        c.fillStyle = j === 0 ? leaf : dark;
        c.beginPath();
        c.moveTo(x, top);
        c.lineTo(x + w * (.5 + .18 * j), top + size * .43);
        c.lineTo(x - w * (.5 + .18 * j), top + size * .43);
        c.closePath();
        c.fill();
      }
    }

    function landscape(c, w, h, side, theme) {
      const surface = h * .465;
      const floor = h * .8;
      c.fillStyle = gradient(c, 0, surface, [[0, theme.sky], [.77, theme.haze]]);
      c.fillRect(0, 0, w, h);
      const sunX = w * (side ? .71 : .34);
      const sunY = h * .23;
      const glow = c.createRadialGradient(sunX, sunY, 1, sunX, sunY, h * .28);
      glow.addColorStop(0, '#fff7ccdd');
      glow.addColorStop(.2, '#fff1bc76');
      glow.addColorStop(1, '#fff1bc00');
      c.fillStyle = glow;
      c.fillRect(0, 0, w, surface);
      ellipse(c, sunX, sunY, h * .035, h * .035, '#fff1c6cc');
      ridge(c, w, h, 2 + side, .275, .062, theme.ridge);
      ridge(c, w, h, 5 + side, .355, .057, '#416d62');
      ridge(c, w, h, 8 + side, .411, .046, theme.shore);

      for (let i = 0; i < 69; i++) {
        const k = i + 101 * side;
        const x = i * w / 68;
        const size = h * (.035 + noise(k + 83) * .096);
        const y = surface - h * (.005 + noise(k + 13) * .035);
        const broadleaf = noise(k + 303) < theme.trees;
        const light = noise(k + 43) > .68;
        tree(c, x, y, size, broadleaf, light ? '#477163' : '#214939', light ? theme.leaf : '#64896c');
      }
      c.fillStyle = gradient(c, surface, floor, [[0, '#387870'], [.17, '#275d56'], [.68, '#143d39'], [1, '#1a3028']]);
      c.fillRect(0, surface, w, h - surface);
      for (let i = 0; i < 40; i++) {
        const k = i + side * 555;
        const y = surface + noise(k) ** 2 * h * .18;
        const x = noise(k + 89) * w;
        c.strokeStyle = i % 4 ? '#b2e3c931' : '#ffe8a75c';
        c.lineWidth = i % 3 ? 1 : 1.5;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + w * (.01 + noise(k + 70) * .12), y);
        c.stroke();
      }

      for (let i = 0; i < 10; i++) {
        const y = floor + i * h * .022;
        c.beginPath();
        c.moveTo(0, h);
        for (let x = 0; x <= 1.04; x += .03) {
          const edge = Math.cos(x * 5 + side) * h * .025 + Math.sin(x * 13 + i * .25) * h * .009;
          c.lineTo(w * x, y + edge);
        }
        c.lineTo(w, h);
        c.closePath();
        c.fillStyle = sediment[(i + 3 + side) % sediment.length];
        c.fill();
      }
      for (let i = 0; i < 180; i++) {
        const k = i + 39 * side;
        c.fillStyle = i % 3 ? '#ead1a224' : '#171d2261';
        c.fillRect(w * noise(k + 117), floor + h * .23 * noise(k), 1.3 + noise(k + 94), .8);
      }
    }

    function drawCore(c, x, top, w, length, side) {
      c.save();
      c.beginPath();
      c.roundRect(x, top, w, length, w * .25);
      c.clip();
      c.fillStyle = '#9b7353';
      c.fillRect(x, top, w, length);
      for (let i = 0; i < 45; i++) {
        const k = i + side * 51;
        const y = top + i * length / 45;
        c.fillStyle = sediment[(i + side * 3) % sediment.length];
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + w, y + noise(k + 8) * 3 - 1.5);
        c.lineTo(x + w, y + length / 45 + 1.5);
        c.lineTo(x, y + length / 45 + 1);
        c.fill();
        c.fillStyle = i % 2 ? '#e0c3957f' : '#34241e8c';
        c.fillRect(x + noise(k) * w, y + 1, 1.3, 1.3);
      }
      const glass = c.createLinearGradient(x, 0, x + w, 0);
      glass.addColorStop(0, '#2a281d80');
      glass.addColorStop(.17, '#fff7d448');
      glass.addColorStop(.42, '#fff7d400');
      glass.addColorStop(.88, '#261e1d25');
      glass.addColorStop(1, '#19282599');
      c.fillStyle = glass;
      c.fillRect(x, top, w, length);
      c.restore();
      c.beginPath();
      c.roundRect(x, top, w, length, w * .25);
      c.strokeStyle = '#f1cf93b8';
      c.lineWidth = 1.4;
      c.stroke();
      c.fillStyle = '#b6e3ca85';
      c.fillRect(x + w / 2 - .5, 0, 1, Math.max(0, top));
    }

    function drawSample(c, x, y, w, side) {
      c.strokeStyle = '#ffe9ae99';
      c.fillStyle = '#ffe8a52e';
      c.lineWidth = 1.4;
      c.beginPath();
      c.roundRect(x - w * .09, y - 5, w * 1.18, 10, 4);
      c.fill();
      c.stroke();
      const direction = side ? 1 : -1;
      const cx = x + w / 2 + direction * (w + height * .082);
      const cy = y - height * .031;
      const r = Math.min(height * .075, width * .061);
      c.beginPath();
      c.moveTo(x + w / 2 + direction * w * .58, y);
      c.lineTo(cx - direction * r, cy);
      c.stroke();
      ellipse(c, cx, cy, r, r, '#112f2cdd');
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.stroke();
      c.save();
      c.translate(cx, cy);
      c.rotate(grainTilt[selectedTaxon]);
      const grain = grainColors[selectedTaxon];
      ellipse(c, 0, 0, r * .57, r * (selectedTaxon === 'artemisia' ? .53 : .41), grain);
      c.strokeStyle = '#523923';
      c.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const angle = i * Math.PI * .4;
        c.beginPath();
        c.arc(Math.cos(angle) * r * .33, Math.sin(angle) * r * .29, r * .06, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
    }

    function paint() {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      let opacity = 0;
      for (let i = 0; i < weights.length; i++) {
        if (weights[i] < .002) continue;
        opacity += weights[i];
        ctx.globalAlpha = weights[i] / opacity;
        ctx.drawImage(cache[i], 0, 0, width, height);
      }
      ctx.globalAlpha = 1;
      for (let side = 0; side < 2; side++) {
        const w = width / 2;
        const start = w * side;
        for (let i = 0; i < 24; i++) {
          const k = i + side * 112;
          const progress = (clock * (.047 + noise(k + 31) * .025) + noise(k)) % 1;
          const x = start + w * (.045 + noise(k + 37) * .9) + Math.sin(progress * 7 + k) * 5;
          const y = height * (.26 + progress * .51);
          const r = 1 + noise(k + 53) * 1.8;
          ellipse(ctx, x, y, r, r * .76, i % 4 ? '#e9edacaa' : '#ffe5a4e8');
        }
        const coreWidth = Math.min(w * .17, 72);
        const x = start + (w - coreWidth) / 2;
        const top = height * lerp(.83, .272, 1 - (1 - lift) ** 2);
        const length = height * .61;
        drawCore(ctx, x, top, coreWidth, length, side);
        if (lift > .6) {
          const y = top + length * (.72 - layer * (.245 - side * .022) + side * .044);
          ctx.globalAlpha = Math.min(1, (lift - .6) / .22);
          drawSample(ctx, x, y, coreWidth, side);
          ctx.globalAlpha = 1;
        }
      }
      ctx.fillStyle = '#edf0ce77';
      ctx.fillRect(Math.round(width / 2), 0, 1, height);
    }

    function tick(now) {
      frame = 0;
      const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (animated) {
        clock += dt;
        lift = Math.min(1, lift + dt * .66);
        layer = lerp(layer, selected, 1 - Math.exp(-dt * 9));
        weights = weights.map((weight, i) => lerp(weight, Number(i === selected), 1 - Math.exp(-dt * 7)));
      }
      paint();
      if (animated) schedule();
    }

    function schedule() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }

    new ResizeObserver(() => {
      width = Math.max(1, canvas.clientWidth);
      height = Math.max(1, canvas.clientHeight);
      ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      themes.forEach((theme, i) => {
        const surface = cache[i];
        surface.width = canvas.width;
        surface.height = canvas.height;
        const c = surface.getContext('2d');
        c.scale(ratio, ratio);
        landscape(c, width / 2, height, 0, theme);
        c.save();
        c.beginPath();
        c.rect(width / 2, 0, width / 2, height);
        c.clip();
        c.translate(width / 2, 0);
        landscape(c, width / 2, height, 1, theme);
        c.restore();
      });
      paint();
      schedule();
    }).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = 0;
      schedule();
    }).observe(canvas);
    document.addEventListener('visibilitychange', () => {
      last = 0;
      schedule();
    });
    return {
      select(index, key) {
        if (!animated && index !== selected) {
          lift = 1;
          layer = index;
          weights = themes.map((_, i) => Number(i === index));
        }
        selected = index;
        selectedTaxon = key;
        schedule();
      },
      motion(value, settle) {
        animated = value;
        if (!value && settle) {
          lift = 1;
          layer = selected;
          weights = themes.map((_, i) => Number(i === selected));
        }
        schedule();
      }
    };
  }
})();
