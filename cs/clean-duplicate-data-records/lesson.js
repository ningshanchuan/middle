(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const t = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const safe = text => String(text).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const text = pair => safe(L(pair));
  const dotSpaces = title => title.replaceAll(' ', '·');

  const words = {
    title: t('Three Cards List Two Editions', '三张目录卡记录了两个版本'),
    raw: t('Imported title', '导入时的书名'), year: t('Publication year', '出版年份'), edition: t('Edition', '版本'),
    code: t('Edition ID', '版本编号'), blank: t('Blank', '空缺'), first: t('First edition', '第一版'), revised: t('Revised edition', '修订版'),
    editionPending: t('Edition to verify', '版本待核实'),
    original: t('The matching key is the title as typed.', '直接用导入的书名作比对键。'),
    normalized: t('The matching key is the title after applying your formatting rules.', '用整理后的书名作比对键。'),
    withId: t('The matching key uses the title and edition ID. A row with a blank ID stays on its own.', '同时用书名和版本编号作比对键。编号空缺的记录先单独放置。'),
    cluster: t('Suggested group', '待核查的一组'), single: t('Single row under this rule', '按此规则单独成组'), missing: t('ID missing. Check the source.', '编号空缺，请查原始来源。'),
    review: t('Compare', '比对'), fragment: t('Check the source slip before filing this pair.', '先核对纸质底单，再决定怎样上架。'),
    waiting: t('Try moving the cards onto the shelf. You can change the filing any time.', '试着把卡片归入目录，之后还可以调整。'),
    merged: t('Both source cards now link to one entry. The originals are still available.', '两张原始卡片已关联到同一条目录记录，原始清单仍可查看。'),
    split: t('The two editions now occupy separate shelf entries.', '两个版本现在各占一条目录记录。'),
    mixed: t('The revised edition lost its own shelf entry. Shelve it separately to make it findable again.', '修订版没有单独的目录条目了。把它分开上架，就能单独查到。'),
    doubled: t('The shelf shows the same edition twice. Filing both cards together counts that edition once.', '同一个版本在目录里出现了两次。把两张卡合为一条，这个版本就只算一次。'),
    pending: t('The shelf counts each unfiled card separately. Watch the total change as you file.', '尚未整理的卡片暂时各算一条。上架时，可以观察总数怎样变化。'),
    revisit: t('The shelf is a draft. Reopen a comparison to check which cards share an entry.', '这是暂存目录。可以再次比对卡片，看看哪些卡片归在同一条记录下。'),
    done: t('★ Shelf ready. Every edition has its own entry.', '★ 整理完成。每个版本各有一条目录记录。'),
    empty: t('Your filing decisions will appear here.', '这里会记录你的整理操作。'),
    logMerge: t('Filed as one entry', '合为一条目录记录'), logSplit: t('Shelved separately', '分开上架'),
    pause: t('Pause the cart', '暂停书车演示'), replay: t('Replay the cart', '重播书车演示'), resume: t('Resume the cart', '继续书车演示'),
    video: t('Google Refine data transformation demonstration (English)', 'Google Refine 数据转换演示（英语）'),
    drawersAlt: t('Rows of wooden catalog drawers with label holders and metal pulls', '成排的木质目录抽屉，带有标签框和金属拉手'),
    facetAlt: t('OpenRefine facet panel listing values and counts for a country column', 'OpenRefine 分面面板，列出国家列中的各个值和相应行数'),
    facetAll: t('Showing the whole list.', '显示全部记录。'),
    facetSome: t('Showing the selected edition.', '显示所选版本的记录。'),
    standard: t('China Information Technology · Stage 4 · Organizing and verifying data', '义务教育信息科技 · 第四学段 · 数据整理和核验'),
    voice: t('Read-aloud voice', '选择朗读声音')
  };
  const cartScenes = [
    t('The first card rolls in.', '第一张目录卡先到。'),
    t('The same edition arrives from another branch.', '另一家分馆也送来了这个版本的卡片。'),
    t('The revision has its own edition ID.', '修订版有自己的版本编号。'),
    t('The duplicate cards link up. The revision keeps its own spot.', '两张重复卡归为一条，修订版单独上架。')
  ];

  const titles = {
    moon: t('Moon Atlas', '月球图鉴'), river: t('River Notes', '河流笔记'), moss: t('Moss Maps', '苔藓地图'),
    harbor: t('Harbor Lights', '港湾灯火'), tides: t('Tide Notes', '潮汐笔记'), sails: t('Paper Sails', '纸帆')
  };
  const row = (title, raw, year, edition, code) => ({ title, raw, year, edition, code });
  const pair = (left, right, label, evidence, same, needsSlip = false, slipEdition = '') => ({ left, right, label, evidence, same, needsSlip, slipEdition });
  const sets = {
    atlas: {
      sources: [t('North branch list', '北馆清单'), t('East branch list', '东馆清单')],
      note: t('Two public library branches sent these fictional records. Each card describes an edition.', '这是两家公共图书馆分馆送来的虚构清单，每张卡片描述一个版本。'),
      rows: {
        A1: row('moon', 'Moon Atlas', 2021, 'first', 'M21'), A2: row('river', 'River Notes', 2020, 'first', 'R20'),
        A3: row('moss', 'Moss Maps', 2023, 'first', 'G23'), B1: row('moon', ' MOON  ATLAS ', 2021, 'first', 'M21'),
        B2: row('moon', 'Moon Atlas', 2024, 'revised', 'M24'), B3: row('river', 'River Notes', 2020, '', '')
      },
      pairs: [
        pair('A1', 'B1', t('Moon Atlas · M21 and M21', '月球图鉴 · M21 与 M21'), t('Both source slips list the same first edition. The letter case and spacing changed during entry.', '两张底单都指向同一个第一版。录入时，字母大小写和空格写法不同。'), true),
        pair('A1', 'B2', t('Moon Atlas · M21 and M24', '月球图鉴 · M21 与 M24'), t('The 2024 revision has an updated lunar map and its own edition ID. Both editions belong in the catalog.', '2024 年修订版更新了月球地图，有自己的版本编号。两个版本都应保留。'), false),
        pair('A2', 'B3', t('River Notes · blank ID', '河流笔记 · 编号空缺'), t('The east branch slip lists the 2020 first edition with ID R20. The code was left out of the export.', '东馆底单写着 2020 年第一版，编号 R20。导出清单时漏掉了这个编号。'), true, true)
      ]
    },
    harbor: {
      sources: [t('Fair entrance list', '书展入口展台清单'), t('Fair reading room list', '书展阅览室清单')],
      note: t('Two displays at a fictional book fair sent new lists. Check the missing ID again in this set.', '虚构书展的两个展区送来了新清单。再查一查这次空缺的编号。'),
      rows: {
        A1: row('harbor', 'Harbor Lights', 2022, 'first', 'H22'), A2: row('tides', 'Tide Notes', 2023, 'first', 'T23'),
        A3: row('sails', 'Paper Sails', 2024, 'first', 'P24'), B1: row('harbor', ' HARBOR  LIGHTS ', 2022, 'first', 'H22'),
        B2: row('harbor', 'Harbor Lights', 2025, 'revised', 'H25'), B3: row('tides', 'Tide Notes', null, '', '')
      },
      pairs: [
        pair('A1', 'B1', t('Harbor Lights · H22 and H22', '港湾灯火 · H22 与 H22'), t('Both lists point to the 2022 first edition. Only the letter case and spacing differ.', '两份清单都指向 2022 年第一版，只有字母大小写和空格写法不同。'), true),
        pair('A1', 'B2', t('Harbor Lights · H22 and H25', '港湾灯火 · H22 与 H25'), t('The 2025 revision added photographs. Its edition ID differs from the first edition’s ID.', '2025 年修订版增添了照片，版本编号和第一版不同。'), false),
        pair('A2', 'B3', t('Tide Notes · blank ID', '潮汐笔记 · 编号空缺'), t('The reading room slip lists the 2025 revised edition, ID T25. The entrance list has the 2023 first edition.', '阅览室底单写着 2025 年修订版，编号 T25。入口展台列的是 2023 年第一版。'), false, true, 'revised')
      ]
    }
  };

  const quiz = [
    { q: t('One catalog card lists a title, a year, and an ID. What is the year on that card?', '一张目录卡上有书名、年份和编号。其中的年份是什么？'),
      options: [t('A field in a record', '记录中的一个字段'), t('A whole record', '一条完整记录'), t('A catalog', '一份目录'), t('A duplicate pair', '一对重复记录')], answer: 0,
      explain: t('The whole card is a record. Its year is one field.', '整张卡是一条记录，年份是其中的一个字段。') },
    { q: t('Both formatting rules are on. What does “·WIND··MAPS·” become? Each dot marks a space.', '同时整理大小写和空格后，“·WIND··MAPS·”会变成什么？每个圆点表示一个空格。'),
      options: [t('wind maps', 'wind maps'), t('WIND MAPS', 'WIND MAPS'), t('windmaps', 'windmaps'), t('Wind Maps', 'Wind Maps')], answer: 0,
      explain: t('The case rule lowercases letters. The space rule leaves one space between the words.', '大小写规则把字母转成小写。空格规则只在两个单词间保留一个空格。') },
    { q: t('Two cards share a normalized title, but their editions and IDs differ. How should you file them?', '两张卡片规范化后的书名相同，但版本和编号都不同。应怎样上架？'),
      options: [t('Keep an entry for each edition', '每个版本各保留一条'), t('Keep only the oldest one', '只留最早的一张'), t('Merge them because the title matches', '书名相同就合并'), t('Remove both IDs', '去掉两个编号')], answer: 0,
      explain: t('A title can belong to several editions. The edition and ID fields distinguish these two.', '同一书名可以有多个版本。版本和编号字段能区分这两条。') },
    { q: t('One ID is blank. The title matches another row. What would help verify the match?', '一条记录缺少编号，书名与另一条相同。什么能帮助核实两条是否重复？'),
      options: [t('Check the edition details on the original source slip', '查原始底单的版本信息'), t('Replace both IDs with zero', '把两个编号都改成零'), t('Use the first row on the screen', '直接选屏幕上的第一行'), t('Assume a blank ID matches any ID', '把空编号当作任意编号')], answer: 0,
      explain: t('The source slip may list the edition or ID. Use it to check whether the two records describe the same edition.', '底单可能写着版本或编号，用它来核对两条记录是否指向同一版本。') },
    { q: t('What is a weakness of using title alone as the key for an edition catalog?', '在按版本整理的目录中，只用书名作为比对键有什么缺点？'),
      options: [t('Different editions can share a title', '不同版本可能同名'), t('Every title is a number', '书名都是数字'), t('It counts every copy by barcode', '它会按条码统计每一册'), t('All titles are blank', '所有书名都是空的')], answer: 0,
      explain: t('A useful key for this task needs to tell distinct editions apart.', '这项任务用到的键应能区分不同版本。') },
    { q: t('Nine source rows contain two verified duplicate pairs. The pairs share no rows. How many entries remain?', '9 条原始记录中有两对核实过的重复项，两对之间没有重叠记录。最后有多少条？'),
      options: [t('7 entries', '7 条'), t('5 entries', '5 条'), t('9 entries', '9 条'), t('11 entries', '11 条')], answer: 0,
      explain: t('Each pair becomes one entry, so the count falls by one per pair. Nine minus two is seven.', '每对由两条变成一条，所以各少算一条。9 减 2 等于 7。') },
    { q: t('Two physical copies have the same ISBN and different library barcodes. What may the catalog count?', '两册实体书的 ISBN 相同，馆藏条码不同。目录可以怎样统计？'),
      options: [t('One edition and two copies', '1 个版本、2 册书'), t('Two editions and one copy', '2 个版本、1 册书'), t('Two editions in every case', '一定是 2 个版本'), t('One copy in every case', '一定只有 1 册书')], answer: 0,
      explain: t('An ISBN usually identifies the edition and format. Each barcode tracks an individual physical copy.', 'ISBN 通常用来识别版本和装帧。每个馆藏条码可以对应一册实体书。') },
    { q: t('A library notices a revision is missing after a merge. What helps it recover and explain the change?', '一次合并后，图书馆发现修订版不见了。什么能帮助恢复并说明改动？'),
      options: [t('Original rows and a change history', '原始记录和整理历史'), t('The final count alone', '只有最终条数'), t('A larger title font', '更大的书名字体'), t('A blank replacement row', '一条空白的替换记录')], answer: 0,
      explain: t('The source rows preserve the evidence. The history shows what was filed together and can be undone.', '原始记录保留了证据。整理历史能查到合并了什么，也能据此撤销操作。') }
  ];

  const workspace = Object.fromEntries(Object.keys(sets).map(key => [key, {
    lower: false, spaces: false, useId: false, selected: 0, actions: [], checkedSlips: new Set(), openSlips: new Set()
  }]));
  let active = 'atlas';
  const current = () => workspace[active];
  const list = () => sets[active];

  function normalizeTitle(raw, rules) {
    let title = raw;
    if (rules.lower) title = title.toLowerCase();
    if (rules.spaces) title = title.trim().replace(/\s+/g, ' ');
    return title;
  }

  function groupCandidates() {
    const groups = new Map();
    const rules = current();
    for (const [id, record] of Object.entries(list().rows)) {
      const title = normalizeTitle(record.raw, rules);
      const code = rules.useId ? record.code : null;
      const missing = rules.useId && !code;
      const key = JSON.stringify([title, code, missing ? id : null]);
      if (!groups.has(key)) groups.set(key, { title, code, missing, rows: [] });
      groups.get(key).rows.push(id);
    }
    return [...groups.values()].sort((a, b) => b.rows.length - a.rows.length);
  }

  function renderGroups(animate = false) {
    const rules = current();
    $('ruleNote').textContent = L(rules.useId ? words.withId : rules.lower || rules.spaces ? words.normalized : words.original);
    $('candidateList').innerHTML = groupCandidates().map(group => {
      const clustered = group.rows.length > 1;
      const note = group.missing ? words.missing : clustered ? words.cluster : words.single;
      const comparisons = list().pairs.map(({ left, right }, index) => group.rows.includes(left) && group.rows.includes(right) ? index : -1).filter(index => index !== -1);
      const codes = group.rows.map(id => `<span class="row-tag" data-noread>${id}</span>`).join('');
      const compare = comparisons.map(index => `<button class="desk-btn" type="button" data-compare="${index}" aria-label="${text(words.review)} ${text(list().pairs[index].label)}">${text(words.review)} <span data-noread>&nbsp;${list().pairs[index].right}</span></button>`).join('');
      return `<div class="candidate-group${clustered ? ' cluster' : ''}${animate ? ' changed' : ''}">
        <div><span class="key-text" data-noread lang="en">${safe(dotSpaces(group.title))}${group.code ? ` · ${safe(group.code)}` : ''}</span><span class="key-note">${text(note)}</span></div>
        <div class="row-tags">${codes}</div>${compare ? `<div class="catalog-actions group-links">${compare}</div>` : ''}</div>`;
    }).join('');
  }

  const field = (label, value, extra = '') => `<dt>${text(label)}</dt><dd ${extra}>${value}</dd>`;
  function sourceCard(id) {
    const record = list().rows[id];
    const edition = words[record.edition] || words.blank;
    return `<div class="source-card">
      <strong>${text(titles[record.title])} <span class="row-tag" data-noread>${id}</span></strong>
      <dl>${field(words.raw, safe(dotSpaces(record.raw)), 'data-noread lang="en"')}
        ${field(words.year, record.year || text(words.blank), record.year ? 'data-noread' : '')}
        ${field(words.edition, text(edition))}
        ${field(words.code, record.code || text(words.blank), record.code ? 'data-noread' : '')}</dl></div>`;
  }

  function decisions() {
    return new Map(current().actions.map(action => [action.index, action.merge]));
  }

  function decisionText() {
    const state = current();
    const comparison = list().pairs[state.selected];
    const merged = decisions().get(state.selected);
    if (merged === undefined) return comparison.needsSlip && !state.checkedSlips.has(state.selected) ? words.fragment : words.waiting;
    if (merged) return comparison.same ? words.merged : words.mixed;
    return comparison.same ? words.doubled : words.split;
  }

  function renderDecision() {
    const state = current();
    const comparison = list().pairs[state.selected];
    const merged = decisions().get(state.selected);
    $('decision').textContent = L(decisionText());
    const locked = comparison.needsSlip && !state.checkedSlips.has(state.selected);
    $('mergePair').disabled = locked;
    $('splitPair').disabled = locked;
    $('mergePair').setAttribute('aria-pressed', merged === true);
    $('splitPair').setAttribute('aria-pressed', merged === false);
  }

  function renderReview() {
    const state = current();
    const data = list();
    const comparison = data.pairs[state.selected];
    $('reviewTabs').innerHTML = data.pairs.map(({ label }, index) => `<button type="button" class="desk-btn" data-pair="${index}" aria-pressed="${index === state.selected}">${text(label)}</button>`).join('');
    $('compareCards').innerHTML = sourceCard(comparison.left) + sourceCard(comparison.right);
    $('slipText').textContent = L(comparison.evidence);
    $('sourceSlip').open = state.openSlips.has(state.selected);
    renderDecision();
  }

  function renderShelf(filedIndex) {
    const data = list();
    const filed = decisions();
    const combined = new Map(data.pairs.flatMap(({ left, right }, index) => filed.get(index) ? [[right, left]] : []));
    const visible = Object.entries(data.rows).filter(([id]) => !combined.has(id));
    $('rawCount').textContent = Object.keys(data.rows).length;
    $('shelfCount').textContent = visible.length;
    $('reviewCount').textContent = visible.length;
    $('shelf').innerHTML = visible.map(([id, record]) => {
      const references = [id, ...[...combined].filter(([, left]) => left === id).map(([right]) => right)];
      const affected = data.pairs[filedIndex];
      const arriving = affected && (id === affected.right || id === affected.left);
      const slip = data.pairs.find(({ right }, index) => id === right && filed.get(index) === false);
      const edition = record.edition || slip?.slipEdition || 'editionPending';
      return `<div class="shelf-book${edition === 'revised' ? ' revision' : ''}${arriving ? ' arriving' : ''}">
        <strong>${text(titles[record.title])}</strong><small>${text(words[edition])} <span data-noread>· ${references.join(' + ')}</span></small></div>`;
    }).join('');
    const done = data.pairs.every(({ same }, index) => filed.get(index) === same);
    $('shelfMessage').textContent = L(done ? words.done : filed.size === data.pairs.length ? words.revisit : words.pending);
    $('historyList').innerHTML = current().actions.length
      ? current().actions.map(({ index, merge }) => `<li><span data-noread>${data.pairs[index].left} + ${data.pairs[index].right} · </span>${text(merge ? words.logMerge : words.logSplit)}</li>`).join('')
      : `<li>${text(words.empty)}</li>`;
    $('undo').disabled = current().actions.length === 0;
  }

  function renderWorkspace() {
    $('setNote').textContent = L(list().note);
    document.querySelectorAll('[data-set]').forEach(button => button.setAttribute('aria-pressed', button.dataset.set === active));
    for (const rule of ['lower', 'spaces', 'useId']) $(rule).checked = current()[rule];
    $('originalLists').innerHTML = list().sources.map((source, index) => {
      const prefix = index === 0 ? 'A' : 'B';
      const rows = Object.entries(list().rows).filter(([id]) => id.startsWith(prefix));
      return `<div><strong>${text(source)}</strong>${rows.map(([id]) => sourceCard(id)).join('')}</div>`;
    }).join('');
    renderGroups();
    renderReview();
    renderShelf();
  }

  function selectPair(index, focusReview) {
    const state = current();
    state.selected = index;
    renderReview();
    if (focusReview) $('reviewTabs').querySelector(`[data-pair="${index}"]`).focus();
  }

  function filePair(merge) {
    const state = current();
    const index = state.selected;
    if (list().pairs[index].needsSlip && !state.checkedSlips.has(index)) return;
    if (decisions().get(index) === merge) return;
    state.actions.push({ index, merge });
    renderShelf(index);
    renderDecision();
  }

  $('listControls').addEventListener('click', event => {
    const button = event.target.closest('[data-set]');
    if (!button || active === button.dataset.set) return;
    active = button.dataset.set;
    renderWorkspace();
  });
  $('rules').addEventListener('change', event => {
    current()[event.target.id] = event.target.checked;
    renderGroups(true);
  });
  $('candidateList').addEventListener('click', event => {
    const button = event.target.closest('[data-compare]');
    if (button) selectPair(Number(button.dataset.compare), true);
  });
  $('reviewTabs').addEventListener('click', event => {
    const button = event.target.closest('[data-pair]');
    if (button) selectPair(Number(button.dataset.pair), true);
  });
  $('sourceSlip').addEventListener('toggle', () => {
    const state = current();
    if ($('sourceSlip').open) {
      state.checkedSlips.add(state.selected);
      state.openSlips.add(state.selected);
    } else {
      state.openSlips.delete(state.selected);
    }
    renderDecision();
  });
  $('mergePair').addEventListener('click', () => filePair(true));
  $('splitPair').addEventListener('click', () => filePair(false));
  $('undo').addEventListener('click', () => {
    const last = current().actions.pop();
    if (!last) return;
    selectPair(last.index, false);
    renderShelf(last.index);
    if ($('undo').disabled) $('reviewTabs').querySelector(`[data-pair="${last.index}"]`).focus();
  });
  $('readDecision').addEventListener('click', () => {
    const state = current();
    const hasDecision = decisions().has(state.selected);
    const copy = state.openSlips.has(state.selected) && !hasDecision ? list().pairs[state.selected].evidence : decisionText();
    Lab.speak(L(copy));
  });
  $('readCount').addEventListener('click', () => {
    const raw = $('rawCount').textContent;
    const count = $('shelfCount').textContent;
    Lab.speak(Lab.lang === 'zh' ? `${raw} 条原始记录，${count} 条暂存目录条目。` : `${raw} source rows. ${count} draft catalog entries.`);
  });

  let facet = 'all';
  function renderFacet() {
    $('facetChoices').querySelectorAll('[data-facet]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.facet === facet);
    });
    $('facetRows').querySelectorAll('li').forEach(item => { item.hidden = facet !== 'all' && item.dataset.edition !== facet; });
    $('facetStatus').textContent = L(facet === 'all' ? words.facetAll : words.facetSome);
  }
  $('facetChoices').addEventListener('click', event => {
    const button = event.target.closest('[data-facet]');
    if (!button || button.dataset.facet === facet) return;
    facet = button.dataset.facet;
    renderFacet();
  });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const lastStage = cartScenes.length - 1;
  let stage = lastStage;
  let timer = 0;
  function setStage(value) {
    stage = value;
    $('cartDemo').dataset.step = value;
    document.querySelectorAll('[data-arrival]').forEach(card => {
      const arrival = Number(card.dataset.arrival);
      card.setAttribute('aria-hidden', arrival > value || (arrival === 1 && value === lastStage));
    });
    renderCart();
  }
  function renderCart() {
    $('cartPlay').textContent = L(timer ? words.pause : stage < lastStage ? words.resume : words.replay);
    const status = L(cartScenes[stage]);
    if ($('cartStatus').textContent !== status) $('cartStatus').textContent = status;
  }
  function stopCart() {
    clearTimeout(timer);
    timer = 0;
    renderCart();
  }
  function runCart() {
    timer = setTimeout(() => {
      timer = 0;
      setStage(stage + 1);
      if (stage < lastStage) runCart();
    }, stage === 2 ? 1800 : 1100);
    renderCart();
  }
  $('cartPlay').addEventListener('click', () => {
    if (timer) { stopCart(); return; }
    if (stage === lastStage) setStage(0);
    runCart();
  });
  $('cartStep').addEventListener('click', () => {
    stopCart();
    setStage((stage + 1) % cartScenes.length);
  });
  reduce.addEventListener('change', event => {
    if (event.matches) { stopCart(); setStage(lastStage); }
  });

  function localizeVideo(frame) {
    const videoLang = Lab.lang === 'zh' ? 'zh-CN' : 'en';
    const source = `https://www.youtube-nocookie.com/embed/cO8NVCs_Ba0?hl=${videoLang}&cc_lang_pref=${Lab.lang}`;
    frame.title = L(words.video);
    if (frame.src !== source) frame.src = source;
  }
  $('loadVideo').addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    localizeVideo(frame);
    $('videoFrame').replaceChildren(frame);
    $('videoFrame').hidden = false;
    $('closeVideo').hidden = false;
    $('loadVideo').hidden = true;
    frame.focus();
  });
  $('closeVideo').addEventListener('click', () => {
    $('videoFrame').replaceChildren();
    $('videoFrame').hidden = true;
    $('closeVideo').hidden = true;
    $('loadVideo').hidden = false;
    $('loadVideo').focus();
  });

  const bilingual = pairs => pairs.flatMap(value => [[value.en, 'en'], [value.zh, 'zh']]);
  const uiCopy = [
    ...Object.values(words), ...Object.values(titles), ...cartScenes,
    ...Object.values(sets).flatMap(set => [set.note, ...set.sources, ...set.pairs.flatMap(item => [item.label, item.evidence])]),
    ...Array.from(document.querySelectorAll('.catalog-hero [data-zh], main [data-zh]'), el => t(el.dataset.en || el.textContent.trim(), el.dataset.zh))
  ];
  if (Lab.readAll) Lab.readAll(() => bilingual(uiCopy));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(bilingual([
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...quiz.flatMap(({ q, options, answer, explain }) => [
        q, ...options, explain, t(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)
      ])
    ]));
  }

  Lab.ready(() => {
    const host = $('catalogQuiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = host.querySelector('.qtext');
    question.tabIndex = -1;
    const feedback = host.querySelector('.feedback');
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    feedback.before(announcement);
    announcement.append(feedback, host.querySelector('.explain'));
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) host.querySelector('.qnext').focus({ preventScroll: true });
      if (event.target.closest('.qnext')) question.focus();
    });
    setStage(reduce.matches ? lastStage : 0);
    if (!reduce.matches) runCart();
  });
  Lab.onLang(() => {
    const crumb = document.querySelector('.lab-nav .crumb');
    if (crumb) {
      const name = crumb.querySelector('.t') || crumb.appendChild(document.createElement('span'));
      name.className = 't';
      name.textContent = '/ ' + L(words.title);
    }
    document.title = L(words.title) + ' · ' + L(Lab.UI.home);
    const footer = document.querySelector('.lab-footer > p');
    if (footer) footer.textContent = L(words.standard);
    document.querySelectorAll('.lab-lang [data-lang]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang);
    });
    for (const [selector, label] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', words.voice]]) {
      const control = document.querySelector(selector);
      if (!control) continue;
      control.title = L(label);
      control.setAttribute('aria-label', L(label));
    }
    $('drawerPhoto').alt = L(words.drawersAlt);
    $('facetPhoto').alt = L(words.facetAlt);
    renderCart();
    renderWorkspace();
    renderFacet();
    const frame = $('videoFrame').querySelector('iframe');
    if (frame) localizeVideo(frame);
  });
})();
