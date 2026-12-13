(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const line = (en, zh) => ({ en, zh, plain: en.replace(/<[^>]+>/g, '') });

  const shots = [
    {
      date: pair('December 14, 1903', '1903年12月14日'),
      title: pair('A trial on the dunes', '沙丘上的一次试飞'),
      detail: pair('The Flyer sits on its launch rail in this photo. Wilbur’s trial that day ended in a rough landing.', '照片中，飞行者号停在发射轨上。当天，威尔伯的试飞以一次重着陆告终。'),
      alt: pair('People stand beside the Flyer on its launch rail', '人们站在发射轨上的飞行者号旁'),
      captions: [
        line('The brothers <mark>tested</mark> the Flyer.', '莱特兄弟试飞了飞行者号。'),
        line('The brothers <mark>test</mark> the Flyer.', '莱特兄弟试飞飞行者号。')
      ]
    },
    {
      date: pair('December 17, 1903 · 10:35 a.m.', '1903年12月17日 · 上午10:35'),
      title: pair('Twelve seconds in the air', '在空中的十二秒'),
      detail: pair('Wilbur ran alongside as Orville took off. The Flyer covered 120 feet, about 37 meters.', '奥维尔起飞时，威尔伯在旁边跑。飞机飞了120英尺，约37米。'),
      alt: pair('The Flyer lifts off above the sand with Wilbur running alongside', '飞行者号从沙地上方掠过，威尔伯在旁边跑'),
      captions: [
        line('Orville <mark>lifted</mark> off.', '奥维尔驾驶飞机起飞了。'),
        line('Orville <mark>lifts</mark> off.', '奥维尔驾驶飞机起飞。')
      ]
    },
    {
      date: pair('December 17, 1903 · Afternoon', '1903年12月17日 · 下午'),
      title: pair('A telegram to their father', '给父亲的电报'),
      detail: pair('The telegram to their father reported four successful flights.', '他们发电报告诉父亲，当天一共成功飞行了四次。'),
      alt: pair('A telegram signed Orville Wright reporting four flights', '一封署名奥维尔·莱特、报告四次飞行的电报'),
      captions: [
        line('The brothers <mark>sent</mark> a telegram.', '兄弟俩发出了一封电报。'),
        line('The brothers <mark>send</mark> a telegram.', '兄弟俩发电报报喜。')
      ]
    }
  ];

  const anchors = [
    pair('Past account', '过去时叙事'),
    pair('Live replay', '现场解说式重播')
  ];
  const places = [
    pair('Off strip', '暂不加入'),
    pair('At the opening', '放在开场'),
    pair('After takeoff in the story', '在起飞后插叙')
  ];
  const labels = {
    trial: pair('Dec 14 · Trial', '12月14日 · 试飞'),
    flashback: pair('Flashback · Dec 14', '插叙 · 12月14日'),
    flight: pair('Dec 17 · Takeoff', '12月17日 · 起飞'),
    duration: pair('Dec 17 · In the air', '12月17日 · 飞行中'),
    landing: pair('Dec 17 · Landing', '12月17日 · 着陆'),
    telegram: pair('Dec 17 · Telegram', '12月17日 · 发电报'),
    joined: pair('Dec 14 → Dec 17 · Trial before takeoff', '12月14日 → 12月17日 · 先试飞，后起飞')
  };

  const opening = [
    line('On December 14, the brothers <mark>tested</mark> the Flyer.', '12月14日，莱特兄弟试飞了飞行者号。'),
    line('On December 14, the brothers <mark>test</mark> the Flyer.', '12月14日，莱特兄弟试飞飞行者号。')
  ];
  const flashback = [
    line('Three days earlier, the brothers <mark>had tested</mark> the Flyer.', '早在三天前，莱特兄弟就已试飞过飞行者号。'),
    line('Three days earlier, the brothers <mark>tested</mark> the Flyer.', '三天前，莱特兄弟试飞过飞行者号。')
  ];
  const joined = [
    line('<b>By the time</b> Orville <mark>lifted</mark> off on December 17, the brothers <mark>had already tested</mark> the Flyer.', '12月17日奥维尔起飞时，兄弟俩已经试飞过飞行者号。'),
    line('<b>By the time</b> Orville <mark>lifts</mark> off on December 17, the brothers <mark>have already tested</mark> the Flyer.', '12月17日奥维尔起飞时，兄弟俩已经试飞过飞行者号。')
  ];
  const duration = [
    line('The flight <mark>lasted</mark> 12 seconds.', '这次飞行持续了12秒。'),
    line('The flight <mark>lasts</mark> 12 seconds.', '这次飞行持续12秒。')
  ];
  const landing = [
    line('The Flyer <mark>landed</mark> 120 feet away.', '飞行者号在120英尺外着陆。'),
    line('The Flyer <mark>lands</mark> 120 feet away.', '飞行者号在120英尺外着陆。')
  ];
  const telegram = [
    line('That afternoon, the brothers <mark>sent</mark> a telegram.', '当天下午，兄弟俩发出了一封电报。'),
    line('That afternoon, the brothers <mark>send</mark> a telegram.', '当天下午，兄弟俩发出一封电报。')
  ];

  const anchorNotes = [
    pair('The narrator looks back. Lifted, lasted, landed and sent follow the past time anchor.', '叙述者在回顾往事。lifted、lasted、landed 和 sent 都沿着过去的时间线推进。'),
    pair('The narrator describes the action as if it were happening now. Lifts, lasts, lands and send are in the simple present.', '叙述者仿佛就在现场。lifts、lasts、lands 和 send 都是一般现在时。')
  ];
  const placeNotes = [
    pair('Try sliding the earlier trial into the caption strip.', '试着移动滑块，把早先的试飞放进字幕。'),
    pair('The date tells readers the trial came first.', '日期告诉读者，试飞发生在前。'),
    pair('“Three days earlier” takes us back to December 14.', 'three days earlier 把我们带回三天前，也就是12月14日。')
  ];
  const flashbackNotes = [
    pair('Had tested sets the trial before the past takeoff.', 'had tested 把试飞放在过去的起飞之前。'),
    pair('Tested takes us back from the replay’s present to the earlier trial.', 'tested 用过去时，从解说的“现在”回到更早的试飞。')
  ];
  const joinedNotes = [
    pair('“By the time” ties the clauses together. Had already tested puts the trial before the past takeoff.', 'by the time 连起两个分句。had already tested 说明试飞在过去的起飞前就已结束。'),
    pair('In the replay, takeoff is “now.” Have already tested is the present perfect. It points back to the completed trial.', '在重播解说中，起飞是“现在”。现在完成时 have already tested 表示此刻试飞已经结束。')
  ];

  const copyDraft = line('She <mark>throws</mark> it into the wind.', '她迎着风把滑翔机掷了出去。');
  const copyRevision = line('She <mark>threw</mark> it into the wind.', '她迎着风把滑翔机掷了出去。');
  const narratorNotes = [
    pair('“Yesterday” sets the story in the past. Throws jumps to the present in the next sentence.', 'yesterday 把故事放在过去，下一句的 throws 却突然跳到了现在。'),
    pair('“Yesterday” sets the story in the past. Carried and threw now sit on the same timeline.', 'yesterday 把故事放在过去。改完后，carried 和 threw 都指昨天发生的动作。')
  ];
  const quoteNote = pair('The quote lets us hear her brother right then. “Is flying” means the glider is in the air as he speaks.', '引号让我们听到弟弟当时的话。is flying 表示他开口时，滑翔机正在空中飞。');
  const earlierNote = pair('“Had folded” and “before” put the folding ahead of leaving home. Folding happened first, even though it appears last.', 'had folded 和 before 说明小林先折机翼，再出门。折机翼发生得早，却在故事最后才写到。');
  const copySteps = [
    { title: pair('Fold', '折机翼'), rows: [3] },
    { title: pair('Launch', '掷出'), rows: [0, 1] },
    { title: pair('In flight', '飞行中'), rows: [2] }
  ];
  const news = [
    {
      story: line('The C919 <mark>first flew</mark> in 2017. Six years later, it <mark>entered</mark> commercial service.', 'C919于2017年首飞。六年后，它投入商业运营。'),
      note: pair('Both verbs use the simple past. “Six years later” moves the story forward from 2017 to 2023.', '两个动词都用一般过去时。six years later 把故事从2017年推进到2023年。')
    },
    {
      story: line('The C919 <mark>entered</mark> commercial service in 2023. It <mark>had first flown</mark> six years earlier.', 'C919于2023年投入商业运营。早在六年前，它就已完成首飞。'),
      note: pair('News stories often start with the latest event. Here, had first flown gives the earlier background.', '新闻报道常从最新事件写起。这里用 had first flown 补充更早的背景。')
    }
  ];

  const ui = {
    play: pair('Play reel', '播放短片'),
    pause: pair('Pause reel', '暂停短片'),
    next: pair('Next shot', '下一个画面'),
    audioFailed: pair('Caption audio is unavailable.', '暂时无法朗读字幕。'),
    join: pair('Join trial and takeoff', '合并试飞与起飞字幕'),
    split: pair('Undo the join', '撤销合并'),
    joinedPlacement: pair('Trial joined with takeoff. Move the slider to separate them.', '试飞与起飞已合并。移动滑块即可拆开。'),
    apply: pair('Apply the copy edit', '应用修改'),
    undo: pair('Restore draft wording', '恢复原稿')
  };

  const quiz = [
    {
      q: pair('“Last night, Imani opened her notebook. She sketched a kite.” What anchors the main time?', '<span lang="en">“Last night, Imani opened her notebook. She sketched a kite.”</span> 昨晚，伊玛尼打开笔记本，画了一只风筝。哪个英语词组确定了这段话的主要时间？'),
      options: [pair('Last night', 'Last night（昨晚）'), pair('Her notebook', 'Her notebook（她的笔记本）'), pair('A kite', 'A kite（一只风筝）')],
      answer: 0,
      explain: pair('“Last night” tells you when both actions happened. Opened and sketched are both in the simple past.', 'last night 说明两个动作都发生在昨晚。opened 和 sketched 都用一般过去时。')
    },
    {
      q: pair('“Ari painted the wings on Monday. On Tuesday, he flew the glider.” Which action happened first?', '<span lang="en">“Ari painted the wings on Monday. On Tuesday, he flew the glider.”</span> 阿里周一给机翼上色。周二，他放飞了滑翔机。哪个动作先发生？'),
      options: [pair('He flew the glider.', '他放飞滑翔机。'), pair('He painted the wings.', '他给机翼上色。'), pair('The actions happened together.', '两个动作同时发生。')],
      answer: 1,
      explain: pair('Both verbs use the simple past. The days of the week show the order: Monday comes before Tuesday.', '两个动词都用一般过去时。周一在周二之前，星期几就能说明动作的先后。')
    },
    {
      q: pair('“On Friday we launched the kite. We had tied on its tail the day before.” When did we tie on the tail?', '<span lang="en">“On Friday we launched the kite. We had tied on its tail the day before.”</span> 周五我们放飞了风筝。前一天，我们就已经系好了风筝尾巴。我们什么时候系的尾巴？'),
      options: [pair('After the launch', '放飞以后'), pair('During the launch', '放飞时'), pair('Before the launch', '放飞以前')],
      answer: 2,
      explain: pair('“Had tied” and “the day before” both place the tying ahead of Friday’s launch.', 'had tied 和 the day before 都表明：系尾巴发生在星期五放飞之前。')
    },
    {
      q: pair('“Yesterday, Jo walked to the field and sees a kite land.” Which edit keeps the main time steady?', '<span lang="en">“Yesterday, Jo walked to the field and sees a kite land.”</span> 昨天，乔走到空地，看到一只风筝落下。怎样修改英文句子才能保持叙事时态一致？'),
      options: [pair('Change sees to saw.', '把 sees 改成 saw。'), pair('Change walked to walks.', '把 walked 改成 walks。'), pair('Change sees to will see.', '把 sees 改成 will see。')],
      answer: 0,
      explain: pair('“Yesterday” tells you when both actions happened. Jo went to the field and saw the kite that day.', 'yesterday 说明两个动作都发生在昨天。乔昨天走到空地，也是在昨天看到风筝落下的。')
    },
    {
      q: pair('“Mei looked up and shouted, ‘The kite is falling!’” Why does “is falling” fit here?', '<span lang="en">“Mei looked up and shouted, ‘The kite is falling!’”</span> 小梅抬头喊道：“风筝在往下掉！”为什么这里用 is falling 合适？'),
      options: [pair('The whole story is in the present.', '全篇都用现在时。'), pair('The quote gives Mei’s words as she sees the kite fall.', '引语保留了小梅看到风筝往下掉时说的话。'), pair('The fall ended before Mei shouted.', '小梅开口前，风筝就已经落地。')],
      answer: 1,
      explain: pair('Looked and shouted tell the past story. Inside the quote, is falling shows Mei’s experience as she speaks.', 'looked 和 shouted 讲述过去的事。引语中的 is falling 写的是梅开口时眼前正在发生的事。')
    },
    {
      q: pair('“The flight ended. Then the team went home.” Which sentence keeps the order?', '<span lang="en">“The flight ended. Then the team went home.”</span> 飞行结束了。接着，队员们回了家。哪个英文句子保留了这个先后顺序？'),
      options: [
        line('Before the flight ended, the team went home.', 'Before the flight ended, the team went home.（飞行结束前，队员们回了家。）'),
        line('As the team went home, the flight began.', 'As the team went home, the flight began.（队员们回家时，飞行开始了。）'),
        line('After the flight ended, the team went home.', 'After the flight ended, the team went home.（飞行结束后，队员们回了家。）')
      ],
      answer: 2,
      explain: pair('“After” gives the same order as “then” in the two original sentences.', 'after 把两个动作连起来，保留了原文 then 表示的先后顺序。')
    },
    {
      q: pair('Which wording suits a live-style replay of both events?', '如果像在现场一样解说重播画面，哪句话的时态合适？'),
      options: [
        line('The Flyer lifts off and then lands.', 'The Flyer lifts off and then lands.（飞行者号起飞，随后着陆。）'),
        line('The Flyer lifted off and then lands.', 'The Flyer lifted off and then lands.（飞行者号起飞，随后着陆。）'),
        line('The Flyer is going to lift off and then landed.', 'The Flyer is going to lift off and then landed.（飞行者号即将起飞，随后着陆。）')
      ],
      answer: 0,
      explain: pair('Lifts and lands work together in the simple present. The announcer calls each event as the recording shows it.', 'lifts 和 lands 都用一般现在时。解说者随着画面播报每个动作。')
    },
    {
      q: pair('“Lina packed the glider on Friday. She had built it a week earlier. Then she carried it to the field.” Why keep “had built”?', '<span lang="en">“Lina packed the glider on Friday. She had built it a week earlier. Then she carried it to the field.”</span> 周五，莉娜收好滑翔机。一周前，她就做好了它。随后，她带着滑翔机去了空地。为什么保留 had built？'),
      options: [pair('It puts the building after the trip to the field.', '它说明制作发生在去空地之后。'), pair('It places the building before the main past events.', '它说明制作发生在主要的过去事件之前。'), pair('It shows what Lina says in a quote.', '它表示莉娜在引语里说的话。')],
      answer: 1,
      explain: pair('“A week earlier” and “had built” signal a flashback. Carried describes what Lina did next on Friday.', 'a week earlier 和 had built 提示这里是插叙。carried 接着写莉娜周五做的事。')
    }
  ];

  function init() {
    const reel = $('#flight-reel');
    const progress = $('.reel-progress i');
    const distance = $('.distance-track i');
    const images = $$('.reel-img');
    const audioNote = $('#reel-audio-note');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const state = { shot: 1, anchor: 0, place: 0, joined: false, clue: 1, revised: false, news: 1 };
    const playback = { wanted: !motion.matches, inView: false, animations: [] };
    let speechRequest = 0;
    let captionReading = false;
    let gliderArrival;

    function text(id, textPair) {
      const node = $(id);
      node.textContent = L(textPair);
      if (node.matches('span, output, #reel-audio-note, #clue-note, #editor-evidence, #news-note, #splice-note, #reel-date')) {
        readParagraph(node, textPair);
      }
    }

    function readParagraph(node, value) {
      node.dataset.readPara = JSON.stringify([plain(value[Lab.lang])]);
    }

    function press(selector, key, active) {
      $$(selector).forEach(button => {
        button.setAttribute('aria-pressed', String(Number(button.dataset[key]) === active));
      });
    }

    function renderReel() {
      const shot = shots[state.shot];
      const caption = shot.captions[state.anchor];
      reel.dataset.shot = state.shot;
      text('#reel-date', shot.date);
      text('#reel-title', shot.title);
      text('#reel-observation', shot.detail);
      $('#reel-line').innerHTML = caption.en;
      $('#reel-translation').textContent = caption.zh;
      $('#reel-translation').hidden = Lab.lang !== 'zh';
      $('#flight-distance').hidden = state.shot !== 1;
      images.forEach((image, index) => {
        image.alt = L(shots[index].alt);
        image.setAttribute('aria-hidden', String(index !== state.shot));
      });
      press('[data-shot-choice]', 'shotChoice', state.shot);
      text('#reel-action', motion.matches ? ui.next : playback.wanted ? ui.pause : ui.play);
      $('#reel-icon').textContent = playback.wanted ? 'Ⅱ' : '▶';
    }

    function syncPlayback() {
      const running = playback.wanted && playback.inView && !document.hidden && !motion.matches;
      reel.dataset.running = String(running);
      if (running && !playback.animations.length) {
        const timing = { duration: state.shot === 1 ? 12000 : 5300, fill: 'both' };
        const sweep = [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }];
        const clock = progress.animate(sweep, timing);
        playback.animations.push(clock);
        if (state.shot === 1) playback.animations.push(distance.animate(sweep, timing));
        if (state.shot !== 2) {
          playback.animations.push(images[state.shot].animate(
            [{ transform: 'scale(1)' }, { transform: 'scale(1.065)' }],
            { ...timing, easing: 'ease-out' }
          ));
        }
        clock.onfinish = () => {
          if (playback.animations[0] === clock) showShot((state.shot + 1) % shots.length);
        };
      }
      playback.animations.forEach(animation => running ? animation.play() : animation.pause());
    }

    function clearPlayback() {
      playback.animations.forEach(animation => animation.cancel());
      playback.animations = [];
    }

    function showShot(shot) {
      clearPlayback();
      state.shot = shot;
      renderReel();
      syncPlayback();
    }

    function chooseShot(shot) {
      playback.wanted = false;
      stopCaption();
      showShot(shot);
      const caption = shots[shot].captions[state.anchor];
      $('#reel-status').textContent = [L(shots[shot].title), Lab.lang === 'zh' ? caption.zh : caption.plain].join(' ');
    }

    function stopCaption() {
      speechRequest++;
      if (captionReading) Lab.stopSpeech();
      captionReading = false;
      audioNote.hidden = true;
    }

    function renderEditor() {
      const { anchor, place } = state;
      const cards = state.joined
        ? [['joined', joined[anchor]]]
        : [['flight', shots[1].captions[anchor]]];
      if (!state.joined && place === 1) cards.unshift(['trial', opening[anchor]]);
      if (!state.joined && place === 2) cards.push(['flashback', flashback[anchor]]);
      cards.push(['duration', duration[anchor]], ['landing', landing[anchor]], ['telegram', telegram[anchor]]);
      $('#caption-cards').innerHTML = cards.map(([kind, caption]) =>
        `<li data-kind="${kind}">
          <p class="card-tag">${L(labels[kind])}</p>
          <p lang="en">${caption.en}</p>
          ${Lab.lang === 'zh' ? `<p class="line-zht" lang="zh-Hans">${caption.zh}</p>` : ''}
        </li>`
      ).join('');

      const anchorControl = $('#time-anchor');
      const placeControl = $('#earlier-place');
      anchorControl.value = anchor;
      placeControl.value = place;
      anchorControl.setAttribute('aria-valuetext', L(anchors[anchor]));
      const placement = places[place];
      placeControl.setAttribute('aria-valuetext', L(placement));
      text('#anchor-value', anchors[anchor]);
      text('#prep-value', placement);
      press('[data-anchor-choice]', 'anchorChoice', anchor);
      press('[data-prep-choice]', 'prepChoice', place);
      text('#splice-label', state.joined ? ui.split : ui.join);
      text('#splice-note', state.joined ? ui.joinedPlacement : placeNotes[place]);
      const evidence = state.joined ? joinedNotes[anchor] : place === 2 ? flashbackNotes[anchor] : anchorNotes[anchor];
      text('#editor-evidence', evidence);
      text('#editor-status', evidence);
    }

    function setAnchor(anchor) {
      state.anchor = anchor;
      stopCaption();
      renderReel();
      renderEditor();
    }

    function setPlace(place) {
      state.place = place;
      state.joined = false;
      renderEditor();
    }

    function renderCopyDesk() {
      const step = copySteps[state.clue];
      $$('[data-line]').forEach(row => {
        row.classList.toggle('is-spotlit', step.rows.includes(Number(row.dataset.line)));
      });
      $('#glider-scene').dataset.step = state.clue;
      const range = $('#copy-timeline');
      range.value = state.clue;
      range.setAttribute('aria-valuetext', L(step.title));
      text('#clue-value', step.title);
      const notes = [earlierNote, narratorNotes[Number(state.revised)], quoteNote];
      text('#clue-note', notes[state.clue]);
      text('#copy-action', state.revised ? ui.undo : ui.apply);
      press('[data-clue]', 'clue', state.clue);
    }

    function renderNews() {
      const { story, note } = news[state.news];
      $('#news-line').innerHTML = story.en;
      $('#news-translation').textContent = story.zh;
      $('#news-translation').hidden = Lab.lang !== 'zh';
      text('#news-note', note);
      press('[data-news]', 'news', state.news);
    }

    const buttons = (selector, key, action) => {
      $$(selector).forEach(button => {
        button.addEventListener('click', () => action(Number(button.dataset[key])));
      });
    };
    buttons('[data-shot-choice]', 'shotChoice', chooseShot);
    buttons('[data-anchor-choice]', 'anchorChoice', setAnchor);
    buttons('[data-prep-choice]', 'prepChoice', setPlace);
    function selectClue(clue) {
      gliderArrival?.cancel();
      state.clue = clue;
      renderCopyDesk();
    }
    buttons('[data-clue]', 'clue', selectClue);
    buttons('[data-news]', 'news', year => {
      state.news = year;
      renderNews();
    });

    $('#time-anchor').addEventListener('input', event => setAnchor(Number(event.target.value)));
    $('#earlier-place').addEventListener('input', event => setPlace(Number(event.target.value)));
    $('#copy-timeline').addEventListener('input', event => selectClue(Number(event.target.value)));
    $('#splice').addEventListener('click', () => {
      state.joined = !state.joined;
      renderEditor();
    });
    $('#copy-edit').addEventListener('click', () => {
      state.revised = !state.revised;
      state.clue = 1;
      $('#manuscript-verb').innerHTML = (state.revised ? copyRevision : copyDraft).en;
      renderCopyDesk();
    });
    $('#reel-toggle').addEventListener('click', () => {
      if (motion.matches) {
        chooseShot((state.shot + 1) % shots.length);
        return;
      }
      stopCaption();
      playback.wanted = !playback.wanted;
      renderReel();
      syncPlayback();
    });
    $('#reel-listen').addEventListener('click', () => {
      playback.wanted = false;
      renderReel();
      syncPlayback();
      audioNote.hidden = true;
      const request = ++speechRequest;
      captionReading = true;
      const finish = ok => {
        if (speechRequest !== request) return;
        captionReading = false;
        if (ok === false) {
          text('#reel-audio-note', ui.audioFailed);
          audioNote.hidden = false;
        }
      };
      const utterance = Lab.speak(shots[state.shot].captions[state.anchor].plain, { lang: 'en', onend: finish });
      if (!utterance) finish(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && (captionReading || !audioNote.hidden)) stopCaption();
    });
    document.addEventListener('visibilitychange', syncPlayback);
    motion.addEventListener('change', () => {
      if (motion.matches) {
        playback.wanted = false;
        clearPlayback();
        gliderArrival?.cancel();
      }
      renderReel();
      syncPlayback();
    });
    new IntersectionObserver(([entry]) => {
      playback.inView = entry.isIntersecting;
      syncPlayback();
    }, { threshold: 0.15 }).observe($('.reel-window'));

    const gliderObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      if (!motion.matches && state.clue === 1) {
        gliderArrival = $('.paper-glider').animate(
          [{ translate: '-23cqw 22px', rotate: '11deg' }, { translate: '0 0', rotate: '0deg' }],
          { duration: 1100, easing: 'cubic-bezier(.2,.75,.25,1)' }
        );
      }
      gliderObserver.disconnect();
    }, { threshold: 0.2 });
    gliderObserver.observe($('#glider-scene'));

    const host = $('#quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    const nextQuestion = $('.qnext', host);
    question.id = 'check-question';
    question.tabIndex = -1;
    $('.opts', host).setAttribute('role', 'group');
    $('.opts', host).setAttribute('aria-labelledby', question.id);
    explanation.id = 'check-explanation';
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-describedby', explanation.id);
    feedback.tabIndex = -1;
    function refreshQuizAudio() {
      for (const node of [feedback, nextQuestion]) {
        node.dataset.readPara = JSON.stringify(node.textContent ? [plain(node.textContent)] : []);
      }
      if (question.firstElementChild?.matches('span[data-noread]')) {
        question.dataset.readPara = JSON.stringify([plain(question.textContent)]);
      } else {
        delete question.dataset.readPara;
      }
    }
    host.addEventListener('click', event => {
      refreshQuizAudio();
      if (event.target.closest('.opt')) {
        if (event.detail === 0) feedback.focus();
      } else if (event.target.closest('.qnext') && event.detail === 0) {
        question.focus();
      }
    });

    const staticText = $$('.tense-page [data-zh], .tense-page [data-zh-html]').map(node => [
      node, pair(node.dataset.enHtml ?? node.dataset.en ?? node.textContent, node.dataset.zhHtml ?? node.dataset.zh)
    ]);
    const footerStd = $('.lab-footer > p');
    const alignment = pair('Compulsory English curriculum · Grades 7–9', '义务教育英语课程标准 · 7–9年级');
    const newsPhoto = $('.news-photo img');
    const newsPhotoAlt = pair(newsPhoto.alt, newsPhoto.dataset.altZh);
    Lab.onLang(() => {
      $$('.line-zht').forEach(node => { node.hidden = Lab.lang !== 'zh'; });
      if (footerStd) footerStd.textContent = L(alignment);
      for (const [node, value] of staticText) {
        if (node.matches('[data-read-label], a, button, label, summary, .flight-distance > span, .dispatch-date > span')) {
          readParagraph(node, value);
        }
      }
      newsPhoto.alt = L(newsPhotoAlt);
      const theme = $('.lab-theme');
      if (theme) theme.title = theme.ariaLabel = L(Lab.UI.theme);
      const voice = $('.lab-voice');
      if (voice) voice.title = voice.ariaLabel = L(pair('Read-aloud voice', '朗读声音'));
      stopCaption();
      renderReel();
      renderEditor();
      renderCopyDesk();
      renderNews();
      refreshQuizAudio();
    });

    // The ordinary block reader sees the open exhibit. Also collect closed panels and every interaction state.
    function plain(markup) {
      return Lab.speechNorm(markup.replace(/[\p{Extended_Pictographic}️‍▶↺↓]/gu, ' '));
    }
    const clips = value => [[plain(value.en), 'en'], [plain(value.zh), 'zh']];
    const readState = [
      alignment, newsPhotoAlt, ...Object.values(ui), ...anchors, ...places, ...Object.values(labels),
      ...shots.flatMap(shot => [shot.date, shot.title, shot.detail, shot.alt, ...shot.captions]),
      ...opening, ...flashback, ...joined, ...duration, ...landing, ...telegram,
      ...anchorNotes, ...placeNotes, ...flashbackNotes, ...joinedNotes,
      copyDraft, copyRevision, ...narratorNotes, quoteNote, earlierNote,
      ...copySteps.map(step => step.title), ...news.flatMap(item => [item.story, item.note])
    ].flatMap(clips);
    const readExamples = $$('.manuscript p, .vt-deeper p[lang]').map(node => {
      const copy = node.cloneNode(true);
      $$('rt, rp, .py', copy).forEach(annotation => annotation.remove());
      return [plain(copy.textContent), node.lang === 'zh-Hans' ? 'zh' : 'en'];
    });
    Lab.readAll(() => [
      ...staticText.flatMap(([, value]) => clips(value)), ...readExamples, ...readState
    ]);
    if (Lab.collectAll) {
      const { q: counter, done, right, wrong, nextQ, again } = Lab.UI;
      const count = quiz.length;
      const counters = quiz.map((_, index) => pair(
        counter.en.replace('{n}', index + 1).replace('{t}', count),
        counter.zh.replace('{n}', index + 1).replace('{t}', count)
      ));
      const scores = Array.from({ length: count + 1 }, (_, score) => pair(
        done.en.replace('{s}', score).replace('{t}', count),
        done.zh.replace('{s}', score).replace('{t}', count)
      ));
      const quizText = quiz.flatMap(item => {
        const answer = item.options[item.answer];
        const wrongFeedback = pair(wrong.en + plain(answer.en), wrong.zh + plain(answer.zh));
        return [item.q, ...item.options, item.explain, wrongFeedback];
      });
      Lab.registerPool([...quizText, right, nextQ, again, ...counters, ...scores].flatMap(clips));
    }
  }

  Lab.ready(init);
})();
