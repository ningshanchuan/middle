(() => {
  'use strict';
  const $ = Lab.$, $$ = Lab.$$, L = Lab.L;
  const zh = () => Lab.lang === 'zh';
  const copy = [], examples = new Set();
  function pair(en, zh) {
    const text = {en, zh};
    copy.push(text);
    return text;
  }
  const noAudio = pair('Audio unavailable. Follow the English text here.','暂时无法播放，请看这里的英文原文。');
  let currentAudio;
  function silence() {
    currentAudio = null;
    Lab.stopSpeech();
    $('.audio-note')?.remove();
  }
  function say(button, text) {
    silence();
    const request = currentAudio = {};
    const fallback = () => {
      if (request !== currentAudio || !button.isConnected || $('.audio-note')) return;
      const note = document.createElement('p');
      note.className = 'audio-note';
      note.setAttribute('role','status');
      button.after(note);
      note.textContent = L(noAudio);
    };
    const speech = Lab.speak(text, {lang:'en',onend:ok=>{
      if (!ok && !Lab.speaking()) fallback();
      if (currentAudio === request) currentAudio = null;
    }});
    if (!speech) fallback();
    else if (speech.pending && !window.speechSynthesis) {
      setTimeout(()=>{if (!Lab.recordingUrl(text,'en')) fallback();},2100);
    }
  }
  const set = (selector, value) => { $(selector).textContent = L(value); };
  function gloss(selector, text) {
    const node = $(selector);
    node.hidden = !zh();
    node.textContent = zh() ? text : '';
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const captions = [
    {
      stem:'You can', left:'draw a fish', right:'fold a boat',
      title:pair('Two verb phrases','两个动词短语'),
      move:pair('Share “draw” and drop “fold”','共用 draw，删去 fold'),
      count:pair('2 possible actions · draw / fold','2 种动作可选 · 画 / 折'),
      note:pair('Each bracket starts with its own verb. Choose the boat and you fold paper.','每个括号都以动词开头。选船，就要动手折纸。'),
      gloss:'你可以画一条鱼，或者折一只船。',
      parts:['You can draw a fish.','You can fold a boat.'],
      readings:['你可以画一条鱼。','你可以折一只船。'],
      meaning:pair('A verb phrase is built around a verb. Here “draw” goes with “a fish,” and “fold” goes with “a boat.”','动词短语以动词为中心。这里 draw 搭配 a fish，fold 搭配 a boat。')
    },
    {
      stem:'You can draw', left:'a fish', right:'a boat',
      title:pair('Two noun phrases','两个名词短语'),
      move:pair('Give “fold” its own group again','让 fold 重新单独领一组'),
      count:pair('1 action · draw','1 种动作 · 画'),
      note:pair('We moved “either” past “draw” and removed “fold.” Now “draw” covers both choices.','把 either 移到 draw 后，再删去 fold。现在选哪样都得画。'),
      gloss:'你可以画一条鱼或一只船。',
      parts:['You can draw a fish.','You can draw a boat.'],
      readings:['你可以画一条鱼。','你可以画一只船。'],
      meaning:pair('A noun phrase names someone or something. Both groups name things to draw.','名词短语以名词为中心，可以指人或物。这里两组词都指要画的东西。')
    }
  ];
  const sentence = (c, a='either', b='or') => `${c.stem} ${a} ${c.left} ${b} ${c.right}.`;
  const marked = (c, a='either', b='or') => `<span class="opening">${c.stem}</span> <b>${a}</b> <span><span class="unit">${c.left}</span></span> <b>${b}</b> <span><span class="unit">${c.right}</span>.</span>`;
  const listen = pair('Hear this choice','听这个选项的英文');
  const markerNames = [
    pair('Move either past draw and remove fold','移动 either，共用 draw 并删去 fold'),
    pair('Move either before draw and restore fold','移动 either，把 fold 放回来')
  ];
  const orNames = [
    pair('Change the group after or to a boat and share draw','调整 or 后的词组，让两项共用 draw'),
    pair('Restore fold after or and move either back','在 or 后恢复 fold，把 either 移回去')
  ];
  let scope = 0;
  function showScope() {
    const c = captions[scope];
    $('#exhibit').classList.toggle('shared',scope === 1);
    for (const part of ['stem','left','right']) set('#'+part,c[part]);
    set('#move',c.move);
    set('#amount',c.count);
    set('#reason',c.note);
    gloss('#translation', c.gloss);
    [markerNames, orNames].forEach((names,i) => {
      const btn = $$('.marker')[i];
      btn.lang = zh() ? 'zh-Hans' : 'en';
      btn.setAttribute('aria-label',L(names[scope]));
      btn.title = L(names[scope]);
    });
    $('#line').dataset.readPara = JSON.stringify([sentence(c)]);
  }
  function move() {
    cancelDrag();
    silence();
    $$('.marker').forEach(btn=>btn.getAnimations().forEach(a=>a.cancel()));
    const before = $$('.marker').map(btn => btn.getBoundingClientRect());
    scope = 1 - scope;
    showScope();
    if (reduced.matches) return;
    $$('.marker').forEach((btn,i) => {
      const dx = before[i].left - btn.getBoundingClientRect().left;
      btn.animate([{transform:`translateX(${dx || (scope ? -25 : 25)}px)`},{transform:'none'}],{duration:350,easing:'ease-out'});
    });
    $('#line').getAnimations({subtree:true}).forEach(a => {
      if (a.animationName === 'open') a.currentTime = 0;
    });
  }
  $('#move').onclick = move;
  $('#hear').onclick = e => say(e.currentTarget,sentence(captions[scope]));
  $('#replay').onclick = () => {
    silence();
    cancelDrag();
    scope = 0;
    $$('.marker').forEach(btn=>btn.getAnimations().forEach(a=>a.cancel()));
    showScope();
    // Recreate even the animations that finished before Replay was pressed.
    const scene = $('#exhibit');
    scene.classList.add('rewinding');
    void scene.offsetWidth;
    scene.classList.remove('rewinding');
  };

  // Drag either handle horizontally. The text changes only on a completed drop.
  let drag = null;
  function cancelDrag() {
    if (!drag) return;
    const {btn,id} = drag;
    drag = null;
    btn.style.transform = '';
    btn.classList.remove('dragging');
    if (btn.hasPointerCapture(id)) btn.releasePointerCapture(id);
  }
  for (const btn of $$('.marker')) {
    btn.onpointerdown = e => {
      if (drag || !e.isPrimary || e.button !== 0) return;
      btn.setPointerCapture(e.pointerId);
      btn.getAnimations().forEach(a=>a.cancel());
      drag = {btn,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,left:btn.getBoundingClientRect().left};
      btn.classList.add('dragging');
    };
    btn.onpointermove = e => {
      if (drag?.id !== e.pointerId) return;
      if (Math.abs(e.clientY-drag.y)>48) return cancelDrag();
      if (Math.abs(e.clientX-drag.x)>=9) drag.moved=true;
      const {left,right} = $('#line').getBoundingClientRect();
      const dx = Math.max(left-drag.left,Math.min(right-drag.left-btn.offsetWidth,e.clientX - drag.x));
      btn.style.transform = `translateX(${dx}px)`;
    };
    btn.onpointerup = e => {
      if (drag?.id !== e.pointerId) return;
      const dx = Math.abs(e.clientX-drag.x), dy = Math.abs(e.clientY-drag.y);
      const area = $('.caption').getBoundingClientRect();
      const inside = e.clientX>=area.left && e.clientX<=area.right && e.clientY>=area.top && e.clientY<=area.bottom;
      const tap = !drag.moved && dx < 9 && dy < 9;
      cancelDrag();
      if (inside && (tap || (dy < 48 && dx >= 18 && dx > dy))) move();
    };
    btn.onpointercancel = btn.onlostpointercapture = e => { if (e.pointerId === drag?.id) cancelDrag(); };
    btn.onclick = e => { if (e.detail === 0) move(); };
  }
  window.addEventListener('blur',cancelDrag);
  document.addEventListener('keydown',e => {if (e.key === 'Escape') cancelDrag();});
  let route = 1;
  const differences = [
    pair('The fish stays the same. Both openings lead to a drawing.','选鱼，两句意思一样，都是画鱼。'),
    pair('The boat changes. The first sentence offers a folded boat. The second offers a drawing.','选船，两句意思就不同了。第一句说折纸船，第二句说画船。')
  ];
  function compare() {
    $$('[data-route]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.route===route));
    $('#versions').innerHTML = captions.map((c,i) => `
      <article class="version card">
        <h3>${L(c.title)}</h3>
        <p class="sample" lang="en" data-read-para='${JSON.stringify([sentence(c)])}'>${marked(c)}</p>
        ${zh() ? '<p class="gloss">'+c.gloss+'</p>' : ''}
        <div class="branch">
          <svg aria-hidden="true" viewBox="-28 -28 456 280"><use href="#${route ? (i ? 'sketchArt' : 'foldedArt') : 'fishArt'}"/></svg>
          <p lang="en"><strong>${c.stem}</strong> ${route ? c.right : c.left}.</p>
          ${zh() ? '<p class="gloss">'+c.readings[route]+'</p>' : ''}
        </div>
        <p>${L(c.meaning)}</p>
        <button class="action say" data-version="${i}" aria-label="${L(listen)} · ${L(c.title)}">${L(listen)}</button>
      </article>`).join('');
    $$('.version').forEach(el=>el.querySelectorAll('.unit')[route].classList.add('chosen'));
    $$('[data-version]').forEach(b => b.onclick = () => say(b,captions[+b.dataset.version].parts[route]));
    set('#comparison',differences[route]);
  }
  $$('[data-route]').forEach(b=>b.onclick=()=>{silence();route=+b.dataset.route;compare();});

  const pairs = [
    {
      a:'both', b:'and', label:pair('both … and','both … and（两项都讲）'),
      count:pair('2 of 2 details','讲到 2 项，共 2 项'),
      tip:pair('“Both” opens the first group. “And” adds the second. The guide covers both details.','both 引出第一组，and 加上第二组。导览两项都讲。'),
      lines:['导览既介绍船，也介绍硬币。','导览既描述船的样子，也介绍硬币上的图案。']
    },
    {
      a:'either', b:'or', label:pair('either … or','either … or（二选一）'),
      count:pair('1 of 2 details','讲到 1 项，共 2 项'),
      tip:pair('This short guide has room for one detail. “Either … or” leaves the choice open. Swap the detail to hear the other version.','这段短导览只够讲一项。either 和 or 没指定选哪项。换个细节，听听另一种说法。'),
      lines:['导览要么介绍船，要么介绍硬币。','导览要么描述船的样子，要么介绍硬币上的图案。']
    },
    {
      a:'neither', b:'nor', label:pair('neither … nor','neither … nor（两项都不讲）'),
      count:pair('0 of 2 details','讲到 0 项，共 2 项'),
      tip:pair('“Neither … nor” leaves both details out. The guide can still name the artist.','neither 和 nor 把两项都排除在外。导览还可以介绍艺术家。'),
      lines:['导览既不介绍船，也不介绍硬币。','导览既不描述船的样子，也不介绍硬币上的图案。']
    }
  ];
  const forms = [
    {stem:'The guide describes',left:'the boat',right:'the coin'},
    {stem:'The guide describes',left:'how the boat looks',right:'what the coin shows'}
  ];
  const tracks = [[pair('Boat','船'),pair('Coin','硬币')],[pair('Boat’s shape','船的样子'),pair('Coin design','硬币上的图案')]];
  const trackNotes = [
    pair('One possible take covers the boat.','这次示范选了船。'),
    pair('One possible take covers the coin.','这次示范选了硬币。')
  ];
  const recordings = [
    [
      pair('Look for a tiny white paper boat.','请找一只白色的微型纸船。'),
      pair('Notice the copper-colored coin.','请留意这枚铜色硬币。')
    ],
    [
      pair('The two ends of the boat point up.','小船的两头向上翘。'),
      pair('The coin shows a large number one.','硬币上有个大大的数字一。')
    ]
  ];
  const artist = pair('The artist is Jasenko Đorđević.','艺术家名叫亚森科·乔尔杰维奇。');
  function recording(p,k,side,lang) {
    const lines = recordings[k];
    if (p===2) return artist[lang];
    if (p===1) return lines[side][lang];
    return lines.map(line=>line[lang]).join(lang==='en'?' ':'');
  }
  function soundtrack(p,k,side) {
    return sentence(forms[k],pairs[p].a,pairs[p].b)+' '+recording(p,k,side,'en');
  }
  const zoomText = [pair('See the boat · 4×','放大看船 · 4 倍'),pair('Whole coin · 1×','看整枚硬币 · 原图')];
  const photoAlt = pair('A tiny white paper boat sits on a one-cent euro coin.','一只白色微型纸船放在一枚一欧分硬币上。');
  let selected=0, kind=0, choice=0, zoom=false;
  function showZoom() {
    $('#photo').alt = L(photoAlt);
    $('.photo').classList.toggle('zoomed',zoom);
    $('#zoom').setAttribute('aria-pressed',zoom);
    set('#zoom',zoomText[+zoom]);
  }
  function showMix() {
    const {a,b,lines,count,tip} = pairs[selected];
    $$('[data-pair]').forEach((btn,i) => {
      btn.textContent = L(pairs[i].label);
      btn.setAttribute('aria-pressed',i===selected);
    });
    $$('[data-kind]').forEach((btn,i) => btn.setAttribute('aria-pressed',i===kind));
    $('#mixed').innerHTML = marked(forms[kind],a,b);
    $('#mixed').dataset.readPara = JSON.stringify([sentence(forms[kind],a,b)]);
    gloss('#mixGloss',lines[kind]);
    $$('.tracks span').forEach((el,i) => {
      el.classList.toggle('on',selected===0 || (selected===1 && choice===i));
      el.textContent = L(tracks[kind][i]);
    });
    set('#count',L(count)+(selected===1 ? ' · '+L(trackNotes[choice]) : ''));
    set('#mixTip',tip);
    set('#recording',recording(selected,kind,choice,'en'));
    gloss('#recordingZh',recording(selected,kind,choice,'zh'));
    $('#swap').hidden = selected!==1;
  }
  pairs.forEach((p,i) => {
    const btn = document.createElement('button');
    btn.className = 'action';
    btn.dataset.pair = i;
    btn.onclick = () => {silence(); selected=i; showMix();};
    $('#pairs').append(btn);
  });
  $$('[data-kind]').forEach((btn,i)=>btn.onclick=()=>{silence();kind=i;showMix();});
  $('#zoom').onclick = () => {zoom=!zoom;showZoom();};
  $('#swap').onclick = () => {silence();choice=1-choice;showMix();};
  $('#resetMix').onclick = () => {silence();selected=kind=choice=0;zoom=false;showMix();showZoom();};
  $('#speakMix').onclick = e => say(e.currentTarget,soundtrack(selected,kind,choice));

  // Each row has a draft and two edits. Track grammar and meaning separately.
  const draft = pair('Draft','初稿');
  const rows = [
    {
      title:pair('1 · Find the objects','1 · 找展品'),
      options:[
        [draft,'Look both for the boat and the coin.','找到船和硬币。',
          pair('“Both” introduces “for the boat,” but “and” introduces just “the coin.” Try sharing or repeating “for.”','both 后是 for the boat，and 后只有 the coin。试着让两边共用 for，或各用一个 for。')],
        [pair('Share “for”','共用 for'),'Look for both the boat and the coin.','找到船和硬币。',
          pair('One “for” serves both noun phrases. Visitors still look for two things.','两个名词短语共用 for。参观者仍要找两样东西。')],
        [pair('Repeat “for”','重复 for'),'Look both for the boat and for the coin.','既要找船，也要找硬币。',
          pair('Each group starts with “for.” Repeating it can give the second search a little more weight.','两组词都以 for 开头。重复一次，听起来更强调第二样东西。')]
      ]
    },
    {
      title:pair('2 · Offer a choice','2 · 选活动'),
      options:[
        [draft,'You can either draw a fish or folding a boat.','你可以画鱼，或者折船。',
          pair('Try “You can folding a boat.” Hear the snag? After “can,” use the base form “fold.”','把 You can 接到后半句前，读起来就别扭了。can 后要用动词原形 fold。')],
        [pair('Pair “draw” and “fold”','并列 draw 和 fold'),sentence(captions[0]),captions[0].gloss,
          pair('“Draw” and “fold” both fit after “can.” The visitor can still make a paper boat.','draw 和 fold 都能接在 can 后。参观者仍然可以折纸船。')],
        [pair('Share “draw”','共用 draw'),sentence(captions[1]),captions[1].gloss,
          pair('These noun phrases match, but the visitor loses the chance to fold a boat.','这两个名词短语是平行的，可是参观者不能选折船了。')]
      ]
    },
    {
      title:pair('3 · List supplies','3 · 说材料'),
      options:[
        [draft,'We provide neither paint or glue.','我们不提供颜料，也不提供胶水。',
          pair('“Neither” starts the negative pair. Its usual partner in standard English is “nor.”','neither 表示否定，在标准英语中通常和 nor 搭配。')],
        [pair('Use “neither … nor”','用 neither … nor'),'We provide neither paint nor glue.','我们既不提供颜料，也不提供胶水。',
          pair('“Neither … nor” rules out both supplies. The guide matches the ticket.','neither 和 nor 把两种材料都排除在外。导览和票上的信息一致。')],
        [pair('Use “both … and”','用 both … and'),'We provide both paint and glue.','我们既提供颜料，也提供胶水。',
          pair('The nouns match, but the guide now promises two supplies the museum lacks.','两个名词是平行的，可导览却说两种材料都有。')]
      ]
    }
  ];
  const verdict = [
    pair('Read the draft aloud. Try a different wording on each line.','读一读初稿。试着逐句换个说法。'),
    pair('Some lines still use the draft wording. Read each group with its opening.','还有句子沿用了初稿。把每组词接在共同的开头后读一遍。'),
    pair('The forms match. Compare the activities and supplies with the ticket.','形式已经平行了。再对照体验票，核对活动和材料。'),
    pair('Ready for visitors! All three lines flow and match the ticket.','可以给参观者听了！三句话都通顺，也符合票上的说明。')
  ];
  const picks = [0,0,0];
  const paragraph = (indices,part) => rows.map((row,i) => row.options[indices[i]][part]).join(part===1?' ':'');
  function updateTake(changed) {
    rows.forEach((row,i) => {
      if (changed!==undefined && changed!==i) return;
      const [,line,translation,tip] = row.options[picks[i]];
      set('#edit'+i,line);
      gloss('#zhEdit'+i,translation);
      set('#tip'+i,tip);
    });
    set('#paragraph',paragraph(picks,1));
    gloss('#paraZh',paragraph(picks,2));
    const status = picks.every(k=>!k) ? 0 : picks.includes(0) ? 1 : picks[1]===2 || picks[2]===2 ? 2 : 3;
    set('#summary',verdict[status]);
    $('#summary').classList.toggle('finished',status===3);
  }
  function editor() {
    $('#edits').innerHTML = rows.map((row,i)=>`
      <div class="edit">
        <label>${L(row.title)}
          <select aria-describedby="edit${i} tip${i}">${row.options.map(([label],k)=>`<option value="${k}">${L(label)}</option>`).join('')}</select>
        </label>
        <div aria-live="polite" aria-atomic="true">
          <p class="sample" id="edit${i}" lang="en"></p>
          <p class="gloss" id="zhEdit${i}" lang="zh-Hans" hidden></p>
          <p class="edit-tip" id="tip${i}"></p>
        </div>
      </div>`).join('');
    $$('#edits select').forEach((select,i)=>{
      select.value=picks[i];
      select.onchange=()=>{silence();picks[i]=+select.value;updateTake(i);};
    });
    set('#draftText',paragraph([0,0,0],1));
    gloss('#draftZh',paragraph([0,0,0],2));
    updateTake();
  }
  $('#playTake').onclick = e => say(e.currentTarget,paragraph(picks,1));
  $('#original').onclick = e => say(e.currentTarget,paragraph([0,0,0],1));
  $('#restore').onclick = () => {silence();picks.fill(0);$('#before').open=false;editor();};

  const questions = [
    {
      q:pair('The label names neither the artist ___ the year. Which partner fits?','The label names neither the artist ___ the year.（展签没写作者，也没写年份。）应填哪个词？'),
      options:[pair('and','and（和）'),pair('nor','nor（也不）'),pair('or','or（或者）')],answer:1,
      explain:pair('“Neither” pairs with “nor.” The label leaves out both details.','neither 和 nor 搭配。展签上这两项都没有。')
    },
    {
      q:pair('“We packed both brushes and pencils.” What went into the bag?','We packed both brushes and pencils. 这里 brushes 是画笔，pencils 是铅笔。包里装进了什么？'),
      options:[pair('Just brushes','只有画笔'),pair('Just pencils','只有铅笔'),pair('Brushes and pencils','画笔和铅笔')],answer:2,
      explain:pair('The pair “both … and” joins the nouns brushes and pencils. We packed both kinds.','both 和 and 连接 brushes 和 pencils 两个名词。两种工具都装进去了。')
    },
    {
      q:pair('“Mia can either trace the outline or shade the tail.” Which groups are linked?','Mia can either trace the outline or shade the tail.（米娅可以描轮廓或给尾巴涂阴影。）并列的是哪两组词？'),
      options:[pair('trace the outline / shade the tail','trace the outline（描轮廓）和 shade the tail（给尾巴涂阴影）'),pair('the outline / shade the tail','the outline（轮廓）和 shade the tail（给尾巴涂阴影）'),pair('Mia / the tail','Mia（米娅）和 the tail（尾巴）')],answer:0,
      explain:pair('Start after “either” and after “or.” Each group contains a verb and its object.','从 either 和 or 后分别读起。两组都有动词和宾语。')
    },
    {
      q:pair('“We can either watch the film or ___.” Which ending matches the first action?','We can either watch the film or ___.（我们可以看电影，或者……）哪一项和前面的动作平行？'),
      options:[pair('a short talk','a short talk（一场短讲）'),pair('hearing a talk','hearing a talk（听讲，动词用 -ing 形式）'),pair('hear a talk','hear a talk（听讲，动词用原形）')],answer:2,
      explain:pair('Try each verb with “can.” We can watch. We can hear. Both use the base form.','把动词分别接在 can 后。can watch 和 can hear 都用动词原形。')
    },
    {
      q:pair('“Jo can either sketch a kite or sketch a boat.” Which edit shares the verb and keeps the same choice?','Jo can either sketch a kite or sketch a boat.（乔可以选画风筝或船。）哪句让两项共用一个动词，又保留原意？'),
      options:[pair('Jo can sketch both a kite and a boat.','Jo can sketch both a kite and a boat.（两样都可以画。）'),pair('Jo can sketch either a kite or a boat.','Jo can sketch either a kite or a boat.（可以选画风筝或船。）'),pair('Jo can either sketch a kite or fold a boat.','Jo can either sketch a kite or fold a boat.（可以画风筝或折船。）')],answer:1,
      explain:pair('“Sketch” appears in each original choice. Move it before “either” and keep “or” for the alternatives.','原来两项都有 sketch。把它提到 either 前，保留 or 表示选择。')
    },
    {
      q:pair('“You can draw either a bird or a boat.” What does “draw” cover?','You can draw either a bird or a boat.（你可以画鸟或船。）draw 的作用范围是什么？'),
      options:[pair('Only the bird','只有鸟'),pair('Only the boat','只有船'),pair('Whichever object you choose','选哪样都要画')],answer:2,
      explain:pair('“Draw” comes before the pair. Read each choice with “You can draw.”','draw 位于成对连词之前。两个选项都能接在 You can draw 后。')
    },
    {
      q:pair('“I know both where the boat sits and why it rocks.” What does the pair connect?','I know both where the boat sits and why it rocks.（我知道船在哪儿，也知道它为什么摇晃。）连接的是什么？'),
      options:[pair('Two clauses','两个从句'),pair('Two single nouns','两个单独的名词'),pair('Two adjectives','两个形容词')],answer:0,
      explain:pair('The first clause has “the boat sits.” The second has “it rocks.” Each has a subject and verb.','第一部分有 the boat sits，第二部分有 it rocks。各有主语和动词。')
    },
    {
      q:pair('A visitor may paint a fan or fold a crane. Which sign preserves those activities?','参观者可选画扇子或折纸鹤。哪张告示保留了这两项活动？'),
      options:[pair('You may paint either a fan or a crane.','You may paint either a fan or a crane.（选画扇子或鹤。）'),pair('You may either paint a fan or fold a crane.','You may either paint a fan or fold a crane.（选画扇子或折鹤。）'),pair('You may fold either a fan or a crane.','You may fold either a fan or a crane.（选折扇子或鹤。）')],answer:1,
      explain:pair('All three signs have parallel groups. Only the two verb phrases preserve painting and folding.','三张告示都有平行结构。只有两个动词短语并列时，画和折才都保留下来。')
    }
  ];

  Lab.ready(() => {
    const footer = $('.lab-footer > p');
    footer.dataset.zh = '美国佐治亚州 7.L.GC.1 · 统编语文八年级上册第四单元写作《语言要连贯》';
    footer.textContent = 'Georgia 7.L.GC.1 · Chinese Language Arts, Grade 8, Vol. 1, Unit 4 · Coherent writing';
    Lab.quiz($('#quiz'),questions,{count:questions.length});
    $('#quiz .qtext').tabIndex=-1;
    $('#quiz .qnext').setAttribute('aria-describedby','feedback explain');
    for (const name of ['feedback','explain']) $('#quiz .'+name).id=name;
    $('#quiz').addEventListener('click',e=>{
      if (e.target.closest('.opt')) $('#quiz .qnext').focus();
      if (e.target.closest('.qnext')) {
        const prompt = $('#quiz .qtext');
        prompt.focus({preventScroll:true});
        prompt.scrollIntoView({block:'nearest',behavior:'instant'});
      }
    });
  });
  Lab.onLang(()=>{
    cancelDrag();
    silence();
    $('.lab-nav .home').setAttribute('aria-label',L(Lab.UI.home));
    $('.lab-nav .crumb a').setAttribute('aria-label',L(Lab.subject));
    $('.lab-lang [data-lang="en"]').setAttribute('aria-label',zh()?'切换到英文':'English');
    $('.lab-lang [data-lang="zh"]').setAttribute('aria-label',zh()?'中文':'Switch to Chinese');
    showScope();
    compare();
    showZoom();
    showMix();
    editor();
  });

  // Keep English source sentences in the English voice in both language modes.
  captions.forEach(c => {
    examples.add(sentence(c));
    c.parts.forEach(part=>examples.add(part));
  });
  for (const form of forms) for (const {a,b} of pairs) examples.add(sentence(form,a,b));
  for (const row of rows) for (const option of row.options) examples.add(option[1]);
  const combinations = [];
  pairs.forEach((pair,p)=>forms.forEach((form,k)=>{
    for (const side of [0,1]) {
      examples.add(soundtrack(p,k,side));
      examples.add(recording(p,k,side,'en'));
      combinations.push(recording(p,k,side,'zh'));
    }
  }));
  for (let i=0;i<3;i++) for (let j=0;j<3;j++) for (let k=0;k<3;k++) {
    const indices=[i,j,k];
    examples.add(paragraph(indices,1));
    combinations.push(paragraph(indices,2));
  }
  const clip = (text,lang=Lab.lang) => [Lab.speechNorm(text),lang];
  Lab.readAll(() => {
    const staticText = $$('[data-zh],[data-zh-html]').map(el=>{
      const text = zh() ? el.dataset.zh ?? el.dataset.zhHtml : el.dataset.en ?? el.dataset.enHtml;
      return clip(text);
    });
    const hiddenExamples = $$('details [lang="en"]').map(el=>clip(el.textContent,'en'));
    const en = [...examples,'either','or','You can','You can draw','draw a fish','fold a boat','a fish','a boat'];
    const translations = zh() ? [...captions.flatMap(c=>[c.gloss,...c.readings]),...pairs.flatMap(p=>p.lines),
      ...rows.flatMap(row=>row.options.map(o=>o[2])),...combinations].map(t=>clip(t)) : [];
    const counts = trackNotes.map(note=>clip(L(pairs[1].count)+' · '+L(note)));
    return [...staticText,...hiddenExamples,...copy.map(v=>clip(L(v))),...en.map(t=>clip(t,'en')),
      ...translations,...counts,...Lab.blockTexts($('.hero')),...Lab.blockTexts($('main'))];
  });
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => [
      ...questions.flatMap(q=>[q.q,...q.options,q.explain].map(v=>clip(L(v))).concat([clip(L(Lab.UI.wrong)+L(q.options[q.answer]))])),
      ...[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again].map(v=>clip(L(v))),
      ...questions.map((_,i)=>clip(Lab.fmt(Lab.UI.q,{n:i+1,t:questions.length}))),
      ...Array.from({length:questions.length+1},(_,i)=>clip(Lab.fmt(Lab.UI.done,{s:i,t:questions.length})))
    ]);
  }
})();
