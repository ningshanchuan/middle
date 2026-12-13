(() => {
  const { $, $$, L } = Lab;
  const B = (en, zh) => ({ en, zh });
  const press = (button, on) => button.setAttribute('aria-pressed', String(on));
  const say = (element, text) => {
    const value = L(text);
    if (element.dataset.value === value && element.textContent) return;
    element.dataset.value = value;
    element.textContent = value;
  };

  Lab.ready(() => {
    Lab.onLang(() => {
      $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
      if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
    });
    const current = Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
    const crumb = $('.lab-nav .crumb');
    if (Lab.topic || !current || !crumb) return;
    const trail = document.createElement('span');
    const title = document.createElement('span');
    trail.className = 't';
    trail.append('/ ', title);
    crumb.append(trail);
    Lab.onLang(() => {
      title.textContent = L(current);
      document.title = L(current) + ' · ' + L(Lab.UI.home);
    });
  });

  const photo = $('#dig-photo');
  const photoStage = $('#photo-stage');
  const traceArt = $('.site-trace');
  const traceToggle = $('#trace-toggle');
  const traceReplay = $('#trace-replay');
  const traceButtons = $$('[data-trace]');
  const flags = new Set();
  let activeTrace = 'start';
  let overlay = false;
  let revealAnimation;
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function renderPhoto() {
    photoStage.classList.toggle('tracing', overlay);
    photoStage.dataset.active = activeTrace;
    press(traceToggle, overlay);
    traceButtons.forEach(button => {
      const trace = button.dataset.trace;
      press(button, trace === activeTrace);
      button.classList.toggle('recorded', flags.has(trace));
    });
    $$('[data-note]').forEach(record => { record.hidden = record.dataset.note !== activeTrace; });
    $('#flag-count').textContent = flags.size + ' / 3';
  }

  function stopReveal() {
    revealAnimation?.cancel();
    revealAnimation = null;
  }

  function resetPhoto() {
    stopReveal();
    flags.clear();
    activeTrace = 'start';
    overlay = !photo.hidden;
    renderPhoto();
  }

  function reveal() {
    stopReveal();
    overlay = true;
    renderPhoto();
    if (!lessMotion.matches && !photo.hidden) {
      revealAnimation = traceArt.animate?.([{ opacity: 0 }, { opacity: 1 }], {
        duration: 1100, easing: 'cubic-bezier(.22,.68,.36,1)'
      });
    }
  }

  traceButtons.forEach(button => button.addEventListener('click', () => {
    stopReveal();
    activeTrace = button.dataset.trace;
    flags.add(activeTrace);
    overlay = !photo.hidden;
    renderPhoto();
  }));
  traceToggle.addEventListener('click', () => {
    stopReveal();
    overlay = !overlay;
    renderPhoto();
  });
  $('#trace-reset').addEventListener('click', resetPhoto);
  traceReplay.addEventListener('click', () => {
    resetPhoto();
    reveal();
  });

  function photoFailed() {
    stopReveal();
    photo.hidden = true;
    overlay = false;
    traceToggle.hidden = traceReplay.hidden = true;
    $$('.pin').forEach(pin => { pin.hidden = true; });
    $('#photo-fallback').hidden = false;
    renderPhoto();
  }
  photo.addEventListener('error', photoFailed);
  if (photo.complete && !photo.naturalWidth) photoFailed();
  else reveal();
  lessMotion.addEventListener?.('change', stopReveal);

  const photos = $$('img[data-alt-zh]').map(img => [img, B(img.alt, img.dataset.altZh)]);
  Lab.onLang(() => photos.forEach(([img, alt]) => { img.alt = L(alt); }));
  $$('.ex-button, .photo-tag, .map-image span, .plan-label, .layer-art span').forEach(element => element.classList.add('pline'));

  const empty = B('On the tray', '尚未摆放');
  const nearEntry = {
    name: B('Near the entry', '入口旁'),
    label: B('Near the entry · Uncertain', '入口旁 · 待查证')
  };
  const pieces = {
    posts: {
      idle: B('The four circles mark the reconstructed post positions.', '四个圆圈表示复原出的柱子位置。'),
      a: {
        name: B('Inside the floor outline', '房内'), x: 192, y: 150, supported: true,
        label: B('Inside · Supported', '房内 · 有依据'),
        reason: B('Surviving post bases support the reconstruction of four posts inside House 1.', '一号房址留有柱基，据此推测房内原有四根大柱。')
      },
      b: {
        name: B('Outside the floor outline', '房外'), x: 377, y: 90,
        label: B('Outside · Unsupported', '房外 · 缺少依据'),
        reason: B('The posts in your sketch are outside. The surviving bases are inside the house.', '你把木柱摆在了房外。留下的柱基在房内。')
      }
    },
    pit: {
      idle: B('Try placing the pit near the doorway or on the far side.', '试着把窖穴摆在入口旁，或者放到房屋另一侧。'),
      a: {
        ...nearEntry, x: 405, y: 207,
        reason: B('You placed the pit near the entry. Check the soil layers for a link to the house.', '你把窖穴摆在了入口旁。要判断它与房屋的关系，还得查地层记录。')
      },
      b: {
        name: B('Beyond the back wall', '后墙外'), x: 55, y: 273,
        label: B('Beyond the back wall · Uncertain', '后墙外 · 待查证'),
        reason: B('You placed the pit behind the house. Its distance from the entry tells us little about its age.', '你把窖穴摆在了房屋后墙外。离入口多远，不能说明窖穴是什么时候挖的。')
      }
    },
    basin: {
      idle: B('Try the basin indoors or near the entry.', '试着把陶盆摆在房内，或者放到入口旁。'),
      a: {
        name: B('House floor', '房内地面'), x: 195, y: 157,
        label: B('On the house floor · Uncertain', '房内地面 · 待查证'),
        reason: B('You placed the basin on the house floor. Its museum record gives Banpo as the findspot.', '你把陶盆摆在了房内。藏品介绍只说这件盆出土于半坡。')
      },
      b: {
        ...nearEntry, x: 415, y: 150,
        reason: B('You placed the basin near the doorway. A dig plan could show whether it was found there.', '你把陶盆摆在了入口旁。要确认它是否出土于这里，还得查发掘图。')
      }
    }
  };

  const pieceButtons = $$('[data-piece]');
  const slots = ['a', 'b'];
  let placement;
  let selection;
  let recordsOnly = false;
  const lift = $('#lift-piece');

  function renderPlan() {
    const piece = pieces[selection];
    const chosen = placement[selection];
    pieceButtons.forEach(button => press(button, button.dataset.piece === selection));
    slots.forEach(slot => {
      const target = $('#target-' + slot);
      const { x, y, name } = piece[slot];
      target.style.setProperty('--x', (x / 5) + '%');
      const targetY = selection === 'posts' ? y : Math.min(306, y + 46);
      target.style.setProperty('--y', (targetY / 3.45) + '%');
      say($('#slot-' + slot + '-label'), name);
      press($('#slot-' + slot), slot === chosen);
      press(target, slot === chosen);
    });
    const choice = piece[chosen];
    say($('#plan-status'), choice?.reason ?? piece.idle);
    lift.disabled = !chosen;
    press($('#record-view'), recordsOnly);
    $('#plan-filter-note').hidden = !recordsOnly;

    let supported = 0;
    let placed = 0;
    for (const [key, item] of Object.entries(pieces)) {
      const option = item[placement[key]];
      const art = $('#' + key + '-piece');
      const row = $('#ledger-' + key);
      say(row, option ? option.label : empty);
      row.dataset.supported = String(Boolean(option?.supported));
      art.classList.toggle('shown', Boolean(option && (!recordsOnly || option.supported)));
      if (option) {
        placed++;
        if (option.supported) supported++;
        if (key === 'posts') {
          const scale = option.supported ? 1 : .6;
          art.setAttribute('transform', `translate(${option.x} ${option.y}) scale(${scale}) translate(${-item.a.x} ${-item.a.y})`);
        } else {
          art.setAttribute('transform', `translate(${option.x} ${option.y})`);
        }
      }
    }
    $('#plan-count').textContent = supported + ' / ' + placed;
  }

  function place(slot) {
    placement[selection] = slot;
    renderPlan();
  }
  for (const slot of slots) {
    $('#slot-' + slot).addEventListener('click', () => place(slot));
    $('#target-' + slot).addEventListener('click', () => place(slot));
  }
  pieceButtons.forEach(button => button.addEventListener('click', () => {
    selection = button.dataset.piece;
    renderPlan();
  }));
  lift.addEventListener('click', () => {
    if (document.activeElement === lift) $(`[data-piece="${selection}"]`).focus();
    place(undefined);
  });
  $('#record-view').addEventListener('click', () => {
    recordsOnly = !recordsOnly;
    renderPlan();
  });
  function resetPlan() {
    placement = { posts: 'a' };
    selection = 'pit';
    recordsOnly = false;
    renderPlan();
  }
  $('#plan-reset').addEventListener('click', resetPlan);
  resetPlan();

  const objectButtons = $$('[data-object]');
  objectButtons.forEach(button => button.addEventListener('click', () => {
    const measuring = button.dataset.object === 'size';
    objectButtons.forEach(control => press(control, control === button));
    const stage = $('#object-stage');
    stage.classList.toggle('measuring', measuring);
    stage.setAttribute('aria-describedby', measuring ? 'size-note' : 'pattern-note');
    $('#pattern-note').hidden = measuring;
    $('#size-note').hidden = !measuring;
  }));

  const Q = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    Q(B('Where is Banpo?', '半坡遗址在哪里？'),
      [B('East of central Xi’an', '西安城区以东'), B('In central Kaifeng', '开封城区'), B('South of Hangzhou', '杭州以南')], 0,
      B('Banpo is in Xi’an’s Baqiao District in Shaanxi.', '半坡位于陕西西安灞桥区。')),
    Q(B('What makes a house partly sunken?', '半地穴式房屋有什么特点？'),
      [B('It has a round roof.', '屋顶是圆的。'), B('Its floor is below the ground outside.', '房屋地面低于屋外地面。'), B('It was built beside a river.', '房子建在河边。')], 1,
      B('The builders dug down before making the floor.', '建房时先向下挖，再做房屋地面。')),
    Q(B('Which clue supports placing four posts inside House 1?', '哪条线索支持把四根木柱摆在一号房址内？'),
      [B('Four jars stand together in a photo.', '照片上有四件罐状器物。'), B('The site has more than 200 storage pits.', '遗址有二百多处储藏窖穴。'), B('Post bases survived inside the house.', '房址内留有柱基。')], 2,
      B('The surviving bases helped archaeologists reconstruct four posts inside the house.', '考古人员根据残留的柱基，复原出屋内四根木柱的位置。')),
    Q(B('Which find would support a grain storage inference?', '哪项发现能支持窖穴用来储粮的推断？'),
      [B('A hollow in a photo', '照片中的凹坑'), B('A cluster of grain on the pit floor', '坑底成堆的谷粒'), B('Pottery fragments mixed into later fill', '混进后来填土的陶片')], 1,
      B('Grain left on the floor is evidence of what the pit may have held.', '留在坑底的谷粒能帮助判断窖穴里曾存放什么。')),
    Q(B('A jar stands beside a pit in a museum photo. What can you record?', '博物馆照片中，坑边摆着一件陶罐。你可以记录什么？'),
      [B('The jar was found on the pit floor.', '陶罐出土于坑底。'), B('The jar and pit were used at the same time.', '陶罐和窖穴同时使用。'), B('The photo shows a jar beside the pit.', '照片上，坑边有一件陶罐。')], 2,
      B('The photo shows the display. A find record can locate the jar at excavation.', '照片记录了展陈情况。出土位置要看发掘记录。')),
    Q(B('What would help link a particular pit to the use of a house?', '要判断某个窖穴和一座房屋是否同时使用，应查什么？'),
      [B('The dig plan and soil-layer records', '发掘平面图和地层记录'), B('The width of the painted basin', '彩陶盆的口径'), B('The name of the modern museum', '博物馆的名称')], 0,
      B('The plan records positions. Layer records help show which features may have been in use together.', '平面图记录位置。地层记录能帮助判断哪些遗迹可能同时使用。')),
    Q(B('What can you learn from the basin pattern alone?', '单看陶盆的纹饰，可以知道什么？'),
      [B('Who painted the basin', '谁画了纹饰'), B('Which house it came from', '陶盆出自哪座房屋'), B('Which shapes appear in the design', '纹饰画了哪些形状')], 2,
      B('The pattern shows faces and fish. The painter’s identity would need other evidence.', '纹饰画了人面和鱼。要确定是谁画的，还需要其他证据。'))
  ];

  const quizHost = $('#banpo-quiz');
  Lab.quiz(quizHost, quiz, { count: 7 });
  const questionText = $('.qtext', quizHost);
  const nextQuestion = $('.qnext', quizHost);
  const feedback = $('.feedback', quizHost);
  const quizStatus = document.createElement('div');
  questionText.tabIndex = -1;
  feedback.classList.add('pline');
  quizStatus.setAttribute('role', 'status');
  feedback.before(quizStatus);
  quizStatus.append(feedback, $('.explain', quizHost));
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.qnext')) questionText.focus();
    else if (event.detail === 0 && event.target.closest('.opt')) nextQuestion.focus();
  });
  Lab.onLang(renderPlan);

  // Collect closed cards and controls as well as every finite sketch and quiz state.
  // Live totals have their own data-read-live elements.
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    const elements = $$('.banpo :is([data-zh], figcaption, p:has(a[data-zh]), li:has(a[data-zh])), .banpo-hero [data-zh]')
      .filter(element => !element.closest('[data-noread]') && !element.parentElement.closest('figcaption, p, li'));
    function staticText(element, lang) {
      const copy = element.cloneNode(true);
      for (const node of [copy, ...$$('[data-zh]', copy)]) {
        if (node.dataset[lang]) node.textContent = node.dataset[lang];
      }
      $$('rt, rp, .py', copy).forEach(node => node.remove());
      return copy.textContent.trim();
    }
    const staticCopy = elements.map(element => B(staticText(element, 'en'), staticText(element, 'zh')));
    const sketchCopy = [empty, ...Object.values(pieces).flatMap(piece => [
      piece.idle, ...slots.flatMap(slot => [piece[slot].name, piece[slot].label, piece[slot].reason])
    ])];
    const quizCopy = quiz.flatMap(({ q, options, answer, explain }) => [
      q, ...options, explain, B(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
    ]);
    const copy = [...staticCopy, ...sketchCopy, ...quizCopy, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
    const sample = document.createElement('span');
    Lab.registerPool(copy.flatMap(line => ['en', 'zh'].flatMap(lang => {
      sample.textContent = line[lang].replace(/\s+/g, ' ');
      const parts = Lab.readUnits?.(sample)?.parts ?? [sample.textContent];
      return parts.map(part => [part, lang]);
    })));
  }
})();
