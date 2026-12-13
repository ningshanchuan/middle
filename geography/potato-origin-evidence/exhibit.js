(() => {
  'use strict';

  const words = (en, zh) => ({ en, zh });
  const el = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const show = (id, pair) => { el(id).textContent = Lab.L(pair); };

  const records = {
    origin: {
      date: words('About 8,000 years ago', '约 8,000 年前'),
      label: words('Andean cultivation', '安第斯山的栽培'),
      title: words('Early cultivation · The Andes', '早期栽培 · 安第斯山区'),
      note: words('Researchers place early potato cultivation in the high Andes, around Lake Titicaca. The shaded area marks the region approximately.', '的喀喀湖位于安第斯高地。研究指出，早期的马铃薯栽培就在湖区一带。图中的阴影标出大致范围。'),
      sites: ['andes']
    },
    cargo: {
      date: words('1567', '1567 年'),
      label: words('Potato shipment', '马铃薯装船'),
      title: words('Shipping record · Gran Canaria to Antwerp', '航运记录 · 大加那利岛至安特卫普'),
      note: words('On 28 November 1567, a ship bound for Antwerp had potatoes aboard at Gran Canaria. The record places potatoes on the island by that date.', '1567 年 11 月 28 日，马铃薯已在大加那利岛装船。目的地是安特卫普。这条记录说明，当时岛上已有马铃薯。'),
      sites: ['canary', 'antwerp']
    },
    market: {
      date: words('1573', '1573 年'),
      label: words('Hospital purchase', '医院采购'),
      title: words('Purchase record · Seville', '采购记录 · 塞维利亚'),
      note: words('A hospital in Seville bought potatoes in 1573. The purchase places the crop in mainland Spain by that year.', '1573 年，塞维利亚的一家医院采购了马铃薯。这条记录表明，到那一年，西班牙本土已有马铃薯。'),
      sites: ['seville']
    },
    print: {
      date: words('1597', '1597 年'),
      label: words('Printed woodcut', '出版植物木刻'),
      title: words('Botanical book · London', '植物图书 · 伦敦'),
      note: words('John Gerard published this potato woodcut in London in 1597. He called the plant “potatoes of Virginia.” Origin research points to the Andes.', '1597 年，约翰·杰拉德在伦敦出版的书里印了这幅木刻。他称这种植物为“弗吉尼亚马铃薯”。起源研究则指向安第斯山区。'),
      sites: ['london']
    }
  };

  const places = {
    andes: { label: words('Andes', '安第斯山'), record: 'origin' },
    canary: { label: words('Gran Canaria', '大加那利岛'), record: 'cargo' },
    antwerp: { label: words('Antwerp', '安特卫普'), record: 'cargo' },
    seville: { label: words('Seville', '塞维利亚'), record: 'market' },
    london: { label: words('London', '伦敦'), record: 'print' },
    europe: { label: words('European records ↗', '欧洲的记录 ↗') }
  };

  const views = {
    ocean: { box: '65 25 148 117', button: words('Zoom to the ports ↗', '放大港口区 ↗') },
    inset: { box: '145 26 58 50', button: words('Back to the Atlantic ↙', '返回大西洋全图 ↙') }
  };
  const modes = {
    spread: {
      key: words('Dashed arrows · Broad movement', '虚线箭头 · 大致传播方向'),
      hint: words('The dashed arrow shows the broad direction of a crop’s spread across the ocean.', '虚线箭头表示作物越过大西洋传播的大致方向。')
    },
    records: {
      key: words('Filled pins · Placed evidence', '实心标记 · 已钉上的证据'),
      hint: words('Pin the cargo record to connect its loading port and intended destination.', '钉上航运记录，就能连起装船港和预定目的港。'),
      linked: words('The solid line links the loading port and intended destination. The ship’s exact course is unknown.', '实线连接装船港和预定目的港。船只的实际航线尚不清楚。')
    }
  };

  const ui = {
    photo: words('Yellow, pink and purple potatoes of different shapes at the International Potato Center.', '国际马铃薯中心陈列着形状各异的金黄色、粉红色和紫色马铃薯。'),
    print: words('A woodcut of a potato plant with tubers drawn at the lower right.', '马铃薯植株木刻，右下角画着几个块茎。'),
    theme: words('Toggle dark mode', '切换深色模式'),
    voice: words('Read-aloud voice', '设置朗读声音'),
    drop: words('Drop over the map, or use “Pin to map.”', '把卡片拖到地图上，也可以按“钉到地图”。'),
    pin: words('Pin to map', '钉到地图'),
    locate: words('Show on map', '在地图上查看'),
    placed: words('Pinned', '已钉到地图'),
    done: words('★ All four clues are on the map.', '★ 四条线索都已钉到地图上。'),
    counts: [
      words('0 of 4 clues pinned', '已钉上 0 条，共 4 条'),
      words('1 of 4 clues pinned', '已钉上 1 条，共 4 条'),
      words('2 of 4 clues pinned', '已钉上 2 条，共 4 条'),
      words('3 of 4 clues pinned', '已钉上 3 条，共 4 条')
    ]
  };

  const traits = {
    shape: words('Compare the round potato near the bottom with the long, curved one on the right.', '对照下方的圆马铃薯和右边细长弯曲的马铃薯。'),
    skin: words('Look at the dark purple and yellow skins next to each other.', '留意挨在一起的两颗马铃薯，一颗深紫，一颗金黄。'),
    eyes: words('Look for a dark dimple in the top left potato. A bud can grow from this eye.', '留意左上角那颗马铃薯表面的深色凹点。这个芽眼里能长出新芽。')
  };

  const plant = {
    tuber: {
      title: words('Tuber · A swollen stem tip', '块茎 · 膨大的茎尖'),
      note: words('A potato tuber stores starch. Each “eye” has buds that can grow into shoots. Those buds are a clue that the tuber is a stem.', '马铃薯的块茎储存淀粉。芽眼里的芽可以长成新枝。有芽是块茎属于茎的一个线索。')
    },
    stolon: {
      title: words('Stolon · A sideways stem', '匍匐茎 · 横向生长的茎'),
      note: words('A stolon grows sideways from the main stem under the soil. Its tip can swell into a tuber.', '匍匐茎从主茎向两侧伸入土中。它的尖端可以膨大，形成块茎。')
    },
    roots: {
      title: words('Roots · Water and mineral uptake', '根 · 吸收水和无机盐'),
      note: words('The roots absorb water and minerals from the soil. Look for thin lines with many branches near the base of the main stem.', '根从土壤中吸收水和无机盐。留意主茎基部附近的细线，它们有许多分支。')
    }
  };

  const drawer = {
    print: {
      stamp: records.print.date,
      kind: words('Illustration', '植物插图'),
      title: words('A woodcut printed in London', '在伦敦出版的植物木刻'),
      observation: words('A woodcut is a picture printed from a carved block of wood. Gerard’s book names the potato after Virginia.', '木刻是用雕刻好的木版印出来的图画。杰拉德在书中用弗吉尼亚给马铃薯命名。'),
      support: words('English readers could see a printed picture of the plant by 1597.', '到 1597 年，英国读者已能在书中看到马铃薯的图画。'),
      limit: words('The picture gives no evidence for the plant’s original home or its first voyage.', '一幅植物图画无法确定作物的原产地，也无法确定它第一次跨洋的时间和路线。'),
      linkText: words('See the woodcut on page 781 ↗', '查看第 781 页的木刻 ↗'),
      url: 'https://archive.org/details/mobot31753000817749/page/781/mode/1up'
    },
    cargo: {
      stamp: words('28 November 1567', '1567 年 11 月 28 日'),
      kind: words('Gran Canaria → Antwerp', '大加那利岛至安特卫普'),
      title: words('A dated shipment', '有明确日期的一次运输'),
      observation: words('The captain listed three barrels containing potatoes, oranges, and unripe lemons. His ship was bound for Antwerp.', '船长记下了三桶货物，内有马铃薯、橙子和未熟的柠檬。船的目的地是安特卫普。'),
      support: words('The cargo entry puts potatoes on Gran Canaria by 28 November 1567.', '货单表明，到 1567 年 11 月 28 日，大加那利岛已有马铃薯。'),
      limit: words('The first Atlantic crossing is still undated. The entry names the intended destination, Antwerp.', '首次横渡大西洋的时间仍不清楚。货单记载的是预定目的港安特卫普。'),
      linkText: words('See the archived cargo entry in Spanish ↗', '查看西班牙语货单档案 ↗'),
      url: 'https://www.gobiernodecanarias.org/cmsgob1/export/sites/cultura/archivo_historico_lp/.content/AHPLP_galerias/PUBLICACIONES_AHPLP_pdf/AHPLP_Colaboraciones/Colaboraciones2.pdf#page=4'
    },
    origin: {
      stamp: words('Central Andes', '安第斯山脉中段'),
      kind: words('Modern research', '现代研究'),
      title: words('How does DNA help explain where potatoes originated?', 'DNA 怎样帮助确定马铃薯的起源？'),
      observation: words('David Spooner’s team compared DNA, the material that carries inherited information. They found close matches between cultivated potatoes and wild relatives in the Andes.', '戴维·斯普纳团队比较了 DNA，也就是携带遗传信息的物质。他们发现，栽培马铃薯和安第斯山区的野生近亲有相近的遗传特征。'),
      support: words('Early growers in the Andean highlands domesticated the potato long before the Atlantic crossings.', '早在马铃薯跨越大西洋之前，安第斯高地的居民就已驯化了这种作物。'),
      limit: words('This evidence gives a region and a time estimate. The exact first field and year remain unknown.', '这些证据给出了大致地区和年代。最早的一块田在哪里、种于哪一年，仍无法确定。'),
      linkText: words('Read the FAO origin summary ↗', '阅读联合国粮农组织的起源综述 ↗'),
      url: 'https://www.fao.org/newsroom/story/the-potatos-travel-through-ages-and-continents/en'
    }
  };

  const quiz = [
    {
      q: words('According to research, where did people first domesticate potatoes?', '研究表明，人们最早在哪儿驯化马铃薯？'),
      options: [words('The high Andes of South America', '南美洲的安第斯高地'), words('The Canary Islands', '加那利群岛'), words('Southern Spain', '西班牙南部'), words('Eastern North America', '北美洲东部')],
      answer: 0,
      explain: words('Indigenous growers in the Andes selected and cultivated wild potatoes thousands of years ago.', '几千年前，安第斯山区的原住民就开始选种和栽培野生马铃薯。')
    },
    {
      q: words('Which feature helps you identify a potato as a swollen stem?', '哪一特征有助于判断马铃薯是膨大的茎？'),
      options: [words('Its eyes can grow into shoots.', '它的芽眼能长出新枝。'), words('It is found in soil.', '它长在土壤里。'), words('Its skin can be brown.', '它的表皮可以是褐色的。'), words('It can be round.', '它的形状可以是圆的。')],
      answer: 0,
      explain: words('The eyes contain buds. A tuber forms where an underground stem called a stolon swells.', '芽眼里有芽。地下匍匐茎的尖端膨大，就会形成块茎。')
    },
    {
      q: words('What does the 1567 shipping record support?', '1567 年的航运记录支持哪种说法？'),
      options: [words('Potatoes went aboard a ship bound for Antwerp.', '一批马铃薯装上了开往安特卫普的船。'), words('The potato was first domesticated on Gran Canaria.', '马铃薯最早在大加那利岛被驯化。'), words('The first Atlantic crossing took place that year.', '马铃薯在这一年首次越过大西洋。'), words('A London book illustrated potatoes that year.', '伦敦在这一年出版了马铃薯插图。')],
      answer: 0,
      explain: words('The entry names the loading port and the intended destination. It places potatoes on Gran Canaria by 28 November 1567.', '货单记下了装船港和预定目的港。到 1567 年 11 月 28 日，岛上已经有马铃薯。')
    },
    {
      q: words('What date does the London woodcut give us directly?', '伦敦出版的木刻能直接告诉我们哪个日期？'),
      options: [words('The year Gerard’s book was printed', '杰拉德的书出版的年份'), words('The year people first grew potatoes', '人类首次种植马铃薯的年份'), words('The year potatoes first crossed the Atlantic', '马铃薯首次越过大西洋的年份'), words('The year potatoes first arrived in London', '马铃薯最早到达伦敦的年份')],
      answer: 0,
      explain: words('The book was printed in 1597. Its publication shows that a potato illustration was available by then.', '这本书出版于 1597 年，说明到那一年已经有印刷的马铃薯图画。')
    },
    {
      q: words('What do the dashed arrows on the Atlantic map represent?', '大西洋地图上的虚线箭头表示什么？'),
      options: [words('The broad direction in which the crop spread', '作物传播的大致方向'), words('A ship’s exact path on a known date', '某艘船在确定日期的精确航迹'), words('The borders of growing regions', '种植区的边界'), words('The speed of the crossing', '越过大西洋的速度')],
      answer: 0,
      explain: words('The curves summarize movement between regions. The pins attach individual clues to places.', '曲线概括地区之间的传播方向。图钉把一条条证据和地点联系起来。')
    },
    {
      q: words('Why might a first surviving record be later than the crop’s arrival?', '为什么现存最早的记录可能晚于作物的实际到达时间？'),
      options: [words('The crop could have arrived before anyone recorded it.', '作物可能先到，之后才有人记下来。'), words('Every shipping record dates the first crossing.', '每条航运记录都在记第一次跨洋。'), words('Plants arrive only when they are pictured.', '只有画出植物，植物才会到达。'), words('A dated record always describes an event from the same day.', '有日期的记录总是在写当天的事。')],
      answer: 0,
      explain: words('An early arrival could go unrecorded. A record of it could also be lost or still undiscovered.', '早期的到达可能没被写下来。相关记录也可能已经遗失，或还没有被找到。')
    },
    {
      q: words('Which trip is an example of the Columbian Exchange?', '哪次传播是哥伦布大交换的一例？'),
      options: [words('Potatoes carried from South America across the Atlantic', '马铃薯从南美洲被带到大西洋彼岸'), words('A potato harvested on an Andean farm 8,000 years ago', '约 8,000 年前在安第斯高地收获马铃薯'), words('A potato root taking up water', '马铃薯的根吸收水分'), words('A botanist comparing two potato plants in one garden', '植物学家在一个花园里比较两株马铃薯')],
      answer: 0,
      explain: words('After 1492, crops traveled across the Atlantic in both directions. The potato traveled east from the Americas.', '1492 年以后，作物在大西洋两岸双向传播。马铃薯是从美洲向东传播的。')
    },
    {
      q: words('Which museum label combines origin and dated evidence carefully?', '哪条展品说明恰当地结合了起源研究和有日期的记录？'),
      options: [words('Studies point to an Andean origin. A Seville purchase shows potatoes there by 1573.', '研究指向安第斯山区。塞维利亚的采购记录表明，那里到 1573 年已有马铃薯。'), words('A Seville purchase proves that people first grew potatoes in Spain.', '塞维利亚的采购记录证明马铃薯最早在西班牙栽培。'), words('The 1597 book proves the potato first grew in Virginia.', '1597 年的书证明马铃薯最早生长在弗吉尼亚。'), words('The potatoes in the modern photo arrived in Europe in 1567.', '现代照片中的这些马铃薯于 1567 年到达欧洲。')],
      answer: 0,
      explain: words('The origin study supports a region. The purchase supports a later place and date.', '起源研究指向早期栽培的地区。采购记录给出传播之后的地点和日期。')
    }
  ];

  Lab.ready(() => {
    const breadcrumb = document.querySelector('.lab-nav .crumb');
    const lesson = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    if (breadcrumb && lesson && !breadcrumb.querySelector('.t')) {
      const current = document.createElement('span');
      const title = document.createElement('span');
      current.className = 't';
      current.setAttribute('aria-current', 'page');
      title.dataset.zh = lesson.zh;
      title.textContent = lesson.en;
      current.append('/ ', title);
      breadcrumb.append(current);
      Lab.translate(breadcrumb);
    }

    const map = el('map-stage');
    const cards = all('[data-record]');
    const pins = all('button[data-site]');
    const pinned = new Set();
    let selected = 'origin';
    let view = 'ocean';
    let layer = 'spread';
    let failedDrop = false;
    let part = 'tuber';
    let source = 'print';
    let trait = 'shape';
    const split = el('specimen-split');
    const status = el('pin-status');

    function renderComparison() {
      const percentage = split.value + '%';
      el('specimen').style.setProperty('--print-width', percentage);
      split.setAttribute('aria-valuetext', Lab.lang === 'zh' ? '木刻占 ' + percentage : percentage + ' woodcut');
      el('split-readout').value = percentage;
    }

    function renderHero() {
      el('hero-photo').alt = Lab.L(ui.photo);
      el('hero-print').alt = Lab.L(ui.print);
      for (const img of all('.historic-print')) img.alt = Lab.L(ui.print);
      for (const img of all('.drawer-photo, .trait-photo img')) img.alt = Lab.L(ui.photo);
      for (const [selector, label] of [['.lab-theme', ui.theme], ['.lab-voice', ui.voice]]) {
        const button = document.querySelector(selector);
        if (button) button.title = Lab.L(label);
        button?.setAttribute('aria-label', Lab.L(label));
      }
      if (lesson) document.title = Lab.L(lesson) + ' · ' + Lab.L(Lab.UI.home);
      renderComparison();
    }

    function renderMap() {
      map.dataset.layer = layer;
      map.dataset.view = view;
      map.dataset.shipment = pinned.has('cargo');
      el('map-art').setAttribute('viewBox', views[view].box);
      el('spread-mode').setAttribute('aria-pressed', layer === 'spread');
      el('record-mode').setAttribute('aria-pressed', layer === 'records');
      show('zoom-map', views[view].button);
      show('map-key', modes[layer].key);
      show('map-note', layer === 'records' && pinned.has('cargo') ? modes.records.linked : modes[layer].hint);

      for (const button of cards) {
        const key = button.dataset.record;
        const record = records[key];
        const placed = pinned.has(key);
        const mark = placed ? '✓' : '';
        const name = [record.date, record.label, placed ? ui.placed : null].filter(Boolean).map(Lab.L).join(' · ');
        button.setAttribute('aria-pressed', selected === key);
        button.setAttribute('aria-label', name);
        button.innerHTML = `<span class="record-text"><strong>${Lab.L(record.date)}</strong><small>${Lab.L(record.label)}</small></span><span class="drag-mark" aria-hidden="true"><span class="grip"></span>${mark}</span>`;
      }

      for (const button of pins) {
        const site = places[button.dataset.site];
        if (site.record) {
          const placed = pinned.has(site.record);
          button.dataset.pinned = placed;
          button.setAttribute('aria-pressed', selected === site.record);
          button.innerHTML = `<span class="pin-signal" aria-hidden="true">${placed ? '●' : '○'}</span><span>${Lab.L(site.label)}</span>`;
        } else {
          button.textContent = Lab.L(site.label);
        }
      }

      for (const dot of all('[data-plot]')) {
        const site = dot.dataset.plot;
        const key = places[site].record;
        const isVisible = view === 'inset' ? site !== 'andes' : site === 'andes' || site === 'canary' || site === 'antwerp';
        dot.toggleAttribute('hidden', !isVisible);
        dot.dataset.pinned = pinned.has(key);
        dot.dataset.active = selected === key;
      }
      show('pin-record', pinned.has(selected) ? ui.locate : ui.pin);
      el('reset-map').disabled = !failedDrop && !pinned.size && selected === 'origin' && view === 'ocean' && layer === 'spread';
      const message = Lab.L(failedDrop ? ui.drop : ui.counts[pinned.size] || ui.done);
      if (status.textContent !== message) status.textContent = message;
      show('map-reading-title', records[selected].title);
      show('map-reading-body', records[selected].note);
    }

    function pin(key) {
      selected = key;
      pinned.add(key);
      failedDrop = false;
      view = key === 'origin' ? 'ocean' : 'inset';
      layer = 'records';
      renderMap();
    }

    function renderPlant() {
      el('plant-stage').dataset.part = part;
      for (const button of all('button[data-part]')) button.setAttribute('aria-pressed', button.dataset.part === part);
      show('plant-reading-title', plant[part].title);
      show('plant-reading', plant[part].note);
    }

    function renderDrawer() {
      const item = drawer[source];
      el('drawer-sheet').dataset.source = source;
      for (const button of all('button[data-source]')) button.setAttribute('aria-pressed', button.dataset.source === source);
      show('source-stamp', item.stamp);
      show('source-kind', item.kind);
      show('source-title', item.title);
      show('source-observation', item.observation);
      show('source-support', item.support);
      show('source-limit', item.limit);
      show('source-link', item.linkText);
      el('source-link').href = item.url;
    }

    function renderTrait() {
      el('trait-exhibit').dataset.trait = trait;
      for (const button of all('button[data-trait]')) button.setAttribute('aria-pressed', button.dataset.trait === trait);
      show('trait-description', traits[trait]);
    }

    split.oninput = renderComparison;
    el('spread-mode').onclick = () => { layer = 'spread'; renderMap(); };
    el('record-mode').onclick = () => { layer = 'records'; renderMap(); };
    el('zoom-map').onclick = () => { view = view === 'ocean' ? 'inset' : 'ocean'; renderMap(); };
    el('pin-record').onclick = () => {
      const alreadyPinned = pinned.has(selected);
      pin(selected);
      if (alreadyPinned) {
        map.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        pins.find(button => button.getClientRects().length && button.dataset.site === records[selected].sites[0])?.focus({ preventScroll: true });
      }
    };
    el('reset-map').onclick = () => {
      pinned.clear();
      selected = 'origin';
      view = 'ocean';
      layer = 'spread';
      failedDrop = false;
      renderMap();
      cards[0].focus();
    };

    for (const button of pins) button.onclick = () => {
      const { record } = places[button.dataset.site];
      if (record) selected = record;
      else view = 'inset';
      renderMap();
      if (!record) el('zoom-map').focus();
    };

    for (const button of all('button[data-part]')) button.onclick = () => {
      part = button.dataset.part;
      renderPlant();
    };
    for (const button of all('button[data-source]')) button.onclick = () => {
      source = button.dataset.source;
      renderDrawer();
    };
    for (const button of all('button[data-trait]')) button.onclick = () => {
      trait = button.dataset.trait;
      renderTrait();
    };

    let drag = null;
    let ignoreClick = false;
    const overMap = event => {
      const rect = map.getBoundingClientRect();
      return event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;
    };

    for (const button of cards) {
      button.addEventListener('click', () => {
        if (ignoreClick) return;
        selected = button.dataset.record;
        failedDrop = false;
        renderMap();
      });
      button.addEventListener('pointerdown', event => {
        if (event.button !== 0 || !event.isPrimary || drag) return;
        if (event.pointerType === 'touch' && !event.target.closest('.drag-mark')) return;
        button.setPointerCapture(event.pointerId);
        drag = { pointer: event.pointerId, button, startX: event.clientX, startY: event.clientY, ghost: null };
      });
    }

    window.addEventListener('pointermove', event => {
      if (!drag || drag.pointer !== event.pointerId) return;
      if (!drag.ghost) {
        if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 8) return;
        drag.ghost = document.createElement('div');
        drag.ghost.className = 'card-in-flight';
        drag.ghost.setAttribute('aria-hidden', 'true');
        drag.ghost.textContent = Lab.L(records[drag.button.dataset.record].label);
        document.body.append(drag.ghost);
      }
      const x = Math.min(event.clientX + 12, window.innerWidth - drag.ghost.offsetWidth - 8);
      const y = Math.min(event.clientY + 10, window.innerHeight - drag.ghost.offsetHeight - 8);
      drag.ghost.style.transform = `translate(${x}px,${y}px)`;
      map.dataset.drop = overMap(event);
    });

    function finishDrag(event, drop) {
      if (!drag || (event.pointerId != null && event.pointerId !== drag.pointer)) return;
      if (drag.ghost) {
        drag.ghost.remove();
        delete map.dataset.drop;
        ignoreClick = true;
        setTimeout(() => { ignoreClick = false; }, 0);
        if (drop && overMap(event)) {
          pin(drag.button.dataset.record);
        } else if (drop) {
          selected = drag.button.dataset.record;
          failedDrop = true;
          renderMap();
        }
      }
      drag = null;
    }
    window.addEventListener('pointerup', event => finishDrag(event, true));
    window.addEventListener('pointercancel', event => finishDrag(event, false));
    window.addEventListener('lostpointercapture', event => finishDrag(event, false));
    window.addEventListener('blur', event => finishDrag(event, false));
    window.addEventListener('keydown', event => { if (event.key === 'Escape') finishDrag(event, false); });
    const animated = [map, el('plant-stage')];
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      }, { threshold: 0.15 });
      for (const stage of animated) observer.observe(stage);
    } else {
      for (const stage of animated) stage.classList.add('in-view');
    }

    Lab.onLang(() => {
      renderHero();
      renderMap();
      renderPlant();
      renderDrawer();
      renderTrait();
    });

    const quizHost = el('potato-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    const question = quizHost.querySelector('.qtext');
    const explanation = quizHost.querySelector('.explain');
    const feedback = quizHost.querySelector('.feedback');
    question.tabIndex = -1;
    explanation.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) explanation.focus({ preventScroll: true });
      if (event.target.closest('.qnext')) question.focus();
    });

    const readRows = pairs => pairs.flatMap(pair => [['en', pair.en], ['zh', pair.zh]]
      .filter(([, content]) => content)
      .map(([lang, content]) => [content, lang]));

    const quizRows = readRows(quiz.flatMap(item => [item.q, ...item.options, item.explain]));
    Lab.registerPool(quizRows);
    const fill = (pair, values) => Object.fromEntries(Object.entries(pair)
      .map(([lang, content]) => [lang, content.replace(/\{(\w+)\}/g, (_, key) => values[key])]));
    const quizUI = Lab.UI;
    Lab.registerPool(readRows([
      quizUI.right,
      quizUI.nextQ,
      quizUI.again,
      ...quiz.map(item => {
        const answer = item.options[item.answer];
        return words(quizUI.wrong.en + answer.en, quizUI.wrong.zh + answer.zh);
      }),
      ...Array.from({ length: quiz.length + 1 }, (_, score) =>
        fill(quizUI.done, { s: score, t: quiz.length })),
      ...quiz.map((_, index) =>
        fill(quizUI.q, { n: index + 1, t: quiz.length }))
    ]));

    const bilingualValues = object => Object.values(object).filter(value => value?.en && value?.zh);
    const staticPairs = () => all('.potato-hero [data-zh], .potato-hero [data-zh-html], .potato-section [data-zh], .potato-section [data-zh-html]')
      .map(node => node.dataset.zhHtml
        ? words(node.dataset.enHtml.replace(/<[^>]*>/g, ''), node.dataset.zhHtml.replace(/<[^>]*>/g, ''))
        : words(node.dataset.en ?? node.textContent, node.dataset.zh));
    Lab.readAll(() => readRows([
      ...staticPairs(),
      ...bilingualValues(ui), ...ui.counts,
      ...Object.values(records).flatMap(bilingualValues),
      ...Object.values(places).flatMap(bilingualValues),
      ...Object.values(modes).flatMap(bilingualValues),
      ...Object.values(views).flatMap(bilingualValues),
      ...Object.values(traits),
      ...Object.values(plant).flatMap(bilingualValues),
      ...Object.values(drawer).flatMap(bilingualValues)
    ]));
    Lab.readAll(() => Lab.blockTexts());
  });
})();
