(() => {
  const pair = (en, zh) => ({ en, zh });
  const rows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const byId = id => document.getElementById(id);
  const spokenCopy = el => Lab.lang === 'zh' ? el.dataset.zh : el.dataset.en;

  const layers = [pair('Headline', '标题'), pair('Scope', '适用范围'), pair('Source', '来源')];
  const playback = {
    pause: pair('Pause', '暂停'),
    resume: pair('Resume', '继续播放'),
    replay: pair('Replay', '重播'),
    step: pair('Next layer', '下一层')
  };
  const questions = [
    {
      q: pair('A post uses part of the CDC poster. Where can you check the full wording?', '一条帖子截取了美国疾控中心的海报。到哪里能核对完整的说法？'),
      options: [pair('The CDC page and its infographic text', '美国疾控中心的原网页和信息图文字'), pair('A list of people who shared it', '转发者名单'), pair('A news photo of a toothbrush', '一张牙刷的新闻照片')], answer: 0,
      explain: pair('The original page gives you the full poster, its text, and the publisher.', '原网页上有完整的海报、文字和发布机构。')
    },
    {
      q: pair('You want to cite the “Tooth Decay” guide. Which publisher belongs in the credit?', '为《龋齿》指南标注出处时，应该写哪个发布机构？'),
      options: [pair('Wikimedia Commons', '维基共享资源'), pair('The CDC Division of Oral Health', '美国疾控中心口腔健康处'), pair('The National Institute of Dental and Craniofacial Research', '美国国立牙科和颅面研究所')], answer: 2,
      explain: pair('NIDCR publishes the tooth decay guide. CDC publishes the infographic.', '《龋齿》指南由美国国立牙科和颅面研究所发布，海报则由美国疾控中心发布。')
    },
    {
      q: pair('What does the guide’s “Last Reviewed” date tell you?', '指南上的“最近审阅”日期说明了什么？'),
      options: [pair('When the guide’s content was last checked', '上次核查指南内容的时间'), pair('When a repost was shared', '帖子被转发的时间'), pair('When fluoride was discovered', '氟化物被发现的时间')], answer: 0,
      explain: pair('The date marks a review. The original publication or a repost may have a different date.', '这个日期记录的是审阅时间。首次发布或转发的时间可能不同。')
    },
    {
      q: pair('Who does the CDC poster mention when it explains drinking water touching teeth?', '海报说到饮水接触牙齿时，提到了哪些人？'),
      options: [pair('Only preschool children', '只有学龄前儿童'), pair('Children and adults', '儿童和成人'), pair('Only older adults', '只有老年人')], answer: 1,
      explain: pair('The poster names both groups in that part. Keep those groups when you restate it.', '海报在那一段提到了儿童和成人。转述时应保留这个范围。')
    },
    {
      q: pair('Which caption keeps the condition in the NIDCR guide?', '哪句说明保留了美国国立牙科和颅面研究所指南里的条件？'),
      options: [pair('Fluoride fills holes in teeth.', '氟化物能填补牙齿上的洞。'), pair('Fluoride works only on adult teeth.', '氟化物只对成人的牙齿起作用。'), pair('Fluoride can help repair early damage before a hole forms.', '在龋洞形成前，氟化物有助于牙釉质从早期受损中恢复。')], answer: 2,
      explain: pair('Minerals can return during early decay. Once the surface breaks and a cavity forms, it needs dental care.', '早期受损时还有机会补回矿物质。牙齿表面破损形成龋洞后，就需要由牙医处理。')
    },
    {
      q: pair('The two sources discuss the same topic. What does the guide add to the poster?', '两份资料讲的是同一主题。与海报相比，指南补充了什么？'),
      options: [pair('A new brand of toothpaste', '一种新品牌的牙膏'), pair('The difference between early damage and a cavity', '早期受损和已经形成的龋洞之间的区别'), pair('A claim that only children get cavities', '只有儿童才会有龋洞的说法')], answer: 1,
      explain: pair('The poster describes a protective effect. The guide explains when enamel can repair.', '海报介绍了保护作用。指南说明了牙釉质在什么情况下还能恢复。')
    },
    {
      q: pair('What should you include in the caption so readers can find the original source?', '说明卡上写哪些信息能帮读者找到原始资料？'),
      options: [pair('The organization, page title, date, and a link to the original', '机构、网页标题、日期和原网页链接'), pair('The name of the app where you saw a repost', '看到转发帖的应用名称'), pair('The date you made the caption and a photo', '制作说明卡的日期和一张照片')], answer: 0,
      explain: pair('Those details give a reader an exact page to open and compare with your caption.', '这些信息能帮读者打开对应的网页，把原文和你的说明对照起来。')
    },
    {
      q: pair('A new health poster gives a tip for “children under five.” What should you preserve when paraphrasing?', '另一张健康海报的建议只针对“五岁以下儿童”。转述时应保留什么？'),
      options: [pair('Only the color of the original poster', '只保留原海报的颜色'), pair('The age limit and a link to the source', '年龄限制和来源链接'), pair('The tip with “for everyone” added', '这条建议，再加上“人人适用”')], answer: 1,
      explain: pair('The age limit says whom the tip applies to. A source link lets others check it.', '年龄限制说明建议适用于谁。来源链接让其他人也能核对。')
    }
  ];

  function drawTooth(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(2, 2);
    const outline = new Path2D('M145 77 C165 64 186 68 202 76 C233 62 258 71 273 88 C299 120 277 155 262 177 C248 199 251 250 230 256 C213 261 216 223 207 207 C204 201 196 201 192 208 C181 226 185 253 170 255 C151 257 150 212 142 188 C134 166 110 146 113 116 C115 100 127 87 145 77 Z');
    ctx.lineWidth = 1;
    for (const radius of [96, 106, 121]) {
      ctx.beginPath();
      ctx.strokeStyle = radius === 106 ? '#a8f4d58c' : '#a8f4d54c';
      ctx.setLineDash(radius === 121 ? [2, 6] : []);
      ctx.arc(200, 151, radius, 0, 2 * Math.PI);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    const halo = ctx.createRadialGradient(200, 143, 10, 200, 143, 130);
    halo.addColorStop(0, '#5be2b886');
    halo.addColorStop(1, '#5be2b800');
    ctx.fillStyle = halo;
    ctx.fillRect(65, 12, 270, 274);

    const enamel = ctx.createLinearGradient(136, 68, 273, 246);
    enamel.addColorStop(0, '#fff3c9');
    enamel.addColorStop(.47, '#f7f5d9');
    enamel.addColorStop(1, '#87ccc1');
    ctx.save();
    ctx.shadowColor = '#061b1bcc';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 9;
    ctx.fillStyle = enamel;
    ctx.fill(outline);
    ctx.restore();
    ctx.strokeStyle = '#d8f9db';
    ctx.lineWidth = 2;
    ctx.stroke(outline);
    ctx.save();
    ctx.clip(outline);
    ctx.fillStyle = '#a9c4a454';
    ctx.fill(new Path2D('M102 135 C143 164 170 147 189 126 C211 102 232 118 247 146 C253 156 266 153 285 133 L287 278 L101 278 Z'));
    ctx.strokeStyle = '#ffffff92';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke(new Path2D('M126 110 C138 84 167 78 190 85'));
    ctx.strokeStyle = '#579b906d';
    ctx.lineWidth = 1.5;
    ctx.stroke(new Path2D('M157 102 C173 95 186 105 194 106 C209 109 221 94 239 101'));
    ctx.restore();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#b3f5dc';
    ctx.stroke(new Path2D('M270 100 L304 100 L320 122 L358 122'));
    for (const [x, y, size] of [[270, 100, 3.5], [358, 122, 3], [110, 62, 3.5], [88, 195, 2.5], [285, 220, 3.5], [336, 180, 2.5], [178, 38, 2.5], [135, 232, 2.5]]) {
      ctx.fillStyle = '#c1ffe4';
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fbe8b5';
    ctx.fill(new Path2D('M296 53 Q298 45 302 44 Q298 48 298 55 Q305 55 309 59 Q302 57 298 61 Q298 68 294 73 Q295 65 293 61 Q285 61 281 58 Q289 57 293 55 Q292 48 293 44 Z'));
  }

  function prepareToothFilm(canvas) {
    const art = document.createElement('canvas');
    art.width = canvas.width;
    art.height = canvas.height;
    drawTooth(art);
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};

    // Keep the enamel and grid on a cached canvas. Only the water moves frame by frame.
    const flow = new Path2D('M42 126 C91 122 118 102 153 91 C193 79 211 89 246 89 C287 89 306 113 354 111');
    const light = ctx.createLinearGradient(43, 0, 353, 0);
    light.addColorStop(0, '#64e4f200');
    light.addColorStop(.28, '#79edfa96');
    light.addColorStop(.63, '#cafff6b8');
    light.addColorStop(1, '#64e4f200');
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.lineCap = 'round';

    return time => {
      ctx.clearRect(0, 0, 400, 300);
      ctx.drawImage(art, 0, 0, 400, 300);
      ctx.lineWidth = 16;
      ctx.strokeStyle = '#75eee921';
      ctx.stroke(flow);
      ctx.lineWidth = 2;
      ctx.strokeStyle = light;
      ctx.stroke(flow);
      for (let i = 0; i < 12; i++) {
        const phase = (time / 2200 + i / 12) % 1;
        const x = 43 + 310 * phase;
        const side = Math.sin(i * 2.3);
        const y = 120 - 35 * Math.sin(Math.PI * phase) + 8 * side;
        ctx.globalAlpha = Math.sin(Math.PI * phase) * .9;
        ctx.fillStyle = i % 3 ? '#adecf1' : '#fff9d8';
        ctx.beginPath();
        ctx.ellipse(x, y, i % 3 ? 4.5 : 3, 2 + Math.abs(side), -.18, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
  }

  function mountOpening() {
    const lightbox = byId('claim-lightbox');
    const slider = byId('claim-layer');
    const value = byId('claim-layer-value');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const paint = prepareToothFilm(byId('claim-tooth'));
    const label = byId('claim-play-label');
    const icon = byId('claim-play-icon');
    const duration = 5900;
    let elapsed = reduced.matches ? duration : 0;
    let playing = !reduced.matches;
    let frame = null;
    let lastFrame = null;
    let inView = true;

    function showLayer(index) {
      lightbox.dataset.layer = index;
      slider.value = index;
      value.textContent = Lab.L(layers[index]);
      slider.setAttribute('aria-valuetext', Lab.L(layers[index]));
      byId('claim-age').inert = index < 1;
      byId('claim-source').inert = index < 2;
    }
    function setPlaybackLabel() {
      const action = reduced.matches ? 'step' : playing ? 'pause' : elapsed < duration ? 'resume' : 'replay';
      label.textContent = Lab.L(playback[action]);
      icon.textContent = { pause: 'Ⅱ', resume: '▶', replay: '↻', step: '→' }[action];
    }

    function syncFrame() {
      if (playing && inView && frame === null) frame = requestAnimationFrame(advance);
      if ((!playing || !inView) && frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
      if (!playing || !inView) lastFrame = null;
    }

    function advance(now) {
      frame = null;
      if (lastFrame !== null) elapsed = Math.min(duration, elapsed + now - lastFrame);
      lastFrame = now;
      paint(elapsed + 420);
      const layer = elapsed < 1400 ? 0 : elapsed < 3200 ? 1 : 2;
      if (layer !== Number(slider.value)) showLayer(layer);
      if (elapsed >= duration) {
        playing = false;
        setPlaybackLabel();
      }
      syncFrame();
    }

    function scrub() {
      playing = false;
      elapsed = duration;
      syncFrame();
      setPlaybackLabel();
    }

    slider.addEventListener('pointerdown', scrub);
    slider.addEventListener('input', () => {
      scrub();
      const layer = Number(slider.value);
      showLayer(layer);
      paint(420 + layer * 470);
    });
    byId('claim-replay').addEventListener('click', () => {
      if (reduced.matches) {
        showLayer((Number(slider.value) + 1) % layers.length);
        return;
      }
      if (!playing && elapsed === duration) {
        elapsed = 0;
        showLayer(0);
        paint(420);
      }
      playing = !playing;
      setPlaybackLabel();
      syncFrame();
    });
    reduced.addEventListener('change', () => {
      scrub();
      if (reduced.matches) showLayer(2);
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        syncFrame();
      }).observe(lightbox);
    }
    showLayer(reduced.matches ? 2 : 0);
    paint(420);
    syncFrame();
    Lab.onLang(() => {
      showLayer(Number(slider.value));
      setPlaybackLabel();
    });
  }

  function mountSourceDesk() {
    const ticket = byId('claim-ticket');
    const desk = byId('claim-desk');
    const records = [...desk.querySelectorAll('[data-record]')];
    const choices = [...desk.querySelectorAll('[data-compare]')];
    const notes = [...desk.querySelectorAll('[data-evidence]')];
    const ghost = document.createElement('div');
    ghost.className = 'claim-ticket claim-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.hidden = true;
    document.body.appendChild(ghost);
    let drag = null;
    let selected = 'cdc';

    function showNote(key) {
      notes.forEach(note => { note.hidden = note.dataset.evidence !== key; });
    }

    function compare(choice) {
      if (selected !== choice.dataset.compare) Lab.stopSpeech();
      selected = choice.dataset.compare;
      choices.forEach(item => item.setAttribute('aria-pressed', item === choice));
      records.forEach(record => { record.hidden = record.dataset.record !== selected; });
      showNote(selected);
    }
    choices.forEach(choice => choice.addEventListener('click', () => compare(choice)));
    byId('claim-read-source').addEventListener('click', () => {
      showNote(selected);
      Lab.speak(spokenCopy(notes.find(note => note.dataset.evidence === selected)));
    });
    ticket.addEventListener('pointerdown', event => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
      ticket.setPointerCapture(event.pointerId);
    });
    function choiceAt(event) {
      return document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-compare]');
    }
    ticket.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
      if (!drag.moved) ghost.textContent = spokenCopy(ticket.querySelector('strong'));
      drag.moved = true;
      ghost.hidden = false;
      ghost.style.left = `${event.clientX}px`;
      ghost.style.top = `${event.clientY}px`;
      const target = choiceAt(event);
      choices.forEach(choice => choice.toggleAttribute('data-hover', target === choice));
    });
    function finishDrag(event, drop) {
      if (drag?.id !== event.pointerId) return;
      if (drop && drag.moved) {
        const target = choiceAt(event);
        if (target) compare(target);
        else showNote('miss');
      }
      ghost.hidden = true;
      choices.forEach(choice => choice.removeAttribute('data-hover'));
      drag = null;
    }
    ticket.addEventListener('pointerup', event => finishDrag(event, true));
    ticket.addEventListener('pointercancel', event => finishDrag(event, false));
    ticket.addEventListener('lostpointercapture', event => finishDrag(event, false));
    Lab.onLang(() => {
      if (drag?.moved) ghost.textContent = spokenCopy(ticket.querySelector('strong'));
    });
  }

  function mountCaption() {
    const proof = byId('claim-proof');
    const pieces = [...document.querySelectorAll('[data-piece]')];
    const captionLines = [byId('caption-core'), byId('caption-enamel'), byId('caption-stage'), ...byId('caption-credit').querySelectorAll('a')];
    let lineIndex = 0;
    let speakingLine = null;
    function resetReading() {
      if (speakingLine) Lab.stopSpeech();
      speakingLine?.removeAttribute('data-speaking');
      speakingLine = null;
      lineIndex = 0;
    }
    for (const piece of pieces) {
      const target = byId(`caption-${piece.dataset.piece}`);
      piece.setAttribute('aria-controls', target.id);
      target.hidden = true;
      piece.addEventListener('click', () => {
        resetReading();
        target.hidden = !target.hidden;
        piece.setAttribute('aria-pressed', !target.hidden);
        const done = pieces.every(item => item.getAttribute('aria-pressed') === 'true');
        proof.toggleAttribute('data-complete', done);
        byId('claim-complete').hidden = !done;
      });
    }
    byId('claim-complete').hidden = true;
    byId('claim-listen').addEventListener('click', () => {
      const visible = captionLines.filter(line => !line.closest('[hidden]'));
      speakingLine?.removeAttribute('data-speaking');
      const line = visible[lineIndex % visible.length];
      lineIndex++;
      speakingLine = line;
      line.setAttribute('data-speaking', '');
      Lab.speak(spokenCopy(line), {
        onend: () => {
          if (speakingLine !== line) return;
          line.removeAttribute('data-speaking');
          speakingLine = null;
        }
      });
    });

    Lab.onLang(resetReading);
  }

  function mountQuiz() {
    const quiz = byId('claim-quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    quiz.querySelector('.qtext').tabIndex = -1;
    quiz.querySelector('.feedback').setAttribute('role', 'status');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.qnext')) quiz.querySelector('.qtext').focus();
      else if (event.detail === 0 && event.target.closest('.opt')) quiz.querySelector('.qnext').focus();
    });
  }

  function registerReadAloud() {
    // Collect the static strings even when a drawer or typesetting piece starts closed.
    const copy = [...document.querySelectorAll('.claim-hero [data-zh], main [data-zh]')]
      .filter(el => !el.closest('[data-noread], [aria-hidden="true"]'))
      .map(el => pair(el.dataset.en ?? el.textContent, el.dataset.zh));
    function plain(html) {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      doc.querySelectorAll('rt,rp').forEach(el => el.remove());
      return doc.body.textContent;
    }
    for (const el of document.querySelectorAll('.claim-hero [data-zh-html], main [data-zh-html]')) {
      copy.push(pair(plain(el.dataset.enHtml ?? el.innerHTML), plain(el.dataset.zhHtml)));
    }
    for (const img of document.querySelectorAll('[data-alt-zh]')) {
      const text = pair(img.alt, img.dataset.altZh);
      copy.push(text);
      Lab.onLang(() => { img.alt = Lab.L(text); });
    }
    Lab.readAll(() => rows([...copy, ...Object.values(playback), Lab.UI.nextQ, Lab.UI.again, Lab.UI.right]));
    Lab.registerPool(() => rows(questions.flatMap(({ q, options, explain, answer }) => [
      q, ...options, explain,
      pair(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
    ])));
  }

  Lab.ready(() => {
    mountOpening();
    mountSourceDesk();
    mountCaption();
    mountQuiz();
    registerReadAloud();
  });
})();
