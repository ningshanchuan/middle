(() => {
  const pair = (en, zh) => ({ en, zh });
  const note = (record, sentence) => ({ record, sentence });
  const visits = [
    {
      date: pair('April 4', '4月4日'),
      stage: pair('Closed bud', '叶芽紧闭'),
      timestamp: pair('April 4 · 8:10 a.m.', '4月4日 · 上午8:10'),
      view: pair('A pointed brown bud sits above a fork. Its outer scales meet at the tip.', '枝杈上方有一枚尖尖的褐色叶芽。外面的芽鳞在尖端合拢。'),
      thought: pair('Maybe the bud will stay closed until the weather warms.', '也许要等天气变暖，这枚叶芽才会打开。'),
      notes: [
        note(pair('The brown bud at the tip is tightly closed.', '枝头的褐色叶芽裹得紧紧的。'),
          pair('On April 4, the brown bud at the tip was tightly closed.', '4月4日，枝头的褐色叶芽裹得紧紧的。')),
        note(pair('A short, pale notch marks the base of the fork.', '枝杈下方有一道浅色短痕。'),
          pair('On April 4, I saw a short, pale notch at the base of the fork.', '4月4日，我看见枝杈下方有一道浅色短痕。'))
      ]
    },
    {
      date: pair('April 7', '4月7日'),
      stage: pair('Tips emerge', '叶尖露出'),
      timestamp: pair('April 7 · 8:10 a.m.', '4月7日 · 上午8:10'),
      view: pair('Two narrow green tips stick up from the loosened brown scales. The notch is still below them.', '松开的褐色芽鳞之间竖着两点嫩绿。下方的浅痕还在原处。'),
      thought: pair('Maybe warmer days helped this bud open.', '也许是天暖了，叶芽才打开。'),
      notes: [
        note(pair('Two green tips show between the brown bud scales.', '褐色的芽鳞之间露出两点嫩绿。'),
          pair('On April 7, two green tips peeked between the brown bud scales.', '4月7日，褐色的芽鳞之间露出两点嫩绿。')),
        note(pair('The pale notch still sits just below the fork.', '那道浅痕仍在枝杈下方。'),
          pair('On April 7, the pale notch still sat just below the fork.', '4月7日，那道浅痕仍在枝杈下方。'))
      ]
    },
    {
      date: pair('April 10', '4月10日'),
      stage: pair('Leaves unfold', '叶片舒展'),
      timestamp: pair('April 10 · 8:10 a.m.', '4月10日 · 上午8:10'),
      view: pair('Two green leaves fan out above the bud scales. Each leaf has pale veins.', '两片绿叶从芽鳞上方舒展开来，叶片上有浅色的叶脉。'),
      thought: pair('Maybe this bud opened sooner than the buds on a shaded branch.', '这枚叶芽也许比背阴处的叶芽张开得早。'),
      notes: [
        note(pair('Two leaves spread apart. Pale veins show on both.', '两片嫩叶向两侧张开，都能看见浅色的叶脉。'),
          pair('By April 10, two leaves fanned apart, their pale veins in view.', '到了4月10日，两片嫩叶向两侧舒展，露出浅色的叶脉。')),
        note(pair('The pale notch is still below the spread leaves.', '舒展的叶片下方，那道浅痕还在。'),
          pair('On April 10, the pale notch was still visible below the open leaves.', '4月10日，舒展的叶片下方，那道浅痕还看得见。'))
      ]
    }
  ];

  const copy = {
    canvas: pair('Illustrated close-up of one branch at three fictional visits', '同一根枝条的三次虚构观察画面'),
    bud: pair('Leaf bud', '叶芽'),
    notch: pair('Pale notch', '浅色短痕'),
    pause: pair('Pause', '暂停'),
    play: pair('Play', '播放'),
    replay: pair('Replay', '重播'),
    dates: pair('Visit dates', '观察日期'),
    showThought: pair('Show interpretation', '显示推测'),
    hideThought: pair('Hide interpretation', '收起推测'),
    showTrace: pair('Trace to notes', '用手记核对'),
    hideTrace: pair('Hide notes', '收起原记录'),
    collect: pair('Pin a detail from this visit', '去当天的画面选一条细节'),
    empty: pair('The branch changed. It looked different each time.', '这根枝条变了。每次看都不一样。'),
    original: pair('Original note', '手记原文'),
    checkView: pair('View this visit', '回看当天的画面'),
    up: pair('Move earlier in paragraph', '移到上一句'),
    down: pair('Move later in paragraph', '移到下一句'),
    added: pair('The paragraph now includes this detail.', '这个细节已写进段落。'),
    removed: pair('This detail is back in the note tray.', '这个细节已移回手记卡片区。'),
    updated: pair('The paragraph now uses your new detail for this date.', '段落已换用当天新选的细节。'),
    reordered: pair('The order changed. Read it again to hear the difference.', '顺序变了。再读一遍，听听有什么不同。'),
    sample: pair('The missing visits are now in the paragraph.', '缺少的观察已补进段落。'),
    done: pair('Three visits are now on the page.', '三次观察都写进段落了。'),
    photoPrompt: pair('Select either marker for a close look at a detail.', '点按照片上的编号，细看叶片。'),
    fullScreen: pair('Full screen', '全屏'),
    exitFullScreen: pair('Exit full screen', '退出全屏'),
    voice: pair('Read-aloud voice', '朗读声音'),
    english: pair('English', '切换到英语'),
    chinese: pair('Switch to Chinese', '中文'),
    textbook: pair('Chinese language arts · Observation and precise description, Grades 7–8', '统编语文 · 七年级观察与具体表达，八年级写景与感官细节')
  };

  const photoDetails = [
    {
      label: pair('Leaf veins', '叶脉'),
      text: pair('Pale veins branch across the leaf blade. The blade is the broad, flat part of the leaf.', '浅色的叶脉在叶片上分叉。叶片是叶子宽而扁平的部分。')
    },
    {
      label: pair('Leaf stalk', '叶柄'),
      text: pair('The thin red line is a leaf stalk. It joins the blade to the twig.', '那条细细的红线是叶柄。它把叶片连在枝条上。')
    }
  ];

  const questions = [
    {
      q: pair('Which method makes three branch visits easiest to compare?', '怎样做，最容易比较三次看到的枝条？'),
      options: [pair('Return to one spot and frame the same fork.', '站回同一处，对准同一处枝杈。'), pair('Move closer each time to make the bud look bigger.', '每次都站得更近，让叶芽看起来更大。'), pair('Choose a different branch each time.', '每次换一根枝条。'), pair('Look only at the brightest part of each picture.', '只看每张图里最亮的地方。')],
      answer: 0,
      explain: pair('A fixed viewpoint and a landmark make it easier to see what changed on the branch.', '观察点固定，再认准同一个标记，就更容易看出枝条本身变了哪里。')
    },
    {
      q: pair('Which entry includes both a timestamp and an observable detail?', '哪条记录同时写出了观察时间和可核对的细节？'),
      options: [pair('Last week: the tree looked nice.', '上周：这棵树挺好看。'), pair('April 7, 8:10 a.m.: two green tips show.', '4月7日上午8点10分：露出两点嫩绿。'), pair('A pale notch below the fork.', '枝杈下方有一道浅痕。'), pair('April 7, 8:10 a.m.: warmth must have opened the bud.', '4月7日上午8点10分：一定是天暖了，芽才打开。')],
      answer: 1,
      explain: pair('The date and time tell when. The count and color tell what the observer saw.', '日期和时刻交代什么时候看，数量和颜色说明看见了什么。')
    },
    {
      q: pair('Which belongs in the interpretation column?', '哪一句应该记在“推测”一栏？'),
      options: [pair('Brown scales wrap the bud.', '褐色的芽鳞包住叶芽。'), pair('Two tips show between the scales.', '芽鳞之间露出两个叶尖。'), pair('Pale veins cross both leaves.', '两片叶子上都能看见浅色的叶脉。'), pair('Maybe warmer days helped the bud open.', '也许是天暖了，叶芽才打开。')],
      answer: 3,
      explain: pair('Warmer days are a possible explanation. You can see the leaves, but the cause takes more evidence.', '天暖是一种可能的解释。叶片可以直接看到，要判断原因还得找更多证据。')
    },
    {
      q: pair('Which sequence makes the bud opening easiest to follow?', '哪种顺序最容易让读者看清叶芽怎样舒展？'),
      options: [pair('Open leaves, green tips, closed bud.', '叶片张开、叶尖露出、叶芽紧闭。'), pair('Closed bud, open leaves, green tips.', '叶芽紧闭、叶片张开、叶尖露出。'), pair('Closed bud, green tips, open leaves.', '叶芽紧闭、叶尖露出、叶片张开。'), pair('Pale notch, open leaves, pale notch.', '浅色短痕、叶片张开、浅色短痕。')],
      answer: 2,
      explain: pair('These three observations follow one change in time order, from a closed bud to open leaves.', '这三条记录按时间写同一处变化，从叶芽紧闭一路写到叶片张开。')
    },
    {
      q: pair('On April 7, two green tips show between brown scales. Which line best captures that detail?', '4月7日，褐色芽鳞间露出两点嫩绿。哪句话最准确地写出了这一细节？'),
      options: [pair('It changed in an interesting way.', '它有了有趣的变化。'), pair('Two green tips peeked between the brown scales.', '褐色的芽鳞之间露出两点嫩绿。'), pair('Everything turned green overnight.', '一夜之间，什么都变绿了。'), pair('A sweet smell drifted from the bud.', '叶芽飘出一阵甜香。')],
      answer: 1,
      explain: pair('Count, color, and location let a reader picture what the note describes.', '数量、颜色和位置，能让读者想象出手记里的样子。')
    },
    {
      q: pair('A draft says three leaves opened. The note says two. What revision fits the evidence?', '初稿说是三片叶张开，手记只记了两片。怎样改才符合记录？'),
      options: [pair('Use “three” because it sounds vivid.', '保留“三片”，因为更生动。'), pair('Replace “three” with “many.”', '把“三片”改成“许多片”。'), pair('Add an estimate of the leaves on the whole tree.', '估一估整棵树的叶片数，再加进去。'), pair('Write “two leaves” and keep the date.', '改成“两片叶”，保留日期。')],
      answer: 3,
      explain: pair('Revising against notes means making each claim match the original record.', '对照手记修改，就是让文章里的具体说法和原始记录一致。')
    },
    {
      q: pair('What is the best use for the unchanged notch in a scene about opening leaves?', '写叶芽舒展时，怎样用那道一直没变的浅痕最合适？'),
      options: [pair('Mention it once if it helps locate the bud.', '如果能帮读者找到叶芽，可以交代一次。'), pair('Repeat it after every sentence.', '每句话后都提一次。'), pair('Say it proves what made the leaves open.', '说它能证明叶芽打开的原因。'), pair('Change its color to make the ending stand out.', '换一种颜色，让结尾更醒目。')],
      answer: 0,
      explain: pair('A detail earns its place by helping the reader locate the scene or follow its change.', '能帮读者找到位置、看清变化的细节，才值得写进这段话。')
    },
    {
      q: pair('The bud was closed April 4. On April 7, tips were visible. What does that tell you?', '4月4日芽还紧闭，4月7日能看见叶尖。这两条记录能说明什么？'),
      options: [pair('It opened at 8:10 a.m. on April 7.', '芽在4月7日上午8点10分打开。'), pair('The tips were visible by the second visit.', '到第二次观察时，已经能看见叶尖。'), pair('Both leaves unfolded on April 5.', '两片叶都在4月5日舒展开了。'), pair('It always takes three days for buds to open.', '叶芽每次都要三天才打开。')],
      answer: 1,
      explain: pair('The dates tell when you saw each stage. The opening could have happened between the two visits.', '日期只说明什么时候看到这个样子。叶芽可能在两次观察之间打开。')
    },
    {
      q: pair('What extra records could help you test the idea that warmth helped the bud open?', '要检验“天暖让叶芽舒展”的推测，补记什么最有帮助？'),
      options: [pair('More words for the notch’s color.', '用更多词形容浅痕的颜色。'), pair('The number of photos on your phone.', '手机里的照片总数。'), pair('Temperatures and opening dates for several buds.', '气温和几枚叶芽打开的日期。'), pair('A close-up of one leaf after it unfolded.', '一片已经舒展的叶子的特写。')],
      answer: 2,
      explain: pair('Those records let you compare opening dates with temperatures. A single visit only shows one stage.', '这些记录能用来对照气温和叶芽打开的日期。一次观察只看得到一个阶段。')
    },
    {
      q: pair('You’re logging a window shadow. Which note gives a reader the clearest picture?', '给窗边的影子写手记，哪条记录最能让读者想象出画面？'),
      options: [pair('The shadow reaches the edge of the second tile.', '影子刚碰到第二块地砖的边。'), pair('The shadow looks special today.', '今天的影子很特别。'), pair('The sun must be hotter than yesterday.', '太阳一定比昨天晒。'), pair('The whole room is different now.', '整个房间现在都变样了。')],
      answer: 0,
      explain: pair('The tile gives a clear landmark. You can return and compare the shadow’s position next time.', '地砖提供了清楚的位置标记。下次还能回来对照影子的位置。')
    }
  ];

  const $ = selector => document.querySelector(selector);
  const L = value => Lab.L(value);
  const put = (element, value) => { element.textContent = L(value); };
  function make(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) put(node, value);
    if (tag === 'button') node.type = 'button';
    return node;
  }
  const pressed = (node, value) => node.setAttribute('aria-pressed', String(value));
  const combine = (first, second, separator = ' ') =>
    pair(first.en + separator + second.en, first.zh + separator + second.zh);

  Lab.ready(() => {
    const canvas = $('#branch');
    const paint = window.ObservationBranch(canvas);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const slider = $('#time-slider');
    const play = $('#play');
    const readNote = $('#read-note');
    const readDraft = $('#read-draft');
    const thoughtToggle = $('#show-thought');
    const traceToggle = $('#trace');
    const draftCards = $('#draft-cards');
    const paragraph = $('#paragraph');
    const spots = Array.from(document.querySelectorAll('[data-spot]'));
    const pins = visits.map(() => null);
    const order = [];
    let visit = 0;
    let drawn = 0;
    let playing = !motion.matches;
    let inView = false;
    let timer = 0;
    let frame = 0;
    let thoughtOpen = false;
    let tracing = false;
    let draftMessage = null;
    let photoIndex = null;

    function setFrame(index, animate) {
      cancelAnimationFrame(frame);
      const start = drawn;
      const target = index / 2;
      if (!animate || motion.matches || start === target) {
        paint(drawn = target);
        return;
      }
      const from = performance.now();
      function tween(now) {
        const t = Math.min(1, (now - from) / 1150);
        const ease = t * t * (3 - 2 * t);
        paint(drawn = start + (target - start) * ease);
        if (t < 1) frame = requestAnimationFrame(tween);
      }
      frame = requestAnimationFrame(tween);
    }

    function schedule() {
      clearTimeout(timer);
      if (!playing || !inView) return;
      timer = setTimeout(() => {
        if (visit === visits.length - 1) {
          halt();
        } else {
          changeVisit(visit + 1, false);
          schedule();
        }
      }, visit === 0 ? 400 : 1900);
    }

    function updatePlay() {
      const label = playing ? copy.pause : visit === visits.length - 1 ? copy.replay : copy.play;
      const icon = make('span');
      icon.textContent = playing ? 'Ⅱ' : '▶';
      icon.setAttribute('aria-hidden', 'true');
      play.replaceChildren(icon, document.createTextNode(L(label)));
    }

    function halt() {
      playing = false;
      clearTimeout(timer);
      if (drawn !== visit / 2) setFrame(visit, false);
      updatePlay();
    }

    function changeVisit(index, manual = true) {
      if (manual) {
        halt();
        Lab.stopSpeech();
      }
      visit = index;
      setFrame(index, !manual && index > 0);
      renderVisit();
    }

    function pin(index) {
      halt();
      Lab.stopSpeech();
      pins[visit] = pins[visit] === index ? null : index;
      const position = order.indexOf(visit);
      if (position !== -1) {
        if (pins[visit] === null) order.splice(position, 1);
        draftMessage = pins[visit] === null ? copy.removed : copy.updated;
      }
      renderVisit();
      renderDraft();
    }

    function jump(event, index) {
      event.preventDefault();
      changeVisit(index);
      const selected = pins[index] ?? 0;
      $('.fieldbook').scrollIntoView({ block:'start' });
      noteButtons[selected].button.focus({ preventScroll:true });
    }

    function noteButton(index) {
      const button = make('button', 'note-card');
      const mark = make('span', 'note-mark');
      mark.textContent = index + 1;
      mark.setAttribute('aria-hidden', 'true');
      const label = make('strong');
      const detail = make('span', 'note-body');
      button.append(mark, label, detail);
      button.addEventListener('click', () => pin(index));
      $('#note-options').append(button);
      return { button, label, detail };
    }

    const noteButtons = [noteButton(0), noteButton(1)];
    const stops = visits.map((_, index) => {
      const button = make('button');
      button.addEventListener('click', () => changeVisit(index));
      $('#stops').append(button);
      return button;
    });

    function toggleDraft(index) {
      Lab.stopSpeech();
      const position = order.indexOf(index);
      if (position === -1) {
        order.push(index);
        draftMessage = order.length === visits.length ? copy.done : copy.added;
      } else {
        order.splice(position, 1);
        draftMessage = copy.removed;
      }
      renderDraft();
    }

    const sourceCards = visits.map((_, index) => {
      const item = make('li');
      const button = make('button', 'source-card');
      const mark = make('span', 'note-mark');
      mark.setAttribute('aria-hidden', 'true');
      const label = make('strong');
      const detail = make('span', 'note-body');
      button.append(mark, label, detail);
      button.addEventListener('click', () => toggleDraft(index));
      const link = make('a', 'source-link');
      link.href = '#field-notes';
      link.addEventListener('click', event => jump(event, index));
      item.append(button, link);
      $('#source-cards').append(item);
      return { button, label, detail, link };
    });

    function renderVisit() {
      const scene = visits[visit];
      const labels = [copy.bud, copy.notch];
      put($('#scene-time'), scene.timestamp);
      put($('#frame-description'), scene.view);
      canvas.setAttribute('aria-label', L(copy.canvas));
      slider.value = visit;
      slider.setAttribute('aria-valuetext', L(scene.timestamp));
      $('#stops').setAttribute('aria-label', L(copy.dates));
      stops.forEach((button, index) => {
        button.replaceChildren(make('span', 'stop-date', visits[index].date), make('span', 'stop-stage', visits[index].stage));
        pressed(button, visit === index);
      });
      noteButtons.forEach(({ button, label, detail }, index) => {
        const selected = pins[visit] === index;
        put(label, labels[index]);
        put(detail, scene.notes[index].record);
        pressed(button, selected);
        pressed(spots[index], selected);
        button.setAttribute('aria-label', L(combine(labels[index], scene.notes[index].record, ' · ')));
        spots[index].title = L(labels[index]);
        spots[index].setAttribute('aria-label', button.getAttribute('aria-label'));
      });
      const count = pins.filter(value => value !== null).length;
      const progress = Lab.lang === 'zh' ? `已记录 ${count} / 3 次` : `${count} of 3 visits pinned`;
      if ($('#pin-progress').textContent !== progress) $('#pin-progress').textContent = progress;
      readNote.disabled = pins[visit] === null;
      put($('#thought-text'), scene.thought);
      $('#thought').hidden = !thoughtOpen;
      pressed(thoughtToggle, thoughtOpen);
      put(thoughtToggle, thoughtOpen ? copy.hideThought : copy.showThought);
      updatePlay();
    }

    function reorder(index, destination, direction) {
      const oldPosition = order.indexOf(index);
      if (oldPosition < 0 || destination === oldPosition || destination < 0 || destination >= order.length) return;
      Lab.stopSpeech();
      order.splice(oldPosition, 1);
      order.splice(destination, 0, index);
      draftMessage = copy.reordered;
      renderDraft();
      if (direction) {
        const row = draftCards.querySelector(`[data-visit="${index}"]`);
        (row.querySelector(`[data-direction="${direction}"]:not(:disabled)`) || row.querySelector('.move:not(:disabled)'))?.focus();
      }
    }

    function moveButton(index, position, delta) {
      const control = make('button', 'field-button move');
      const mark = make('span');
      mark.textContent = delta < 0 ? '↑' : '↓';
      mark.setAttribute('aria-hidden', 'true');
      control.append(mark);
      control.setAttribute('aria-label', L(delta < 0 ? copy.up : copy.down));
      control.dataset.direction = delta;
      control.disabled = position + delta < 0 || position + delta >= order.length;
      control.addEventListener('click', () => reorder(index, position + delta, delta));
      return control;
    }

    function draftCard(index, position) {
      const item = make('li', 'draft-card');
      item.dataset.visit = index;
      const row = make('div', 'draft-line');
      const grip = make('span', 'grip');
      grip.textContent = '⠿';
      grip.setAttribute('aria-hidden', 'true');
      row.append(grip, make('p', 'draft-date', visits[index].date),
        moveButton(index, position, -1), moveButton(index, position, 1));
      item.append(row);
      let pointer = null;
      let target = null;
      const clearTarget = () => {
        target?.classList.remove('drop-target');
        target = null;
      };
      grip.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0 || order.length < 2) return;
        pointer = event.pointerId;
        grip.setPointerCapture(pointer);
      });
      grip.addEventListener('pointermove', event => {
        if (event.pointerId !== pointer) return;
        const next = document.elementFromPoint(event.clientX, event.clientY)?.closest('.draft-card');
        if (next === target) return;
        clearTarget();
        if (next && next !== item) {
          target = next;
          target.classList.add('drop-target');
        }
      });
      grip.addEventListener('pointerup', event => {
        if (event.pointerId !== pointer) return;
        const destination = target ? order.indexOf(Number(target.dataset.visit)) : -1;
        pointer = null;
        clearTarget();
        reorder(index, destination);
      });
      grip.addEventListener('lostpointercapture', () => {
        pointer = null;
        clearTarget();
      });
      if (tracing) {
        const trace = make('div', 'trace-line');
        trace.append(make('strong', '', copy.original), make('p', '', visits[index].notes[pins[index]].record));
        const link = make('a', '', copy.checkView);
        link.href = '#field-notes';
        link.addEventListener('click', event => jump(event, index));
        trace.append(link);
        item.append(trace);
      }
      return item;
    }

    function renderDraft() {
      sourceCards.forEach(({ button, label, detail, link }, index) => {
        const ready = pins[index] !== null;
        link.hidden = ready;
        button.hidden = !ready;
        link.textContent = `${L(visits[index].date)} · ${L(copy.collect)}`;
        put(label, visits[index].date);
        put(detail, ready ? visits[index].notes[pins[index]].record : copy.collect);
        pressed(button, order.includes(index));
      });
      draftCards.replaceChildren(...order.map(draftCard));
      draftCards.hidden = !order.length;
      const sentences = order.map(index => visits[index].notes[pins[index]].sentence);
      const lines = sentences.map(sentence => make('span', '', sentence));
      paragraph.dataset.readPara = JSON.stringify((sentences.length ? sentences : [copy.empty]).map(L));
      paragraph.replaceChildren();
      if (lines.length) {
        lines.forEach((line, index) => {
          if (index && Lab.lang !== 'zh') paragraph.append(' ');
          paragraph.append(line);
        });
      } else put(paragraph, copy.empty);
      paragraph.classList.toggle('empty', !lines.length);
      readDraft.disabled = !lines.length;
      traceToggle.disabled = !lines.length;
      $('#sample').disabled = order.length === visits.length;
      pressed(traceToggle, tracing);
      put(traceToggle, tracing ? copy.hideTrace : copy.showTrace);
      const status = $('#draft-status');
      const message = draftMessage ? L(draftMessage) : '';
      status.classList.toggle('complete', order.length === visits.length);
      if (status.textContent !== message) status.textContent = message;
    }

    play.addEventListener('click', () => {
      Lab.stopSpeech();
      if (playing) {
        halt();
        setFrame(visit, false);
        return;
      }
      if (visit === visits.length - 1) changeVisit(0, false);
      playing = true;
      updatePlay();
      schedule();
    });
    slider.addEventListener('input', () => changeVisit(Number(slider.value)));
    const pauseForExploration = event => {
      if (playing && !event.target.closest('#play, .lab-fs-btn')) halt();
    };
    $('.fieldbook').addEventListener('focusin', pauseForExploration);
    $('.fieldbook').addEventListener('pointerdown', pauseForExploration);
    spots.forEach((spot, index) => spot.addEventListener('click', () => pin(index)));
    thoughtToggle.addEventListener('click', () => {
      halt();
      thoughtOpen = !thoughtOpen;
      renderVisit();
    });
    readNote.addEventListener('click', () => {
      halt();
      if (pins[visit] !== null) Lab.speak(L(visits[visit].notes[pins[visit]].record));
    });
    $('#sample').addEventListener('click', () => {
      halt();
      Lab.stopSpeech();
      visits.forEach((_, index) => {
        if (pins[index] === null) pins[index] = 0;
        if (!order.includes(index)) order.push(index);
      });
      draftMessage = copy.sample;
      renderVisit();
      renderDraft();
      $('#draft-title').focus();
    });
    traceToggle.addEventListener('click', () => {
      tracing = !tracing;
      renderDraft();
    });
    readDraft.addEventListener('click', () => {
      halt();
      const sentences = order.map(index => L(visits[index].notes[pins[index]].sentence));
      function read(index) {
        if (index < sentences.length) Lab.speak(sentences[index], { onend: ok => { if (ok) read(index + 1); } });
      }
      read(0);
    });

    const quiz = $('#quiz-box');
    Lab.quiz(quiz, questions, { count:7 });
    const question = $('.qtext');
    const feedback = $('.feedback');
    question.tabIndex = -1;
    feedback.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    $('.explain').id = 'quiz-explanation';
    feedback.setAttribute('aria-describedby', 'quiz-explanation');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.qnext')) question.focus();
      if (event.target.closest('.opt')) feedback.focus();
    });

    const footer = $('.lab-footer > p');
    const photo = $('.guide-photo img');
    const photoAlt = pair(photo.alt, photo.dataset.altZh);
    const subjectTopics = Lab.subject?.topics || [];
    const topicIndex = subjectTopics.indexOf(Lab.topic);
    if (subjectTopics[topicIndex - 1]?.soon) $('.lab-footer .prev')?.remove();
    if (subjectTopics[topicIndex + 1]?.soon) $('.lab-footer .next')?.remove();
    const footerLinks = $('.lab-footer .pn');
    if (footerLinks && !footerLinks.children.length) footerLinks.remove();
    const theme = $('.lab-theme');
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    const themeState = () => pressed(theme, (document.documentElement.dataset.theme || (scheme.matches ? 'dark' : 'light')) === 'dark');
    const photoSpots = [...document.querySelectorAll('[data-photo-spot]')];
    function renderPhoto() {
      photoSpots.forEach((spot, index) => {
        const label = L(photoDetails[index].label);
        spot.setAttribute('aria-label', label);
        spot.title = label;
        pressed(spot, photoIndex === index);
      });
      const selected = photoDetails[photoIndex];
      put($('#photo-note'), selected ? selected.text : copy.photoPrompt);
    }
    photoSpots.forEach((spot, index) => spot.addEventListener('click', () => {
      photoIndex = index === photoIndex ? null : index;
      renderPhoto();
    }));
    themeState();
    addEventListener('labtheme', themeState);
    scheme.addEventListener('change', themeState);
    Lab.onLang(() => {
      renderVisit();
      renderDraft();
      photo.alt = L(photoAlt);
      renderPhoto();
      if (footer) put(footer, copy.textbook);
      $('.lab-nav .home').setAttribute('aria-label', L(Lab.UI.home));
      if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
      for (const button of document.querySelectorAll('.lab-lang button')) {
        pressed(button, button.dataset.lang === Lab.lang);
        button.setAttribute('aria-label', L(button.dataset.lang === 'en' ? copy.english : copy.chinese));
      }
      const voice = $('.lab-voice');
      voice.title = L(copy.voice);
      voice.setAttribute('aria-label', voice.title);
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
    });

    function plain(html) {
      const content = document.createElement('div');
      content.innerHTML = html;
      content.querySelectorAll('br').forEach(lineBreak => lineBreak.replaceWith(' '));
      content.querySelectorAll('rt, rp, [aria-hidden="true"]').forEach(node => node.remove());
      return content.textContent.replace(/\s+/g, ' ').trim();
    }

    const authored = Array.from(document.querySelectorAll('[data-zh], [data-zh-html]'))
      .filter(element => !element.closest('[data-noread], [aria-hidden="true"]'))
      .map(element => pair(plain(element.dataset.enHtml ?? element.dataset.en ?? element.innerHTML),
        plain(element.dataset.zhHtml ?? element.dataset.zh)));
    const labels = [copy.bud, copy.notch];
    const dynamic = [photoAlt, Lab.UI.theme, ...Object.values(copy), ...photoDetails.flatMap(detail => [detail.label, detail.text]),
      ...visits.flatMap(scene => [
        scene.date, scene.stage, combine(scene.date, scene.stage), scene.view, scene.thought,
        combine(scene.date, copy.collect, ' · '),
        ...scene.notes.flatMap((entry, index) => [
          entry.record, entry.sentence, combine(labels[index], entry.record, ' · '),
          combine(labels[index], entry.record), combine(scene.date, entry.record)
        ])
      ])
    ];
    const quizTexts = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...questions.flatMap(item => [
      item.q, ...item.options, item.explain, combine(Lab.UI.wrong, item.options[item.answer], '')
    ])];
    const rows = (texts, lang) => texts.map(value => [
      value[lang].replace(/[\p{Extended_Pictographic}▶]/gu, '').trim(), lang
    ]);
    Lab.readAll(() => rows([...authored, ...dynamic, ...quizTexts], Lab.lang));
    if (Lab.collectAll) Lab.registerPool(['en', 'zh'].flatMap(lang => rows([...authored, ...dynamic, ...quizTexts], lang)));

    new ResizeObserver(() => requestAnimationFrame(() => paint(drawn))).observe(canvas);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (!inView && drawn !== visit / 2) setFrame(visit, false);
      schedule();
    }).observe($('#display'));
    motion.addEventListener('change', () => { if (motion.matches) halt(); });
    setFrame(0, false);
    schedule();
  });
})();
