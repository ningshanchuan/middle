
(() => {
  const $ = Lab.$;
  const $$ = Lab.$$;
  const L = Lab.L;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = $('#veto-demo');
  const track = $('#vetoTrack');
  const status = $('#vetoStatus');
  const vetoReadout = status.closest('[role=status]');
  const house = $('#vetoHouse');
  const senate = $('#vetoSenate');
  const vetoText = [
    o('Congress sends the bill to the President.', '国会把法案送交总统。'),
    o('The veto stands. The bill stops here.', '否决仍然有效，法案到此为止。'),
    o('Both chambers reach two-thirds. The bill becomes law.', '两院均达到三分之二，法案成为法律。')
  ];
  let phase = 0;
  let replayTimers = [];
  let autoStart;

  function showPhase(next) {
    phase = next;
    track.dataset.phase = String(next);
    status.textContent = L(vetoText[next]);
  }

  function cancelReplay() {
    autoStart?.disconnect();
    replayTimers.forEach(clearTimeout);
    replayTimers = [];
  }

  function setVetoVotes(h, s) {
    for (const [input, value, chamber] of [[house, h, 'house'], [senate, s, 'senate']]) {
      input.value = value;
      $('#' + input.id + 'Out').textContent = value + '/' + FULL_VOTES[chamber];
      input.setAttribute('aria-valuetext', L(o(
        value + ' yes votes out of ' + FULL_VOTES[chamber] + '. ' + OVERRIDE[chamber] + ' needed.',
        FULL_VOTES[chamber] + '票中有' + value + '票赞成，需' + OVERRIDE[chamber] + '票。'
      )));
    }
    showPhase(hasOverride(h, s) ? 2 : 1);
  }

  function replayVeto() {
    cancelReplay();
    vetoReadout.setAttribute('aria-live', 'off');
    setVetoVotes(OVERRIDE.house - 1, OVERRIDE.senate);
    if (reduceMotion.matches) return;
    showPhase(0);
    replayTimers = [
      setTimeout(() => showPhase(1), 850),
      setTimeout(() => setVetoVotes(OVERRIDE.house, OVERRIDE.senate), 2350)
    ];
  }

  for (const input of [house, senate]) {
    input.addEventListener('pointerdown', cancelReplay);
    input.addEventListener('input', () => {
      cancelReplay();
      vetoReadout.setAttribute('aria-live', 'polite');
      setVetoVotes(+house.value, +senate.value);
    });
  }
  $('#vetoReplay').addEventListener('click', replayVeto);
  reduceMotion.addEventListener('change', () => {
    if (!reduceMotion.matches) return;
    cancelReplay();
    setVetoVotes(+house.value, +senate.value);
  });
  setVetoVotes(+house.value, +senate.value);
  if (!reduceMotion.matches && window.IntersectionObserver) {
    autoStart = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) replayVeto();
    });
    autoStart.observe(hero);
  }

  const votesByExample = {
    amend: Object.fromEntries(ORDER.filter(ab => ab !== 'RI').map(ab => [ab, true])),
    law: Object.fromEntries(ORDER.filter(ab => !['NC','GA','NH','RI','MD'].includes(ab)).map(ab => [ab, true]))
  };
  const articleState = { key: 'amend', votes: structuredClone(votesByExample) };
  const crisisTabs = $('#crises');

  function votePanel(key, votes) {
    const need = key === 'amend' ? 13 : 9;
    const blocked = key === 'amend' ? { RI:'against' } : { NC:'absent', GA:'absent', NH:'absent' };
    const yes = ORDER.filter(ab => votes[ab] && !blocked[ab]).length;
    const status = yes >= need
      ? o('The decision passes under the Articles.', '按《邦联条例》，这项决定获得通过。')
      : o('The proposal falls short under the Articles.', '按《邦联条例》，这项提案的赞成票不足。');
    const label = key === 'amend'
      ? o('1782 import tax proposal · Rhode Island opposes', '1782年进口税提案 · 罗得岛反对')
      : o('Example vote · three states absent', '模拟表决 · 三个州缺席');
    return '<div class="vote-example"><h4>' + L(label) + '</h4><div class="stv">' +
      ORDER.map(ab => {
        const state = blocked[ab] || (votes[ab] ? 'for' : 'against');
        const word = { for:o('yes','赞成'), against:o('no','反对'), absent:o('absent','缺席') }[state];
        const mark = { for:'✓', against:'×', absent:'–' }[state];
        const cls = { for:'yes', against:'no', absent:'abs' }[state];
        const name = L(S13[ab].n) + ' · ' + L(word);
        return '<button type="button" class="' + cls + '" data-vote-state="' + ab + '" title="' + name +
          '" aria-label="' + name + '" aria-pressed="' + String(state === 'for') + '"' +
          (blocked[ab] ? ' disabled' : '') + '>' + ab + ' ' + mark + '</button>';
      }).join('') + '</div><p class="vote-result" aria-live="polite"><b>' +
      L(o(yes + ' yes · ' + need + ' needed. ', yes + '票赞成，需' + need + '票。')) +
      '</b>' + L(status) + '</p></div>';
  }

  function articlePanel(c, votes = {}) {
    return '<div class="cpanel"><h3>' + L(c.t) + '</h3>' +
      (c.vote ? votePanel(c.vote, votes) : '') +
      '<div class="rule-pair"><p><b>' + L(o('Under the Articles','按《邦联条例》')) + '</b> ' + L(c.art) +
      '</p><p><b>' + L(o('Under the Constitution','按宪法')) + '</b> ' + L(c.con) + '</p></div></div>';
  }

  function renderArticles() {
    const c = CRISES.find(item => item.k === articleState.key);
    $('#cpanel').innerHTML = articlePanel(c, articleState.votes[c.vote]);
    $$('.crisis', crisisTabs).forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.k === c.k)));
  }

  crisisTabs.addEventListener('click', event => {
    const btn = event.target.closest('.crisis');
    if (!btn) return;
    articleState.key = btn.dataset.k;
    renderArticles();
  });
  $('#cpanel').addEventListener('click', event => {
    const btn = event.target.closest('[data-vote-state]');
    if (!btn) return;
    const votes = articleState.votes[articleState.key];
    const ab = btn.dataset.voteState;
    votes[ab] = !votes[ab];
    renderArticles();
    $('[data-vote-state="' + ab + '"]').focus({preventScroll:true});
  });

  const checkTopics = [
    o('Returning a bill','退回法案'), o('Overriding a veto','推翻否决'),
    o('Nominating a justice','提名大法官'), o('Reviewing a law','审查法律'),
    o('Approving a treaty','同意条约'), o('Impeachment and trial','弹劾与审判'),
    o('Reviewing a President’s actions','审查总统行为'), o('Changing the Constitution','修改宪法')
  ];
  const rightTopics = [
    o('Speech at school','在校表达意见'), o('A search at home','搜查住宅'),
    o('Testifying against yourself','自证其罪'), o('Waiting for a trial','等待审判'),
    o('An unusually harsh sentence','异常严厉的判决'), o('Soldiers in a home','民宅驻兵'),
    o('Freedom of the press','新闻出版自由'), o('A jury in a civil case','民事案件的陪审团'),
    o('Keeping and bearing arms','持有和携带武器'), o('Rights beyond the list','条文未列出的权利'),
    o('State driving rules','各州驾驶规则')
  ];
  const checkSelect = $('#checkSelect');
  const rightSelect = $('#rightSelect');
  const options = list => list.map((name, i) => '<option value="' + i + '">' + L(name) + '</option>').join('');
  const checksCard = i => {
    const c = CHECKS[i];
    return '<h4>' + L(checkTopics[i]) + '</h4><p>' + L(c.s) + '</p><p><b>' +
      L(c.opts[0]) + '</b></p><p>' + L(c.w) + '</p>';
  };
  const rightsCard = i => {
    const c = CASES[i];
    const amendment = o('Amendment ' + c.a, '第' + '一二三四五六七八九十'[c.a - 1] + '修正案');
    return '<h4>' + L(rightTopics[i]) + '</h4><p>' + L(c.s) + '</p><p><b>' +
      L(amendment) + ' · ' + L(AMD[c.a - 1]) + '</b></p><p>' + L(c.w) + '</p>';
  };

  function renderCheck() {
    const i = +checkSelect.value;
    $('#checkWorked').innerHTML = checksCard(i);
    triSvg(CHECKS[i].a, $('#exploreTri'), $('#exploreTriCap'));
  }

  function renderRight() {
    const i = +rightSelect.value;
    $('#rightNumber').textContent = CASES[i].a;
    $('#rightsWorked').innerHTML = rightsCard(i);
  }

  checkSelect.addEventListener('change', renderCheck);
  rightSelect.addEventListener('change', renderRight);

  function updateLanguage() {
    const alt = o('The words We the People on the original handwritten U.S. Constitution',
      '美国宪法手写原件上的开篇语“我们合众国人民”');
    $('.parchment img').alt = L(alt);
    showPhase(phase);
    const selectedC = +checkSelect.value;
    const selectedR = +rightSelect.value;
    checkSelect.innerHTML = options(checkTopics);
    checkSelect.value = selectedC;
    rightSelect.innerHTML = options(rightTopics);
    rightSelect.value = selectedR;
    const roles = $('#branchRoles');
    const open = $$('details', roles).map(d => d.open);
    roles.innerHTML = Object.entries(BR).map(([key, branch], i) =>
      '<details' + (open[i] ? ' open' : '') + '><summary>' + L(branch.n) + '</summary><p>' + L(branch.s) +
      '</p><ul>' + POWERS.filter(power => power.b === key).map(power =>
        '<li><b>' + L(power.t) + '.</b> ' + L(power.w) + '</li>'
      ).join('') + '</ul></details>').join('');
    crisisTabs.innerHTML = CRISES.map(c => '<button type="button" class="crisis" data-k="' + c.k + '">' + L(c.t) + '</button>').join('');
    renderArticles();
    renderCheck();
    renderRight();
  }
  Lab.onLang(updateLanguage);
  LabPinyin.refresh();

  function prepareMedia(root) {
    $$('.lp-credit, .lp-view .cap small', root).forEach(el => el.setAttribute('data-noread',''));
    $$('#gallery .lp-card', root).forEach(el => {
      const media = el.querySelector('.lp-imgwrap');
      const caption = el.querySelector('.lp-cap b');
      media.tabIndex = 0;
      media.setAttribute('role', 'button');
      media.setAttribute('aria-label', caption.textContent);
      const plain = [...caption.childNodes].map(node => node.matches?.('ruby.lpy') ?
        node.firstChild.textContent : node.textContent).join('');
      caption.dataset.readPara = JSON.stringify(Lab.paragraphClips(plain, Lab.lang));
      media.onkeydown = event => {
        if (!['Enter',' '].includes(event.key)) return;
        event.preventDefault();
        media.click();
      };
    });
  }
  prepareMedia(document);
  const mediaObserver = new MutationObserver(changes => {
    if (changes.some(change => change.target.closest?.('#gallery, .lp-view') ||
        Array.from(change.addedNodes).some(node => node.matches?.('.lp-view')))) prepareMedia(document);
  });
  mediaObserver.observe(document.body, {childList:true, subtree:true});

  Lab.registerPoolBlocks(() => $('#cpanel'), CRISES, (el,c) => {
    el.innerHTML = articlePanel(c, votesByExample[c.vote]);
  });
  Lab.registerPoolBlocks(() => $('#checkWorked'), CHECKS.map((_, i) => i), (el,i) => {
    el.innerHTML = checksCard(i);
  });
  Lab.registerPoolBlocks(() => $('#rightsWorked'), CASES.map((_, i) => i), (el,i) => {
    el.innerHTML = rightsCard(i);
  });
  Lab.registerPool(() => [
    ...vetoText, ...Object.values(ARROWS), ...PHOTOS, ...checkTopics, ...rightTopics,
    ...CHECKS.flatMap(c => [c.s, c.w, ...c.opts]), ...CASES.flatMap(c => [c.s, c.w]), ...AMD,
    ...Object.values(BR).flatMap(branch => [branch.n, branch.s])
  ].map(pair => [L(pair), Lab.lang]));

  Lab.registerPool(() => {
    const details = $$('.peek, .branch-roles details, .teacher');
    const states = details.map(el => el.open);
    const report = [];
    const savedMap = {...App};
    const savedVotes = V;
    const savedBill = {...B};
    try {
      details.forEach(el => { el.open = true; });
      for (const el of details) report.push(...Lab.blockTexts(el));
      const captureState = () => {
        renderInfo();
        const info = $('#info');
        report.push(...Lab.blockTexts(info));
        const join = isZh() ? '。' : '. ';
        const speech = [info.querySelector('h3').textContent, info.querySelector('.date').textContent,
          $$('#info li').map(li => li.textContent).join(' ')].join(join);
        report.push([speech, Lab.lang]);
      };
      App.mode = 'ratify';
      for (const ab of ORDER) {
        App.sel = ab;
        App.day = 0;
        captureState();
        App.day = dIdx(S13[ab].rat);
        captureState();
      }
      for (const event of EV) {
        App.day = event.i;
        renderPanel();
        report.push(...Lab.blockTexts($('#ycBox')), ...Lab.blockTexts($('#cnBox')));
      }
      App.mode = 'votes';
      for (const plan of Object.keys(PLANS)) {
        App.plan = plan;
        for (const fraction of [0, .6, 1]) {
          App.f = fraction;
          V = votes(plan, fraction);
          renderPanel();
          report.push(...Lab.blockTexts($('#ycBox')));
          for (const ab of ORDER) {
            App.sel = ab;
            captureState();
          }
        }
      }
      for (let step = 0; step < BSTEPS.length; step++) {
        B.step = step;
        B.end = null;
        renderB();
        report.push(...Lab.blockTexts($('#bScene')));
      }
    } finally {
      details.forEach((el, i) => { el.open = states[i]; });
      Object.assign(App, savedMap);
      V = savedVotes;
      Object.assign(B, savedBill);
      renderInfo();
      renderPanel();
      renderB();
    }
    return report;
  });
})();

