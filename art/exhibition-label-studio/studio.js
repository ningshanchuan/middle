(() => {
  'use strict';
  const $ = Lab.$;
  const L = Lab.L;
  const pair = (en, zh) => ({ en, zh });
  const asset = 'exhibition-label-studio/';
  const objects = {
    qing: {
      met: 52898, number: '24.80.255a, b',
      room: pair('Qing China', '中国清代'),
      name: pair('Bamboo-shaped teapot', '竹节形茶壶'),
      title: pair('Teapot in the shape of bamboo stalks', '竹节形茶壶'),
      date: pair('18th century · Qing dynasty, China', '18世纪 · 中国清代'),
      material: pair('Jingdezhen porcelain with painted enamels', '景德镇彩绘瓷器'),
      full: pair('Jingdezhen porcelain with colored enamels painted on the unglazed body', '景德镇瓷器，以多色彩料在素胎上绘饰'),
      size: pair('11.3 cm high · 14.6 cm wide · 8.3 cm deep', '高11.3厘米 · 宽14.6厘米 · 深8.3厘米'),
      spotlight: { detail: 0, text: pair('Follow the rings around the bundled bamboo stalks.', '沿着壶身找找横纹，就像一束带节的竹竿。') },
      alt: pair('Green teapot shaped like bamboo stalks, with pale blossoms and a curved handle', '绿色竹节形茶壶，壶身绘浅色花朵，带弧形把手'),
      pixels: [1200, 800], frame: '85 38 975 700',
      shape: 'M214 365Q218 269 303 247Q336 234 375 265L380 239Q409 223 511 217Q519 173 550 148Q565 141 575 155L566 162Q593 154 605 149Q624 150 606 167L638 166Q656 168 654 181Q645 189 657 199L660 216Q747 220 787 234L789 371Q814 375 820 330L824 281Q835 225 865 222L914 222Q890 243 883 280Q875 327 880 343L861 380L871 412Q834 446 783 460L782 683Q769 727 720 715Q654 730 613 719Q557 741 491 718Q421 720 386 681L383 586Q363 606 360 590Q345 535 321 510Q245 461 222 410Q212 389 214 365Z M260 361Q266 315 312 303Q337 299 342 321L338 348Q343 365 380 359L382 515Q361 484 324 460Q257 415 260 361Z M551 224Q550 186 583 186Q602 183 608 205Q618 215 625 193L632 218Z',
      details: [
        { at: [47, 36], title: pair('Rings around the bamboo columns', '竹节上的一圈圈横纹'),
          draft: pair('Trace the rings around the tall green columns. They make the sides look like bundled bamboo.', '沿着绿色的圆柱找找横纹。壶身像一束竹竿。'),
          short: pair('Rings around the green columns make the pot look like bundled bamboo.', '竖条上的一圈圈横纹，让壶身像束在一起的竹子。') },
        { at: [61, 58], title: pair('Pale blossoms on green', '绿底上的浅色花朵'),
          draft: pair('Find the pale blossoms painted on the green sides. The branch runs across several bamboo-shaped columns.', '找一找绿底上的浅色花朵。一根枝条横跨好几节竹形竖条。'),
          short: pair('Pale blossoms on a branch stretch across the green sides.', '带着浅色花朵的枝条横过绿色壶身。') }
      ]
    },
    edo: {
      met: 47596, number: '93.3.413a, b',
      room: pair('Edo Japan', '日本江户时代'),
      name: pair('Kyoto-ware teapot', '京都烧茶壶'),
      title: pair('Teapot', '茶壶'),
      date: pair('1800 · Edo period, Japan', '1800年 · 日本江户时代'),
      material: pair('Kyoto-ware porcelain', '京都烧瓷器'),
      full: pair('White porcelain with blue decoration beneath the glaze (Kyoto ware)', '京都烧白瓷，釉下饰蓝色纹样'),
      size: pair('5.7 cm high · 10.2 cm diameter', '高5.7厘米 · 直径10.2厘米'),
      spotlight: { detail: 0, text: pair('Trace the spout as it flares out beside the lid.', '沿着壶盖旁的壶嘴边缘看，它向外张开。') },
      alt: pair('Black-and-white photo of a low teapot with a broad spout and dark patterns', '茶壶黑白照。壶身低矮，壶嘴宽阔，表面有深色纹样'),
      pixels: [1200, 856], frame: '34 115 1132 670',
      shape: 'M95 289Q153 257 264 269L450 285L514 286Q555 267 574 272L605 275L596 249Q630 238 669 243L662 285L832 319Q886 250 925 237Q989 218 1026 235Q1081 264 1095 347Q1111 456 1031 542L1009 559Q1045 578 1019 603L987 615L982 660Q966 730 828 757Q748 777 533 769Q472 770 420 737Q307 669 249 594Q225 571 232 538L116 331Q101 317 95 289Z M858 340Q889 299 931 285Q1002 259 1035 309Q1068 376 1039 456L996 523Q972 450 926 410Q895 382 854 376Z',
      details: [
        { at: [23, 36], title: pair('A broad, open spout', '宽而敞开的壶嘴'),
          draft: pair('Follow the rim of the wide spout. Its opening flares out to the left of the flat lid.', '沿着宽壶嘴的边缘看。扁平壶盖的左侧，壶嘴向外张开。'),
          short: pair('The broad spout flares out beside the flat lid.', '扁平壶盖旁，宽大的壶嘴向外张开。') },
        { at: [59, 60], title: pair('Dark curls around the body', '壶身上的深色卷纹'),
          draft: pair('Find the dark curls around the white body. The photo is black-and-white. The museum record says the design is blue.', '找找白色壶身上的深色卷纹。照片是黑白的。馆藏记录注明，纹样原本是蓝色。'),
          short: pair('Dark curls follow the white body. The museum records their color as blue.', '深色卷纹环绕白色壶身。馆藏记录注明，纹样是蓝色。') }
      ]
    },
    staffordshire: {
      met: 197522, number: '34.165.51a, b',
      room: pair('Staffordshire', '英国斯塔福德郡'),
      name: pair('Staffordshire teapot', '斯塔福德郡茶壶'),
      title: pair('Teapot', '茶壶'),
      date: pair('About 1745 · Staffordshire, England', '约1745年 · 英国斯塔福德郡'),
      material: pair('Salt-glazed stoneware', '盐釉炻器'),
      full: pair('Salt-glazed stoneware', '盐釉炻器'),
      size: pair('12.4 × 13.7 cm overall', '整体尺寸12.4 × 13.7厘米'),
      spotlight: { detail: 1, text: pair('Find the little shell rising from the flat side.', '在平平的壶面上找一找凸起的贝壳纹。') },
      alt: pair('Cream-colored teapot with a square body and raised shells on its sides', '浅奶油色茶壶，壶身方正，两侧有凸起的贝壳纹'),
      pixels: [1200, 1200], frame: '103 199 986 831',
      shape: 'M508 270Q515 263 532 283Q549 297 566 288Q579 295 580 327Q618 340 656 365L690 387Q756 405 767 449Q774 475 751 478L750 523Q778 544 810 524Q836 478 857 468Q860 446 875 455L880 465Q953 472 985 523Q1044 609 943 672L873 707Q846 729 866 737Q890 712 917 719Q949 726 928 748Q905 761 881 769Q858 806 835 783L826 866Q817 901 739 931Q813 930 824 950Q854 965 829 979L628 1019Q479 1027 346 997Q325 989 354 973Q353 957 374 952L427 939Q424 927 401 925Q364 922 352 891Q296 862 273 817Q213 755 211 697Q204 624 217 576Q204 536 181 505Q176 490 234 495Q254 493 259 515Q268 548 280 564Q287 586 286 619L315 675Q330 684 335 655L338 577Q343 548 364 541L425 521L424 479Q401 474 411 449Q425 406 460 394L517 382Q508 353 508 323Z M842 621Q854 554 888 520Q926 492 950 529Q981 577 962 611Q938 638 883 659L847 680Q834 682 842 621Z',
      details: [
        { at: [51, 47], title: pair('Flat panels meeting at a corner', '在转角相接的平面'),
          draft: pair('Trace the upright corner where two flat panels meet. The pot’s body is shaped like a box.', '沿着两个平面相接的竖直棱线看。壶身像一个方盒子。'),
          short: pair('Flat panels meet at an upright corner, like the sides of a box.', '两个平面在竖直棱线处相接，像个方盒子。') },
        { at: [62, 62], title: pair('Shells raised above the sides', '壶身上凸起的贝壳纹'),
          draft: pair('Look for the shells in the middle of the panels. Their ridges rise above the surface and catch the light.', '在壶面中央找一找贝壳纹。凸起的棱线在光下更清楚。'),
          short: pair('Raised shell ridges catch the light in the middle of each visible panel.', '可见的两面中央，贝壳纹凸起的棱线映着光。') }
      ]
    }
  };
  const themes = {
    shapes: {
      title: pair('One job, many shapes', '同是茶壶，形状各异'),
      route: pair('Start with a clear outline. Put a contrasting shape next. End by drawing attention to a different part of a pot.', '用轮廓鲜明的一件开场，再摆一件形状反差大的，最后请观众看看壶的另一个部位。'),
      hint: pair('Look for an edge, a curve, or an opening.', '留意边缘、弧线或开口。')
    },
    surfaces: {
      title: pair('Marks on the surface', '壶面上的纹样'),
      route: pair('Begin with a pattern you spot at once. Compare a second pattern. Finish with a texture that catches light.', '先看一眼就能认出的纹样，再比较另一种纹样，最后留意光照下凸起的纹路。'),
      hint: pair('Follow a pattern across the surface, or find a raised mark.', '沿着壶面追踪纹样，也可以找一找凸起的纹路。')
    }
  };
  const roles = [pair('Opening', '开场'), pair('Comparison', '比较'), pair('Closer look', '细看')];
  const layers = {
    identity: { title: pair('Object facts', '展品信息'), note: pair('A collection record lists facts such as date, place, and material. Facts that identify the object are called metadata.', '馆藏记录列出年代、地点和材质等信息。这些用来识别展品的资料也叫元数据。') },
    evidence: { title: pair('Visible detail', '可见细节'), note: pair('A visitor can trace the same curve in the photo. A detail the eye can check is visual evidence.', '观众可以在照片里找到同一条弧线。能亲眼核对的细节，就是视觉证据。') },
    idea: { title: pair('Theme link', '呼应主题'), note: pair('This line points out that the spout for pouring is shaped like a camel’s head and neck. That detail fits an exhibition about playful teapot shapes.', '这句话指出，倒茶用的壶嘴做成了骆驼头和脖子的形状。展览如果介绍茶壶的有趣造型，可以用这个细节。') }
  };
  const lotus = {
    body: { title: pair('Body and spout', '壶身和壶嘴'), note: pair('Picture a thick section of lotus root. Its tapered end forms a pointed spout.', '想象一截粗粗的莲藕。一端逐渐收尖，成了壶嘴。') },
    handle: { title: pair('Handle', '把手'), note: pair('Stems and curled leaves form the handle at the other end.', '另一端，茎和卷起的叶子组成壶把。') },
    lid: { title: pair('Lid', '壶盖'), note: pair('The lid sits on top. The little snail on it doubles as the knob.', '小盖子在壶身上方。盖上的蜗牛还是提钮。') }
  };
  const controls = {
    views: { visitor: pair('Visitor', '观众视图'), collection: pair('Collection', '馆藏视图') },
    sizes: { standard: pair('Standard type', '常规字号'), large: pair('Larger type', '放大字号') }
  };
  const copy = {
    photo: pair('Photo from The Metropolitan Museum of Art (public domain).', '照片由大都会艺术博物馆提供（公有领域）。'),
    blank: pair('Add a visible detail to finish this label.', '加入一个可见细节，补全这块展签。'),
    emptyDraft: pair('Add one line that helps a visitor look.', '写下一句能引导观众观察的话。'),
    start: pair('A visitor may pause for one sentence. Give them one place to look.', '观众可能只来得及读一句话。给他们指一个值得看的地方。'),
    collection: pair('Use these facts for the label’s name, date, and material. The visitor view adds a detail to look for.', '从这里核对展品名称、年代和材质。再到观众视图补上一个可观察的细节。'),
    added: pair('Try connecting this detail to the theme in a short sentence.', '试着用一句简短的话把这个细节和主题联系起来。'),
    placed: pair('Detail added to the visitor label.', '细节已加入观众展签。'),
    routeChanged: pair('Route updated. The gallery cases moved too.', '参观路线已更新。展柜也按新顺序排列。'),
    large: pair('The same words take up more room at a larger size. Shorten the caption to leave it space.', '字号放大后，同样的文字占用更多空间。把文案写短些，就能留出更多空白。'),
    standard: pair('Read from the same spot in both sizes. Look for an easy first line.', '在同一距离比较两种字号，看看第一行是否好读。'),
    shorter: pair('The shorter sample keeps the visible detail and leaves more room on the label.', '精简后的示范句保留了可见细节，也为展签省出了空间。'),
    restored: pair('The sample caption is back on the label.', '展签已恢复为示范文案。'),
    undone: pair('Your earlier wording is back on the label.', '展签已恢复为替换前的文案。'),
    revised: pair('Read your new line, then look back at the object to check the detail.', '读一遍改过的句子，再回头看看展品，核对其中的细节。'),
    planned: [pair('Give each of the three pots a detail to look for.', '给三把茶壶各写一个可供观察的细节。'),
      pair('One label has a detail. Keep each of the next two labels distinct.', '一块展签已有细节。让后面两块展签各写各的特点。'),
      pair('Two labels have details. Add one to the last pot.', '两块展签已有细节。再为最后一件补上一个。'),
      pair('All three labels have details. Revise one for a passing visitor.', '三块展签都有细节了。为匆匆经过的观众精简其中一块。')],
    done: pair('The exhibition is ready to walk through.', '展览布置好了，沿路线走一遍吧。'),
    previous: pair('Move earlier', '往前移'), next: pair('Move later', '往后移'),
    themeGroup: pair('Exhibition theme', '展览主题'), viewGroup: pair('Label view', '展签视图'),
    sizeGroup: pair('Label type size', '展签字号'), evidenceGroup: pair('Visible details', '可见细节'),
    layerGroup: pair('Parts of an exhibition label', '展签的组成'),
    lotusGroup: pair('Parts of the lotus-root teapot', '藕形壶的细节')
  };
  const state = {
    order: ['qing', 'staffordshire', 'edo'], focus: 'qing', theme: 'shapes',
    view: 'visitor', size: 'standard', layer: 'evidence', lotus: 'lid', editorOpen: false,
    labels: Object.fromEntries(Object.keys(objects).map(id => [id, { detail: null, edits: {}, beforeSample: {} }])),
    placed: false,
    feedback: 'start'
  };
  const caseHost = $('#cases');
  const routeHost = $('#route');
  const detailHost = $('#evidence');
  const photo = $('#objectImg');
  const paper = $('#paper');
  const wall = $('#wall');
  const draft = $('#draft');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const metURL = object => 'https://www.metmuseum.org/art/collection/search/' + object.met;
  const current = () => state.labels[state.focus];
  const displayMeta = (object, lang) => object.date[lang] + ' · ' + object.material[lang];
  const draftKey = () => current().detail + '/' + Lab.lang;
  const caption = () => {
    const label = current();
    if (label.detail === null) return L(copy.blank);
    return label.edits[draftKey()]?.trim() ?? L(objects[state.focus].details[label.detail].draft);
  };
  const put = (selector, value) => { $(selector).textContent = typeof value === 'string' ? value : L(value); };
  const pressed = (button, active) => button.setAttribute('aria-pressed', String(active));

  function renderChoices(host, group, items, selected, choose) {
    host.setAttribute('aria-label', L(group));
    if (!host.children.length) {
      for (const key of Object.keys(items)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.choice = key;
        button.addEventListener('click', () => choose(key));
        host.append(button);
      }
    }
    for (const button of host.children) {
      button.textContent = L(items[button.dataset.choice]);
      pressed(button, button.dataset.choice === selected);
    }
  }

  function renderSwitches() {
    renderChoices($('#themes'), copy.themeGroup, Object.fromEntries(Object.entries(themes).map(([id, theme]) => [id, theme.title])), state.theme, key => {
      state.theme = key;
      state.feedback = current().detail === null ? 'start' : 'added';
      renderSwitches();
      renderRouteNote();
      renderLabel();
    });
    renderChoices($('#views'), copy.viewGroup, controls.views, state.view, key => {
      Lab.stopSpeech();
      state.view = key;
      renderSwitches();
      renderLabel();
    });
    renderChoices($('#sizes'), copy.sizeGroup, controls.sizes, state.size, key => {
      state.size = key;
      state.feedback = key;
      renderSwitches();
      renderLabel();
    });
    renderChoices($('#layers'), copy.layerGroup, Object.fromEntries(Object.entries(layers).map(([id, layer]) => [id, layer.title])), state.layer, key => {
      state.layer = key;
      renderSwitches();
      renderLayer();
    });
    renderChoices($('#lotusParts'), copy.lotusGroup, Object.fromEntries(Object.entries(lotus).map(([id, part]) => [id, part.title])), state.lotus, key => {
      state.lotus = key;
      renderSwitches();
      renderLotus();
    });
  }

  function renderLayer() {
    for (const line of document.querySelectorAll('.ex-example-label [data-layer]')) {
      line.classList.toggle('ex-highlight', line.dataset.layer === state.layer);
    }
    $('#camelPhoto').dataset.layer = state.layer;
    put('#layerNote', layers[state.layer].note);
    $('#exampleImg').alt = Lab.lang === 'zh' ? $('#exampleImg').dataset.altZh : 'A teapot with a spout shaped like a camel’s head and neck';
  }

  function renderLotus() {
    $('#lotusDiagram').dataset.part = state.lotus;
    put('#lotusDetail', lotus[state.lotus].note);
  }

  function renderSpotlight(id) {
    const object = objects[id];
    const [x, y] = object.details[object.spotlight.detail].at;
    const image = $('#spotlightImg');
    const nextSrc = asset + id + '.jpg';
    if (image.getAttribute('src') !== nextSrc) image.src = nextSrc;
    [image.width, image.height] = object.pixels;
    image.style.setProperty('--lens-x', x + '%');
    image.style.setProperty('--lens-y', y + '%');
    put('#spotlightName', object.name);
    put('#spotlightLine', object.spotlight.text);
  }

  function renderRouteNote() {
    put('#routeNote', themes[state.theme].route);
  }

  function renderCases() {
    caseHost.innerHTML = state.order.map(id => {
      const object = objects[id];
      const [width, height] = object.pixels;
      return `<button type="button" class="ex-case" data-id="${id}">
        <span class="ex-lamp" aria-hidden="true"></span>
        <svg class="ex-silhouette" viewBox="${object.frame}" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
          <defs><clipPath id="cut-${id}"><path clip-rule="evenodd" d="${object.shape}"></path></clipPath></defs>
          <image href="${asset}${id}.jpg" width="${width}" height="${height}" clip-path="url(#cut-${id})"></image>
        </svg>
        <span class="ex-pedestal" aria-hidden="true"></span>
        <span class="ex-case-name">${L(object.room)}</span>
      </button>`;
    }).join('');
  }

  function renderRoute() {
    routeHost.innerHTML = state.order.map((id, i) => `<li class="ex-stop" data-id="${id}" draggable="true">
      <button type="button" class="ex-earlier" data-move="-1" aria-disabled="${i === 0}"><span aria-hidden="true">←</span></button>
      <button type="button" class="ex-pick">
        <img src="${asset}${id}.jpg" alt="" loading="lazy" decoding="async">
        <small>${L(roles[i])}</small><span>${L(objects[id].room)}</span>
      </button>
      <button type="button" class="ex-later" data-move="1" aria-disabled="${i === state.order.length - 1}"><span aria-hidden="true">→</span></button>
    </li>`).join('');
    for (const stop of routeHost.children) {
      const room = L(objects[stop.dataset.id].room);
      stop.children[0].setAttribute('aria-label', L(copy.previous) + ' · ' + room);
      stop.children[2].setAttribute('aria-label', L(copy.next) + ' · ' + room);
    }
    renderFocus();
  }

  function renderFocus() {
    for (const button of caseHost.children) pressed(button, button.dataset.id === state.focus);
    for (const stop of routeHost.children) {
      const active = stop.dataset.id === state.focus;
      stop.toggleAttribute('data-active', active);
      pressed(stop.querySelector('.ex-pick'), active);
    }
  }

  function renderObject() {
    const object = objects[state.focus];
    const src = asset + state.focus + '.jpg';
    if (photo.getAttribute('src') !== src) {
      [photo.width, photo.height] = object.pixels;
      photo.src = src;
    }
    photo.alt = L(object.alt);
    put('#photoCaption', copy.photo);
    $('#photoCredit').href = metURL(object);
    $('#recordLink').href = metURL(object);
    put('#recordName', object.title);
    put('#recordDate', object.date);
    put('#recordMaterial', object.full);
    put('#recordSize', object.size);
    put('#recordID', object.number);
    $('#wareNote').hidden = state.focus !== 'staffordshire';
    const hotspots = $('#hotspots');
    hotspots.innerHTML = '';
    detailHost.innerHTML = '';
    detailHost.setAttribute('aria-label', L(copy.evidenceGroup));
    object.details.forEach((detail, i) => {
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'ex-hotspot';
      pin.style.left = detail.at[0] + '%';
      pin.style.top = detail.at[1] + '%';
      pin.textContent = i + 1;
      pin.setAttribute('aria-label', L(detail.title));
      pin.addEventListener('click', () => addDetail(i));
      hotspots.append(pin);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'ex-detail';
      card.draggable = true;
      card.dataset.detail = i;
      card.innerHTML = `<b aria-hidden="true">${i + 1}</b><span></span>`;
      card.lastElementChild.textContent = L(detail.title);
      card.addEventListener('click', () => addDetail(i));
      detailHost.append(card);
    });
  }

  function renderCaption() {
    const text = caption();
    const display = text || L(copy.emptyDraft);
    if ($('#labelCaption').textContent !== display) put('#labelCaption', display);
    const detail = objects[state.focus].details[current().detail];
    $('#labelCaption').toggleAttribute('data-noread', Boolean(detail && ![L(detail.draft), L(detail.short), ''].includes(text)));
    paper.classList.toggle('ex-unplaced', current().detail === null || !text);
    $('#listen').disabled = current().detail === null || !text;
  }

  function renderLabel() {
    const object = objects[state.focus];
    const detail = current().detail;
    const visitor = state.view === 'visitor';
    const showEditor = visitor && detail !== null && state.editorOpen;
    wall.hidden = !visitor;
    $('#visitorControls').hidden = !visitor;
    $('#record').hidden = visitor;
    paper.classList.toggle('ex-large', state.size === 'large');
    put('#hint', themes[state.theme].hint);
    put('#labelPosition', L(themes[state.theme].title) + ' · ' + L(roles[state.order.indexOf(state.focus)]));
    put('#labelName', object.name);
    put('#labelMeta', displayMeta(object, Lab.lang));
    renderCaption();
    $('#edit').disabled = detail === null;
    $('#edit').setAttribute('aria-expanded', String(showEditor));
    $('#editor').hidden = !showEditor;
    if (showEditor) draft.value = current().edits[draftKey()] ?? caption();
    $('#undoSample').hidden = !Object.hasOwn(current().beforeSample, draftKey());
    for (const host of [$('#hotspots'), detailHost]) {
      Array.from(host.children).forEach((button, i) => pressed(button, i === detail));
    }
    renderFeedback();
    renderProgress();
    const placement = state.placed ? L(copy.placed) : '';
    if ($('#placement').textContent !== placement) put('#placement', placement);
    $('#labelJump').hidden = !state.placed || !visitor;
  }

  function renderFeedback() {
    const message = L(copy[state.view === 'visitor' ? state.feedback : 'collection']);
    if ($('#feedback').textContent !== message) put('#feedback', message);
  }

  function renderProgress() {
    const labels = Object.values(state.labels);
    const count = labels.filter(label => label.detail !== null &&
      (label.edits[label.detail + '/' + Lab.lang]?.trim() ?? true)).length;
    const revised = Object.entries(state.labels).some(([id, label]) => label.detail !== null &&
      ['en', 'zh'].some(lang => {
        const edit = label.edits[label.detail + '/' + lang]?.trim();
        return edit && edit !== objects[id].details[label.detail].draft[lang];
      }));
    const finished = count === 3 && revised;
    const message = L(finished ? copy.done : copy.planned[count]);
    const progress = $('#progress');
    progress.toggleAttribute('data-finished', finished);
    if (progress.textContent !== message) put('#progress', message);
  }

  function focusCase(id) {
    stopSweep();
    if (id === state.focus) return;
    Lab.stopSpeech();
    state.focus = id;
    state.editorOpen = false;
    state.feedback = 'start';
    state.placed = false;
    renderFocus();
    renderObject();
    renderLabel();
    renderSpotlight(id);
  }

  function moveCase(id, target, focusSelector) {
    const index = state.order.indexOf(id);
    if (index < 0 || target < 0 || target >= state.order.length || index === target) return;
    stopSweep();
    const before = new Map(Array.from(caseHost.children, button => [button.dataset.id, button.getBoundingClientRect()]));
    state.order.splice(index, 1);
    state.order.splice(target, 0, id);
    renderCases();
    renderRoute();
    renderLabel();
    put('#routeStatus', copy.routeChanged);
    if (!still.matches) {
      for (const button of caseHost.children) {
        const dx = before.get(button.dataset.id).left - button.getBoundingClientRect().left;
        if (dx) button.animate([{ transform: `translateX(${dx}px)` }, { transform: 'translateX(0)' }], { duration: 380, easing: 'cubic-bezier(.2,.75,.22,1)' });
      }
    }
    if (focusSelector) routeHost.querySelector(`[data-id="${id}"] ${focusSelector}`).focus();
  }

  function addDetail(index) {
    stopSweep();
    Lab.stopSpeech();
    current().detail = index;
    state.view = 'visitor';
    state.feedback = 'added';
    state.placed = true;
    renderSwitches();
    renderLabel();
    if (!still.matches) {
      paper.classList.remove('ex-flash');
      requestAnimationFrame(() => paper.classList.add('ex-flash'));
    }
  }

  function saveDraft(value, feedback) {
    current().edits[draftKey()] = value;
    state.feedback = feedback;
    Lab.stopSpeech();
    renderCaption();
    renderFeedback();
    renderProgress();
  }

  function trySample(kind, feedback) {
    const label = current();
    const next = L(objects[state.focus].details[label.detail][kind]);
    const key = draftKey();
    if (draft.value === next) return;
    label.beforeSample[key] = draft.value;
    draft.value = next;
    $('#undoSample').hidden = false;
    saveDraft(next, feedback);
  }

  caseHost.addEventListener('click', event => {
    const button = event.target.closest('.ex-case');
    if (button) focusCase(button.dataset.id);
  });
  routeHost.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    const id = button.closest('.ex-stop').dataset.id;
    const step = Number(button.dataset.move);
    if (step) moveCase(id, state.order.indexOf(id) + step, step < 0 ? '.ex-earlier' : '.ex-later');
    else focusCase(id);
  });
  $('#nextCase').addEventListener('click', () => {
    const next = state.order[(state.order.indexOf(state.focus) + 1) % state.order.length];
    focusCase(next);
    $('#inspectHeading').focus();
  });
  $('#listen').addEventListener('click', () => {
    const object = objects[state.focus];
    Lab.speak(spokenLabel(object, caption(), Lab.lang), { lang: Lab.lang });
  });
  $('#edit').addEventListener('click', () => {
    state.editorOpen = !state.editorOpen;
    renderLabel();
    if (state.editorOpen) draft.focus();
  });
  draft.addEventListener('input', () => {
    delete current().beforeSample[draftKey()];
    $('#undoSample').hidden = true;
    saveDraft(draft.value, 'revised');
  });
  $('#shorten').addEventListener('click', () => trySample('short', 'shorter'));
  $('#restore').addEventListener('click', () => trySample('draft', 'restored'));
  $('#undoSample').addEventListener('click', () => {
    const key = draftKey();
    draft.value = current().beforeSample[key];
    delete current().beforeSample[key];
    saveDraft(draft.value, 'undone');
    $('#undoSample').hidden = true;
    draft.focus();
  });

  let dragging = null;
  function endDrag() {
    dragging = null;
    document.querySelectorAll('.ex-drop').forEach(el => el.classList.remove('ex-drop'));
  }
  function startDrag(event, payload) {
    dragging = payload;
    event.dataTransfer.setData('text/plain', payload.id);
    event.dataTransfer.effectAllowed = payload.type === 'case' ? 'move' : 'copy';
  }
  routeHost.addEventListener('dragstart', event => {
    const stop = event.target.closest('.ex-stop');
    if (stop) startDrag(event, { type: 'case', id: stop.dataset.id });
  });
  detailHost.addEventListener('dragstart', event => {
    const button = event.target.closest('.ex-detail');
    if (button) startDrag(event, { type: 'detail', id: state.focus, detail: Number(button.dataset.detail) });
  });
  function allowDrop(event, target) {
    event.preventDefault();
    document.querySelectorAll('.ex-drop').forEach(el => { if (el !== target) el.classList.remove('ex-drop'); });
    target.classList.add('ex-drop');
  }
  routeHost.addEventListener('dragover', event => {
    const stop = event.target.closest('.ex-stop');
    if (dragging?.type === 'case' && stop) allowDrop(event, stop);
  });
  routeHost.addEventListener('drop', event => {
    const stop = event.target.closest('.ex-stop');
    if (dragging?.type !== 'case' || !stop) return;
    event.preventDefault();
    moveCase(dragging.id, state.order.indexOf(stop.dataset.id));
    endDrag();
  });
  wall.addEventListener('dragover', event => {
    if (dragging?.type === 'detail' && dragging.id === state.focus && state.view === 'visitor') allowDrop(event, wall);
  });
  wall.addEventListener('drop', event => {
    if (dragging?.type !== 'detail' || dragging.id !== state.focus) return;
    event.preventDefault();
    addDetail(dragging.detail);
    endDrag();
  });
  document.addEventListener('dragend', endDrag);
  document.addEventListener('animationend', event => {
    if (event.target === paper && event.animationName === 'ex-land') paper.classList.remove('ex-flash');
  });

  let sweepTimer;
  function stopSweep() {
    if (sweepTimer === undefined) return;
    clearTimeout(sweepTimer);
    sweepTimer = undefined;
    caseHost.classList.remove('ex-sweeping');
    for (const button of caseHost.children) button.classList.remove('ex-lit');
    renderSpotlight(state.focus);
    $('#spotlight').setAttribute('aria-live', 'polite');
  }
  function sweep() {
    if (still.matches) return;
    clearTimeout(sweepTimer);
    let index = 0;
    $('#spotlight').setAttribute('aria-live', 'off');
    caseHost.classList.add('ex-sweeping');
    const lightNext = () => {
      caseHost.style.setProperty('--ex-pan', (index - 1) * 100 + '%');
      Array.from(caseHost.children).forEach((button, i) => button.classList.toggle('ex-lit', i === index));
      renderSpotlight(state.order[index]);
      index++;
      sweepTimer = setTimeout(index === state.order.length ? stopSweep : lightNext, 1500);
    };
    lightNext();
  }
  Lab.ready(() => {
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        observer.disconnect();
        sweep();
      }
    }, { threshold: .35 });
    observer.observe(caseHost);
  });
  $('#replay').addEventListener('click', sweep);
  caseHost.addEventListener('focusin', stopSweep);
  still.addEventListener('change', stopSweep);

  const spokenLabel = (object, text, lang) => lang === 'zh'
    ? `${object.name.zh}。${object.date.zh}。${object.material.zh}。${text}`
    : `${object.name.en}. ${object.date.en}. ${object.material.en}. ${text}`;
  const q = (question, options, answer, explain) => ({ q: question, options, answer, explain });
  const quiz = [
    q(pair('Which theme gives visitors a specific idea to follow?', '哪个主题给观众提供了一条具体的观察线索？'),
      [pair('Three things behind glass', '玻璃后面的三件物品'), pair('One job, many teapot shapes', '同是茶壶，形状各异'), pair('Objects with record numbers', '带有编号的物品')],
      1, pair('The theme connects a common use with a difference visitors can look for.', '这个主题把共同的用途和看得见的造型差异联系起来。')),
    q(pair('You open with a pot shaped like round bamboo columns. Which second stop makes a clear contrast in shape?', '开场展品像几根圆竹竿。第二站放什么，最能突出形状反差？'),
      [pair('A pot with flat sides meeting at a corner', '壶身平面在转角相接的茶壶'), pair('A second photo of the opening pot', '开场茶壶的另一张照片'), pair('The collection record alone', '只有一份馆藏记录')],
      0, pair('Flat sides and a sharp corner give visitors two features to compare with the round columns.', '平面和棱角能与竹形竖条的圆弧形成鲜明对比。')),
    q(pair('Which caption gives a detail the visitor can verify by looking?', '哪句话写的是观众可以亲眼核对的细节？'),
      [pair('This pot must have been hard to make.', '这把壶一定很难做。'), pair('Its maker preferred tea to coffee.', '制作者爱喝茶胜过咖啡。'), pair('Raised shells sit in the middle of the flat panels.', '平面中央有凸起的贝壳纹。')],
      2, pair('A visitor can find the raised shell shapes in the photo. The two other lines make unsupported claims.', '观众能在照片里找到凸起的贝壳纹。其余两句话缺少证据。')),
    q(pair('The collection record dates the Staffordshire pot to about 1745. What should the label say?', '馆藏记录写着斯塔福德郡茶壶制于约1745年。展签该怎样写？'),
      [pair('January 1745', '1745年1月'), pair('About 1745', '约1745年'), pair('Exactly 1745', '确切年份为1745年')],
      1, pair('Keep the word “about” to show the date is an estimate.', '保留“约”字，表明这个年代是估计的。')),
    q(pair('The Kyoto pot’s photo is black-and-white. Where can you verify that its dark decoration is blue?', '京都茶壶的照片是黑白的。到哪里核对深色纹样实际是蓝色？'),
      [pair('The museum’s material description', '博物馆的材质说明'), pair('The number of its stop on the route', '它在参观路线上的编号'), pair('The shape of its handle', '它的把手形状')],
      0, pair('The Met record describes blue decoration beneath the glaze. The photo lets you check the pattern.', '大都会艺术博物馆记录了釉下的蓝色纹样。照片可以用来核对纹样的形状。')),
    q(pair('Which revision helps a visitor who has time for one line?', '观众只来得及读一行。怎样改更合适？'),
      [pair('It may perhaps be helpful to observe this remarkable item.', '或许值得仔细端详这件引人注目的物品。'), pair('Read the longer record before looking.', '先读完详细的馆藏记录再看。'), pair('Look for the rings around the green bamboo columns.', '看看绿色竹形竖条上的一圈圈横纹。')],
      2, pair('It leads with a specific, visible detail and tells the visitor where to look.', '这句话直接指出一个看得见的细节，还告诉观众往哪儿看。')),
    q(pair('A visitor starts at the middle case. Which label still works?', '观众从中间的展柜开始看。哪块展签仍然能单独读懂？'),
      [pair('Here is another one just like before.', '这里还有一件，跟前面的一样。'), pair('Kyoto-ware teapot. The broad spout flares beside the flat lid.', '京都烧茶壶。扁平壶盖旁，宽壶嘴向外张开。'), pair('See the first label for its name.', '名称请看第一块展签。')],
      1, pair('The label names the object and directs attention to its own visible feature.', '这块展签写明名称，还指出了这件展品独有的可见特点。')),
    q(pair('The large print is easier to read, but the caption now fills the whole card. What can you try?', '大字号更容易读，但文案把整块展签挤满了。可以怎样改？'),
      [pair('Keep the larger type and cut repeated words.', '保留大字号，删去重复的文字。'), pair('Add another paragraph in smaller print.', '再用小字加一段。'), pair('Make the text and the card the same shade.', '把文字与展签底色调成同一色调。')],
      0, pair('A shorter caption leaves room for larger type and space between lines.', '文案短一些，就有空间用大字号，也能在行与行之间留些空隙。'))
  ];

  function bilingualRows(values) {
    return values.flatMap(value => [[value.en, 'en'], [value.zh, 'zh']]);
  }
  function fixedText(el) {
    if (el.dataset.altZh) return pair(el.alt, el.dataset.altZh);
    const tidy = text => text.replace(/↗/g, '').trim();
    if (el.dataset.zhHtml) {
      const plain = html => html.replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '');
      return pair(plain(el.dataset.enHtml ?? el.innerHTML), plain(el.dataset.zhHtml));
    }
    return pair(tidy(el.dataset.en ?? el.textContent), tidy(el.dataset.zh));
  }
  const joinText = (...parts) => pair(parts.map(part => part.en).join(' '), parts.map(part => part.zh).join(' '));
  const fixed = Array.from(document.querySelectorAll('.exhibition [data-zh], .exhibition [data-zh-html], .exhibition [data-alt-zh]'), fixedText);
  const captions = [
    joinText(fixedText($('#galleryCaption')), fixedText($('.ex-gallery-actions a'))),
    joinText(copy.photo, fixedText($('#photoCredit'))),
    joinText(fixedText($('.ex-example figcaption > span')), fixedText($('.ex-example small span')),
      pair('·', '·'), fixedText($('.ex-example small a')))
  ];
  const dynamic = [
    ...roles, ...Object.values(copy).flat(),
    ...Object.values(themes).flatMap(theme => [theme.title, theme.route, theme.hint]),
    ...Object.values(themes).flatMap(theme => roles.map(role =>
      pair(theme.title.en + ' · ' + role.en, theme.title.zh + ' · ' + role.zh))),
    ...Object.values(layers).flatMap(layer => [layer.title, layer.note]),
    ...Object.values(lotus).flatMap(part => [part.title, part.note]),
    ...Object.values(controls).flatMap(group => Object.values(group)),
    ...Object.values(objects).flatMap(object => [
      object.room, object.name, object.title, object.date, object.alt, object.full, object.size,
      object.spotlight.text, pair(object.number, object.number),
      pair(displayMeta(object, 'en'), displayMeta(object, 'zh')),
      ...object.details.flatMap(detail => [detail.title, detail.draft, detail.short,
        pair(spokenLabel(object, detail.draft.en, 'en'), spokenLabel(object, detail.draft.zh, 'zh')),
        pair(spokenLabel(object, detail.short.en, 'en'), spokenLabel(object, detail.short.zh, 'zh'))])
    ])
  ];
  if (Lab.readAll) Lab.readAll(() => bilingualRows([...fixed, ...captions, ...dynamic]));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(bilingualRows([
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...quiz.flatMap(item => {
        const answer = item.options[item.answer];
        return [item.q, ...item.options, item.explain,
          pair(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh)];
      })
    ]));
  }
  const quizHost = $('#quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const question = $('.qtext', quizHost);
  question.tabIndex = -1;
  const quizFeedback = $('.feedback', quizHost);
  quizFeedback.id = 'quizFeedback';
  const rationale = $('.explain', quizHost);
  rationale.id = 'quizRationale';
  const quizNext = $('.qnext', quizHost);
  quizNext.setAttribute('aria-describedby', 'quizFeedback quizRationale');
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) quizNext.focus();
    if (event.target === quizNext) question.focus();
  });
  Lab.onLang(() => {
    stopSweep();
    renderCases();
    renderRoute();
    renderRouteNote();
    put('#routeStatus', '');
    renderObject();
    renderSwitches();
    renderLayer();
    renderLotus();
    renderLabel();
    renderSpotlight(state.focus);
    $('#spotlight').setAttribute('aria-live', 'polite');
    document.title = L(pair('Write the Labels That Guide an Exhibition', '给三件展品写一条参观路线')) + ' · ' + L(Lab.UI.home);
    $('.lab-theme').title = L(Lab.UI.theme);
    $('.lab-theme').setAttribute('aria-label', L(Lab.UI.theme));
    const voice = L(pair('Read-aloud voice', '朗读声音'));
    $('.lab-voice').title = voice;
    $('.lab-voice').setAttribute('aria-label', voice);
  });
})();
