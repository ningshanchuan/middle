(() => {
  'use strict';

  const B = (en, zh) => ({en, zh});
  const W = 640;
  const H = 360;
  const SUN_RADIUS = 32;
  const opening = {sun: 16, smoke: 32, horizon: 58, river: 27, bent: false, reflection: true};
  const reference = {sun: 3, smoke: 23, horizon: 66, river: 60, bent: false, reflection: true};
  const features = {
    sun: {
      number: 1, min: 0, max: 25, words: B('“setting sun is round”', '“落日圆”'),
      label: B('Gap between sun and horizon', '落日与地平线的距离'),
      note: B('The horizon is where the sky meets the land. At 0%, the sun’s lower edge touches it.', '地平线是远处天地相接的线。调到 0% 时，太阳下缘碰到地平线。'),
      evidence: B('The sun stays round at any height in this drawing.', '改变太阳的高度，圆形保持不变。')
    },
    smoke: {
      number: 2, min: 18, max: 72, words: B('“a single plume rises straight”', '“孤烟直”'),
      label: B('Plume position from the left', '烟柱距左边框的位置'),
      note: B('Slide the plume along the desert. The poem leaves its location open.', '沿大漠左右移动烟柱。诗句没有写明烟柱的位置。'),
      evidence: B('“Single” gives the number of plumes. “Straight” gives the shape.', '“孤”写一缕烟，“直”写烟的形状。')
    },
    horizon: {
      number: 3, min: 48, max: 71, words: B('“vast desert”', '“大漠”'),
      label: B('Horizon position from the top', '地平线距上边框的位置'),
      note: B('Move the horizon up to show more desert. The poem leaves the framing open.', '抬高地平线，画面里的大漠就占得更多。画框怎么取，可以自己安排。'),
      evidence: B('“Vast desert” suggests open land. The illustrator chooses where the horizon sits.', '“大漠”写出开阔的地势。地平线画在哪里，由读者安排。')
    },
    river: {
      number: 4, min: 18, max: 78, words: B('“long river”', '“长河”'),
      label: B('River position from the left', '河流近端距左边框的位置'),
      note: B('The near end slides sideways. The far end stays below the sun in this model.', '河流近端左右移动。这张图把远端放在落日下方。'),
      evidence: B('The poem calls the river long. The illustrator chooses where it bends.', '诗中写了河长。河道怎么弯，由画图的人安排。')
    }
  };
  const copy = {
    pin: words => B(`Pin ${words.en}`, `标注${words.zh}`),
    unpin: words => B(`Remove ${words.en}`, `取消标注${words.zh}`),
    opening: B('View opening layout', '查看开场布局'),
    edit: B('Return to your draft', '返回修改后的图'),
    draft: B('Scene B · Your drawing', '图 B · 可修改的图'),
    draftPreview: B('Scene B · Opening layout', '图 B · 开场画面'),
    reflectionOn: B('Gold strokes show light on the water. The couplet leaves this detail open.', '金色细纹表示水面反光。诗句没有写这一细节。'),
    reflectionOff: B('Reflected light is hidden. The illustrator chooses whether to show it.', '已隐藏水面反光。是否画出反光，由读者自己决定。'),
    bend: B('Bend the plume', '试画弯烟'),
    straighten: B('Straighten the plume', '把烟画直'),
    proofBent: B('The plume bends. The poem describes it as straight.', '图 B 的烟柱弯了。诗句写的是“直”。'),
    proofStraight: B('The upright plume follows the word “straight.”', '烟柱笔直，合乎诗中的“直”字。'),
    sunTouches: B('The sun touches the horizon in this sketch.', '简图中的落日贴着地平线。'),
    sunAbove: B('There is a gap below the sun in this sketch.', '简图中的落日与地平线之间留有间距。'),
    reset: B('Scene B is back at its opening layout.', '图 B 已恢复开场布局。'),
    replay: B('The opening layout is playing again.', '已重播开场画面。'),
    cancelled: B('The slider returned to its previous value.', '滑块已回到拖动前的位置。'),
    applied: B('Scene B now shows Ye’s reading with a straight plume and a low sun.', '图 B 已按叶圣陶的读法画出直烟和低垂的落日。'),
    updated: B('Your draft is visible again.', '已返回修改后的图。'),
    preview: B('Viewing the opening layout.', '正在查看开场布局。'),
    sceneA: B('Reference drawing of a low sun and a single upright plume over a desert river.', '参考图中，落日很低。一缕烟在大漠长河边笔直升起。'),
    sceneB: B('A drawing of Wang Wei’s couplet. The controls below change the drawing.', '王维诗句的插图。可用下方控件修改画面。')
  };
  const paletteA = {
    skyTop: '#68647d', skyLow: '#efbc9c', sun: '#ffdab2', glow: '#ffc387',
    ridge: '#a67679', sand: '#a37672', shade: '#67485d', bank: '#49394e',
    river: '#c6a6a6', water: '#625c75', smoke: '#503e50', light: '#ffdbac'
  };
  const paletteB = {
    skyTop: '#3d4163', skyLow: '#e8a18c', sun: '#ffcf93', glow: '#ffb99a',
    ridge: '#986572', sand: '#895f68', shade: '#543653', bank: '#3c304e',
    river: '#b194a7', water: '#464661', smoke: '#422e46', light: '#ffcd96'
  };
  const $ = id => document.getElementById(id);
  const t = pair => Lab.L(pair);
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function makeScene(host, palette, description) {
    const id = host.id;
    // All geometry and decoration are vectors. The grain is a single repeated tile.
    host.innerHTML = `
      <svg viewBox="0 0 640 360" role="img" focusable="false" aria-labelledby="${id}-title">
        <title id="${id}-title"></title>
        <defs>
          <linearGradient id="${id}-sky" x2="0" y2="1" gradientUnits="objectBoundingBox">
            <stop stop-color="${palette.skyTop}"/><stop offset="1" stop-color="${palette.skyLow}"/>
          </linearGradient>
          <radialGradient id="${id}-light">
            <stop stop-color="${palette.glow}" stop-opacity=".73"/>
            <stop offset="1" stop-color="${palette.glow}" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${id}-land" x2="0" y2="1">
            <stop stop-color="${palette.sand}"/><stop offset="1" stop-color="${palette.shade}"/>
          </linearGradient>
          <linearGradient id="${id}-water" x2="0" y2="1">
            <stop stop-color="${palette.river}"/><stop offset="1" stop-color="${palette.water}"/>
          </linearGradient>
          <clipPath id="${id}-banks"><path/></clipPath>
          <pattern id="${id}-grain" width="71" height="41" patternUnits="userSpaceOnUse">
            <path d="M2 6h1m17 5h2m11 17h1m23-4h2m10 13h1m-51-2h1m23-27h2m16 1h1m-50 17h1" stroke="#fff1d8" stroke-opacity=".20"/>
            <path d="M8 16h2m21-11h1m9 32h2m15-7h1m8-17h1m-50 7h1m-2 20h2" stroke="#271a38" stroke-opacity=".22"/>
          </pattern>
        </defs>
        <rect width="640" height="360" fill="url(#${id}-sky)"/>
        <g class="art-sun">
          <circle class="art-glow" opacity=".75" r="127" fill="url(#${id}-light)"/>
          <circle r="${SUN_RADIUS}" fill="${palette.sun}"/>
        </g>
        <g class="art-land">
          <path fill="${palette.ridge}"/>
          <path fill="url(#${id}-land)"/>
          <path fill="${palette.shade}" opacity=".52"/>
          <path fill="${palette.bank}" opacity=".72"/>
          <path fill="none" stroke="${palette.light}" opacity=".28" stroke-width="1.1"/>
        </g>
        <g class="art-river">
          <path fill="url(#${id}-water)"/>
          <path fill="none" stroke="${palette.light}" opacity=".61" stroke-width="1.05"/>
        </g>
        <g class="art-reflection" clip-path="url(#${id}-banks)">
          <path class="art-ripple" fill="none" stroke="${palette.light}" opacity=".6" stroke-width="2.6" stroke-linecap="round"/>
        </g>
        <g class="art-smoke" fill="none" stroke-linecap="round">
          <path stroke="${palette.smoke}" stroke-width="8" opacity=".20"/>
          <path stroke="${palette.smoke}" stroke-width="3.1" opacity=".82"/>
          <path stroke="${palette.light}" stroke-width=".9" opacity=".57"/>
        </g>
        <rect width="640" height="360" fill="url(#${id}-grain)"/>
        ${Object.entries(features).map(([key, {number}]) =>
          `<g class="art-pin" data-marker="${key}" aria-hidden="true"><circle r="17"/><text y="1">${number}</text></g>`).join('')}
      </svg>`;
    const byClass = name => host.querySelector('.art-' + name);
    return {
      title: host.querySelector('title'), description,
      sun: byClass('sun'), land: byClass('land').children, river: byClass('river').children,
      bankClip: host.querySelector('clipPath path'),
      reflection: byClass('reflection'), smoke: byClass('smoke'),
      markers: Object.fromEntries(Array.from(host.querySelectorAll('[data-marker]'), node => [node.dataset.marker, node]))
    };
  }

  function move(node, x, y) {
    node.setAttribute('transform', `translate(${x} ${y})`);
  }

  function path(node, d) {
    node.setAttribute('d', d);
  }

  function plume(bent, base) {
    return bent ? `M0 0 C-3 ${-base * .36} 46 ${-base * .63} 39 ${-base}` : `M0 0 V${-base}`;
  }

  function paint(scene, state, pins) {
    const horizon = H * state.horizon / 100;
    const sunX = 447;
    const sunY = horizon - SUN_RADIUS - H * state.sun / 100;
    const riverNear = W * state.river / 100;
    const riverMid = (riverNear + sunX) / 2;
    const smokeX = W * state.smoke / 100;
    const smokeY = horizon + 28;
    move(scene.sun, sunX, sunY);
    path(scene.land[0], `M0 ${horizon - 11} Q65 ${horizon - 21} 127 ${horizon - 5}
      T260 ${horizon - 4} Q311 ${horizon - 14} 367 ${horizon - 1} H525
      Q595 ${horizon - 20} 640 ${horizon - 12} V360 H0Z`);
    path(scene.land[1], `M0 ${horizon} H640 V360 H0Z`);
    path(scene.land[2], `M0 ${horizon + 24} Q88 ${horizon + 39} 169 ${horizon + 20}
      T378 ${horizon + 24} Q486 ${horizon + 47} 640 ${horizon + 11} V360 H0Z`);
    path(scene.land[3], `M0 ${horizon + 68} Q130 ${horizon + 88} 215 ${horizon + 48}
      T410 ${horizon + 68} Q540 ${horizon + 110} 640 ${horizon + 55} V360 H0Z`);
    path(scene.land[4], `M22 ${horizon + 18} Q172 ${horizon + 33} 237 ${horizon + 13}
      M16 ${horizon + 44} Q103 ${horizon + 59} 142 ${horizon + 52}
      M545 ${horizon + 44} Q616 ${horizon + 32} 640 ${horizon + 32}
      M500 ${horizon + 64} Q555 ${horizon + 67} 622 ${horizon + 47}`);
    const leftBank = `M${sunX - 5} ${horizon} C${sunX - 63} ${horizon + 18} ${riverMid + 23} 300 ${riverNear - 71} 360`;
    const water = `${leftBank} H${riverNear + 75} C${riverMid + 88} 310 ${sunX + 18} ${horizon + 23} ${sunX + 8} ${horizon}Z`;
    path(scene.river[0], water);
    path(scene.bankClip, water);
    path(scene.river[1], leftBank);
    // One vector clip keeps the short reflection strokes inside the river.
    const gleams = [5, 9, 14, 20, 27, 34, 42, 51, 63, 76].map((dy, index) => {
      const x = sunX - 3 + (riverNear - sunX) * (dy / (H - horizon)) * .55;
      const half = 3 + index * (index % 2 ? 1.55 : .95);
      return `M${x - half} ${horizon + dy}h${2 * half}`;
    });
    path(scene.reflection.firstElementChild, gleams.join(' '));
    scene.reflection.style.opacity = Number(state.reflection);
    move(scene.smoke, smokeX, smokeY);
    Array.from(scene.smoke.children).forEach((node, index) => {
      node.setAttribute('transform', `translate(${index === 2 ? 2 : 0} ${index === 2 ? -3 : 0})`);
      path(node, plume(state.bent, index === 1 ? 96 : 83));
    });
    move(scene.markers.sun, sunX + 51, sunY);
    move(scene.markers.smoke, smokeX < 342 ? smokeX + 30 : smokeX - 33, smokeY - 56);
    move(scene.markers.horizon, 66, horizon - 4);
    move(scene.markers.river, riverNear, 324);
    for (const [key, node] of Object.entries(scene.markers)) node.classList.toggle('shown', pins.has(key));
  }

  const questions = [
    {
      q: B('Which statement is Ye Shengtao’s main claim?', '哪一项是叶圣陶的主要观点？'),
      options: [B('Use the words to imagine what the writer sees and feels.', '借助文字展开想象，体会作者的所见所感。'), B('Draw a picture for every poem.', '每读一首诗，都要画一张图。'), B('Find the exact place described in every poem.', '找出每首诗描写的确切地点。')],
      answer: 0,
      explain: B('Ye uses a picture for Wang Wei’s poem. His example from Gorky also uses imagined sounds and movement.', '叶圣陶用王维的诗说明怎样想象画面，又用高尔基的《海燕》说明怎样想象声音和动作。')
    },
    {
      q: B('Which phrase supports drawing one upright plume?', '画一缕笔直的烟，应依据哪几个字？'),
      options: [B('“vast desert”', '“大漠”'), B('“setting sun is round”', '“落日圆”'), B('“a single plume rises straight”', '“孤烟直”')],
      answer: 2,
      explain: B('“Single” gives the number of plumes. “Straight” gives the shape.', '“孤”写烟只有一缕，“直”写烟的形状。')
    },
    {
      q: B('Which detail can the illustrator choose?', '哪一处细节可以由画图的人自己安排？'),
      options: [B('Whether the poem mentions the desert.', '诗中有没有大漠。'), B('How far the sun sits above the horizon.', '落日离地平线多远。'), B('Whether the poem calls the sun round.', '诗中写不写落日是圆的。')],
      answer: 1,
      explain: B('The poem calls it a round setting sun. It leaves the exact height open.', '诗句写落日是圆的，具体高度可以由读者安排。')
    },
    {
      q: B('Why does Ye read a feeling of quiet in the scene?', '叶圣陶为什么读出了静寂？'),
      options: [B('The poem gives a wind speed of zero.', '诗句记录了风速为零。'), B('The river reflects the red sky.', '长河倒映出红色的天空。'), B('The straight plume suggests still air to him.', '笔直的孤烟使他想到没有风。')],
      answer: 2,
      explain: B('Quiet is Ye’s inference from details such as the straight plume. The lines give no wind measurement.', '静寂是叶圣陶根据孤烟的形状等细节推想出来的。诗句没有记录风速。')
    },
    {
      q: B('How does the couplet help Ye make his case?', '王维的这两句诗怎样帮助叶圣陶说明观点？'),
      options: [B('It lets readers see how a few words can suggest a whole scene.', '它让读者看到，几个字就能引出一幅画面。'), B('It lists rules for painting an accurate map.', '它列出了画准确地图的规则。'), B('It tells readers how Gorky wrote his poem.', '它告诉读者高尔基怎样写诗。')],
      answer: 0,
      explain: B('This is an example in an argument. Readers can try the mental work Ye describes.', '这是举例论证。读者可以用诗句试一试叶圣陶所说的阅读方法。')
    },
    {
      q: B('What is the job of Gorky’s petrel example?', '高尔基的《海燕》这个例子起什么作用？'),
      options: [B('It explains the route Wang Wei took.', '说明王维走的是哪条路。'), B('It shows how a reader can imagine movement, sound and feeling.', '说明读者也能想象动作、声音和情绪。'), B('It supplies the color of Wang Wei’s river.', '补充王维诗中河流的颜色。')],
      answer: 1,
      explain: B('Ye follows the bird through the storm. He imagines its flight and reads courage in its actions.', '叶圣陶随着诗句想象海燕在风暴中飞翔，体会到海燕迎向风暴的勇气。')
    },
    {
      q: B('Which note gives evidence and states a limit?', '哪条批注既写了依据，也指出诗中没有写明的细节？'),
      options: [B('The poem gives the river’s exact width.', '诗句给出了河流的确切宽度。'), B('There must have been pink ripples on the river.', '河面上一定有粉色的波纹。'), B('“Long river” guides my drawing. I chose how the river curves.', '我依据“长河”画出河流。河道怎么弯，是我自己安排的。')],
      answer: 2,
      explain: B('The note quotes the words that guide the drawing and identifies an added detail.', '这条批注引用了画图所依据的词语，也指出了自己补充的细节。')
    }
  ];

  Lab.ready(() => {
    const exhibit = $('exhibit');
    const slider = $('scene-value');
    const readValue = $('say-value');
    const sceneA = makeScene($('scene-a'), paletteA, copy.sceneA);
    const sceneB = makeScene($('scene-b'), paletteB, copy.sceneB);
    const featureButtons = [...document.querySelectorAll('[data-feature]')];
    const pins = new Set();
    const draft = {...opening};
    let active = 'sun';
    let preview = false;
    let gesture;
    let lastStatus;
    const percent = value => `${value}%`;
    const spokenPercent = (value, lang = Lab.lang) => lang === 'zh' ? `百分之${value}` : `${value} percent`;

    function setText(node, pair) {
      const value = t(pair);
      if (node.dataset.rendered === value) return;
      node.textContent = value;
      node.dataset.rendered = value;
    }

    function announce(pair) {
      lastStatus = pair;
      setText($('scene-status'), pair || B('', ''));
    }

    function renderPins() {
      const list = $('pin-list');
      const shown = Object.entries(features).filter(([key]) => !preview && pins.has(key));
      const signature = [Lab.lang, ...shown.map(([key]) => key)].join('|');
      if (list.dataset.rendered === signature) return;
      list.dataset.rendered = signature;
      list.replaceChildren(...shown.map(([, feature]) => {
        const item = document.createElement('li');
        const label = document.createElement('span');
        label.textContent = `${feature.number} · ${t(feature.words)}`;
        item.append(label, document.createTextNode(' ' + t(feature.evidence)));
        return item;
      }));
    }

    function render() {
      const state = preview ? opening : gesture ? {...draft, [gesture.feature]: gesture.value} : draft;
      const feature = features[active];
      const pinned = !preview && pins.has(active);
      paint(sceneB, state, preview ? new Set() : pins);
      for (const button of featureButtons) {
        button.setAttribute('aria-pressed', String(button.dataset.feature === active));
        button.disabled = preview;
      }
      if (slider.min !== String(feature.min)) slider.min = feature.min;
      if (slider.max !== String(feature.max)) slider.max = feature.max;
      if (slider.value !== String(state[active])) slider.value = state[active];
      slider.disabled = preview;
      $('range-number').value = percent(state[active]);
      slider.setAttribute('aria-valuetext', spokenPercent(state[active]));
      setText($('range-label'), feature.label);
      setText($('range-note'), feature.note);
      setText($('pin-word'), (pinned ? copy.unpin : copy.pin)(feature.words));
      $('pin-word').setAttribute('aria-pressed', String(pinned));
      $('pin-word').disabled = preview;
      $('pin-empty').hidden = preview || pins.size > 0;
      $('preview-note').hidden = !preview;
      $('reflection').setAttribute('aria-pressed', String(state.reflection));
      $('reflection').disabled = preview;
      $('constraint-note').hidden = !state.bent;
      setText($('reflection-note'), state.reflection ? copy.reflectionOn : copy.reflectionOff);
      setText($('draft-caption'), preview ? copy.draftPreview : copy.draft);
      setText($('compare'), preview ? copy.edit : copy.opening);
      renderPins();

      const lowerEdge = 85 - state.sun * 1.6;
      path($('proof-smoke'), 'M90 85 ' + (state.bent ? 'C87 64 129 45 129 20' : 'V20'));
      $('proof-sun').setAttribute('cy', lowerEdge - 13);
      path($('proof-gap'), state.sun === 0 ? '' : `M294 ${lowerEdge}h10m-5 0V85m-5 0h10`);
      const proofValue = $('proof-value');
      if (proofValue.textContent !== percent(state.sun)) proofValue.textContent = percent(state.sun);
      setText($('bend'), state.bent ? copy.straighten : copy.bend);
      setText($('proof-result'), state.bent ? copy.proofBent : copy.proofStraight);
      setText($('proof-position'), state.sun === 0 ? copy.sunTouches : copy.sunAbove);
    }

    // The first animation is decorative. The controls work before it finishes.
    function animateOpening() {
      if (reducedMotion()) return;
      exhibit.classList.remove('opening');
      void exhibit.offsetWidth;
      exhibit.classList.add('opening');
    }

    function restart(replay) {
      gesture = undefined;
      Object.assign(draft, opening);
      pins.clear();
      active = 'sun';
      preview = false;
      render();
      const playMotion = replay && !reducedMotion();
      if (playMotion) animateOpening();
      else exhibit.classList.remove('opening');
      announce(playMotion ? copy.replay : copy.reset);
    }

    paint(sceneA, reference, new Set());
    featureButtons.forEach(button => button.addEventListener('click', () => {
      gesture = undefined;
      active = button.dataset.feature;
      announce();
      render();
    }));
    slider.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || preview) return;
      gesture = {id: event.pointerId, feature: active, value: draft[active]};
    });
    window.addEventListener('pointerup', event => {
      if (gesture?.id !== event.pointerId) return;
      draft[gesture.feature] = gesture.value;
      gesture = undefined;
    });
    function cancelGesture() {
      if (!gesture) return;
      gesture = undefined;
      render();
      announce(copy.cancelled);
    }
    window.addEventListener('pointercancel', event => {
      if (gesture?.id === event.pointerId) cancelGesture();
    });
    window.addEventListener('blur', cancelGesture);
    slider.addEventListener('input', () => {
      if (preview) return;
      if (gesture) gesture.value = Number(slider.value);
      else draft[active] = Number(slider.value);
      if (lastStatus) announce();
      render();
    });
    readValue.hidden = !window.speechSynthesis;
    readValue.addEventListener('click', () => Lab.speak(spokenPercent(slider.value), {lang: Lab.lang}));
    $('pin-word').addEventListener('click', () => {
      if (pins.has(active)) pins.delete(active);
      else pins.add(active);
      announce();
      render();
    });
    $('reflection').addEventListener('click', () => {
      draft.reflection = !draft.reflection;
      render();
      announce(draft.reflection ? copy.reflectionOn : copy.reflectionOff);
    });
    $('compare').addEventListener('click', () => {
      gesture = undefined;
      preview = !preview;
      render();
      announce(preview ? copy.preview : copy.updated);
    });
    $('reset').addEventListener('click', () => restart(false));
    $('replay').addEventListener('click', () => restart(true));
    $('bend').addEventListener('click', () => {
      gesture = undefined;
      draft.bent = !(preview ? opening : draft).bent;
      preview = false;
      announce();
      render();
    });
    $('apply-ye').addEventListener('click', () => {
      gesture = undefined;
      draft.sun = 0;
      draft.bent = false;
      preview = false;
      active = 'sun';
      render();
      announce(copy.applied);
    });

    Lab.onLang(() => {
      const nav = document.querySelector('.lab-nav');
      nav?.querySelector('.home').setAttribute('aria-label', t(Lab.UI.home));
      if (Lab.subject) nav?.querySelector('.crumb a').setAttribute('aria-label', t(Lab.subject));
      document.querySelectorAll('[data-aria-zh]').forEach(node => {
        node.setAttribute('aria-label', Lab.lang === 'zh' ? node.dataset.ariaZh : node.dataset.ariaEn);
      });
      for (const scene of [sceneA, sceneB]) setText(scene.title, scene.description);
      if (lastStatus) announce(lastStatus);
      render();
    });

    const quiz = $('poem-quiz');
    Lab.quiz(quiz, questions, {count: questions.length});
    const questionText = quiz.querySelector('.qtext');
    const quizNext = quiz.querySelector('.qnext');
    const quizFeedback = quiz.querySelector('.feedback');
    const explanation = quiz.querySelector('.explain');
    questionText.tabIndex = -1;
    quizFeedback.id = 'quiz-feedback';
    quizFeedback.classList.add('pline');
    explanation.id = 'quiz-explanation';
    quizNext.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt') && quizNext.style.display !== 'none') quizNext.focus();
      else if (event.target === quizNext) questionText.focus();
    });

    const rows = items => items.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
    // Include controls and closed panels. Live percentages and learner-entered notes have no clip inventory.
    const staticText = [...document.querySelectorAll('.poem-hero [data-zh], main [data-zh], .lab-nav [data-zh], .lab-footer .pn [data-zh]')]
      .filter(node => !node.matches('textarea, [data-read-live]'))
      .map(node => B(node.dataset.en || node.innerText || node.textContent, node.dataset.zh));
    const controlLabels = [...document.querySelectorAll('[data-aria-en]')]
      .map(node => B(node.dataset.ariaEn, node.dataset.ariaZh));
    const readings = Object.values(features).flatMap(feature => [
      feature.label, feature.note, feature.words, feature.evidence,
      copy.pin(feature.words), copy.unpin(feature.words),
      B(`${feature.number} · ${feature.words.en} ${feature.evidence.en}`, `${feature.number} · ${feature.words.zh} ${feature.evidence.zh}`)
    ]);
    const otherText = Object.values(copy).filter(value => typeof value !== 'function');
    const quizLabels = ['right', 'nextQ', 'again'].map(key => Lab.UI[key]);
    const quizPool = questions.flatMap(({q, options, explain, answer}) => [
      q, ...options, explain, B(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
    ]);
    const quizCounters = ['en', 'zh'].flatMap(lang => {
      const total = questions.length;
      const renderCounter = (pair, token, value) => [
        pair[lang].replace('{' + token + '}', value).replace('{t}', total), lang
      ];
      return [
        ...questions.map((_, index) => renderCounter(Lab.UI.q, 'n', index + 1)),
        ...Array.from({length: total + 1}, (_, score) => renderCounter(Lab.UI.done, 's', score))
      ];
    });
    const marginNote = $('margin-note');
    Lab.readAll(() => [
      ...rows([...staticText, ...controlLabels, ...readings, ...otherText, ...quizLabels,
        B(marginNote.dataset.enPh, marginNote.dataset.zhPlaceholder)]),
      ...quizCounters,
      ['大漠孤烟直，长河落日圆。', 'zh', {style: 'verse', work: '使至塞上'}],
      ['文字是一道桥梁。', 'zh', {style: 'prose', work: '驱遣我们的想象'}]
    ]);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows(quizPool));
    }

    if ('IntersectionObserver' in window) {
      const onView = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        onView.disconnect();
        animateOpening();
      }, {threshold: .15});
      onView.observe($('scene-b'));
    } else {
      animateOpening();
    }
  });
})();
