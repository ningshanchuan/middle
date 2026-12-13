(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const buttons = id => [...$(id).querySelectorAll('button')];
  const tr = (en, zh) => ({en, zh});
  const {L} = Lab;
  const animal = [
    tr('Whale', '鲸'), tr('Hippo', '河马'), tr('Cow', '牛'), tr('Pig', '猪')
  ];
  const tips = [
    tr('Tap an animal to trace its branch. The gold ankle belonged to an ancient whale. All four groups share an ancestor. This view leaves the order of splits open.','点动物名称，沿线看它的分支。金色踝骨来自一头古鲸。这四类动物有共同祖先。图中暂不区分分叉的先后。'),
    tr('The humpback above has no hind feet. The gold bone comes from an early whale that walked.','座头鲸没有后脚。金色的距骨来自更早的古鲸，那时它们还有腿。'),
    tr('Hippos have a groove at each end of this bone too. Explore their DNA below.','河马的距骨两端也有凹槽。往下看 DNA，了解河马与鲸类的关系。'),
    tr('Cattle also have grooves at both ends. Their ankle bones alone cannot tell us which two branches split last.','牛的距骨两端也有凹槽。仅凭距骨还看不出哪两个分支最后分开。'),
    tr('Look at the pig’s ankle beside the early whale’s. The grooves are easier to compare when the bones line up.','看看猪和古鲸的距骨。把两块骨头对齐，更容易比较两端的凹槽。')
  ];
  // Order here is fixed by animal, independent of the current tree's display order.
  // CHR-1 in Nikaido et al. (1999), Fig. 1B and F, lanes 8, 7, 6 and 2.
  const records = [[1, 1, 0, 0], [1, 1, 1, null]];
  const orders = [[0,1,2,3], [0,2,1,3], [1,2,0,3]];
  const states = [tr('Absent','无插入'), tr('Present','有插入'), tr('Unknown','未知')];
  const branches = [
    tr('A · All four branches','A · 全部四支'),
    tr('B · The three branches above the pig','B · 猪上方的三支'),
    tr('C · The last pair to split','C · 最后分开的两支')
  ];
  const moves = [
    tr('A passes the marker to all four animals.','放在 A，四种动物都会遗传到标记。'),
    tr('B leaves out the pig. The other three inherit the marker.','放在 B，除了猪，其余三种动物都会遗传到标记。'),
    tr('C passes the marker to the whale and hippo.','放在 C，鲸和河马会遗传到标记。'),
    tr('C passes the marker to the whale and cow.','放在 C，鲸和牛会遗传到标记。'),
    tr('C passes the marker to the hippo and cow.','放在 C，河马和牛会遗传到标记。')
  ];
  const explanations = [
    [
      tr('At KM14 the pig and cow both lack the insertion. A reaches two extra tips.','猪和牛在 KM14 都没有插入。A 多覆盖了这两支。'),
      tr('At KM14 the cow lacks the insertion. B reaches one extra tip.','牛在 KM14 没有插入。B 多覆盖了牛这一支。'),
      tr('Only the whale and hippo have it at KM14. One insertion here fits every record.','只有鲸和河马在 KM14 有插入。在这里插入一次，就能解释全部记录。'),
      tr('KM14 shows the marker in the hippo, but the path reaches the cow instead.','KM14 记录显示河马有插入，牛没有。亮线却通向了牛，没通向河马。'),
      tr('KM14 shows the marker in the whale, but the path reaches the cow instead.','KM14 记录显示鲸有插入，牛没有。亮线却通向了牛，没通向鲸。')
    ],[
      tr('All three known HIP5 results fit. A predicts presence in the pig. Its result is unknown.','HIP5 的三条已知记录都相符。A 预测猪有插入，实际情况未知。'),
      tr('All three known HIP5 results fit. B predicts absence in the pig. Its result is unknown.','HIP5 的三条已知记录都相符。B 预测猪无插入，实际情况未知。'),
      tr('The cow also has the HIP5 marker. C misses its branch.','牛在 HIP5 也有插入，C 没有覆盖牛这一支。'),
      tr('The hippo also has the HIP5 marker. C misses its branch.','河马在 HIP5 也有插入，C 没有覆盖河马这一支。'),
      tr('The whale also has the HIP5 marker. C misses its branch.','鲸在 HIP5 也有插入，C 没有覆盖鲸这一支。')
    ]
  ];
  const notes = [
    tr('Each bone has a groove at the top and another at the bottom.','两块骨头的上端和下端各有一道凹槽。'),
    tr('Follow both dashed guides. The bones are still offset.','沿两条虚线比较，上下两组凹槽还没有完全对齐。'),
    tr('The circles mark the grooves at both ends. The outlines still differ.','圆圈标出了两端的凹槽。两块骨头的外轮廓仍有差别。')
  ];
  const claims = [
    tr('The ankle links whales to a larger group','距骨指向一个大家族'),
    tr('DNA picks out a closer pair','DNA 揭示谁的亲缘更近'),
    tr('The smaller group fits inside the larger one','小分支就在大类群里')
  ];
  const scopes = [
    tr('The double pulley connects early whales to other even-toed mammals. It cannot tell us which two lines split last.','双滑轮结构把古鲸和其他偶蹄类联系起来。仅凭它无法判断哪两支最后分开。'),
    tr('KM14 links whales and hippos. Their shared ancestor lived more recently than the ancestor they share with cattle.','KM14 的记录支持把鲸类和河马归为一支。它们的共同祖先比它们与牛的共同祖先生活得更晚。'),
    tr('The ankle links whales to even-toed mammals. Within that group, DNA points to hippos as whales’ closest living relatives.','距骨把鲸类归入偶蹄类。在这个类群中，DNA 证据指向鲸类现存的最近亲——河马。')
  ];
  const siteTitles = [tr('KM14 · One marker in two animals','KM14 · 两种动物有相同的插入片段'),tr('HIP5 · Three animals share the marker','HIP5 · 三种动物有插入，一种未知')];
  const strandNotes = [
    tr('Only the humpback and hippo have this piece at KM14.','在 KM14，只有座头鲸和河马有这段插入。'),
    tr('At HIP5 the cow has the piece too. The pig’s result at this site is unknown.','在 HIP5，牛也有这段插入。猪在这里没有可判读的记录。')
  ];
  const replayText = tr('Replay','重播');
  const resetText = tr('Reset','重置');
  const motionText = [tr('Pause','暂停'),tr('Play','播放')];
  const castAlt = [
    tr('Museum cast of the right ankle bone of Pakicetus, with ridges at both ends.','巴基鲸右侧距骨的博物馆复制品，两端都有隆起。'),
    tr('Close view of the upper ridges and the dip between them.','距骨上端特写，两侧隆起，中间凹下。'),
    tr('Close view of the rounded lower end and its groove.','距骨下端特写，可见圆弧形关节面和凹槽。')
  ];
  const seaAlt = tr('A humpback swims above four branches. A fossil ankle marks the whale branch.','座头鲸在四个分支上方游动。古鲸的踝骨标出了鲸类这一支。');
  const boneAlt = tr('Ankle bones of Pakicetus and a pig. The dashed guides cross the upper and lower grooves.','巴基鲸和猪的距骨。两条虚线分别穿过上端和下端的凹槽。');
  const tableName = tr('Predictions and observed DNA insertions in living mammals','现生哺乳动物 DNA 插入情况的预测和实测记录');
  let branch = 2, pair = 0, site = 0, zoom = 0, focus = 2, tip = -1;
  let paused = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function press(group, value) {
    buttons(group).forEach((b,i) => b.setAttribute('aria-pressed', String(i === value)));
  }
  function group(id, select) {
    buttons(id).forEach((b,i) => b.onclick = () => select(i));
  }
  function drawBones() {
    const v = Number($('overlay').value);
    $('percent').textContent = v + '%';
    $('overlay').setAttribute('aria-valuetext', v + '%');
    $('whaleBone').setAttribute('transform','translate(' + (95 + v*.75) + ' 0)');
    $('pigBone').setAttribute('transform','translate(' + (245 - v*.75) + ' 0)');
    $('whaleBone').style.fillOpacity = 1 - .58*v/100;
    $('rings').setAttribute('opacity', v === 100 ? 1 : 0);
    const note = L(notes[v === 0 ? 0 : v === 100 ? 2 : 1]);
    if ($('boneNote').dataset.note !== note) {
      $('boneNote').textContent = note;
      $('boneNote').dataset.note = note;
    }
  }
  function overlay(v) {
    $('overlay').value = v;
    drawBones();
  }
  function showTip() {
    press('tips',tip);
    [...$('limbs').children].forEach((path,i) => path.classList.toggle('selected',i === tip));
    $('ocean').classList.toggle('examining',tip !== -1);
    $('tipNote').textContent = L(tips[tip+1]);
  }
  function showMotion() {
    $('motion').hidden = reduced.matches;
    $('replay').textContent = reduced.matches ? L(resetText) : L(replayText);
    $('ocean').classList.toggle('paused',paused);
    $('motion').textContent = L(motionText[+paused]);
  }
  function showCast() {
    press('zoom',zoom);
    $('cast').parentElement.dataset.end = zoom;
    $('cast').alt = L(castAlt[zoom]);
  }
  function showClaims() {
    press('focusClue',focus);
    $('outer').classList.toggle('lit',focus !== 1);
    $('inner').classList.toggle('lit',focus !== 0);
    $('claim').textContent = L(claims[focus]);
    $('scope').textContent = L(scopes[focus]);
  }
  function mark(value) {
    const n = value === null ? 2 : value;
    const symbol = ['−','+','<i>?</i>'][n];
    return '<b role="img" aria-label="' + L(states[n]) + '" class="' + ['minus','plus','unknown'][n] + '">' + symbol + '</b>';
  }
  function drawStrands() {
    $('strands').dataset.view = [site,pair,Lab.lang].join('-');
    $('siteTitle').textContent = L(siteTitles[site]);
    if ($('strandNote').dataset.site !== String(site) || $('strandNote').dataset.lang !== Lab.lang) {
      $('strandNote').textContent = L(strandNotes[site]);
      $('strandNote').dataset.site = site;
      $('strandNote').dataset.lang = Lab.lang;
    }
    $('strands').innerHTML = orders[pair].map(id => {
      const value = records[site][id];
      const middle = value ? 'insert' : 'gap';
      const track = value === null ? '<span class="unread"></span>' :
        '<span class="flank"></span><span class="' + middle + '"></span><span class="flank"></span>';
      return '<div class="strand"><strong>' + L(animal[id]) + '</strong><div aria-hidden="true">' + track + '</div>' + mark(value) + '</div>';
    }).join('');
  }
  function drawTree() {
    press('pairs',pair);
    press('branches',branch);
    press('sites',site);
    press('inspect',site);
    if ($('strands').dataset.view !== [site,pair,Lab.lang].join('-')) drawStrands();
    buttons('branches').forEach((b,i) => b.setAttribute('aria-label',L(branches[i])));
    buttons('sites').forEach((b,i) => b.setAttribute('aria-label', (Lab.lang === 'zh' ? '比较位点 ' : 'Compare site ') + ['KM14','HIP5'][i]));
    $('matrix').closest('table').setAttribute('aria-label',L(tableName));
    [...$('lit').children].forEach((g,i) => g.style.opacity = i >= branch ? 1 : 0);
    document.querySelectorAll('.plot thead th').forEach((th,i) => th.classList.toggle('selected',i === site+2));
    let hits = 0, known = 0;
    $('matrix').innerHTML = orders[pair].map((id,row) => {
      // A, B and C lead to the top four, three and two tips respectively.
      const predicted = Number(row < 4-branch);
      const observed = records[site][id];
      if (observed !== null) {
        known++;
        if (predicted === observed) hits++;
      }
      const cells = records.map((col,i) => '<td class="' + (site === i ? 'selected' : '') + '">' + mark(col[id]) + '</td>').join('');
      return '<tr class="' + (predicted ? 'inherits' : '') + '"><th scope="row">' + L(animal[id]) + '</th><td>' + mark(predicted) + '</td>' + cells + '</tr>';
    }).join('');
    $('count').textContent = hits + ' / ' + known;
    const scenario = branch === 2 ? 2+pair : branch;
    $('prediction').textContent = L(moves[scenario]);
    $('reason').textContent = L(explanations[site][scenario]);
  }
  // Capture the pre-gesture value before a native range moves to a tapped point.
  const slider = $('overlay');
  let drag = null;
  function cancelDrag(event) {
    if (!drag || (event.pointerId != null && event.pointerId !== drag.id)) return;
    const before = drag.value;
    drag = null;
    overlay(before);
  }
  slider.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.isPrimary === false) return;
    drag = {id:e.pointerId, value:slider.value};
  });
  window.addEventListener('pointerup', e => { if (drag && e.pointerId === drag.id) drag = null; }, true);
  window.addEventListener('pointercancel', cancelDrag, true);
  slider.addEventListener('lostpointercapture', cancelDrag);
  window.addEventListener('blur', cancelDrag);
  slider.oninput = drawBones;
  $('align').onclick = () => overlay(100);
  $('apart').onclick = () => overlay(0);
  $('motion').onclick = () => { paused = !paused; showMotion(); };
  $('replay').onclick = () => {
    drag = null;
    overlay(0);
    zoom = 0;
    showCast();
    tip = -1;
    showTip();
    paused = false;
    showMotion();
    $('ocean').getAnimations?.({subtree:true}).forEach(a => { a.currentTime = 0; });
  };
  reduced.addEventListener('change',showMotion);
  function missingCast() {
    $('cast').hidden = $('zoom').hidden = true;
    $('fallback').hidden = false;
  }
  $('cast').onerror = missingCast;
  if ($('cast').complete && !$('cast').naturalWidth) missingCast();
  group('tips',i => { tip = tip === i ? -1 : i; showTip(); });
  group('zoom',i => { zoom=i; showCast(); });
  group('focusClue',i => { focus=i; showClaims(); });
  group('branches',i => { branch=i; drawTree(); });
  group('pairs',i => { pair=i; drawTree(); });
  for (const id of ['sites','inspect']) group(id,i => { site=i; drawTree(); });
  $('reset').onclick = () => { branch=2; pair=site=0; drawTree(); };
  Lab.onLang(() => {
    document.title = document.querySelector('h1').textContent + ' · ' + L(Lab.UI.home);
    document.querySelector('.sea').setAttribute('aria-label',L(seaAlt));
    document.querySelector('.specimens svg').setAttribute('aria-label',L(boneAlt));
    drawBones(); showTip(); showMotion(); showCast(); drawTree(); showClaims();
  });

  const question = (q, options, answer, explain) => ({q,options,answer,explain});
  const quiz = [
    question(tr('Which feature can you observe on both the Pakicetus and pig ankle bones?','巴基鲸和猪的距骨都能观察到什么特征？'),[
      tr('A groove at only one end','只有一端有凹槽'),tr('Pulley shapes at both ends','两端都有滑轮状结构'),tr('Identical size and shape','大小和形状完全相同')
    ],1,tr('Both bones have two pulley surfaces. Both drawings use the same height for comparison.','两块距骨都有两个滑轮状关节面。图中统一了高度，方便比较。')),
    question(tr('What does the double pulley alone support?','仅凭双滑轮结构，能支持哪项推断？'),[
      tr('Whales belong with even-toed mammals.','鲸类属于偶蹄类。'),tr('Pigs are the closest living relatives of whales.','猪是鲸类现存的最近亲。'),tr('Pakicetus was a modern hippo.','巴基鲸就是现代河马。')
    ],0,tr('Several even-toed groups share this feature. It supports placing whales among even-toed mammals. Working out the order of the splits takes more evidence.','多个偶蹄类分支都有这个特征。它支持把鲸类归入偶蹄类。确定分叉的先后还需要其他证据。')),
    question(tr('Trace two tips back to the first fork where their lines meet. What does that node represent?','从两个末端往回追，两条线第一次相遇的节点代表什么？'),[
      tr('The larger of the two animals','体型较大的那种动物'),tr('The date a fossil was found','发现化石的日期'),tr('Their most recent common ancestor','它们最近的共同祖先')
    ],2,tr('Each line leaving the node leads to descendants of that ancestor.','从节点分出的各条线通向这个祖先的后代。')),
    question(tr('At KM14, whale and hippo show +. Cow and pig show −. Which placement explains this?','在 KM14，鲸和河马为加号，牛和猪为减号。哪种放法能解释这些记录？'),[
      tr('Before all four branches split','四支分开之前'),tr('On the branch leading only to whale and hippo','只通向鲸和河马的分支上'),tr('On the whale branch alone','只通向鲸的分支上')
    ],1,tr('One insertion before whale and hippo split can reach both, leaving cow and pig without it.','鲸和河马分开前的一次插入，可以传给两支后代。牛和猪已先分开。')),
    question(tr('Why does the pig have a diamond at HIP5?','猪在 HIP5 一栏为什么标着菱形？'),[
      tr('The site gave no readable result.','这个位置没有可判读的结果。'),tr('The marker was definitely absent.','已确定没有插入。'),tr('The marker was present twice.','已确定插入了两次。')
    ],0,tr('A missing result leaves both possibilities open. Only three known records enter the comparison.','缺少记录时，有和没有都可能。只有三条已知记录参与比较。')),
    question(tr('Why compare the DNA on both sides of a marker?','为什么要比较标记两侧的 DNA？'),[
      tr('To measure an ankle bone','为了测量距骨'),tr('To tell which animal is older','为了判断哪只动物年龄更大'),tr('To check that the positions match','为了确认比较的是相同位置')
    ],2,tr('Similar pieces can appear in many places. Matching the surrounding DNA identifies the site.','相似片段可能出现在许多地方。对齐两侧的 DNA 才能确认位置。')),
    question(tr('Which reading fits both the fossils and the DNA?','哪种解释同时符合化石和 DNA 证据？'),[
      tr('Living hippos turned into whales.','现生河马变成了鲸。'),tr('Whales belong in the even-toed group, with hippos as their closest living relatives.','鲸类属于偶蹄类，河马是它们现存的最近亲。'),tr('Ankle bones and DNA give opposite conclusions.','距骨和 DNA 得出的结论相反。')
    ],1,tr('Early whales shared the double-pulley ankle bone with other even-toed mammals. DNA evidence identifies hippos as the closest living relatives of whales.','古鲸与其他偶蹄类共有距骨的双滑轮结构。DNA 证据表明，河马是鲸类现存的最近亲。')),
    question(tr('Three other DNA sites also support the whale–hippo pair. What does that add?','另有三个 DNA 位点也支持鲸类和河马这一组。这说明什么？'),[
      tr('Several observations support the same split.','多条观察记录支持同一种分叉方式。'),tr('We now know the exact date of the split.','现在知道了分叉的确切时间。'),tr('The missing pig result must be a minus.','猪的未知项一定是减号。')
    ],0,tr('Agreement across sites strengthens the inference. It cannot fill in a missing measurement or date the split.','多个位点的结果一致，增强了推断的可信度。它们不能补上缺失的记录，也不能确定分叉时间。'))
  ];
  Lab.quiz($('quiz'),quiz,{count:quiz.length});

  const quizBox = $('quiz');
  const next = quizBox.querySelector('.qnext');
  const prompt = quizBox.querySelector('.qtext');
  prompt.tabIndex = -1;
  quizBox.querySelector('.feedback').setAttribute('role','status');
  next.setAttribute('aria-describedby','quizExplanation');
  quizBox.querySelector('.explain').id = 'quizExplanation';
  // The shared quiz disables options on selection and replaces them on Next.
  quizBox.addEventListener('click', e => {
    if (e.target.closest('.opt')) next.focus({preventScroll:true});
    if (e.target === next) prompt.focus();
  });

  // Register all possible panels and labels in addition to the shared block reader.
  // Continuous slider positions and live match counts never become recording keys.
  const panels = [animal, tips, states, branches, moves, ...explanations, notes, claims, scopes,
    motionText, castAlt, siteTitles, strandNotes, [resetText, replayText], [tableName,seaAlt,boneAlt], [tr('Compare site KM14','比较位点 KM14'),tr('Compare site HIP5','比较位点 HIP5')]].flat();
  const rows = texts => texts.flatMap(t => [[t.en,'en'],[t.zh,'zh']]);
  const ui = Lab.UI;
  const quizMessages = [ui.right,ui.nextQ,ui.again,
    ...quiz.map(q => tr(ui.wrong.en + q.options[q.answer].en,ui.wrong.zh + q.options[q.answer].zh))];
  for (let n=0; n<=quiz.length; n++) {
    const message = (key,lang) => ui[key][lang].replace('{t}',quiz.length).replace(/\{[ns]\}/,n);
    quizMessages.push(tr(message('done','en'),message('done','zh')));
    if (n) quizMessages.push(tr(message('q','en'),message('q','zh')));
  }
  Lab.readAll(() => {
    const labels = [...document.querySelectorAll('header.hero [data-zh],main [data-zh],.lab-nav [data-zh]')]
      .map(el => tr(el.dataset.en,el.dataset.zh));
    const common = ['A','B','C','KM14','HIP5','CC BY-SA 4.0'].map(s=>tr(s,s));
    return rows([...labels,...panels,...common,...quizMessages]);
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(rows(quiz.flatMap(q => [q.q,...q.options,q.explain])));
  }
})();
