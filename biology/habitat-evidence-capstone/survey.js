(() => {
  const { $, $$, L } = Lab;
  const clips = [];
  const t = (en, zh) => {
    clips.push([en, 'en'], [zh, 'zh']);
    return {en, zh};
  };
  const text = (node, pair) => { node.textContent = L(pair); };
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const say = pair => esc(L(pair));
  const live = (en, zh) => Lab.lang === 'zh' ? zh : en;
  const plots = ['A', 'B', 'C'];
  const assets = 'habitat-evidence-capstone/';
  const T = {
    meadow: t('Sunny meadow', '向阳草地'),
    woodland: t('Shady woodland edge', '林缘阴地'),
    visit1: t('Visit 1', '第一次调查'),
    visit2: t('Visit 2', '第二次调查'),
    pause: t('Pause sweep', '暂停扫视'),
    play: t('Sweep the windows', '自动扫视'),
    motionReduced: t('Sweep off · reduced motion', '已关闭扫视 · 减少动态效果'),
    add: t('Add 30 seconds', '增加 30 秒'),
    remove: t('Remove 30 seconds', '减少 30 秒'),
    match: t('Matched effort · equal area and equal time', '取样力度一致 · 面积和时间都相同'),
    mismatch: t('Search times differ. Match them for a fair comparison.', '两处搜索时间不同。统一时间再比较。'),
    noTime: t('Give each plot some search time.', '给每处样方分配一些搜索时间。'),
    empty: t('Add search time to bring the first photos into view.', '增加搜索时间，就能看到第一批照片。'),
    noneSide: t('No photo records at this effort.', '当前取样力度下没有照片记录。'),
    photo: t('Photo record', '照片记录'),
    photoSource: t('Wikimedia Commons source', '维基共享资源来源'),
    photoCredit: t('Photo', '照片'),
    publicDomain: t('Public domain', '公有领域'),
    blurCredit: t('Teaching blur applied', '教学用模糊处理'),
    clue: t('Visible clue', '可见线索'),
    key: t('Compare with the photo key', '对照照片检索表'),
    pick: t('Browse the reference photos', '浏览参照照片'),
    fit: t('This reference shares the visible features. You can save the name or keep it uncertain.', '这份参照与照片中可见的特征吻合。可以记下物种名，也可以标为待定。'),
    compare: t('Look at the clue above as you browse the reference photos.', '浏览参照照片时，可以对照上面列出的线索。'),
    otherRef: t('Compare this reference with the clue above. Choose the suggested match again to file its name.', '把这份参照和上面的线索对照。若要记下物种名，可切回建议的参照。'),
    noMatch: t('Keep this record uncertain until you have a clearer photo.', '把这条记录保留为待定，等有了更清楚的照片再辨认。'),
    zoomIn: t('Enlarge photo', '放大照片'),
    zoomOut: t('Show whole photo', '查看完整照片'),
    blur: t('The image shows an insect shape. Its finer features are blurred.', '照片里有昆虫的轮廓，细节看不清。'),
    supported: t('Save species name', '记下物种名'),
    uncertain: t('File as uncertain', '标为待定'),
    pending: t('Awaiting review', '待查看'),
    filed: t('Trait match filed', '已按特征归档'),
    unsure: t('Filed as uncertain', '已标为待定'),
    next: t('Next photo →', '下一张照片 →'),
    bothOpen: t('Both visits use the current plots and search times. You can revisit either photo tray.', '两次调查使用当前选定的样方和搜索时间，可以随时翻看任一轮照片。'),
    tallySelected: [t('Reading selection · Visit 1', '朗读已选：第一次调查'), t('Reading selection · Visit 2', '朗读已选：第二次调查')],
    speechUnavailable: t('This browser has no speech voice. Both tallies are displayed above.', '此浏览器无法朗读。两次调查的统计都列在上方。'),
    speechError: t('The speech voice could not play. Both tallies are displayed above.', '语音播放失败。两次调查的统计都列在上方。'),
    exampleLoaded: t('Example loaded. Both visits now use plot B and 60 seconds per plot.', '示例已载入。两次都选用 B 样方，每处搜索 60 秒。'),
    incomplete: t('Draft · photos are still awaiting review.', '草稿 · 还有照片待查看。'),
    noComparison: t('Match search time before drawing a comparison.', '先统一搜索时间，再比较两处的调查结果。'),
    startBrief: t('Pin the two visits to show how your finding changed.', '把两轮调查的证据放进来，看看结论怎样变化。'),
    placeA: t('Pin Visit 1 tally', '加入第一次调查统计'),
    placeB: t('Pin Visit 2 tally', '加入第二次调查统计'),
    limitTitle: t('Choose a limitation', '选择一项调查局限'),
    limitVisibility: t('Hidden or inactive species can escape detection.', '躲藏或不活跃的生物可能没被发现。'),
    limitPhoto: t('Unclear photos may leave some species out of the tally.', '照片不清楚时，有些物种暂时无法计入。'),
    limitCoverage: t('One plot in each habitat gives a small sample.', '每处生境只调查一个样方，取样范围较小。'),
    firstFinding: t('Initial finding', '初步结论'),
    revisedFinding: t('Finding after the return', '再访后的结论'),
    newIds: t('Species newly identified on the return', '再访中新辨认出的物种'),
    combined: t('Distinct species across both visits', '两次共辨认出多少种'),
    noneFiled: t('No names filed yet', '尚未记下物种名'),
    noNewIds: t('None in this sample', '本次样方中没有'),
    comparison: [
      t('We recorded more species in the sunny meadow.', '向阳草地记录到的物种更多。'),
      t('We recorded the same number of species in both plots.', '两处样方记录到的物种数相同。'),
      t('We recorded more species at the shady woodland edge.', '林缘阴地记录到的物种更多。')
    ],
    shifted: t('The comparison changed after the return visit.', '再访后，两地的比较结果发生了变化。'),
    held: t('The second visit showed the same pattern between these plots.', '再访时，两处样方仍呈现相同的比较结果。'),
    complete: t('★ Field brief complete', '★ 调查简报已完成'),
    wingGroup: t('Insects · wings and body shape', '昆虫 · 翅和身体的形状'),
    flowerGroup: t('Plants · flower clusters', '植物 · 花的排列'),
    leafGroup: t('Plants · leaves and fronds', '植物 · 叶和蕨叶'),
    chooseLimit: t('Add one limitation to finish the brief.', '写入一项局限，完成调查简报。')
  };
  const habitats = [T.meadow, T.woodland];
  const visits = [T.visit1, T.visit2];

  function species(name, scientific, traits, clue, group, filename, author, license, licenseUrl) {
    return {name, scientific, traits, clue, group, author, license, licenseUrl,
      page: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(filename)};
  }
  const guide = {
    goldenrod: species(t('Canada goldenrod', '加拿大一枝黄花'), 'Solidago canadensis',
      t('Many very small flower heads branch into a tapered spray.', '许多很小的头状花序分枝排列，上窄下宽。'),
      t('Look along the edges of the pointed cluster of tiny flower heads.', '沿着尖塔形花簇的边缘，找一找细小的头状花序。'),
      T.flowerGroup, 'Solidago_canadensis_flower.jpg', 'Willow Coville', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'),
    clover: species(t('White clover', '白车轴草'), 'Trifolium repens',
      t('Many little tubular flowers form one rounded head.', '许多短管状的小花聚成一个近球形的花序。'),
      t('Follow the individual flowers around the round head.', '沿着圆圆的花序，观察一朵朵小花。'),
      T.flowerGroup, 'Trifolium_repens_inflorescence_-_Niitvälja.jpg', 'Ivar Leidus', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'),
    monarch: species(t('Monarch butterfly', '帝王蝶'), 'Danaus plexippus',
      t('Broad wings show dark veins and pale spots along the dark margin.', '宽大的翅上有深色翅脉，深色翅缘有浅色斑点。'),
      t('Look at the vein pattern and the spots at the edge of the wing.', '观察翅脉的纹路和翅缘的一圈斑点。'),
      T.wingGroup, 'Monarch_butterfly_insect_danaus_plexippus.jpg', 'Ron Holmes / USFWS', T.publicDomain),
    fern: species(t('Christmas fern', '圣诞耳蕨'), 'Polystichum acrostichoides',
      t('Narrow leaflets line a frond, each with a small ear near its base.', '狭长的小叶沿蕨叶中轴排列，基部附近有耳状突起。'),
      t('Look where each leaflet joins the frond, the large divided leaf.', '看小叶与蕨叶中轴相接的地方。'),
      T.leafGroup, 'Polystichum_acrostichoides_(Christmas_fern),_West_Hartford,_VT_(35935876482).jpg', 'Doug McGrady', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'),
    maple: species(t('Red maple', '红花槭'), 'Acer rubrum',
      t('Each blade has pointed lobes and a finely toothed edge.', '叶片有尖尖的叶裂，边缘有细锯齿。'),
      t('Trace the outline of a single leaf, including its lobes.', '顺着一片叶子的轮廓找叶裂。'),
      T.leafGroup, 'Leaves_of_the_red_maple_(Acer_rubrum),_Canada.jpg', 'Marc-Lautenbacher', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'),
    bee: species(t('Common eastern bumblebee', '东部熊蜂'), 'Bombus impatiens',
      t('A stout, hairy insect with a yellow thorax and a pale band near the front of its dark abdomen.', '昆虫身体粗壮、有绒毛。胸部为黄色，深色腹部的前端有一条浅色带。'),
      t('Find the yellow hairs between the legs. Follow them toward the dark abdomen.', '找到足之间的黄色绒毛，再顺着它们往深色的腹部看。'),
      T.wingGroup, 'Bombus_impatiens.jpg', 'Gilles Gonthier', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/')
  };

  // Each search reveals a deterministic set of records. x is local to a plot, y to the whole scene.
  // The two B windows produce 3 vs 2, then 2 vs 4, with two time tokens each.
  const surveys = [
    [
      [
        ['clover', 0, .23, .73, 1], ['goldenrod', 0, .64, .59, 1], ['bee', 0, .51, .41, 3],
        ['goldenrod', 1, .20, .68, 1], ['clover', 1, .57, .76, 1], ['monarch', 1, .57, .42, 2], ['goldenrod', 1, .81, .62, 2],
        ['goldenrod', 2, .27, .68, 1], ['monarch', 2, .57, .38, 1], ['bee', 2, .76, .58, 2]
      ],
      [
        ['fern', 0, .22, .73, 1], ['maple', 0, .64, .44, 1], ['monarch', 0, .69, .65, 3],
        ['fern', 1, .37, .76, 1], ['maple', 1, .76, .48, 2], ['bee', 1, .21, .48, 2, true],
        ['fern', 2, .29, .73, 1], ['fern', 2, .68, .69, 2], ['maple', 2, .78, .40, 3]
      ]
    ],
    [
      [
        ['clover', 0, .23, .73, 1], ['goldenrod', 0, .64, .59, 1], ['monarch', 0, .38, .41, 2],
        ['goldenrod', 1, .20, .68, 1], ['clover', 1, .57, .76, 1], ['bee', 1, .76, .42, 2, true], ['monarch', 1, .38, .44, 3],
        ['goldenrod', 2, .27, .68, 1], ['bee', 2, .76, .58, 2], ['clover', 2, .52, .76, 3]
      ],
      [
        ['fern', 0, .22, .73, 1], ['maple', 0, .64, .44, 1], ['bee', 0, .71, .67, 2],
        ['fern', 1, .37, .76, 1], ['maple', 1, .76, .48, 2], ['bee', 1, .43, .58, 2], ['monarch', 1, .20, .37, 2],
        ['fern', 2, .29, .73, 1], ['maple', 2, .78, .40, 2], ['monarch', 2, .60, .58, 3]
      ]
    ]
  ].map((sides, visit) => sides.map((rows, side) => rows.map(([species, plot, x, y, token, blurred = false], i) => ({
    id: `${visit}-${side}-${i}`, side, plot, x: (plot + x) / 3, y, token, blurred, species, kind: blurred ? 'unknown' : species
  }))));
  const sunHours = [[6, 7, 8], [2, 3, 1]];
  const state = {
    plots: [1, 1], tokens: [2, 2], visit: 0, tally: 0, selected: null, zoom: false, exampleLoaded: false,
    labels: new Map(), choices: new Map(), pinned: [false, false], limitation: null
  };
  const active = (visit, side) => surveys[visit][side].filter(r => r.plot === state.plots[side] && r.token <= state.tokens[side]);
  const photos = visit => [...active(visit, 0), ...active(visit, 1)];
  const matched = () => state.tokens[0] > 0 && state.tokens[0] === state.tokens[1];
  const reviewed = visit => photos(visit).length > 0 && photos(visit).every(r => state.labels.has(r.id));
  const hasBrief = () => matched() && reviewed(0) && reviewed(1);
  const limitTexts = [T.limitVisibility, T.limitPhoto, T.limitCoverage];
  const deck = $('.survey-deck');
  const fields = $$('.field-plot').map((el, side) => ({
    el, side, view: $('.plot-view', el), lens: $('.lens', el), ink: $('.specimens', el),
    sun: $('.sun-data', el), opts: $('.plot-options', el), value: $('.time-value', el),
    plus: $('.time-plus', el), minus: $('.time-minus', el), hold: null
  }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let preview = !reduced.matches;
  let frame = 0;
  let started = null;
  const isSweeping = () => preview && fields.some(field => field.visible) && !document.hidden && !reduced.matches;

  function lensAt(field, position, phase = 0) {
    field.lens.style.setProperty('--plot-index', position);
    HabitatArt.reveal(field.ink, field.records, position, phase);
  }

  function animation(now) {
    frame = 0;
    if (!isSweeping()) return;
    if (started === null) started = now;
    const elapsed = (now - started) / 1000;
    const progress = Math.sin(elapsed * .88);
    fields.forEach(field => {
      if (field.visible) lensAt(field, 1 + (field.side ? -1 : 1) * progress, elapsed);
    });
    frame = requestAnimationFrame(animation);
  }

  function updateMotion() {
    text($('#preview'), reduced.matches ? T.motionReduced : preview ? T.pause : T.play);
    $('#preview').disabled = reduced.matches;
    const moving = isSweeping();
    deck.classList.toggle('is-preview', moving);
    if (moving) {
      if (!frame) {
        started = null;
        frame = requestAnimationFrame(animation);
      }
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      fields.forEach(field => {
        if (field.records) lensAt(field, field.hold?.position ?? state.plots[field.side]);
      });
    }
  }

  function renderDeck() {
    fields.forEach(field => {
      const {side} = field;
      field.records = surveys[state.visit][side].filter(r => r.token <= state.tokens[side]);
      const plot = state.plots[side];
      const seconds = state.tokens[side] * 30;
      const hours = sunHours[side][plot];
      const sunlight = live(`☀ ${hours} h sun/day`, `☀ 日照 ${hours} 小时/天`);
      if (field.sun.textContent !== sunlight) field.sun.textContent = sunlight;
      field.value.textContent = live(`${seconds} s`, `${seconds} 秒`);
      field.plus.setAttribute('aria-disabled', String(state.tokens[side] === 3));
      field.minus.setAttribute('aria-disabled', String(state.tokens[side] === 0));
      field.opts.setAttribute('aria-label', L(habitats[side]));
      field.plus.setAttribute('aria-label', `${L(T.add)} · ${L(habitats[side])}`);
      field.minus.setAttribute('aria-label', `${L(T.remove)} · ${L(habitats[side])}`);
      $$('.time-dots i', field.el).forEach((dot, i) => dot.classList.toggle('on', i < state.tokens[side]));
      $$('button', field.opts).forEach((button, i) => {
        button.setAttribute('aria-pressed', String(plot === i));
        button.setAttribute('aria-label', live(`${L(habitats[side])}, plot ${plots[i]}`, `${L(habitats[side])}，${plots[i]} 样方`));
      });
    });
    text($('#effort'), matched() ? T.match : state.tokens.includes(0) ? T.noTime : T.mismatch);
    $('#effort').dataset.matched = String(matched());
    updateMotion();
  }

  function tags(record) {
    const value = state.labels.get(record.id);
    if (value === '?') return {mark:'?', status:T.unsure};
    if (value) return {mark:'✓', status:T.filed};
    return {mark:'·', status:T.pending};
  }

  function credit(item, record) {
    const lic = typeof item.license === 'string' ? esc(item.license) : say(item.license);
    return `${say(T.photoCredit)} · ${esc(item.author)} · ${item.licenseUrl ? `<a href="${item.licenseUrl}">${lic}</a>` : lic}
      · <a href="${item.page}">${say(T.photoSource)}</a>${record.blurred ? ' · ' + say(T.blurCredit) : ''}`;
  }

  function chosenReference(record) {
    return state.choices.get(record.id) ?? (record.blurred ? '' : record.species);
  }

  function renderTray() {
    const host = $('#photo-tray');
    const current = photos(state.visit);
    const record = current.find(r => r.id === state.selected) || current.find(r => !state.labels.has(r.id)) || current[0];
    const count = current.filter(r => state.labels.has(r.id)).length;
    $('#tray-count').textContent = live(`${count} / ${current.length} filed`, `已归档 ${count} / ${current.length} 张`);
    $$('[data-visit]').forEach(b => b.setAttribute('aria-pressed', String(state.visit === Number(b.dataset.visit))));
    $('#return-visit').hidden = state.visit === 1;
    text($('#return-hint'), T.bothOpen);
    if (!record) {
      state.selected = null;
      host.innerHTML = `<p>${say(T.empty)}</p>`;
      return;
    }
    if (state.selected !== record.id) state.zoom = false;
    state.selected = record.id;
    const contact = habitats.map((habitat, side) => {
      const buttons = active(state.visit, side).map((r, i) => {
        const {mark, status} = tags(r);
        return `<button type="button" class="record-chip" data-record="${r.id}" aria-pressed="${r === record}"
          aria-label="${say(habitat)} · ${say(T.photo)} ${i + 1} · ${say(status)}">${i + 1} <span aria-hidden="true">${mark}</span></button>`;
      });
      return `<div><h4>${say(habitat)}</h4><div class="record-list">${buttons.join('') || `<span>${say(T.noneSide)}</span>`}</div></div>`;
    }).join('');
    const item = guide[record.species];
    const choice = chosenReference(record);
    const traitMatch = !record.blurred && choice === record.species;
    const number = active(state.visit, record.side).indexOf(record) + 1;
    const refs = [T.flowerGroup, T.leafGroup, T.wingGroup].map(group =>
      `<optgroup label="${say(group)}">${Object.entries(guide).filter(([, item]) => item.group === group)
        .map(([key, item]) => `<option value="${key}"${key === choice ? ' selected' : ''}>${say(item.name)}</option>`).join('')}</optgroup>`
    ).join('');
    const ref = guide[choice];
    const {status} = tags(record);
    const filed = state.labels.get(record.id);
    host.innerHTML = `
      <div class="contact-sheet">${contact}</div>
      <div class="record-spread">
        <figure class="specimen-photo" tabindex="-1">
          <div class="photo-surface${record.blurred ? ' blurred' : ''}${state.zoom ? ' zoomed' : ''}">
            <img src="${assets}${record.species}.jpg" alt="${say(record.blurred ? T.blur : item.clue)}" width="520" height="390">
          </div>
          <button type="button" class="field-button zoom-photo">${say(state.zoom ? T.zoomOut : T.zoomIn)}</button>
          <figcaption class="photo-credit">${credit(item, record)}</figcaption>
        </figure>
        <div class="record-desk">
          <h3><span>${say(habitats[record.side])}</span> <span data-noread>· ${number}</span></h3>
          <div class="trait-strip"><b>${say(T.clue)}</b><p>${say(record.blurred ? T.blur : item.clue)}</p></div>
          <label for="photo-key">${say(T.key)}</label>
          <select id="photo-key"><option value="">${say(T.pick)}</option>${refs}</select>
          ${ref ? `<figure class="reference-card">
            <img src="${assets}${choice}.jpg" alt="${say(ref.name)}" width="112" height="88">
            <div><p><b>${say(ref.name)}</b></p><p><i lang="en">${esc(ref.scientific)}</i></p><p>${say(ref.traits)}</p></div>
            <figcaption class="photo-credit">${credit(ref, {})}</figcaption>
          </figure>` : ''}
          <p>${say(record.blurred ? T.noMatch : traitMatch ? T.fit : ref ? T.otherRef : T.compare)}</p>
          <div class="record-actions">
            <button class="action-pill" type="button" data-file="match"${traitMatch ? '' : ' disabled'}>${say(T.supported)}</button>
            <button class="field-button" type="button" data-file="?">${say(T.uncertain)}</button>
          </div>
          <div class="entry-state"><p>${say(status)}</p>${filed && filed !== '?' ? `<p>${say(guide[filed].name)}</p>` : ''}</div>
          <button class="field-button next-photo" type="button"${current.length === 1 ? ' disabled' : ''}>${say(T.next)}</button>
        </div>
      </div>`;
  }

  function tally(visit, side) {
    const records = active(visit, side);
    const labels = records.map(r => state.labels.get(r.id));
    return {
      species: new Set(labels.filter(k => k && k !== '?')),
      uncertain: labels.filter(k => k === '?').length,
      pending: labels.filter(k => !k).length
    };
  }
  const counts = visit => habitats.map((_, side) => tally(visit, side).species.size);
  const direction = ([a, b]) => Math.sign(b - a) + 1;
  const countsText = ([a, b]) => live(`Meadow: ${a} · Woodland edge: ${b}`, `草地 ${a} 种 · 林缘 ${b} 种`);
  const combinedCounts = () => habitats.map((_, side) =>
    new Set([...tally(0, side).species, ...tally(1, side).species]).size);

  function renderTallies() {
    const host = $('#tallies');
    if (!host.children.length) {
      host.innerHTML = visits.map((_, i) => `
        <button class="tally-card" type="button" data-tally="${i}">
          <strong></strong>
          ${habitats.map(() => `<span class="tally-side"><b></b>
            <span class="bar-track" aria-hidden="true"><i></i></span>
            <small data-noread></small></span>`).join('')}
        </button>`).join('');
    }
    $$('[data-tally]', host).forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === state.tally));
      text($('strong', button), visits[i]);
      $$('.tally-side', button).forEach((row, side) => {
        const {species, uncertain, pending} = tally(i, side);
        text($('b', row), habitats[side]);
        $('i', row).style.setProperty('--bar', `${species.size / Object.keys(guide).length * 100}%`);
        $('small', row).textContent = live(`${species.size} species · ${uncertain} uncertain · ${pending} pending`,
          `${species.size} 种 · ${uncertain} 条待定 · ${pending} 张待查看`);
      });
    });
    text($('#tally-visit'), T.tallySelected[state.tally]);
  }

  function renderBrief() {
    const comparable = matched();
    const ready = hasBrief();
    const pin = [T.placeA, T.placeB];
    const results = [counts(0), counts(1)];
    $('#evidence-bank').innerHTML = pin.map((name, i) =>
      `<button class="evidence-card" type="button" data-pin="${i}" draggable="true"
        aria-pressed="${state.pinned[i]}">
        <span>${state.pinned[i] ? '<span aria-hidden="true">✓ </span>' : ''}${say(name)}</span>
        <small data-noread>${esc(countsText(results[i]))}</small></button>`
    ).join('') + `<p><b>${say(T.limitTitle)}</b></p>` + limitTexts.map((limit, i) =>
      `<button class="evidence-card" type="button" data-limit="${i}" aria-pressed="${i === state.limitation}">${i === state.limitation ? '<span aria-hidden="true">✓</span> ' : ''}${say(limit)}</button>`
    ).join('');
    const output = $('#brief-output');
    const summaries = results.map((result, i) => {
      const finding = result.some(Boolean) ? T.comparison[direction(result)] : T.noneFiled;
      return state.pinned[i] ?
      `<div class="paper-result"><b>${say(i === 0 ? T.firstFinding : T.revisedFinding)}</b>
        <p data-noread>${esc(countsText(result))}</p>${comparable && reviewed(i) ? `<p>${say(finding)}</p>` : ''}</div>` : '';
    });
    const both = state.pinned.every(Boolean);
    const complete = both && ready && state.limitation !== null;
    const discoveries = both && ready ? habitats.map((habitat, side) => {
      const first = tally(0, side).species;
      const names = [...tally(1, side).species].filter(key => !first.has(key)).map(key => say(guide[key].name));
      return `<div><p><b>${say(habitat)}</b></p>${names.length ? `<ul>${names.map(name => `<li>${name}</li>`).join('')}</ul>` : `<p>${say(T.noNewIds)}</p>`}</div>`;
    }).join('') : '';
    let takeaway = T.startBrief;
    if (!comparable) takeaway = T.noComparison;
    else if (both && !ready) takeaway = T.incomplete;
    else if (both && !results.flat().some(Boolean)) takeaway = T.noneFiled;
    else if (both) takeaway = direction(results[0]) === direction(results[1]) ? T.held : T.shifted;
    output.innerHTML = `${comparable ? `<p data-noread>${esc(live(
      `4 m² each · ${state.tokens[0] * 30} s per plot on each visit`,
      `每处 4 平方米 · 每次每处搜索 ${state.tokens[0] * 30} 秒`
    ))}</p>` : ''}${summaries.join('')}
      <p>${say(takeaway)}</p>
      ${both && ready ? `<div class="paper-discoveries"><p><strong>${say(T.combined)}</strong></p>
        <p data-noread>${esc(countsText(combinedCounts()))}</p>
        <p><strong>${say(T.newIds)}</strong></p>${discoveries}</div>` : ''}
      ${state.limitation !== null ? `<p>${say(limitTexts[state.limitation])}</p>` : both ? `<p>${say(T.chooseLimit)}</p>` : ''}
      ${complete ? `<p class="brief-star">${say(T.complete)}</p>` : ''}`;
  }

  function render() {
    $('#example-status').textContent = state.exampleLoaded ? L(T.exampleLoaded) : '';
    renderDeck();
    renderTray();
    renderTallies();
    renderBrief();
  }

  function changeDesign(change) {
    preview = false;
    state.exampleLoaded = false;
    $('#file-status').textContent = '';
    change();
    render();
  }

  function setTime(side, increment) {
    const next = state.tokens[side] + increment;
    if (next < 0 || next > 3) return;
    changeDesign(() => { state.tokens[side] = next; });
  }

  function selectVisit(visit) {
    state.visit = visit;
    state.tally = visit;
    state.selected = null;
    $('#file-status').textContent = '';
    preview = false;
    render();
  }

  function focus(selector) {
    $(selector)?.focus({preventScroll:true});
  }

  function speakTally() {
    // The collector clicks speech buttons. Leave these numeric sentences to the browser.
    if (window.__cap) return;
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      text($('#tally-visit'), T.speechUnavailable);
      return;
    }
    text($('#tally-visit'), T.tallySelected[state.tally]);
    Lab.stopSpeech();
    const visit = state.tally;
    const message = habitats.map((habitat, side) => {
      const {species, uncertain, pending} = tally(visit, side);
      return live(`${L(habitat)}. ${species.size} species, ${uncertain} uncertain, ${pending} pending.`,
        `${L(habitat)}。辨认出 ${species.size} 种，${uncertain} 条待定，${pending} 张待查看。`);
    }).join(' ');
    const speech = new SpeechSynthesisUtterance(`${L(visits[visit])}. ${message}`);
    speech.lang = live('en-US', 'zh-CN');
    const voice = Lab.voiceFor(Lab.lang);
    if (voice) speech.voice = voice;
    speech.rate = Math.max(.5, Math.min(1.6, .95 * Lab.speakRate()));
    speech.onerror = e => {
      if (!['canceled', 'interrupted'].includes(e.error)) text($('#tally-visit'), T.speechError);
    };
    speechSynthesis.speak(speech);
  }

  fields.forEach(field => {
    const {side, el, view, opts} = field;
    HabitatArt.backdrop($('.scenery', el), side);
    opts.innerHTML = plots.map((plot, i) => `<button type="button" data-plot="${i}">${plot}</button>`).join('');
    opts.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (btn) changeDesign(() => { state.plots[side] = Number(btn.dataset.plot); });
    });
    const position = e => {
      const box = view.getBoundingClientRect();
      return Math.max(0, Math.min(2, 3 * (e.clientX - box.left) / box.width - .5));
    };
    view.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      preview = false;
      field.hold = {id:e.pointerId, position:position(e)};
      view.classList.add('is-dragging');
      view.setPointerCapture(e.pointerId);
      updateMotion();
    });
    view.addEventListener('pointermove', e => {
      if (field.hold?.id !== e.pointerId) return;
      field.hold.position = position(e);
      lensAt(field, field.hold.position);
    });
    function endDrag(e) {
      if (field.hold?.id !== e.pointerId) return;
      const chosen = e.type === 'pointerup' ? Math.round(position(e)) : state.plots[side];
      field.hold = null;
      view.classList.remove('is-dragging');
      changeDesign(() => { state.plots[side] = chosen; });
    }
    view.addEventListener('pointerup', endDrag);
    view.addEventListener('pointercancel', endDrag);
    view.addEventListener('lostpointercapture', endDrag);
    field.plus.onclick = () => setTime(side, 1);
    field.minus.onclick = () => setTime(side, -1);
    el.addEventListener('dragover', e => {
      if (!e.dataTransfer.types.includes('application/x-habitat-time')) return;
      e.preventDefault();
      el.classList.add('drop-target');
    });
    el.addEventListener('dragleave', e => {
      if (!el.contains(e.relatedTarget)) el.classList.remove('drop-target');
    });
    el.addEventListener('drop', e => {
      el.classList.remove('drop-target');
      if (!e.dataTransfer.types.includes('application/x-habitat-time')) return;
      e.preventDefault();
      setTime(side, 1);
    });
  });
  $('.time-token').addEventListener('dragstart', e => {
    e.dataTransfer.setData('application/x-habitat-time', '30');
    e.dataTransfer.effectAllowed = 'copy';
  });
  $('#preview').onclick = () => {
    preview = !preview;
    updateMotion();
  };
  $('#match').onclick = () => changeDesign(() => { state.tokens.fill(Math.max(1, ...state.tokens)); });
  $('#open-records').addEventListener('click', () => {
    preview = false;
    updateMotion();
  });
  $$('.station-nav [data-visit]').forEach(b => { b.onclick = () => selectVisit(Number(b.dataset.visit)); });
  $('#return-visit').onclick = () => {
    selectVisit(1);
    $('[data-visit="1"]').focus();
  };
  $('#load-example').onclick = () => changeDesign(() => {
    state.plots.fill(1);
    state.tokens.fill(2);
    state.tally = 0;
    state.selected = null;
    for (const visit of [0, 1]) {
      for (const record of photos(visit)) {
        state.choices.delete(record.id);
        state.labels.set(record.id, record.blurred ? '?' : record.species);
      }
    }
    state.exampleLoaded = true;
  });
  $('#photo-tray').addEventListener('change', e => {
    if (e.target.id !== 'photo-key') return;
    state.choices.set(state.selected, e.target.value);
    renderTray();
    focus('#photo-key');
  });
  $('#photo-tray').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.record) {
      state.zoom = false;
      $('#file-status').textContent = '';
      state.selected = button.dataset.record;
      renderTray();
      focus(`[data-record="${state.selected}"]`);
    }
    if (button.classList.contains('zoom-photo')) {
      state.zoom = !state.zoom;
      $('.photo-surface', $('#photo-tray')).classList.toggle('zoomed', state.zoom);
      text(button, state.zoom ? T.zoomOut : T.zoomIn);
    }
    if (button.dataset.file) {
      const record = photos(state.visit).find(r => r.id === state.selected);
      if (!record) return;
      const choice = chosenReference(record);
      if (button.dataset.file === '?' || (!record.blurred && choice === record.species)) {
        state.labels.set(record.id, button.dataset.file === '?' ? '?' : choice);
        state.exampleLoaded = false;
        renderTray();
        renderTallies();
        renderBrief();
        $('#example-status').textContent = '';
        text($('#file-status'), button.dataset.file === '?' ? T.unsure : T.filed);
        focus(`[data-file="${button.dataset.file}"]`);
      }
    }
    if (button.classList.contains('next-photo')) {
      const list = photos(state.visit);
      const position = list.findIndex(r => r.id === state.selected);
      const following = [...list.slice(position + 1), ...list.slice(0, position)];
      state.zoom = false;
      $('#file-status').textContent = '';
      state.selected = following[0].id;
      renderTray();
      $('.specimen-photo').focus();
    }
  });
  $('#tallies').addEventListener('click', e => {
    const button = e.target.closest('[data-tally]');
    if (!button) return;
    state.tally = Number(button.dataset.tally);
    renderTallies();
  });
  $('#speak-tally').onclick = speakTally;
  $('#evidence-bank').addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-pin')) {
      const i = Number(button.dataset.pin);
      state.pinned[i] = !state.pinned[i];
      renderBrief();
      focus(`[data-pin="${i}"]`);
    } else {
      state.limitation = Number(button.dataset.limit);
      renderBrief();
      focus(`[data-limit="${state.limitation}"]`);
    }
  });
  $('#evidence-bank').addEventListener('dragstart', e => {
    const card = e.target.closest('[data-pin]');
    if (!card) return;
    e.dataTransfer.setData('application/x-habitat-evidence', card.dataset.pin);
    e.dataTransfer.effectAllowed = 'copy';
  });
  const paper = $('#field-paper');
  paper.addEventListener('dragover', e => {
    if (!e.dataTransfer.types.includes('application/x-habitat-evidence')) return;
    e.preventDefault();
    paper.classList.add('drop-target');
  });
  paper.addEventListener('dragleave', e => {
    if (!paper.contains(e.relatedTarget)) paper.classList.remove('drop-target');
  });
  paper.addEventListener('drop', e => {
    paper.classList.remove('drop-target');
    const evidence = e.dataTransfer.getData('application/x-habitat-evidence');
    if (!['0', '1'].includes(evidence)) return;
    e.preventDefault();
    state.pinned[Number(evidence)] = true;
    renderBrief();
  });
  $('#evidence-bank').addEventListener('dragend', () => paper.classList.remove('drop-target'));
  $('.time-token').addEventListener('dragend', () => fields.forEach(field => field.el.classList.remove('drop-target')));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      fields.find(field => field.view === entry.target).visible = entry.isIntersecting;
    });
    updateMotion();
  });
  fields.forEach(field => observer.observe(field.view));
  document.addEventListener('visibilitychange', updateMotion);
  reduced.addEventListener('change', () => {
    preview = !reduced.matches;
    updateMotion();
  });

  const quiz = [
    {
      q:t('One 4 m² plot gets 60 seconds of searching. The other gets 30 seconds. Which change matches effort?', '两个样方面积都为 4 平方米，一个搜索 60 秒，另一个搜索 30 秒。怎样统一取样力度？'),
      options:[t('Use the same search time in each plot.', '每处用相同的搜索时间。'), t('Draw a larger frame around the first plot.', '扩大第一个样方的框。'), t('Count every photo as a separate species.', '每张照片算一个物种。'), t('Take a photo of the sun above each plot.', '在两处各拍一张太阳的照片。')],
      explain:t('Area already matches. Equal search time and the same search method make the comparison fairer.', '面积相同，再统一搜索时间和方法，两处的比较才更公平。')
    },
    {
      q:t('A photo shows a blurred flying insect. How should you file it?', '照片中有一只模糊的飞虫。怎样归档？'),
      options:[t('Keep an uncertain insect record.', '保留一条待定的昆虫记录。'), t('Add the most common butterfly species.', '算作最常见的一种蝴蝶。'), t('Count the insect as two species.', '把它算作两个物种。'), t('Use the habitat name as a species name.', '把生境名称当作物种名称。')],
      explain:t('The photo supports an insect sighting. Fine traits are needed to support a species name.', '照片能证明看到了昆虫。要辨认物种，还需要能看清更细的特征。')
    },
    {
      q:t('A plot has two goldenrod records, one clover record, and one unidentified insect. What is its confirmed richness?', '一个样方有两条一枝黄花记录、一条白车轴草记录，还有一条待定昆虫记录。已确认的物种丰富度是多少？'),
      options:[t('Two species', '2 种'), t('Three species', '3 种'), t('Four species', '4 种'), t('One species', '1 种')],
      explain:t('Goldenrod counts once and clover counts once. Keep the insect in the uncertain records.', '一枝黄花和白车轴草各算一种。昆虫留在待定记录里。')
    },
    {
      q:t('Which trait helps sort photographs into plants and insects?', '哪一项特征有助于把照片分成植物和昆虫两组？'),
      options:[t('Leaf blades or jointed legs', '是否有叶片或分节的足'), t('The date in the photo file', '照片文件的日期'), t('How many times a photo was copied', '照片被复制的次数'), t('Whether the photo is in the first folder', '照片是否在第一个文件夹里')],
      explain:t('Body structures are evidence about the organism. File details describe the record itself.', '身体结构是生物本身的特征。文件信息描述的是记录。')
    },
    {
      q:t('During a cool visit, a bee stays sheltered and you miss it. What changed in this example?', '天气较凉时，一只蜂躲在隐蔽处，你没有发现它。这里发生了什么变化？'),
      options:[t('Detectability was lower.', '可探测性降低了。'), t('The size of your frame increased.', '样方面积变大了。'), t('The bee stopped belonging to its species.', '这只蜂不再属于原来的物种。'), t('The bee became an abiotic factor.', '这只蜂变成了非生物因素。')],
      explain:t('The bee was present but harder to notice. A survey can miss organisms that are present.', '蜂仍在场，只是更难被看到。调查可能漏掉一些在场的生物。')
    },
    {
      q:t('You predict more flowers in brighter plots of the same plant species. Which data test that claim?', '你预测同种植物在较亮的样方里开花更多。哪组数据可以检验这个预测？'),
      options:[t('Light and flower counts from several equal plots', '多个等面积样方的光照和花数'), t('Only the colors of three insects', '只记录三只昆虫的颜色'), t('The tallest flower in one plot', '只记录一个样方里最高的花'), t('A list of park names', '一份公园名称清单')],
      explain:t('These measurements can reveal a pattern. Soil moisture also matters. Holding water and other factors steady can help isolate the effect of light.', '这些记录能显示两者是否相关。土壤湿度也会影响开花。保持水分等条件一致，有助于单独检验光照的作用。')
    },
    {
      q:t('Matched tallies show 3 meadow species and 2 woodland species first, then 2 and 4. Which brief fits?', '在取样力度一致时，草地和林缘第一次分别记到 3 种和 2 种，再访时分别为 2 种和 4 种。哪项结论符合证据？'),
      options:[t('The woodland edge had more recorded species than the meadow only on the second visit.', '只有在第二次调查中，林缘记录到的物种才比草地多。'), t('The meadow always has more species.', '草地的物种总是更多。'), t('Exactly two species live at the woodland edge.', '林缘一共只生活着 2 种生物。'), t('Two new species moved into the woodland edge between visits.', '两次调查之间，一定有 2 个新物种迁入林缘。')],
      explain:t('Report both visits. New records can come from detecting species that were present earlier.', '报告两次结果。新增记录可能来自先前就在场、但当时没有发现的生物。')
    },
    {
      q:t('Which change gives better evidence about a whole habitat?', '怎样更有把握地了解整片生境？'),
      options:[t('Survey several plots selected in advance.', '调查多个预先选定的样方。'), t('Only survey the plot with the most flowers.', '只调查花最多的样方。'), t('Take the same photo twice.', '把同一张照片拍两次。'), t('Remove all the uncertain records from the field notebook.', '从记录本里删掉所有待定记录。')],
      explain:t('Several plots represent more of the habitat and show variation from place to place.', '多个样方能覆盖更多地点，也能反映地点之间的差异。')
    }
  ].map(question => ({...question, answer:0}));
  for (const node of $$('main [data-zh], main [data-zh-html], header [data-zh], header [data-zh-html]')) {
    const zh = node.dataset.zh ?? node.dataset.zhHtml.replace(/<[^>]+>/g, '');
    clips.push([node.textContent.trim(), 'en'], [zh, 'zh']);
  }
  for (const group of $$('.source-links')) {
    const links = $$('a', group);
    if (links.length > 1) clips.push([links.map(link => link.textContent).join(' · '), 'en'],
      [links.map(link => link.dataset.zh).join(' · '), 'zh']);
  }
  Object.values(guide).forEach(item => {
    clips.push([item.scientific, 'en']);
    for (const lang of ['en', 'zh']) {
      const license = typeof item.license === 'string' ? item.license : item.license[lang];
      const line = [T.photoCredit[lang], item.author, license, T.photoSource[lang]].join(' · ');
      clips.push([line, lang], [item.author, lang], [license, lang]);
      if (item === guide.bee) clips.push([line + ' · ' + T.blurCredit[lang], lang]);
    }
  });
  for (const lang of ['en', 'zh']) {
    for (const key of ['right', 'nextQ', 'again']) clips.push([Lab.UI[key][lang], lang]);
    for (const {options, answer} of quiz) clips.push([Lab.UI.wrong[lang] + options[answer][lang], lang]);
  }
  for (const plot of plots) clips.push([plot, 'en'], [plot, 'zh']);
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(clips);
  Lab.onLang(() => {
    document.title = `${$('.habitat-hero h1').textContent} · ${L(Lab.UI.home)}`;
    for (const [selector, label] of [
      ['.lab-theme', L(Lab.UI.theme)],
      ['.lab-voice', live('Read-aloud voice', '朗读声音')]
    ]) {
      const button = $(selector);
      if (!button) continue;
      button.title = label;
      button.setAttribute('aria-label', label);
    }
    $('.segmented').setAttribute('aria-label', live('Survey visit', '调查轮次'));
    $('#file-status').textContent = '';
    render();
  });
  Lab.ready(() => {
    Lab.quiz($('#quiz'), quiz, {count:quiz.length});
    const quizHost = $('#quiz');
    const question = $('.qtext', quizHost);
    question.tabIndex = -1;
    $('.feedback', quizHost).setAttribute('role', 'status');
    quizHost.addEventListener('click', e => {
      if (e.target.matches('.opt')) $('.qnext', quizHost).focus({preventScroll:true});
      if (e.target.matches('.qnext')) question.focus();
    });
    const previewTopic = Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
    const crumb = $('.lab-nav .crumb');
    if (Lab.topic || !previewTopic || !crumb) return;
    const part = document.createElement('span');
    part.className = 't';
    const name = document.createElement('span');
    name.dataset.zh = previewTopic.zh;
    name.textContent = previewTopic.en;
    part.append('/ ', name);
    crumb.append(part);
  });
})();
