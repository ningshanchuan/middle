(() => {
  const { $, $$, L } = Lab;
  const escape = text => String(text).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const text = copy => escape(L(copy));
  const rangeValue = (range, index, count, name) => {
    range.setAttribute('aria-valuetext', L(o(`${index + 1} of ${count}. ${name}`, `第 ${index + 1} 项，共 ${count} 项。${name}`)));
  };

  // The tallest variant in each stack determines its height, including in Chinese.
  const stacks = (items, templates, index) => {
    Object.entries(templates).forEach(([id, render]) => {
      $(id).innerHTML = items.map(render).join('');
    });
    switchStacks(templates, index);
  };
  function switchStacks(templates, active) {
    Object.keys(templates).forEach(id => {
      [...$(id).children].forEach((node, index) => {
        if (index === active) node.removeAttribute('aria-hidden');
        else node.setAttribute('aria-hidden', 'true');
      });
    });
  }

  const names = [o('Maya', '玛雅'), o('Coach Reyes', '雷耶斯教练'), o('Jordan', '乔丹')];
  const pronouns = [o('I, me, my', '我'), o('You, your', '你'), o('She, they', '她、他们')];
  const povTemplates = {
    '#povName': item => `<span>${text(item.n)}</span>`,
    '#povPassages': item => `<p class="pov-reading">${text(item.t)
      .replace(/\{([^}]+)\}/g, '<span class="thought">$1</span>')
      .replace(/\[\d:([^\]]+)\]/g, '<mark class="pov-pronoun">$1</mark>')}</p>`,
    '#povMinds': item => `<dl class="pov-minds">${names.map((name, index) => {
      const open = item.minds[index];
      return `<div ${open ? 'data-open' : ''}><dt>${text(name)}</dt><dd>${text(open ? o('Heard', '可读到') : o('Private', '未写出'))}</dd></div>`;
    }).join('')}</dl>`,
    '#povBars': item => {
      const counts = [0, 0, 0];
      for (const match of L(item.t).matchAll(/\[([123]):/g)) counts[Number(match[1]) - 1]++;
      return `<ul class="pov-bars">${pronouns.map((label, i) =>
        `<li><span>${text(label)}</span><span class="pov-track" aria-hidden="true"><i style="width:${counts[i] * 10}%"></i></span><b>${counts[i]}</b></li>`).join('')}</ul>`;
    },
    '#povDescriptions': item => `<p>${text(item.d)}</p>`
  };
  const povRange = $('#povRange');
  const court = $('#court');
  function selectView() {
    const index = Number(povRange.value);
    switchStacks(povTemplates, index);
    court.dataset.view = index;
    $('#povValue').textContent = `${index + 1} / ${POVS.length}`;
    rangeValue(povRange, index, POVS.length, L(POVS[index].n));
  }
  povRange.addEventListener('input', () => {
    selectView();
    if (!motion.matches) {
      $$('#povBars > :not([aria-hidden]) .pov-track i').forEach(bar => {
        bar.animate([{ transform: 'scaleX(.2)' }, { transform: 'scaleX(1)' }], {
          duration: 180, easing: 'ease-out'
        });
      });
    }
  });

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const courtMotion = $('#courtMotion');
  const stillCourt = o('Still scene', '静止画面');
  const playCourt = o('Play scene', '播放画面');
  const pauseCourt = o('Pause scene', '暂停画面');
  let courtPaused = false;
  function syncCourt() {
    court.toggleAttribute('data-paused', courtPaused || motion.matches || !courtVisible);
    courtMotion.disabled = motion.matches;
    courtMotion.textContent = L(motion.matches ? stillCourt : courtPaused ? playCourt : pauseCourt);
  }
  courtMotion.addEventListener('click', () => {
    courtPaused = !courtPaused;
    syncCourt();
  });
  let courtVisible = true;
  new IntersectionObserver(([entry]) => {
    courtVisible = entry.isIntersecting;
    syncCourt();
  }).observe(court);

  const voiceTemplates = {
    '#voiceQuotes': item => `<blockquote class="pov-literary">${text(item.t)}</blockquote>`,
    '#voiceSources': item => `<p class="pov-source">${text(item.src)}</p>`,
    '#voiceNotes': item => `<div><h3>${text(POVOPT[item.a])}</h3><p>${text(item.why)}</p></div>`
  };

  const clues = [
    {
      lines: [3, 4], method: o('T · Thoughts', 'T · 心理'),
      notice: o('He claims he can hear sounds from heaven and hell.', '他说自己能听见天堂和地狱的声音。'),
      infer: o('His claim goes far beyond ordinary hearing. We have reason to doubt his account.', '这种说法远远超出一般人的听力。读者有理由怀疑他的讲述。')
    },
    {
      lines: [0], method: o('S · Speech', 'S · 语言'),
      notice: o('He repeats “very” and calls himself “dreadfully nervous.”', '他重复说“非常”，还说自己“紧张得可怕”。'),
      infer: o('The repetition makes his voice sound anxious and urgent.', '这样的重复让他的语气显得焦虑又急切。')
    },
    {
      lines: [5, 6], method: o('S · Speech', 'S · 语言'),
      notice: o('He challenges the listener and insists he can speak calmly.', '他反问听众，还坚持说自己能平静地讲述。'),
      infer: o('He sounds defensive. He wants the listener to accept his judgment.', '他在急着为自己辩解，希望听众同意他的说法。')
    },
    {
      lines: [10, 11], method: o('T · Thoughts / L · Looks', 'T · 心理 / L · 外貌'),
      notice: o('He describes the old man’s pale eye and fixates on it.', '他描写老人淡蓝色的眼睛，心里总想着它。'),
      infer: o('The narrator keeps thinking about the old man’s eye. He can’t get it out of his mind.', '叙述者一直想着老人的眼睛，可见他放不下这个念头。')
    },
    {
      lines: [8, 9], method: o('T · Thoughts', 'T · 心理'),
      notice: o('He recalls no insult, quarrel, or desire for money.', '他说老人没有羞辱他，两人也没结怨，他也不图钱。'),
      infer: o('He gives no ordinary motive. That makes his plan seem irrational.', '他没有说出合乎常理的动机。他的计划因此显得荒唐。')
    },
    {
      lines: [14], method: o('S · Speech / A · Actions', 'S · 语言 / A · 动作'),
      notice: o('He boasts about how carefully he carried out his plan.', '他夸耀自己执行计划时多么小心。'),
      infer: o('His praise of his own actions makes him sound boastful.', '他对自己做法的赞美，显出他的自负。')
    }
  ];
  const sentences = TTH.flat();
  const clueTemplates = {
    '#clueQuotes': item => `<blockquote class="pov-literary">${item.lines.map(i => text(sentences[i])).join(Lab.lang === 'zh' ? '' : ' ')}</blockquote>`,
    '#clueNotes': item => `<dl class="annotation">
      <dt>${text(o('Clue', '线索'))}</dt><dd>${text(item.notice)}</dd>
      <dt>${text(o('Method', '写法'))}</dt><dd>${text(item.method)}</dd>
      <dt>${text(o('Inference', '推断'))}</dt><dd>${text(item.infer)}</dd>
    </dl>`
  };

  function bindReader(range, output, items, templates, name) {
    const select = () => {
      const index = Number(range.value);
      switchStacks(templates, index);
      output.textContent = `${index + 1} / ${items.length}`;
      rangeValue(range, index, items.length, name(items[index]));
    };
    range.addEventListener('input', select);
    Lab.onLang(() => {
      stacks(items, templates, Number(range.value));
      select();
    });
  }
  bindReader($('#voiceRange'), $('#voiceValue'), WT, voiceTemplates, item => L(item.src));
  bindReader($('#clueRange'), $('#clueValue'), clues, clueTemplates, item => L(item.notice));

  const arcRange = $('#arcR');
  const arcPlay = $('#arcPlay');
  const playArc = o('Play', '播放');
  const pauseArc = o('Pause', '暂停');
  const arcChart = $('#arcSvg');
  const arcText = item => Lab.lang === 'zh' ? item.qz : item.q;
  const arcTemplates = {
    '#arcStave': item => `<h3>${text(item.st)}</h3>`,
    '#arcQ': item => `<blockquote class="pov-literary">${escape(arcText(item))}</blockquote>`,
    '#arcQo': item => Lab.lang === 'zh' ? `<p class="pov-original" lang="en">${escape(item.q)}</p>` : '<span></span>',
    '#arcWhat': item => `<p>${text(item.w)}</p>`
  };
  const arcY = g => 108 - g * 10;
  const arcLine = ARC.map((item, i) => `${i * 100},${arcY(item.g)}`).join(' ');
  arcChart.innerHTML = `<path d="M0 8H600 M0 58H600 M0 108H600" stroke="var(--pov-line)" fill="none" vector-effect="non-scaling-stroke"/>
    <polyline points="${arcLine}" fill="none" stroke="var(--pov-teal)" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    ${ARC.map((item, i) => `<line x1="${i * 100}" x2="${i * 100}" y1="${arcY(item.g)}" y2="${arcY(item.g) + .01}" stroke="var(--pov-teal)" stroke-width="7" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`).join('')}
    <line id="arcDot" x1="0" x2="0" y1="0" y2=".01" stroke="var(--pov-gold)" stroke-width="13" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
  const arcDot = $('#arcDot');
  let arcTimer = null;
  let arcVisited = false;
  let arcVisible = false;
  let arcPlaying = false;
  function selectArc() {
    const index = Number(arcRange.value), item = ARC[index];
    switchStacks(arcTemplates, index);
    arcDot.style.transform = `translate(${index * 100}px, ${arcY(item.g)}px)`;
    $('#arcOut').textContent = `${index + 1} / ${ARC.length}`;
    $('#arcVal').textContent = `${item.g} / 10`;
    $('#arcBar').value = item.g;
    rangeValue(arcRange, index, ARC.length, `${L(item.st)}. ${L(o('Generosity', '慷慨程度'))} ${item.g} / 10`);
  }
  function syncArc() {
    clearInterval(arcTimer);
    arcPlay.textContent = L(arcPlaying ? pauseArc : playArc);
    if (!arcPlaying || !arcVisible) return;
    arcTimer = setInterval(() => {
      arcRange.stepUp();
      selectArc();
      if (Number(arcRange.value) === ARC.length - 1) {
        arcPlaying = false;
        syncArc();
      }
    }, 2700);
  }
  arcPlay.addEventListener('click', () => {
    arcVisited = true;
    arcPlaying = !arcPlaying;
    if (arcPlaying && Number(arcRange.value) === ARC.length - 1) {
      arcRange.value = 0;
      selectArc();
    }
    syncArc();
  });
  arcRange.addEventListener('input', () => {
    arcVisited = true;
    arcPlaying = false;
    selectArc();
    syncArc();
  });
  new IntersectionObserver(([entry]) => {
    arcVisible = entry.isIntersecting;
    if (arcVisible && !arcVisited) {
      arcVisited = true;
      arcPlaying = !motion.matches;
    }
    syncArc();
  }, { threshold: .35 }).observe($('.arc-stage'));
  motion.addEventListener('change', () => {
    if (motion.matches) arcPlaying = false;
    syncCourt();
    syncArc();
  });
  const gallery = $('#gallery');
  LabPhotos.render(gallery, [PHOTOS[3], PHOTOS[4], PHOTOS[2], PHOTOS[0], PHOTOS[1], ...PHOTOS.slice(5)], {
    title: o('John Leech’s illustration of Marley’s ghost', '约翰·利奇画的马利鬼魂'),
    sub: o('John Leech drew Marley in chains for the first edition. You can also see its title page and a photograph of Chilkoot Pass.',
      '约翰·利奇为初版画了戴着锁链的马利。这里还可以看到初版扉页和奇尔库特山口的照片。'),
    fold: false
  });
  function prepareGallery() {
    $$('.lp-card', gallery).forEach(card => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pov-media-open';
      button.setAttribute('aria-label', $('img', card).alt);
      $('.lp-imgwrap', card).append(button);
    });
    $$('.lp-credit', gallery).forEach(credit => credit.setAttribute('data-noread', ''));
  }
  prepareGallery();
  new MutationObserver(prepareGallery).observe(gallery, { childList: true });
  let mediaOpener = null;
  let mediaView = null;
  gallery.addEventListener('click', event => {
    const card = event.target.closest('.lp-card');
    if (!card || event.target.closest('a')) return;
    mediaOpener = $('.pov-media-open', card);
  });
  new MutationObserver(() => {
    if (!mediaOpener) return;
    const view = $('.lp-view');
    if (view && view !== mediaView) {
      view.setAttribute('role', 'dialog');
      view.setAttribute('aria-label', mediaOpener.getAttribute('aria-label'));
      $('.x', view).focus({preventScroll: true});
    } else if (!view && mediaView) {
      mediaOpener.focus({preventScroll: true});
      mediaOpener = null;
    }
    mediaView = view;
  }).observe(document.body, { childList: true });

  const sort = $('#sort');
  function prepareSort() {
    $('.result', sort).setAttribute('role', 'status');
    $$('.bin', sort).forEach(bin => {
      bin.tabIndex = 0;
      bin.setAttribute('role', 'button');
      bin.setAttribute('aria-labelledby', `sort-bin-${bin.dataset.bin}`);
      $('h4', bin).id = `sort-bin-${bin.dataset.bin}`;
    });
    $$('.chip', sort).forEach(chip => {
      const active = chip.parentElement.matches('.pool');
      chip.tabIndex = active ? 0 : -1;
      if (active) {
        chip.setAttribute('role', 'button');
        chip.setAttribute('aria-pressed', String(chip.classList.contains('sel')));
      } else {
        chip.removeAttribute('role');
        chip.removeAttribute('aria-pressed');
      }
      const label = $('span', chip);
      label.removeAttribute('data-read-para');
      const unit = Lab.readUnits(label);
      if (unit) label.dataset.readPara = JSON.stringify(unit.parts);
    });
  }
  prepareSort();
  new MutationObserver(prepareSort).observe(sort, { childList: true, subtree: true });
  sort.addEventListener('click', prepareSort);
  sort.addEventListener('keydown', event => {
    const target = event.target.closest('.pool .chip, .bin');
    if (!target || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    target.click();
    if (target.matches('.chip.sel')) $('.bin', sort).focus();
    if (target.matches('.bin')) $('.pool .chip, .sreset', sort).focus();
  });

  const arcClip = item => [item.st, o(item.q, item.qz), item.w].map(L).join(' ');
  $('#arcSay').onclick = () => Lab.speak(arcClip(ARC[Number(arcRange.value)]));
  const quiz = $('#quiz'), star = $('#quizStar');
  const starCopy = o('★ Lesson quiz complete', '★ 完成本课测验');
  let quizComplete = false;
  new MutationObserver(() => {
    if ($('.qnext', quiz).textContent === L(Lab.UI.again)) {
      quizComplete = true;
      star.textContent = L(starCopy);
    }
  }).observe(quiz, { childList: true, subtree: true });

  Lab.onLang(() => {
    stacks(POVS, povTemplates, Number(povRange.value));
    selectView();
    syncCourt();
    stacks(ARC, arcTemplates, Number(arcRange.value));
    selectArc();
    syncArc();
    $('#tth').innerHTML = TTH.map(par => `<p class="pov-reading">${par.map(text).join(Lab.lang === 'zh' ? '' : ' ')}</p>`).join('');
    $('#tthEnglish').innerHTML = Lab.lang === 'zh' ? TTH.map(par => `<p class="pov-reading">${par.map(line => escape(line.en)).join(' ')}</p>`).join('') : '';
    $('#poeEnglish').hidden = Lab.lang !== 'zh';
    $('#links').innerHTML = LINKS.map(link =>
      `<a class="linkcard" href="${link.u}" target="_blank" rel="noopener"><b>${text(link.t)}</b><span>${text(link.d)}</span></a>`).join('');
    if (quizComplete) star.textContent = L(starCopy);
    window.LabPinyin?.refresh();
  });

  Lab.readAll(() => {
    const reads = Lab.blockTexts($('main'));
    function add(node, language) {
      const unit = Lab.readUnits(node);
      if (unit) unit.parts.forEach(part => reads.push([part, language || unit.lang]));
    }
    function addCopy(copy, language) {
      const node = document.createElement('p');
      node.textContent = L(copy);
      add(node, language);
    }
    // Include inactive slider variants and closed reading panels in the audio pool.
    const variantIds = [povTemplates, voiceTemplates, clueTemplates, arcTemplates].flatMap(Object.keys);
    variantIds.forEach(id => {
      for (const node of $(id).children) {
        if (node.matches('dl,ul')) $$('dt,dd,li', node).forEach(child => add(child));
        else if (node.children.length && id === '#voiceNotes') [...node.children].forEach(child => add(child));
        else add(node, node.lang);
      }
    });
    $$('main details :is(summary,p,li),#gallery .lp-cap b,#links :is(b,span), main label').forEach(node => {
      if (!node.closest('[hidden],[data-noread]')) add(node, node.closest('[lang]')?.lang);
    });
    SORT.items.forEach(item => addCopy(item));
    ARC.forEach(item => reads.push([arcClip(item), Lab.lang]));
    [stillCourt, playCourt, pauseCourt, playArc, pauseArc, Lab.UI.listen, starCopy].forEach(copy => addCopy(copy));
    return reads;
  });
})();
