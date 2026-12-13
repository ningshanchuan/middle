(() => {
  'use strict';
  const pair = (en, zh) => ({ en, zh });
  const $ = id => document.getElementById(id);
  const label = (el, text) => el.setAttribute('aria-label', Lab.L(text));
  const say = (id, text) => {
    const el = $(id);
    el.textContent = Lab.L(text);
    if (el.tagName === 'BUTTON') label(el, text);
  };

  const text = {
    source: pair('Original refrain positions', '原文的反复句位置'),
    draft: pair('Edited refrain positions', '调整后的反复句位置'),
    pass: pair('Play', '播放'), pause: pair('Pause', '暂停'),
    preview: pair('Play this ending', '播放此版本结尾'), holdEnding: pair('Pause the ending', '暂停结尾'),
    sound: pair('Sound off', '音效关'), sounding: pair('Sound on', '音效开'),
    seek: pair('Move through the rhythm score', '移动节奏谱的播放位置'),
    compare: pair('Show original positions', '显示原文位置'),
    sourceView: pair('Original positions are on display. Turn off the comparison to edit again.', '这里显示原文位置。关闭对照后可以继续剪辑。'),
    editView: pair('These cards show your current order.', '卡片显示当前的剪辑顺序。'),
    move: pair('Move refrain one card earlier', '反复句前移一张卡片'), restore: pair('Restore refrain position', '恢复反复句位置'),
    pin: pair('Pin preceding image', '记下前一段的画面'), unpin: pair('Remove this pin', '移除这条笔记'),
    repin: pair('Pin the new image', '改记现在的画面'),
    emptyPin: pair('No image pinned for this return yet.', '这一处还没有画面笔记。'),
    pinHere: pair('Pinned image', '已记下的画面'), pinOld: pair('Saved image from another position', '另一种顺序里记下的画面'),
    refrain: pair('Refrain', '反复句'),
    stretch: pair('Lengthen the phrases', '把短句连成长句'), shorten: pair('Restore short phrases', '恢复短句'),
    remove: pair('Remove the call', '删去鸡啼'), add: pair('Restore the call', '恢复鸡啼'),
    dot: pair('Distant call', '远处鸡啼'), blank: pair('Call removed', '已删去鸡啼'),
    closeAccents: pair('Close accents', '重音密集'), spacedAccents: pair('Spaced accents', '重音拉开'),
    codaOn: pair('One call follows the pause.', '停顿之后有一声鸡啼。'),
    codaOff: pair('This version ends after the pause.', '这个版本在停顿后结束。'),
    shortEnd: pair('Interweave! Spin! Surge! Soar!', '交织！旋转！奔突！翻飞！'),
    longEnd: pair('The dancers cross paths and spin before they rush past and leap into the air.', '舞者交错转身，疾步向前，随即跃起。'),
    defaultPhotoAlt: pair('Dancers with red waist drums on a slope in Ansai, Shaanxi', '陕西安塞的坡地上，舞者腰间挂着红色腰鼓')
  };

  const scene = (id, chapter, title, line, note, length, accents, mood = 'beat') => ({
    id, chapter, title, line, note, length, accents, mood
  });
  const opening = scene('still', 0, pair('Before the first beat', '鼓还没响'),
    pair('Sorghum leaves stir. The drums hang silent at the dancers’ sides.', '高粱叶动了。腰鼓贴在后生身侧，一声未响。'),
    pair('The motion is small. Wind moves the leaves and clothing.', '开场的动作很轻。风吹动叶子和衣衫。'), 2.6, [], 'still');
  const groups = [
    {
      key: pair('First · force', '第一处 · 气势'),
      a: scene('storm', 1, pair('Rain and whirlwind', '骤雨和旋风'),
        pair('Drumbeats as swift as rain. Tassels spinning like a whirlwind.', '鼓点急得像骤雨，流苏飞转如旋风。'),
        pair('Tassels are loose bunches of threads. They swing as the dancers move.', '流苏是一束束垂下的丝线，随舞者的动作摆动。'), 2.1, [.13,.53,1.01,1.43,1.82]),
      b: scene('burst', 1, pair('The force of the dance', '舞蹈的气势'),
        pair('A force surges forward and bursts through everything that holds it back.', '一股劲冲上来，把挡在前面的东西统统撞开。'),
        pair('The writer sums up the dance as a force breaking free.', '作者用挣脱束缚来概括这场舞蹈的气势。'), 1.85, [.2,.66,1.23,1.58]),
      early: pair('The first cheer lands on rain and tassels. The surge of force comes after it.', '第一声赞叹现在收住骤雨和流苏。那股挣脱束缚的劲到了它后面。'),
      original: pair('The first refrain follows the writer’s description of a force breaking free.', '第一处反复句紧跟在描写舞蹈气势的段落后。')
    },
    {
      key: pair('Second · sound', '第二处 · 鼓声'),
      a: scene('cliffs', 2, pair('Cliffs and hearts ring', '山崖和观众的心都在响'),
        pair('Liu compares the cliffs and the audience’s hearts to drumheads.', '作者把山崖和观众的心都比作鼓面。'),
        pair('The drumhead is the skin stretched across a drum. It vibrates when struck.', '鼓面是绷在鼓上的皮，敲打时会振动。'), 1.8, [.22,.63,1.14,1.58]),
      b: scene('rumble', 2, pair('The rumble brings up more images', '隆隆鼓声带出新的画面'),
        pair('The rumble calls up strong feelings and the image of soil rolling off a plow.', '隆隆鼓声带出强烈的情感，也让人想到犁翻起的土浪。'),
        pair('The repeated rumble keeps the sound going as the images change.', '画面在变，反复写到的隆隆声却一直在响。'), 1.9, [.24,.68,1.11,1.64]),
      early: pair('The second cheer now closes on the two drumheads. The plow and other images follow it.', '第二声赞叹只收住两个鼓面的比喻。犁翻起的土浪等画面落在赞叹之后。'),
      original: pair('The second refrain closes a passage that includes the plow image.', '第二处反复句收住了包含翻土画面的一组描写。')
    },
    {
      key: pair('Third · bodies', '第三处 · 身体'),
      a: scene('limbs', 3, pair('Bodies at work', '全身都在发力'),
        pair('The dancers move their arms and legs at speed. Their whole bodies drive the motion.', '舞者的双臂和双腿动得很快，全身都在发力。'),
        pair('The focus shifts from the sound to the people making it.', '注意力从鼓声转到击鼓的人。'), 1.8, [.14,.53,.91,1.28,1.58]),
      b: scene('soil', 3, pair('The plateau’s thick soil', '黄土高原的厚土层'),
        pair('The writer links the dancers’ strength to the thick earth of the Loess Plateau.', '作者写到黄土高原厚厚的土层，把后生的力量连到这片土地。'),
        pair('The third return names the plateau before praising the dance again.', '第三次，作者先赞黄土高原，再赞腰鼓。'), 2.05, [.29,.88,1.61]),
      early: pair('Praise for the plateau now follows the description of the dancers. The soil comes afterward.', '赞叹黄土高原的话现在紧跟身体动作。写土层的卡片移到了赞叹后面。'),
      original: pair('The praise links the dancers’ strength to the land that raised them.', '这句赞叹把舞者的力量和生养他们的土地联系起来。'),
      returnLine: pair('What a Loess Plateau! What a waist-drum dance!', '好一个黄土高原！好一个安塞腰鼓！')
    },
    {
      key: pair('Fourth · movement', '第四处 · 舞姿'),
      a: scene('glints', 4, pair('Light and shadow', '光影闪变'),
        pair('Each pose flashes between light and shadow.', '一个个舞姿在光影里飞快变换。'),
        pair('Several sentences start with the same words. Each adds a detail about the dancers’ poses.', '几句话用相同的开头，每句补充一笔舞姿描写。'), 1.8, [.17,.47,.78,1.17,1.53]),
      b: scene('shiver', 4, pair('The audience shivers', '看的人也战栗'),
        pair('The force and beauty of the movements make the audience shiver.', '舞姿又有力又美，连看的人也战栗起来。'),
        pair('Liu describes the audience’s reaction as part of the dance scene.', '作者用观众的反应来写舞姿的感染力。'), 1.85, [.17,.58,1.04,1.53]),
      early: pair('The longer refrain now follows the light and shadow. The audience’s reaction comes after it.', '加长的反复句紧跟光影描写。观众的反应移到了反复句后面。'),
      original: pair('The longer refrain follows the audience’s reaction and describes the effect on their imagination.', '加长的反复句紧跟观众的反应，写出舞蹈激起的想象。'),
      returnLine: pair('What a waist-drum dance, thrilling the hills and rivers and setting the imagination surging!', '好一个痛快了山河、蓬勃了想象力的安塞腰鼓！')
    }
  ];
  groups.forEach((group, i) => {
    group.marker = scene(`return-${i}`, i + 1, text.refrain,
      group.returnLine || pair('What a waist-drum dance!', '好一个安塞腰鼓！'),
      group.original, group.returnLine ? 2.3 : 1.65, group.returnLine ? [.18,1.17] : [.16], 'marker');
  });
  const build = scene('build', 5, pair('The last drumbeats', '最后几下鼓点'), text.shortEnd,
    pair('In the short version, the four accents come close together.', '短句版的四处重音挨得很近。'), 2.15, [.16,.52,.88,1.24]);
  const stretch = scene('stretch', 5, build.title, text.longEnd,
    pair('The longer version spaces out the same four accents.', '长句版保留四处重音，拉开了间隔。'), 3.8, [.16,1.07,1.98,2.89]);
  const silence = scene('silence', 5, pair('The drums cut off', '鼓声戛然而止'),
    pair('The world goes so quiet that it feels unfamiliar.', '世界出奇地寂静，让人感到十分陌生。'),
    pair('The empty stretch on the timeline marks the pause.', '时间轴上的留白表示停顿。'), 2.4, [], 'quiet');
  const call = scene('call', 5, pair('One distant call', '一声渺远的鸡啼'),
    pair('After the silence, a rooster calls far away.', '寂静之后，远处传来一声鸡啼。'),
    pair('A tiny sound stands out because the drums have stopped.', '鼓声停了，微弱的鸡啼才格外清楚。'), 2, [.18], 'call');
  const chapterNames = [pair('Stillness','开场静景'), pair('Force','气势'), pair('Sound','鼓声'),
    pair('Bodies','身体'), pair('Dance','舞姿'), pair('Ending','结尾')];

  const quiz = [
    { q:pair('What moves before the drumming starts?', '鼓还没响时，什么在动？'),
      options:[pair('Sorghum leaves and clothing', '高粱叶和衣衫'), pair('The whole line of dancers', '整排舞者'), pair('The cliffs', '山崖')], answer:0,
      explain:pair('Wind moves the leaves and clothing. The opening keeps the dancers composed and the drums silent.', '风吹动高粱叶和衣衫。后生神情沉稳，腰鼓一声未响。') },
    { q:pair('What does the second return gather together?', '第二处反复句收住了哪两笔描写？'),
      options:[pair('Feet and tassels', '脚步和流苏'), pair('Cliffs and the audience’s hearts', '山崖和观众的心'), pair('Silence and a rooster', '寂静和鸡啼')], answer:1,
      explain:pair('Both cliffs and hearts are pictured as drumheads. The short refrain closes that group of sound images.', '山崖和观众的心都被比作鼓面。短短的反复句收住了这一组声音描写。') },
    { q:pair('In the earlier cut, what falls after the second return?', '把第二处反复句前移一段，哪笔描写会落在它后面？'),
      options:[pair('The rumble calls up soil rolling off a plow', '隆隆鼓声让人想到犁翻起的土浪'), pair('Wind blows the sorghum', '风吹高粱'), pair('The cliffs become drumheads', '山崖成了鼓面')], answer:0,
      explain:pair('The refrain now comes after the two drumheads. The plow image follows the refrain.', '前移后，反复句紧跟两个鼓面的比喻。犁翻起的土浪留在反复句之后。') },
    { q:pair('Why mention the Loess Plateau in the third return?', '第三处反复句为什么还要赞黄土高原？'),
      options:[pair('To measure the distance across it', '要测一测高原有多宽'), pair('To give the dance a new location', '要把舞蹈换个地方'), pair('To link the dancers’ strength with their land', '把舞者的力量和生养他们的土地连起来')], answer:2,
      explain:pair('Liu links the dancers’ movements to the land where they grew up. He then praises both.', '刘成章写过舞者的动作，又写了生养他们的土地。随后他赞叹了高原和腰鼓。') },
    { q:pair('What changes in the fourth return?', '第四处反复句有什么新变化？'),
      options:[pair('Praise widens to the effect on imagination', '赞叹扩展开来，写到舞蹈激起的想象'), pair('The wind finally stops', '开场的风终于停了'), pair('The short return is copied word for word', '原样照搬短短的反复句')], answer:0,
      explain:pair('The expanded wording names what the dance does to our imagination after the light and shadow.', '写过舞姿的光影后，作者加长赞叹，写出舞蹈对想象力的激发。') },
    { q:pair('How does lengthening the phrases change the model?', '在模型里，把短句连成长句，节奏会怎样变？'),
      options:[pair('The accents are spaced farther apart', '重音之间隔得更远'), pair('The pause vanishes', '停顿消失了'), pair('A second call is added', '多了一声鸡啼')], answer:0,
      explain:pair('Both versions have four accents. The longer paraphrase spreads those accents over more time.', '两种改写都保留四处重音。长句版把重音分散到更长的一段时间里。') },
    { q:pair('Why can the final call make the quiet feel deeper?', '为什么最后的鸡啼反而显得四周更静？'),
      options:[pair('The rooster keeps the drum rhythm going', '鸡啼接着打鼓的节奏'), pair('One small sound stands out after so much noise', '鼓声一停，一点小声音都听得格外清楚'), pair('The call gives the exact distance to the stage', '鸡啼说明了到舞台的准确距离')], answer:1,
      explain:pair('After the loud drumming stops, there is just one distant call. That sound draws attention to the quiet.', '响亮的鼓声一停，只剩远处一声鸡啼。这点声音衬出了周围的安静。') },
    { q:pair('Which detail belongs to the movement passage near the fourth return?', '哪笔描写属于第四处反复句前的舞姿段？'),
      options:[pair('Wind along the opening field', '开场时掠过田野的风'), pair('The echo from the cliffs', '撞向山崖的鼓声'), pair('Fast changes of light and shadow', '匆匆变幻的光和影')], answer:2,
      explain:pair('The movement passage shows what the audience sees and feels. Shifting light and shadow describe the poses.', '舞姿段写观众看到和感受到的变化。变幻的光影突出舞姿。') }
  ];

  Lab.ready(() => {
    const title = $('lesson-title');
    const crumb = document.querySelector('.lab-nav .crumb');
    const subjectName = pair('Chinese Language Arts', '初中语文');
    const subjectLink = crumb?.querySelector('a');
    if (subjectLink) {
      const name = subjectLink.querySelector('[data-zh]');
      if (name) {
        name.dataset.en = subjectName.en;
        name.dataset.zh = subjectName.zh;
      }
    }
    let breadcrumb = crumb?.querySelector('.t [data-zh]');
    if (crumb && !breadcrumb) {
      const current = document.createElement('span');
      current.className = 't';
      breadcrumb = document.createElement('span');
      current.append('/ ', breadcrumb);
      crumb.append(current);
    }
    if (breadcrumb) {
      breadcrumb.textContent = title.textContent;
      breadcrumb.dataset.en = title.textContent;
      breadcrumb.dataset.zh = title.dataset.zh;
    }
    document.querySelector('.lab-footer > p')?.remove(); // The linked bilingual standards line is in the lesson.
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const state = { moved: groups.map(() => false), pins: groups.map(() => null), selected: 0,
      compare: false, long: false, cut: false, time: 0, playing: false };
    let score, current, endNeedle, frame = 0, previous = 0, auto = false, seekStart, drag;
    let lastStamp = '', lastBeat = null, sounding = false, audioContext, toneBus;

    const makeButtons = (host, names, pick) => names.map((name, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.addEventListener('click', () => pick(i));
      $(host).append(button);
      return button;
    });
    const chapters = makeButtons('chapters', chapterNames, i => freeze(score.cues.find(s => s.chapter === i).start));
    const returns = makeButtons('returns', groups, i => { state.selected = i; freeze(timeOf(groups[i].marker.id)); refreshEditor(); });
    const timeOf = id => score.cues.find(cue => cue.id === id).start;
    const effectiveMove = i => !state.compare && state.moved[i];
    const long = () => state.long;
    const cut = () => state.cut;
    const preceding = i => groups[i][effectiveMove(i) ? 'a' : 'b'];

    function drawBars(host, accents, total) {
      host.replaceChildren(...accents.map(accent => {
        const bar = document.createElement('i');
        bar.className = accent.mood;
        bar.style.left = `${(accent.at / total) * 100}%`;
        bar.style.height = `${accent.mood === 'marker' ? 76 : accent.mood === 'call' ? 14 : accent.height}%`;
        return bar;
      }));
    }

    function buildScore() {
      const clips = [opening, ...groups.flatMap(({a,b,marker}, i) => effectiveMove(i) ? [a,marker,b] : [a,b,marker]),
        long() ? stretch : build, silence, ...(cut() ? [] : [call])];
      let total = 0;
      const cues = clips.map(s => {
        const start = total;
        total += s.length;
        return { ...s, start, end: total };
      });
      const accents = cues.flatMap(cue => cue.accents.map((a, i) => ({
        at: cue.start + a, mood: cue.mood, height: (cue.chapter === 5 ? 72 : 40) + (i % 3) * 7
      })));
      score = { cues, accents, total: Number(total.toFixed(2)) };
      current = null;
      $('seek').max = total.toFixed(2);
      drawBars($('rhythm'), accents, total);
      const buildTime = long() ? stretch.length : build.length;
      score.endStart = timeOf(long() ? 'stretch' : 'build');
      // The diagram keeps the call's slot when it is removed.
      score.endSpan = buildTime + silence.length + call.length;
      const endTrack = $('end-track');
      endTrack.style.setProperty('--quiet-start', `${100 * buildTime / score.endSpan}%`);
      endTrack.style.setProperty('--quiet-end', `${100 * (buildTime + silence.length) / score.endSpan}%`);
      drawBars(endTrack, accents.filter(a => a.at >= score.endStart).map(a => ({...a, at:a.at - score.endStart})), score.endSpan);
      endNeedle = document.createElement('b');
      endTrack.append(endNeedle);
    }

    function refreshEditor() {
      clearDrag();
      const i = state.selected, group = groups[i], moved = effectiveMove(i), pin = state.pins[i];
      say('version', state.compare || !state.moved.some(Boolean) ? text.source : text.draft);
      say('compare', text.compare);
      say('edit-mode', state.compare ? text.sourceView : text.editView);
      $('compare').setAttribute('aria-pressed', String(state.compare));
      $('move').disabled = state.compare;
      $('pin').disabled = state.compare;
      say('move', moved ? text.restore : text.move);
      say('pin', !pin ? text.pin : pin === preceding(i) ? text.unpin : text.repin);
      returns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      $('cut-cards').replaceChildren(...(moved ? [group.a, group.marker, group.b] : [group.a, group.b, group.marker]).map(cue => {
        const card = document.createElement('li');
        const title = document.createElement('strong');
        const line = document.createElement('p');
        title.className = 'pline';
        title.textContent = Lab.L(cue.mood === 'marker' ? text.refrain : cue.title);
        line.className = 'pline';
        line.textContent = Lab.L(cue.line);
        card.append(title, line);
        card.className = cue.mood;
        if (cue === group.b) card.dataset.cutBoundary = '';
        if (cue === group.marker && !state.compare) {
          card.dataset.draggable = '';
          card.addEventListener('pointerdown', startDrag);
          card.addEventListener('pointermove', moveDrag);
          card.addEventListener('pointerup', finishDrag);
          card.addEventListener('pointercancel', clearDrag);
          card.addEventListener('lostpointercapture', clearDrag);
        }
        return card;
      }));
      say('cut-note', moved ? group.early : group.original);
      $('pinned').replaceChildren();
      for (const item of pin ? [pin === preceding(i) ? text.pinHere : text.pinOld, pin.title] : [text.emptyPin]) {
        const span = document.createElement('span');
        span.className = 'pline';
        span.textContent = Lab.L(item);
        $('pinned').append(span);
      }
      say('phrase', long() ? text.shorten : text.stretch);
      say('coda', cut() ? text.add : text.remove);
      $('phrase').setAttribute('aria-pressed', String(long()));
      $('coda').setAttribute('aria-pressed', String(cut()));
      say('pacing-key', long() ? text.spacedAccents : text.closeAccents);
      say('last-key', cut() ? text.blank : text.dot);
      say('ending-example', long() ? text.longEnd : text.shortEnd);
      say('pacing-note', long() ? stretch.note : build.note);
      say('ending-note', cut() ? text.codaOff : text.codaOn);
    }

    function startDrag(event) {
      if (drag || event.button !== 0 || !event.isPrimary) return;
      const card = event.currentTarget;
      const boundary = $('cut-cards').querySelector('[data-cut-boundary]');
      drag = { id: event.pointerId, card, boundary, x: event.clientX, y: event.clientY, target: null };
      card.setPointerCapture(event.pointerId);
    }

    function moveDrag(event) {
      if (drag?.id !== event.pointerId) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.card.classList.contains('dragging') && Math.hypot(dx, dy) < 8) return;
      const lane = $('cut-cards').getBoundingClientRect();
      const boundary = drag.boundary.getBoundingClientRect();
      const vertical = getComputedStyle($('cut-cards')).gridTemplateColumns.split(' ').length === 1;
      const inside = event.clientX >= lane.left && event.clientX <= lane.right &&
        event.clientY >= lane.top && event.clientY <= lane.bottom;
      const earlier = vertical ? event.clientY < boundary.top + boundary.height / 2 :
        event.clientX < boundary.left + boundary.width / 2;
      drag.target = inside ? earlier : null;
      drag.card.classList.add('dragging');
      drag.card.style.translate = vertical ? `0 ${dy}px` : `${dx}px 0`;
      if (inside) drag.boundary.dataset.drop = earlier ? 'before' : 'after';
      else delete drag.boundary.dataset.drop;
    }

    function clearDrag() {
      if (!drag) return;
      const { card, boundary, id } = drag;
      drag = null;
      card.classList.remove('dragging');
      card.style.translate = '';
      delete boundary.dataset.drop;
      if (card.hasPointerCapture(id)) card.releasePointerCapture(id);
    }

    function finishDrag(event) {
      if (drag?.id !== event.pointerId) return;
      moveDrag(event);
      const moved = drag.target;
      clearDrag();
      if (moved !== null && moved !== effectiveMove(state.selected)) setMove(moved);
    }

    function setMove(moved) {
      const i = state.selected;
      state.moved[i] = moved;
      rebuild(groups[i].marker.id);
    }

    function cueNote(cue) {
      if (cue.mood !== 'marker') return cue.note;
      const i = cue.chapter - 1;
      return effectiveMove(i) ? groups[i].early : groups[i].original;
    }

    function paint() {
      const cue = score.cues.find(s => state.time < s.end) || score.cues.at(-1);
      if (cue !== current) {
        current = cue;
        $('theatre').dataset.mood = cue.mood;
        say('cue-title', cue.title);
        say('cue-line', cue.line);
        say('cue-note', cueNote(cue));
        $('end-keys').dataset.phase = cue.id === 'call' ? 'call' : cue.id === 'silence' ? 'quiet' : cue.chapter === 5 ? 'build' : '';
        syncPreview();
        chapters.forEach((button, i) => {
          if (i === cue.chapter) button.setAttribute('aria-current', 'step');
          else button.removeAttribute('aria-current');
        });
      }
      const theatre = $('theatre');
      const beat = cue.accents.findLast(accent => cue.start + accent <= state.time);
      const age = beat === undefined ? Infinity : state.time - (cue.start + beat);
      const duration = cue.mood === 'call' ? .85 : .32;
      const progress = Math.min(age / duration, 1);
      const decay = (1 - progress) ** 2;
      theatre.style.setProperty('--ring-scale', .84 + .21 * (1 - decay));
      theatre.style.setProperty('--ring-ink', decay);
      theatre.style.setProperty('--call-ink', cue.mood === 'call' && beat !== undefined ? .46 + .54 * decay : 0);
      const hit = age < .19 ? cue.start + beat : null;
      if (hit !== null && hit !== lastBeat && state.playing && sounding) synthesize(cue.mood);
      lastBeat = hit;
      const fraction = state.time / score.total;
      $('ruler').style.setProperty('--position', `${fraction * 100}%`);
      endNeedle.hidden = state.time < score.endStart;
      if (!endNeedle.hidden) endNeedle.style.left = `${100 * (state.time - score.endStart) / score.endSpan}%`;
      $('seek').value = state.time;
      const stamp = `${state.time.toFixed(1)} / ${score.total.toFixed(1)}${Lab.lang === 'zh' ? ' 秒' : ' s'}`;
      if (stamp !== lastStamp) {
        $('clock').textContent = stamp;
        lastStamp = stamp;
      }
      const cueSeconds = Math.floor(state.time);
      const spokenTime = `${Lab.L(cue.title)} · ${cueSeconds}${Lab.lang === 'zh' ? ' 秒' : cueSeconds === 1 ? ' second' : ' seconds'}`;
      if ($('seek').getAttribute('aria-valuetext') !== spokenTime) $('seek').setAttribute('aria-valuetext', spokenTime);
    }

    function synthesize(mood) {
      if (!audioContext || audioContext.state !== 'running') return;
      const start = audioContext.currentTime;
      const bird = mood === 'call';
      const pitch = bird ? 540 : mood === 'marker' ? 125 : 92;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = bird ? 'sine' : 'triangle';
      oscillator.frequency.setValueAtTime(pitch, start);
      oscillator.frequency.exponentialRampToValueAtTime(bird ? 780 : 42, start + .12);
      gain.gain.setValueAtTime(.001, start);
      gain.gain.linearRampToValueAtTime(bird ? .045 : .19, start + .015);
      gain.gain.exponentialRampToValueAtTime(.001, start + .18);
      oscillator.connect(gain).connect(toneBus);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      oscillator.start(start);
      oscillator.stop(start + .19);
    }

    function syncTransport() {
      say('play', state.playing ? text.pause : text.pass);
      say('audio', sounding ? text.sounding : text.sound);
      $('audio').setAttribute('aria-pressed', String(sounding));
      if (toneBus) toneBus.gain.value = state.playing && sounding ? 1 : 0;
      syncPreview();
    }

    function endingIsPlaying() {
      return state.playing && state.time >= score.endStart;
    }

    function syncPreview() {
      say('preview', endingIsPlaying() ? text.holdEnding : text.preview);
    }

    function halt() {
      state.playing = false;
      auto = false;
      cancelAnimationFrame(frame);
      syncTransport();
    }

    function freeze(time) {
      halt();
      state.time = time;
      paint();
    }

    function tick(now) {
      if (!state.playing) return;
      state.time = Math.min(score.total, state.time + Math.min((now - previous) / 1000, .1));
      previous = now;
      paint();
      if (state.time >= score.total) halt();
      else frame = requestAnimationFrame(tick);
    }

    function run(from, automatic = false) {
      freeze(from);
      auto = automatic;
      state.playing = true;
      lastBeat = null;
      previous = performance.now();
      syncTransport();
      frame = requestAnimationFrame(tick);
    }

    function showEnding() {
      run(timeOf(long() ? 'stretch' : 'build'));
    }

    function rebuild(at) {
      buildScore();
      freeze(timeOf(at));
      refreshEditor();
    }

    $('play').onclick = () => state.playing ? halt() : run(state.time >= score.total ? 0 : state.time);
    $('replay').onclick = () => run(0);
    $('jump-end').onclick = showEnding;
    $('preview').onclick = () => endingIsPlaying() ? halt() : showEnding();
    $('seek').addEventListener('input', event => freeze(Number(event.target.value)));
    $('seek').addEventListener('pointerdown', event => {
      if (event.isPrimary && event.button === 0) seekStart = { time:state.time, playing:state.playing, id:event.pointerId };
    });
    window.addEventListener('pointerup', event => { if (seekStart?.id === event.pointerId) seekStart = null; });
    window.addEventListener('pointercancel', event => {
      if (seekStart?.id === event.pointerId) cancelSeek();
    });
    function cancelSeek() {
      if (!seekStart) return;
      const {time, playing} = seekStart;
      seekStart = null;
      if (playing) run(time);
      else freeze(time);
    }
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') { clearDrag(); cancelSeek(); }
    });
    $('compare').onclick = () => {
      state.compare = !state.compare;
      rebuild(groups[state.selected].marker.id);
    };
    $('move').onclick = () => setMove(!effectiveMove(state.selected));
    $('pin').onclick = () => {
      const i = state.selected, image = preceding(i);
      state.pins[i] = state.pins[i] === image ? null : image;
      refreshEditor();
    };
    $('phrase').onclick = () => {
      state.long = !long();
      rebuild(state.long ? 'stretch' : 'build');
    };
    $('coda').onclick = () => {
      state.cut = !cut();
      rebuild(state.cut ? 'silence' : 'call');
    };
    $('reset').onclick = () => {
      Object.assign(state, { moved:groups.map(() => false), pins:groups.map(() => null),
        selected:0, compare:false, long:false, cut:false });
      rebuild('still');
    };
    $('audio').onclick = async () => {
      const button = $('audio');
      const notice = $('audio-note').firstElementChild;
      button.disabled = true;
      try {
        if (!audioContext) {
          const Context = window.AudioContext || window.webkitAudioContext;
          audioContext = new Context();
          toneBus = audioContext.createGain();
          toneBus.connect(audioContext.destination);
        }
        await audioContext.resume();
        sounding = !sounding;
        notice.hidden = true;
      } catch {
        sounding = false;
        notice.hidden = false;
      } finally {
        button.disabled = false;
      }
      syncTransport();
    };
    const photo = $('ansai-photo');
    function photoFailed() {
      photo.hidden = true;
      $('photo-note').firstElementChild.hidden = false;
    }
    photo.addEventListener('error', photoFailed);
    if (photo.complete && !photo.naturalWidth) photoFailed();
    reduced.addEventListener('change', () => { if (reduced.matches && auto) halt(); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { clearDrag(); seekStart = null; halt(); }
    });

    buildScore();
    state.time = score.endStart;
    Lab.onLang(() => {
      chapters.forEach((b, i) => { b.textContent = Lab.L(chapterNames[i]); label(b, chapterNames[i]); });
      returns.forEach((b, i) => { b.textContent = Lab.L(groups[i].key); label(b, groups[i].key); });
      document.querySelectorAll('.ansai button[data-zh]').forEach(b => b.setAttribute('aria-label', b.textContent));
      label($('seek'), text.seek);
      photo.alt = Lab.L(text.defaultPhotoAlt);
      document.title = `${Lab.L(title.dataset)} · ${Lab.L(Lab.UI.home)}`;
      const home = document.querySelector('.lab-nav .home');
      if (home) label(home, Lab.UI.home);
      if (subjectLink) label(subjectLink, subjectName);
      syncTransport();
      refreshEditor();
      current = null;
      lastStamp = '';
      paint();
    });

    const quizHost = $('quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const feedback = quizHost.querySelector('.feedback');
    const question = quizHost.querySelector('.qtext');
    const next = quizHost.querySelector('.qnext');
    feedback.setAttribute('role', 'status');
    question.tabIndex = -1;
    quizHost.addEventListener('click', event => {
      if (event.target.matches('.opt')) next.focus();
      if (event.target === next) question.focus();
    });
    const rows = values => values.flatMap(({en,zh}) => [[en,'en'],[zh,'zh']]);
    const sceneText = [opening, ...groups.flatMap(g => [g.a,g.b,g.marker]), build, stretch, silence, call];
    const templates = [...Object.values(text), ...chapterNames, ...groups.flatMap(g => [g.key,g.early,g.original]),
      ...sceneText.flatMap(s => [s.title,s.line,s.note])];
    Lab.readAll(() => {
      const standard = [...document.querySelectorAll('.ansai [data-zh],.ansai-heading [data-zh]')];
      const staticText = standard.map(el => pair(el.dataset.en ?? el.textContent, el.dataset.zh));
      const glosses = [...document.querySelectorAll('.glosses [lang], .source-photo a:not([data-zh]), .ansai noscript [lang]')]
        .map(el => [el.cloneNode(true), el.lang || 'en']).map(([el, lang]) => {
          el.querySelectorAll('rt,rp').forEach(node => node.remove());
          return [el.textContent, lang];
        });
      const sections = Array.from(document.querySelectorAll('.ansai [data-nav]'),
        el => pair(el.dataset.nav, el.dataset.navZh));
      const all = [...rows([...staticText, ...templates, ...sections]), ...glosses, ['CC BY-SA 4.0', 'zh']];
      return [...new Map(all.map(row => [row.join('\u0000'), row])).values()];
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      const messages = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...quiz.flatMap(item => {
        const correct = item.options[item.answer];
        return [item.q, ...item.options, item.explain,
          pair(Lab.UI.wrong.en + correct.en, Lab.UI.wrong.zh + correct.zh)];
      })];
      Lab.registerPool(rows(messages));
    }
    if (!reduced.matches && !Lab.collectAll && !document.hidden) {
      if ('IntersectionObserver' in window) {
        let offered = false;
        new IntersectionObserver(([entry], observer) => {
          if (!entry.isIntersecting) {
            if (auto) halt();
            if (offered) observer.disconnect();
          } else if (!offered) {
            offered = true;
            if (!reduced.matches && !document.hidden && !state.playing && !seekStart && state.time === score.endStart) {
              run(score.endStart, true);
            }
          }
        }).observe($('theatre'));
      } else run(score.endStart, true);
    }
  });
})();
