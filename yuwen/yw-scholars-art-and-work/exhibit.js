(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const words = (en, zh) => ({ en, zh });
  const lessonTitle = words('The Painter and the Tailor in The Scholars', '《儒林外史》里的画家与裁缝');
  // The shared pinyin dictionary stays untouched. Add reading help for this exhibit’s names and terms.
  const pinyin = {
    '儒林外史': 'Rúlín Wàishǐ', '吴敬梓': 'Wú Jìngzǐ', '王冕': 'Wáng Miǎn', '荆元': 'Jīng Yuán',
    '于老者': 'Yú lǎozhě', '荷叶': 'héyè', '古琴': 'gǔqín', '楔子': 'xiēzi',
    '铿铿锵锵': 'kēng kēng qiāng qiāng', '玷污': 'diànwū'
  };
  const pinyinTerms = new RegExp(`(${Object.keys(pinyin).join('|')})`, 'g');
  function write(el, text) {
    if (Lab.lang !== 'zh') { el.textContent = text; return; }
    const seen = new Set();
    el.replaceChildren(...text.split(pinyinTerms).map(part => {
      if (!pinyin[part] || seen.has(part)) return part;
      seen.add(part);
      const ruby = document.createElement('ruby');
      const rt = document.createElement('rt');
      ruby.className = 'exhibit-pinyin';
      rt.textContent = pinyin[part];
      rt.setAttribute('aria-hidden', 'true');
      ruby.append(part, rt);
      return ruby;
    }));
  }
  const written = new WeakMap();
  const put = (el, text) => {
    const value = Lab.L(text);
    if (written.get(el) === value) return;
    write(el, value);
    written.set(el, value);
  };
  const chapters = {
    wang: 'https://www.guoxuemeng.com/guoxue/551895.html',
    jing: 'https://www.guoxuemeng.com/guoxue/551981.html'
  };
  const locators = {
    wang: words('Chapter 1 · Wang Mian', '第一回 · 王冕'),
    jing: words('Chapter 55 · Jing Yuan', '第五十五回 · 荆元')
  };
  const voices = {
    action: words('Action', '人物行动'),
    friends: words('Friends’ words', '朋友的话'),
    reply: words('Reply', '回答'),
    narrator: words('Narrator’s comment', '叙述者评说')
  };
  const people = { wang: words('Wang', '王冕'), jing: words('Jing', '荆元') };
  function voiceLabel(card) {
    const person = people[card.person];
    const voice = voices[card.voice];
    return words(`${person.en} · ${voice.en}`, `${person.zh} · ${voice.zh}`);
  }

  const evidence = {
    pond: {
      person: 'wang', voice: 'action',
      title: words('Look at the lotuses', '看雨后的荷花'),
      quote: '荷叶上水珠滚来滚去。',
      translation: '“Drops of water rolled back and forth on the lotus leaves.”',
      summary: words('After a storm, Wang notices how the light and water change the pond. He decides to try painting.', '大雨过后，王冕留意到荷塘的光色和水珠。他决定自己试着画。'),
      gloss: words('“Rolled back and forth” gives the scene movement. We see the pond through what Wang notices.', '“滚来滚去”写出水珠的动感。读者跟着王冕的目光看荷塘。'),
      reason: words('Wang chooses to paint lotuses after looking closely at the pond.', '王冕细看雨后的荷塘，决定画荷花。')
    },
    sell: {
      person: 'wang', voice: 'action',
      title: words('Sell lotus paintings', '卖荷花画'),
      quote: '乡间人见画得好，也有拿钱来买的。',
      translation: '“People in the village saw how well he painted. Some came with money to buy the pictures.”',
      summary: words('After three months of practice, Wang paints convincing flowers. Villagers buy his work. The money also helps his mother.', '王冕练了三个月，荷花画得像真的一样。乡里人来买画。他用赚到的钱孝敬母亲。'),
      gloss: words('“Come with money to buy” tells us who pays. The same painting gives Wang pleasure and helps support his household.', '“拿钱来买”交代了付钱的人。画荷既是王冕的爱好，也能贴补家用。'),
      reason: words('The villagers pay for the art Wang chose to learn.', '乡里人买的是王冕自己想学的画。')
    },
    tailor: {
      person: 'jing', voice: 'action',
      title: words('Sew for customers', '替顾客做衣服'),
      quote: '每日替人家做了生活，余下来工夫就弹琴写字。',
      translation: '“Each day he did his sewing for other people. In the time left over, he played the qin and practiced calligraphy.”',
      summary: words('Jing works in a tailor shop on Sanshan Street. He makes clothes before turning to music or writing.', '荆元在三山街开裁缝铺。他先给人做衣服，有空再弹琴、写字。'),
      gloss: words('“Work” here means paid sewing. “Time left over” separates his working hours from his arts.', '“做了生活”指做完手头的裁缝活。“余下来工夫”指工作之外的时间。'),
      reason: words('Customers pay Jing for tailoring. That income leaves room in his life for music and writing.', '顾客为裁缝活付钱。荆元靠这份收入过日子，有空弹琴、写字。')
    },
    friends: {
      person: 'jing', voice: 'friends',
      title: words('Friends Question Jing’s Trade', '朋友劝说荆元'),
      quote: '你既要做雅人，为甚么还要做你这贵行？',
      translation: '“If you want to be a cultivated person, why do you still work at this honored trade?”',
      summary: words('His friends think a person who plays the qin should spend time with scholars. They ask why Jing keeps sewing.', '朋友觉得，会弹琴的人该去结交读书人。他们问荆元为何还做裁缝。'),
      gloss: words('“Cultivated person” means someone known for learning and the arts. “Honored trade” sounds polite here.', '“雅人”指有文艺修养的人。“贵行”是对别人行当的客气称呼。'),
      reason: words('The friends question whether someone who loves the arts should keep working as a tailor.', '朋友怀疑爱好文艺的人是否还该做裁缝。')
    },
    reply: {
      person: 'jing', voice: 'reply',
      title: words('Jing Defends His Work', '荆元为裁缝活辩护'),
      quote: '而今每日寻得六七分银子，吃饱了饭，要弹琴，要写字，诸事都由得我。',
      translation: '“I bring in six or seven fen of silver each day. Once I’ve had enough to eat, I can play the qin or write. I can decide for myself.”',
      summary: words('Jing learned the trade from his family. He says he earns enough to eat and has time for music.', '荆元的手艺是家里传下来的。他说，这份收入够他吃饭，也有空弹琴。'),
      gloss: words('Fen is a small unit of weight for silver here. “I can decide” shows what Jing values about his life.', '“分”在这里是称银子的小单位。“诸事都由得我”就是这些事由自己作主。'),
      reason: words('Jing himself links a full stomach with the freedom to play and write.', '是荆元自己把吃饱饭和自由弹琴、写字连在了一起。')
    },
    garden: {
      person: 'jing', voice: 'action',
      title: words('Play for Elder Yu', '为于老者弹琴'),
      quote: '荆元慢慢的和了弦，弹起来，铿铿锵锵，声振林木。',
      translation: '“Jing tuned the strings slowly and began to play. The ringing sound filled the grove.”',
      summary: words('Jing brings his qin to a garden. Elder Yu sets it on a stone bench. The music moves him to tears.', '荆元抱琴来到园里。于老者把琴放上石凳，听到动情处落下泪来。'),
      gloss: words('Onomatopoeia means using words that imitate sounds. The Chinese uses it for the qin, translated here as “ringing.” Later, Yu’s tears show how he responds.', '“铿铿锵锵”是拟声词，模仿响亮的琴声。于老者落泪，写出了他听琴时的反应。'),
      reason: words('Jing accepts a friend’s invitation to play. The narrator says that Yu listens and cries.', '荆元应朋友之邀弹琴。叙述者写到于老者听得落泪。')
    },
    narrator: {
      person: 'jing', voice: 'narrator',
      title: words('The Narrator Addresses the Reader', '叙述者招呼读者'),
      quote: '看官！难道自今以后，就没一个贤人君子可以入得《儒林外史》的么？',
      translation: '“Reader! Will there really be no worthy person from now on who belongs in The Scholars?”',
      summary: words('After the garden visit, the narrator speaks directly to the reader.', '园中弹琴的故事讲完，叙述者直接和读者说话。'),
      gloss: words('“Reader!” is a direct address. The narrator invites us to consider who deserves a place in the book.', '“看官”是对读者的称呼。叙述者用反问请读者想一想，什么样的人值得写进书里。'),
      reason: words('The narrator’s question gives us a reason to compare the people in the two chapters.', '读到叙述者的反问，可以回头对照两回写的人物。')
    }
  };

  const sceneNotes = {
    drop: words('Wang sees drops rolling on lotus leaves. He decides to try painting the flowers.', '王冕看见水珠在荷叶上滚动。他决定试着画荷花。'),
    pluck: words('A pluck sets a string vibrating. In the novel, the music moves Elder Yu to tears.', '拨一下，琴弦就会振动。小说里，于老者听得落泪。')
  };
  const sceneControls = {
    pause: words('Pause motion', '暂停动态效果'),
    play: words('Play motion', '播放动态效果'),
    pond: words('Read the lotus passage', '读荷塘原文'),
    garden: words('Read the guqin passage', '读弹琴原文'),
    muted: words('The pluck sound is unavailable.', '暂时无法播放拨弦声。')
  };
  const captions = {
    work: words('Both men earn a living through skilled work.', '两个人都靠手艺谋生。'),
    choice: words('Both men choose an art they want to practice.', '两个人都选了自己喜欢的文艺活动。'),
    both: words('Both men earn a living through skill. Each chooses an art to practice.', '两个人都靠手艺谋生，也都选了自己喜欢的文艺活动。'),
    incomplete: words('Compare details from both chapters in the same column to draft a caption.', '可以把两回的证据放进同一栏，再合写展签。'),
    limit: words('Painting itself earns Wang money. Jing earns by sewing and plays the qin for a friend.', '王冕靠画画挣钱。荆元靠做衣服挣钱，弹琴给朋友听。'),
    jingWork: words('Jing earns his living through tailoring.', '荆元靠裁缝活维持生活。'),
    jingMusic: words('Elder Yu is there to listen as a friend.', '于老者以朋友的身份来听琴。'),
    wangLimit: words('Wang’s choice of what to paint becomes part of how he earns a living.', '王冕选择画什么，也关系到他后来靠什么谋生。')
  };
  const contrastNotes = {
    sell: words('Wang paints lotuses because he likes them. Selling the paintings also earns him money.', '王冕喜欢荷花，就学着画。卖荷花画也给他带来了收入。'),
    tailor: words('Jing earns his living by sewing. He plays the qin in his spare time.', '荆元靠缝衣谋生，空闲时弹琴。'),
    garden: words('Yu hears the music as a friend. Compare this visit with the villagers buying paintings from Wang.', '于老者以朋友的身份听琴。对照一下乡里人花钱买王冕的画。'),
    reply: words('Jing names his daily earnings and explains what he does in his free time.', '荆元说出每天挣多少钱，也说了空闲时做什么。')
  };
  const otherBoardText = {
    limitPrompt: words('Try moving “Sell lotus paintings” to the difference track.', '试把“卖荷花画”移到“不同之处”。'),
    marginPrompt: words('For the difference in how they earn money, compare the sale of the paintings with Jing’s reply.', '想比较收入从哪儿来，可以对照卖画的情节和荆元的回答。'),
    workPrompt: words('You can add a card about a paying customer or someone’s earnings.', '这里还可以放一张写顾客付钱或人物收入的卡。'),
    choicePrompt: words('Look for a detail that shows what someone decided to do.', '找一处细节，看看人物自己决定做什么。'),
    restored: words('The opening arrangement is back.', '证据板已恢复到起始摆法。')
  };
  const payment = {
    wang: words('Wang: Villagers pay him for lotus paintings.', '王冕：乡里人出钱买荷花画。'),
    jing: words('Jing: Customers pay him to make clothes.', '荆元：顾客出钱请他做衣服。'),
    jingReply: words('Jing: He says tailoring earns him six or seven fen of silver a day.', '荆元：他说做裁缝每天能挣六七分银子。'),
    noWang: words('Wang: Add the card about selling paintings.', '王冕：可以加上“卖荷花画”卡。'),
    noJing: words('Jing: Add the tailoring card or his reply.', '荆元：可以加上裁缝活或荆元回答的卡。')
  };

  const scene = $('#diptych');
  const pond = $('#pond-scene');
  const qin = $('#qin-scene');
  const soundStatus = $('#sound-status');
  const motionPref = matchMedia('(prefers-reduced-motion: reduce)');
  let motionOn = !motionPref.matches;
  let activeScene = 'drop';
  let soundUnavailable = false;
  let audioRequest = 0;
  let audio;
  const activeTones = new Set();

  function silence() {
    audioRequest++;
    for (const wave of activeTones) wave.stop();
    activeTones.clear();
  }

  async function pluck() {
    Lab.stopSpeech();
    const request = audioRequest;
    const Audio = window.AudioContext || window.webkitAudioContext;
    try {
      if (!Audio) throw new Error('Web Audio is unavailable');
      audio ||= new Audio();
      await audio.resume();
      if (request !== audioRequest) return;
      const now = audio.currentTime;
      for (const [frequency, volume, decay] of [[131, .10, 1.35], [262, .035, .68], [393, .017, .38]]) {
        const wave = audio.createOscillator();
        const envelope = audio.createGain();
        wave.frequency.value = frequency;
        envelope.gain.setValueAtTime(.0001, now);
        envelope.gain.exponentialRampToValueAtTime(volume, now + .012);
        envelope.gain.exponentialRampToValueAtTime(.0001, now + decay);
        wave.connect(envelope).connect(audio.destination);
        wave.start(now);
        wave.stop(now + decay + .02);
        wave.onended = () => {
          activeTones.delete(wave);
          wave.disconnect();
          envelope.disconnect();
        };
        activeTones.add(wave);
      }
    } catch (_) {
      if (request !== audioRequest) return;
      soundUnavailable = true;
      paintScene();
    }
  }

  function paintScene() {
    pond.classList.toggle('is-lit', activeScene === 'drop');
    qin.classList.toggle('is-lit', activeScene !== 'drop');
    put($('#scene-detail'), sceneNotes[activeScene]);
    put($('#scene-passage'), sceneControls[activeScene === 'drop' ? 'pond' : 'garden']);
    put(soundStatus, soundUnavailable ? sceneControls.muted : '');
    put($('#motion'), sceneControls[motionOn ? 'pause' : 'play']);
  }

  function chooseScene(key, element = null) {
    silence();
    soundUnavailable = false;
    activeScene = key;
    scene.classList.remove('show-opening');
    for (const panel of [pond, qin]) panel.classList.remove('is-played');
    // Restart the CSS effects even if the learner taps the same control twice.
    void scene.offsetWidth;
    if (element) element.classList.add('is-played');
    else scene.classList.add('show-opening');
    paintScene();
  }

  function replay() {
    chooseScene('drop');
    readPassage('pond');
  }

  function setMotion(on) {
    motionOn = on;
    scene.classList.toggle('motion-paused', !on);
    if (!on) silence();
    paintScene();
  }

  $('#replay').addEventListener('click', replay);
  $('#motion').addEventListener('click', () => setMotion(!motionOn));
  motionPref.addEventListener('change', event => setMotion(!event.matches));
  $('#watch-drop').addEventListener('click', () => { chooseScene('drop', pond); readPassage('pond'); });
  $('#pluck-qin').addEventListener('click', () => { chooseScene('pluck', qin); readPassage('garden'); pluck(); });
  $('#scene-passage').addEventListener('click', () => openPassage(activeScene === 'drop' ? 'pond' : 'garden'));
  document.addEventListener('visibilitychange', () => {
    scene.classList.toggle('backgrounded', document.hidden);
    if (document.hidden) silence();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      scene.classList.toggle('offstage', !entry.isIntersecting);
      if (!entry.isIntersecting) silence();
    }).observe(scene);
  }

  let passage = 'pond';
  const motifButtons = new Map();
  for (const [key, card] of Object.entries(evidence)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ex-button pline';
    button.setAttribute('aria-controls', 'passage passage-notes');
    button.addEventListener('click', () => readPassage(key, true));
    motifButtons.set(key, button);
    $('#motif-tabs').append(button);
    put(button, card.title);
  }

  function readPassage(key = passage, announce = false) {
    if (passage !== key) Lab.stopSpeech();
    passage = key;
    const card = evidence[key];
    for (const [id, button] of motifButtons) button.setAttribute('aria-pressed', id === key);
    put($('#passage-locator'), locators[card.person]);
    put($('#passage-title'), card.title);
    put($('#passage-summary'), card.summary);
    write($('#passage-quote'), card.quote);
    $('#passage-translation').textContent = card.translation;
    $('#passage-translation').hidden = Lab.lang === 'zh';
    put($('#passage-gloss'), card.gloss);
    $('#passage-source').href = chapters[card.person];
    if (announce) put($('#passage-status'), card.summary);
  }

  function openPassage(key) {
    readPassage(key);
    $('#passage-title').focus({ preventScroll: true });
  }

  $('#speak-passage').addEventListener('click', () => Lab.speak(evidence[passage].quote, {
    lang: 'zh', style: 'prose', work: '儒林外史'
  }));

  // The columns are lenses. A note can be moved without changing the source passage.
  const start = { pond: 'choice', sell: 'work', tailor: 'work', friends: 'shelf', reply: 'shelf', garden: 'choice', narrator: 'shelf' };
  let placement = { ...start };
  let selected = 'sell';
  let dragging = null;
  const history = [];
  const cardNodes = new Map();
  const cardOrder = Object.keys(evidence);
  const board = $('#board');
  const targets = [...board.querySelectorAll('[data-target]')];
  const moveButtons = [...board.querySelectorAll('[data-move]')];
  const boardStatus = $('#board-status');
  const cardFields = {
    pond: ['choice'], sell: ['work', 'choice'], tailor: ['work'], friends: ['work', 'choice'],
    reply: ['work', 'choice'], garden: ['choice'], narrator: []
  };

  for (const key of cardOrder) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'evidence pline';
    button.draggable = true;
    button.dataset.evidence = key;
    button.innerHTML = '<small></small><strong></strong>';
    button.setAttribute('aria-controls', 'move-panel');
    button.addEventListener('click', () => {
      selected = key;
      renderBoard();
      put(boardStatus, cardReason());
    });
    button.addEventListener('dragstart', event => {
      dragging = key;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', key);
    });
    button.addEventListener('dragend', cancelDrag);
    cardNodes.set(key, button);
  }

  for (const track of targets) {
    track.addEventListener('dragover', event => {
      if (!dragging) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      for (const target of targets) target.classList.toggle('is-over', target === track);
    });
    track.addEventListener('dragleave', event => {
      if (!track.contains(event.relatedTarget)) track.classList.remove('is-over');
    });
    track.addEventListener('drop', event => {
      if (!dragging) return;
      event.preventDefault();
      const card = cardNodes.get(dragging);
      const focused = card === document.activeElement;
      selected = dragging;
      cancelDrag();
      moveCard(track.dataset.target);
      if (focused) card.focus({ preventScroll: true });
    });
  }

  function cancelDrag() {
    dragging = null;
    for (const track of targets) track.classList.remove('is-over');
  }

  board.addEventListener('keydown', event => {
    if (event.key === 'Escape') cancelDrag();
  });

  function moveCard(destination) {
    if (placement[selected] !== destination) {
      history.push({ key: selected, from: placement[selected] });
      placement[selected] = destination;
    }
    renderBoard();
    put(boardStatus, cardReason());
  }

  for (const button of moveButtons) button.addEventListener('click', () => moveCard(button.dataset.move));
  $('#undo').addEventListener('click', () => {
    const move = history.pop();
    if (!move) return;
    selected = move.key;
    placement[selected] = move.from;
    renderBoard();
    put(boardStatus, cardReason());
    if (!history.length) $('#reset').focus({ preventScroll: true });
  });
  $('#reset').addEventListener('click', () => {
    placement = { ...start };
    selected = 'sell';
    history.length = 0;
    renderBoard();
    put(boardStatus, otherBoardText.restored);
  });
  $('#card-passage').addEventListener('click', () => openPassage(selected));

  function renderCaption() {
    const work = placement.sell === 'work' && (placement.tailor === 'work' || placement.reply === 'work');
    const choice = (placement.pond === 'choice' || placement.sell === 'choice') &&
      (placement.garden === 'choice' || placement.reply === 'choice');
    const wangDifference = placement.sell === 'margin';
    const jingDifference = ['tailor', 'garden', 'reply'].some(key => placement[key] === 'margin');
    const wangContext = placement.sell !== 'shelf';
    const jingPaid = placement.tailor !== 'shelf';
    const jingReply = placement.reply !== 'shelf';
    const jingContext = (jingPaid || jingReply) && placement.garden !== 'shelf';
    const joined = (wangDifference || jingDifference) && wangContext && jingContext;
    put($('#wang-payment'), payment[wangContext ? 'wang' : 'noWang']);
    put($('#jing-payment'), payment[jingPaid ? 'jing' : jingReply ? 'jingReply' : 'noJing']);
    put($('#caption-echo'), work && choice ? captions.both : work ? captions.work : choice ? captions.choice : captions.incomplete);
    let limit = otherBoardText.limitPrompt;
    if (joined) limit = captions.limit;
    else if (wangDifference) limit = captions.wangLimit;
    else if (jingDifference) limit = placement.garden === 'margin' ? captions.jingMusic : captions.jingWork;
    put($('#caption-limit'), limit);
  }

  function cardReason() {
    const destination = placement[selected];
    if (destination === 'margin') return contrastNotes[selected] || otherBoardText.marginPrompt;
    if (destination === 'shelf' || cardFields[selected].includes(destination)) return evidence[selected].reason;
    return destination === 'work' ? otherBoardText.workPrompt : otherBoardText.choicePrompt;
  }

  function renderBoard() {
    for (const [index, key] of cardOrder.entries()) {
      const button = cardNodes.get(key);
      const cards = $(`#cards-${placement[key]}`);
      if (button.parentElement !== cards) {
        const next = cardOrder.slice(index + 1).map(id => cardNodes.get(id)).find(card => card.parentElement === cards);
        cards.insertBefore(button, next || null);
      }
      button.setAttribute('aria-pressed', selected === key);
    }
    put($('#selected-title'), evidence[selected].title);
    put($('#selected-reason'), cardReason());
    for (const button of moveButtons) button.setAttribute('aria-pressed', button.dataset.move === placement[selected]);
    $('#undo').disabled = history.length === 0;
    $('#placed-count').value = Object.values(placement).filter(destination => destination !== 'shelf').length;
    renderCaption();
  }

  const zoomText = {
    in: words('Zoom in on the blossoms', '放大花枝'),
    out: words('See the whole scroll', '看整幅画')
  };
  const plum = $('#plum-image');
  const plumAlt = words('Ink plum branches with small, pale blossoms and darker brushstrokes.', '水墨梅枝上有浅色的小花和较深的笔痕。');
  let zoomed = false;
  function paintZoom() {
    $('#plum-view').classList.toggle('is-zoomed', zoomed);
    put($('#plum-zoom'), zoomed ? zoomText.out : zoomText.in);
  }
  $('#plum-zoom').addEventListener('click', () => { zoomed = !zoomed; paintZoom(); });
  function missingPlum() {
    plum.hidden = true;
    $('#plum-fallback').hidden = false;
    $('#plum-zoom').hidden = true;
  }
  plum.addEventListener('error', missingPlum);
  if (plum.complete && !plum.naturalWidth) missingPlum();

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(words('What first draws Wang to painting lotuses?', '最初是什么让王冕想画荷花？'), [
      words('A shopkeeper orders a picture.', '店主向他订画。'), words('He sees the pond after rain.', '他看到雨后的荷塘。'),
      words('His mother sells his first sketch.', '母亲卖掉他的第一张画。'), words('A teacher gives him the subject.', '先生给他出了画题。')
    ], 1, words('The narrator describes the pond after rain. Seeing it makes Wang want to paint lotuses.', '叙述者描写了雨后的荷塘。王冕看了，便想试着画荷花。')),
    question(words('Which detail shows painting becoming Wang’s livelihood?', '哪个细节写出画画成了王冕的谋生手段？'), [
      words('He sees water roll on a leaf.', '他看见水珠在荷叶上滚。'), words('He saves money for supplies.', '他攒钱买颜料。'),
      words('Villagers bring money for his paintings.', '乡里人拿钱来买他的画。'), words('He studies the color of the flowers.', '他观察荷花的颜色。')
    ], 2, words('The buyers pay for his skill. The money lets him help support his mother.', '买画的人为他的技艺付钱。他有了收入，可以贴补家用。')),
    question(words('What is Jing’s answer to his friends defending?', '荆元的回答在为自己辩护什么？'), [
      words('His freedom to keep his trade and practice the arts.', '继续做裁缝，也能自由弹琴写字。'), words('His plan to earn money playing the qin.', '靠弹琴挣钱的打算。'),
      words('His wish to give up writing.', '不再写字的愿望。'), words('His need for help running the shop.', '找人帮忙管店的需要。')
    ], 0, words('Tailoring feeds him. He can then spend his free time playing the qin or writing.', '裁缝活能让他吃饱饭。他可以自己决定空闲时弹琴还是写字。')),
    question(words('Whose voice calls out to the reader after the garden scene?', '园中弹琴的情节之后，是谁用“看官”招呼读者？'), [
      words('Elder Yu', '于老者'), words('Jing’s friends', '荆元的朋友们'),
      words('Jing himself', '荆元本人'), words('The narrator', '叙述者')
    ], 3, words('The narrator says “Reader!” and asks who deserves a place in the book.', '叙述者用“看官”称呼读者，问什么人值得写进书里。')),
    question(words('Which detail shows what the music does to its listener?', '哪个细节写出琴声对听者的影响？'), [
      words('Jing tunes the strings.', '荆元调弦。'), words('Yu sets the qin on a bench.', '于老者把琴放上石凳。'),
      words('Yu begins to cry.', '于老者听得落泪。'), words('Jing brings his own qin.', '荆元抱来自己的琴。')
    ], 2, words('The narrator shows the effect of the music through Yu’s reaction.', '叙述者用听者落泪的反应来表现琴声的感染力。')),
    question(words('What makes the two scenes a structural echo?', '为什么说这两处情节在结构上形成照应？'), [
      words('The same customers appear in both chapters.', '同一批顾客在两回里出现。'), words('Far-apart chapters return to skill and personal choice.', '相隔很远的两回都写到手艺和自主选择。'),
      words('The chapters tell two parts of a single visit.', '两回合起来写同一次拜访。'), words('The two characters speak the same lines.', '两个人说了同样的话。')
    ], 1, words('Both chapters show how a skill shapes someone’s daily life. They appear far apart in the novel.', '两回相隔很远，都写了手艺怎样影响人物的生活。')),
    question(words('Which note keeps the difference between their livelihoods?', '哪条旁批保留了两人谋生方式的差别？'), [
      words('Both are paid to perform for Elder Yu.', '两人都为于老者表演并得到报酬。'), words('Wang earns from cattle, and Jing earns from poems.', '王冕靠放牛挣钱，荆元靠写诗挣钱。'),
      words('The two men have the same work and hobbies.', '两人的职业和爱好都一样。'), words('Wang earns from painting. Jing earns from sewing.', '王冕靠卖画谋生，荆元靠做衣服谋生。')
    ], 3, words('For Wang the art also pays. For Jing, tailoring pays and leaves time for music.', '王冕画的画可以卖钱。荆元靠裁缝活挣钱，空下来才弹琴。')),
    question(words('What can the Shanghai Museum scroll help us study?', '上海博物馆的《墨梅图轴》能帮助我们了解什么？'), [
      words('The historical Wang Mian’s brushwork.', '历史人物王冕的笔墨。'), words('The price of the first painted lotus in the novel.', '小说里第一幅荷花画的价钱。'),
      words('The exact sound Elder Yu heard.', '于老者听到的具体琴声。'), words('Jing’s choice of cloth for a customer.', '荆元给顾客选了什么布。')
    ], 0, words('It is a dated work by Wang Mian. The lotus episode belongs to Wu Jingzi’s novel.', '这幅画有明确的创作年份，出自王冕之手。画荷的情节则来自吴敬梓的小说。'))
  ];

  const quizView = $('#quiz');
  Lab.quiz(quizView, quiz, { count: 8 });
  const quizText = $('.qtext', quizView);
  quizText.tabIndex = -1;
  const feedback = $('.feedback', quizView);
  feedback.classList.add('pline');
  feedback.setAttribute('role', 'status');
  $('.qnext', quizView).classList.add('pline');
  quizView.addEventListener('click', event => {
    if (event.detail !== 0) return;
    if (event.target.matches('.opt')) $('.qnext', quizView).focus();
    if (event.target.matches('.qnext')) quizText.focus();
  });
  const quizClips = () => [
    ...bilingualClips(quiz.flatMap(q => [q.q, ...q.options, q.explain])),
    ...bilingualClips(quiz.map(q => {
      const right = q.options[q.answer];
      return words(Lab.UI.wrong.en + right.en, Lab.UI.wrong.zh + right.zh);
    }))
  ];

  const bilingualClips = phrases => phrases.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const variableClips = () => [
    ...bilingualClips([
      ...Object.values(sceneNotes), ...Object.values(captions), ...Object.values(contrastNotes),
      lessonTitle, ...Object.values(locators), ...Object.values(sceneControls), ...Object.values(payment),
      ...Object.values(otherBoardText), ...Object.values(zoomText),
      ...Object.values(evidence).flatMap(card => [card.title, card.summary, card.gloss, card.reason])
    ]),
    ...Object.values(evidence).flatMap(card => [
      [card.quote, 'zh', { style: 'prose', work: '儒林外史' }], [card.translation, 'en'],
      ...bilingualClips([voiceLabel(card), words(`${voiceLabel(card).en} ${card.title.en}`, `${voiceLabel(card).zh}${card.title.zh}`)])
    ])
  ];
  Lab.readAll(() => [
    ...variableClips(),
    ...bilingualClips([...document.querySelectorAll('.gallery-hero [data-zh], main [data-zh]')]
      .map(el => words(el.dataset.en, el.dataset.zh))),
    ...bilingualClips([Lab.UI.right, Lab.UI.nextQ, Lab.UI.again])
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(quizClips);
  }

  let currentCrumb;
  Lab.ready(() => {
    // The lesson already has a bilingual standards line.
    $('.lab-footer > p')?.remove();
    const crumb = $('.lab-nav .crumb');
    if (!crumb) return;
    currentCrumb = $('.t span', crumb);
    if (currentCrumb) {
      currentCrumb.removeAttribute('data-zh');
      currentCrumb.setAttribute('aria-current', 'page');
      return;
    }
    const trail = document.createElement('span');
    trail.className = 't';
    currentCrumb = document.createElement('span');
    currentCrumb.setAttribute('aria-current', 'page');
    trail.append('/ ', currentCrumb);
    crumb.append(trail);
  });
  Lab.onLang(() => {
    document.title = `${Lab.L(lessonTitle)} · ${Lab.L(Lab.UI.home)}`;
    $('meta[name="description"]').content = Lab.L(words(
      'Watch a drop roll across a lotus leaf and pluck a qin. Compare how Wang Mian and Jing Yuan make a living in The Scholars.',
      '看水珠在荷叶上滚动，拨一下琴弦。对读《儒林外史》两回，比较王冕和荆元怎样谋生。'
    ));
    if (currentCrumb) currentCrumb.textContent = Lab.L(lessonTitle);
    $('.lab-nav .home')?.setAttribute('aria-label', Lab.L(Lab.UI.home));
    if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label', Lab.L(Lab.subject));
    for (const el of document.querySelectorAll('.gallery-hero [data-zh], main [data-zh]')) {
      if (Lab.lang === 'zh') write(el, el.dataset.zh);
    }
    for (const [key, button] of motifButtons) put(button, evidence[key].title);
    for (const [key, button] of cardNodes) {
      const card = evidence[key];
      const label = voiceLabel(card);
      put($('small', button), label);
      put($('strong', button), card.title);
      button.setAttribute('aria-label', `${Lab.L(label)} ${Lab.L(card.title)}`);
    }
    readPassage();
    put($('#passage-status'), '');
    put(boardStatus, '');
    renderBoard();
    paintScene();
    paintZoom();
    plum.alt = Lab.L(plumAlt);
  });
  setMotion(motionOn);
  replay();
})();
