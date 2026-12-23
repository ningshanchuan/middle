(Topo => {
  'use strict';

  const { $, $$, L, pair, copy, show, bridgeLab, solidLab, stripLab, sorterLab, metroLab } = Topo;

  const quiz = [
    {
      q: pair('Why can’t you cross each of the seven bridges exactly once?', '为什么不能每座桥只过一次，就走完七座桥？'),
      options: [pair('Four land areas have odd degree.', '四块陆地对应的点都是奇数度。'), pair('There are too many bridges.', '桥太多。'), pair('You must start on an island.', '必须从岛上出发。')],
      answer: 0,
      explain: pair('Each odd dot needs to be an endpoint. A walk has at most two endpoints.', '奇数度的点都得做端点。一条路线最多有两个端点。'),
    },
    {
      q: pair('Three lines meet at a dot. What is its degree?', '有三条线连着一个点。这个点的度数是多少？'),
      options: [pair('Two', '二'), pair('Three', '三'), pair('Six', '六')],
      answer: 1,
      explain: pair('Degree counts how many lines touch the dot.', '一个点连着几条线，度数就是几。'),
    },
    {
      q: pair('A connected graph has two odd dots. Where can a one-stroke walk begin?', '一张连通的图里正好有两个奇数度点。一笔画可以从哪里开始？'),
      options: [pair('At any dot', '任意一个点'), pair('At any even dot', '任意一个偶数度点'), pair('At either odd dot', '两个奇数度点中的任意一个')],
      answer: 2,
      explain: pair('Start at one odd dot. The other odd dot will be the finish.', '从一个奇数度点出发，最后会走到另一个奇数度点。'),
    },
    {
      q: pair('Two separate triangles share no dots. Can you trace all six edges in one stroke?', '两个三角形完全分开。能一笔画完六条边吗？'),
      options: [pair('Yes, all degrees are even.', '能，所有点都是偶数度。'), pair('No, the triangles are disconnected.', '不能，两个三角形没有连在一起。'), pair('Yes, if you start at the top.', '能，只要从顶端开始。')],
      answer: 1,
      explain: pair('Degree alone is only part of the rule. All the lines must be connected.', '度数只决定一部分。要一笔画完，所有线还得连成一片。'),
    },
    {
      q: pair('A cube has 8 vertices, 12 edges, and 6 faces. What is V − E + F?', '正方体有 8 个顶点、12 条棱和 6 个面。顶点数减棱数再加面数等于多少？'),
      options: [pair('Two', '二'), pair('Four', '四'), pair('Twenty-six', '二十六')],
      answer: 0,
      explain: pair('Eight minus twelve plus six is two. The other solids in the lab give two, too.', '八减十二再加六等于二。实验里的其他几种立体，算出来也等于二。'),
    },
    {
      q: pair('An ant follows the rim of a Möbius strip. How many laps bring it back?', '蚂蚁沿莫比乌斯带的边走。要绕几圈才回到起点？'),
      options: [pair('One lap', '一圈'), pair('Two laps', '两圈'), pair('Four laps', '四圈')],
      answer: 1,
      explain: pair('The half twist swaps seam marks after one lap. Another lap swaps them back.', '半圈扭转让蚂蚁绕一圈就换到另一个记号。再绕一圈才会回来。'),
    },
    {
      q: pair('You cut right down the middle of a Möbius strip. What do you get?', '沿着莫比乌斯带的正中间剪一圈，会得到什么？'),
      options: [pair('Two separate loops', '两条分开的纸带'), pair('Two linked loops', '两条相扣的纸带'), pair('One longer loop', '一条更长的纸带')],
      answer: 2,
      explain: pair('The two halves meet end to end at the twist. They form one longer loop.', '扭转处的两半首尾相接，形成一条更长的环形纸带。'),
    },
    {
      q: pair('What stays the same when the mug stretches into a donut?', '杯子拉伸成甜甜圈时，什么没有变？'),
      options: [pair('Its height', '高度'), pair('Its number of through-holes', '能穿过去的洞的数量'), pair('Its color', '颜色')],
      answer: 1,
      explain: pair('The mug handle and the donut each have one through-hole.', '杯把和甜甜圈各有一个能穿过去的洞。'),
    },
    {
      q: pair('The direct train takes 12 minutes. Three short rides take 2, 4, and 3 minutes. Which route is faster?', '直达列车用时 12 分钟。另一条分三段，各用 2、4、3 分钟。哪条更快？'),
      options: [pair('The three-part route', '分三段的路线'), pair('The direct route', '直达路线'), pair('Both have the same time.', '两条路线一样快。')],
      answer: 0,
      explain: pair('The three rides add up to nine minutes. Count total time when comparing routes.', '三段加起来只要九分钟。比较路线要算总用时。'),
    },
  ];

  const audio = {
    start: pair('Listen to this activity', '朗读这个活动'),
    stop: pair('Stop listening', '停止朗读'),
    voice: pair('Read-aloud settings', '朗读设置'),
    unavailable: pair('Audio is unavailable. Try the read-aloud settings in the top bar.', '暂时无法播放朗读。可以试试顶部的朗读设置。'),
  };
  pair('Full screen', '全屏');
  pair('Exit full screen', '退出全屏');
  copy.push(Lab.UI.theme);
  const videoTitle = pair('TED-Ed: How the Königsberg bridge problem changed mathematics', 'TED-Ed：柯尼斯堡七桥问题怎样改变了数学');
  const curriculum = pair('Introductory geometry and one-stroke puzzles', '几何图形初步和一笔画');

  function quizCopy() {
    const { q, done, nextQ, again, right, wrong } = Lab.UI;
    const fill = (label, values) => Object.fromEntries(['en', 'zh'].map(lang => [lang, label[lang].replace(/\{(\w+)\}/g, (_, key) => values[key])]));
    return [
      ...quiz.flatMap(item => [item.q, ...item.options, item.explain, {
        en: wrong.en + item.options[item.answer].en,
        zh: wrong.zh + item.options[item.answer].zh,
      }]),
      ...quiz.map((_, i) => fill(q, { n: i + 1, t: quiz.length })),
      ...Array.from({ length: quiz.length + 1 }, (_, s) => fill(done, { s, t: quiz.length })),
      nextQ, again, right,
    ];
  }

  function plain(element) {
    const clone = element.cloneNode(true);
    $$('rt,rp,.py,[aria-hidden="true"],[data-noread]', clone).forEach(node => node.remove());
    return clone.textContent.trim().replace(/\s+/g, ' ');
  }

  function htmlText(html) {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.textContent;
  }

  function readRows(items) {
    return ['en', 'zh'].flatMap(lang => items.map(item => [item[lang]?.trim(), lang]).filter(([value]) => value));
  }

  function activityAudio() {
    let speaking = null;
    let playback = 0;
    function stop() {
      playback++;
      if (speaking) {
        speaking.setAttribute('aria-pressed', 'false');
        speaking.querySelector('.topo-listen-label').textContent = L(audio.start);
        speaking = null;
      }
    }

    $$('.topo-hero, .topo-lab, #field-notes').forEach(panel => {
      const section = panel.closest('section');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'topo-listen';
      button.setAttribute('aria-pressed', 'false');
      button.innerHTML = '<span aria-hidden="true">♪</span><span class="topo-listen-label"></span>';
      const notice = document.createElement('p');
      notice.className = 'topo-audio-notice';
      notice.setAttribute('role', 'status');
      notice.hidden = true;
      ($('.topo-panel', panel) || $('.topo-reading', panel)).append(button, notice);
      const label = $('.topo-listen-label', button);
      Lab.onLang(() => {
        stop();
        label.textContent = L(audio.start);
        notice.textContent = L(audio.unavailable);
      });
      button.addEventListener('click', event => {
        notice.hidden = true;
        const wasActive = speaking === button;
        stop();
        Lab.stopSpeech();
        if (wasActive) return;
        const selector = 'h1,h2,h3,figcaption,p,summary,label,output,button:not(.topo-listen,.lab-fs-btn),.topo-stat > *,#metro-segments li,.topo-key li,.topo-reading a,.topo-media a[data-zh],#topo-video-play [data-zh]';
        const active = $$(selector, section).filter(node =>
        !node.closest('[aria-hidden="true"],[data-noread],.topo-audio-notice') && node.getClientRects().length);
        const liveTexts = new Set(active.filter(node => node.closest('[data-read-live]')).flatMap(node => [node.getAttribute('aria-label') || plain(node), node.getAttribute('aria-description')]).filter(Boolean));
        const unique = [...new Set(active.flatMap(node => [
          node.getAttribute('aria-label') || plain(node),
          node.getAttribute('aria-description'),
        ]).filter(Boolean))];
        speaking = button;
        button.setAttribute('aria-pressed', 'true');
        label.textContent = L(audio.stop);
        const session = playback;
        const next = i => {
          if (session !== playback) return;
          if (!unique[i]) { stop(); return; }
          (liveTexts.has(unique[i]) ? speakLiveValue : Lab.speak)(unique[i], { onend: ok => {
            if (ok) next(i + 1);
            else if (session === playback) {
              stop();
              notice.hidden = false;
            }
          } });
        };
        next(0);
      });
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && speaking) { Lab.stopSpeech(); stop(); } });
  }

  function media() {
    const play = $('#topo-video-play');
    function videoSrc() {
      const language = Lab.lang === 'zh' ? 'zh-Hans' : 'en';
      return `https://www.youtube-nocookie.com/embed/nZwSo4vfw6c?autoplay=1&cc_load_policy=1&hl=${language}&cc_lang_pref=${language}`;
    }
    play.addEventListener('click', event => {
      if (location.protocol === 'file:' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const player = document.createElement('iframe');
      player.src = videoSrc();
      player.title = L(videoTitle);
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      $('#topo-video-frame').replaceChildren(player);
      player.focus({ preventScroll: true });
    });
    Lab.onLang(lang => {
      $$('[data-alt-zh]').forEach(img => { img.dataset.altEn ??= img.alt; img.alt = lang === 'zh' ? img.dataset.altZh : img.dataset.altEn; });
      const player = $('#topo-video-frame iframe');
      if (player) {
        player.title = L(videoTitle);
        player.src = videoSrc();
      }
    });
  }

  function quizUI() {
    const element = $('#quiz');
    Lab.quiz(element, quiz, { count: quiz.length });
    $('.feedback', element).setAttribute('role', 'status');
    $('.qtext', element).tabIndex = -1;
    element.addEventListener('click', event => {
      if (event.target.closest('.opt')) $('.qnext', element).focus({ preventScroll: true });
      if (event.target.closest('.qnext')) $('.qtext', element).focus({ preventScroll: true });
    });
  }

  function sharedLabels() {
    Lab.onLang(lang => {
      const voice = $('.lab-voice');
      voice.title = L(audio.voice);
      voice.setAttribute('aria-label', voice.title);
      const theme = $('.lab-theme');
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
      show('.lab-footer > p', curriculum);
    });
  }

  Lab.ready(() => {
    const staticCopy = $$('header.topo-hero [data-zh], .topo-main [data-zh], .lab-nav [data-zh], .lab-footer [data-zh]')
      .filter(el => !el.closest('[data-noread]'))
      .map(el => ({ en: el.dataset.en ?? plain(el), zh: el.dataset.zh }));
    const headings = $$('.topo-hero [data-zh-html]').map(el => ({ en: htmlText(el.dataset.enHtml ?? el.innerHTML), zh: htmlText(el.dataset.zhHtml) }));
    const images = $$('[data-alt-zh]').map(img => ({ en: img.alt, zh: img.dataset.altZh }));
    bridgeLab();
    solidLab();
    stripLab();
    sorterLab();
    metroLab();
    media();
    activityAudio();
    sharedLabels();
    quizUI();
    Lab.readAll(() => readRows([...staticCopy, ...headings, ...images, ...copy]));
    if (Lab.collectAll) Lab.registerPool(readRows(quizCopy()));
  });
})(window.TopoGraphs);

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
