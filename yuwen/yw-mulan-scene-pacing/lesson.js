'use strict';
(() => {

const $ = id => document.getElementById(id);
const B = bilingual;
const show = value => Lab.L(value);
const set = (id, value) => { $(id).textContent = show(value); };
const scene = (en, zh, time, ...lines) => ({ name: B(en, zh), time, lines });
const stories = [
  scene('The loom', '织布', B('A moment at home', '家中片刻'),
    B('Sigh follows sigh. Mulan weaves by the door.', '唧唧复唧唧，木兰当户织。'),
    B('The loom is silent. Mulan sighs.', '不闻机杼声，唯闻女叹息。')),
  scene('Her decision', '决定', B('A decision after the previous night’s news', '昨夜见军帖，次日作决定'),
    B('Last night she saw the call to serve.', '昨夜见军帖，可汗大点兵，'),
    B('Her father’s name is on every roll.', '军书十二卷，卷卷有爷名。'),
    B('She will serve in her father’s place.', '愿为市鞍马，从此替爷征。')),
  scene('The markets', '集市', B('Preparation, duration unstated', '出征前，时长未明'),
    B('East market, a fine horse.', '东市买骏马，'),
    B('West market, a saddle and pad.', '西市买鞍鞯，'),
    B('South market, a bridle.', '南市买辔头，'),
    B('North market, a long whip.', '北市买长鞭。')),
  scene('Yellow River', '黄河', B('Dawn to dusk', '从早到晚'),
    B('At dawn she leaves her parents.', '旦辞爷娘去，'),
    B('At dusk she camps by the Yellow River.', '暮宿黄河边，'),
    B('She hears no voices calling from home.', '不闻爷娘唤女声，'),
    B('She hears only the rush of the Yellow River.', '但闻黄河流水鸣溅溅。')),
  scene('Black Mountain', '黑山', B('Another dawn to dusk', '又从早到晚'),
    B('At dawn she leaves the Yellow River.', '旦辞黄河去，'),
    B('At dusk she reaches Black Mountain.', '暮至黑山头，'),
    B('She hears no voices calling from home.', '不闻爷娘唤女声，'),
    B('She hears only horses whinny near Mount Yan.', '但闻燕山胡骑鸣啾啾。')),
  scene('Years away', '征战', B('Years of service (“ten years”)', '多年征战（诗中说“十年”）'),
    B('She travels far to join the fighting.', '万里赴戎机，'),
    B('She crosses mountains and passes as if flying.', '关山度若飞。'),
    B('In the cold air, the night watch sounds.', '朔气传金柝，'),
    B('Cold light falls on iron armor.', '寒光照铁衣。'),
    B('Officers and soldiers fight battle after battle.', '将军百战死，'),
    B('Some die in battle. Others return after years.', '壮士十年归。')),
  scene('At court', '朝堂', B('An audience, duration unstated', '朝见，时长未明'),
    B('She returns to meet the ruler.', '归来见天子，天子坐明堂。'),
    B('She receives high honors and many rewards.', '策勋十二转，赏赐百千强。'),
    B('Mulan asks to go home.', '愿驰千里足，送儿还故乡。')),
  scene('Home again', '归家', B('A reunion, duration unstated', '团聚，时长未明'),
    B('Her parents help each other outside the city wall.', '爷娘闻女来，出郭相扶将；'),
    B('Her sister dresses by the door.', '阿姊闻妹来，当户理红妆；'),
    B('I take off my service robe and put on my old clothes.', '脱我战时袍，著我旧时裳。'),
    B('At the mirror I put on a yellow ornament.', '当窗理云鬓，对镜帖花黄。'),
    B('“We never knew Mulan was a woman.”', '不知木兰是女郎。')),
  scene('Two rabbits', '双兔', B('A closing comparison', '结尾的比喻'),
    B('Two rabbits run along the ground.', '双兔傍地走，'),
    B('How can you tell which I am?', '安能辨我是雄雌？'))
];
const wording = {
  play: B('Play', '播放'),
  pause: B('Pause', '暂停'),
  transport: B('Scene controls', '场景控制'),
  originalEffect: B('Four purchases get separate phrases. The repeated pattern keeps attention on the preparations.',
    '四样购置各占一句。相同句式反复出现，让人留意出征前的准备。'),
  recapEffect: B('One sentence keeps the purchases and drops the market names. The telling moves on sooner.',
    '一句概述保留四样购置，省去集市名称。叙述更快进入下一段。'),
  recapLine: B('Mulan buys a horse, saddle and pad, bridle, and whip.', '木兰买齐了马、鞍鞯、辔头和长鞭。'),
  screenUnit: B('seconds', '秒'),
  voice: B('Read these lines', '朗读这段'),
  hearPause: B('Hear the pause', '试听停顿'),
  modern: B('Show modern Chinese', '显示现代汉语'),
  english: B('Show English', '显示英文'),
  off: B('Sound effects off.', '拟声已关闭。'),
  on: B('Sound effects on. Play the loom, river, or mountain scene to hear them.', '拟声已开启。播放织布、黄河或黑山场景可以听到。'),
  soundError: B('Sound effects are unavailable here.', '此处无法播放拟声。'),
  speechError: B('Read-aloud audio is unavailable. You can still read the line on screen.', '暂时无法播放朗读。可以直接读屏幕上的诗句。'),
  stopReading: B('Stop reading', '停止朗读')
};
const scenePictures = [...document.querySelectorAll('.scene-picture')];
const props = [...document.querySelectorAll('.purchase')];
const stage = document.querySelector('.mulan-stage');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const beatSeconds = 2;
let timeline = [];
let sceneSpans = [];
let cursor = 0;
let recapped = false;
let playing = false;
let clip = null;
let previousFrame = null;
let frame = 0;
let lastBeat = -1;
let lastSecond = -1;
let lastScene = -1;
let openingPending = true;
let soundStatus = null;
let audio = null;
let effectsOn = false;
let soundRequest = 0;
let noise = null;
const sounding = new Set();

stories.forEach((entry, i) => {
  const item = document.createElement('button');
  item.className = 'm-btn';
  item.type = 'button';
  item.onclick = () => selectScene(i, false);
  $('filmstrip').append(item);
  $('chart-bars').append(document.createElement('span'));
});

function rebuildTimeline() {
  timeline = [];
  sceneSpans = stories.map(({ lines }, i) => {
    const captions = i === 2 && recapped ? [wording.recapLine] : lines;
    const start = timeline.length;
    timeline.push(...captions.map((caption, j) => ({ i, j, caption })));
    return { start, end: timeline.length, length: captions.length };
  });
  [...$('chart-bars').children].forEach((bar, i) => {
    bar.style.flexGrow = sceneSpans[i].length;
  });
  $('seek').max = timeline.length - 1;
}

function setPlaying(active) {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  playing = active;
  previousFrame = null;
  stage.classList.toggle('playing', active);
  $('play-icon').textContent = active ? 'Ⅱ' : '▶';
  set('play-text', active ? wording.pause : wording.play);
  if (active) frame = requestAnimationFrame(tick);
  else silence();
}

function draw(force = false) {
  const beatIndex = Math.min((clip?.end ?? timeline.length) - 1, Math.floor(cursor));
  const { i, j, caption } = timeline[beatIndex];
  const fraction = cursor / timeline.length;
  const second = Math.floor(cursor * beatSeconds);
  $('needle').style.transform = `translateX(${fraction * 100}%)`;
  if (force || second !== lastSecond) {
    const time = `${second} / ${timeline.length * beatSeconds} ${show(wording.screenUnit)}`;
    lastSecond = second;
    $('elapsed').value = time;
  }
  if (!force && beatIndex === lastBeat) return;
  const changed = beatIndex !== lastBeat;
  lastBeat = beatIndex;
  $('seek').value = beatIndex;
  $('seek').setAttribute('aria-valuetext', `${show(stories[i].name)} · ${j + 1} / ${sceneSpans[i].length}`);
  set('scene-title', stories[i].name);
  set('scene-line', caption);
  $('scene-line').toggleAttribute('data-read-style', Lab.lang === 'zh' && !(i === 2 && recapped));
  if ($('scene-line').hasAttribute('data-read-style')) $('scene-line').dataset.readStyle = 'verse';
  $('scene-line').dataset.work = '木兰诗';
  if (force || i !== lastScene) {
    lastScene = i;
    set('story-time', stories[i].time);
    $('screen-time').textContent = `${sceneSpans[i].length * beatSeconds} ${show(wording.screenUnit)}`;
    scenePictures.forEach((picture, index) => picture.classList.toggle('active', index === i));
    [...$('filmstrip').children].forEach((button, index) => {
      button.setAttribute('aria-current', String(index === i));
      $('chart-bars').children[index].classList.toggle('active', index === i);
    });
  }
  stage.classList.toggle('loom-still', i === 0 && j === 1);
  props.forEach((prop, index) => prop.classList.toggle('active', i === 2 && (recapped || j === index)));
  for (const units of [$('four-units'), $('one-unit')]) {
    const current = i === 2 && (units.id === 'one-unit') === recapped;
    [...units.children].forEach((unit, index) => unit.classList.toggle('active', current && index === j));
  }
  if (changed && playing) cue(i, j);
}

function tick(now) {
  if (previousFrame !== null) cursor += Math.min(now - previousFrame, 80) / (beatSeconds * 1000);
  previousFrame = now;
  const end = clip?.end ?? timeline.length;
  if (cursor >= end) {
    cursor = end;
    draw();
    setPlaying(false);
    return;
  }
  draw();
  frame = requestAnimationFrame(tick);
}

function selectScene(index, preview) {
  openingPending = false;
  setPlaying(false);
  cursor = sceneSpans[index].start;
  clip = preview ? sceneSpans[index] : null;
  draw(true);
  if (preview && !motion.matches) {
    setPlaying(true);
    cue(index, timeline[Math.floor(cursor)].j);
  }
}

function setEdition(short, preview) {
  setPlaying(false);
  recapped = short;
  rebuildTimeline();
  $('original').setAttribute('aria-pressed', String(!short));
  $('recap').setAttribute('aria-pressed', String(short));
  set('edit-effect', short ? wording.recapEffect : wording.originalEffect);
  selectScene(preview ? 2 : 0, preview);
}

$('play').onclick = () => {
  openingPending = false;
  if (playing) { setPlaying(false); return; }
  if (cursor >= timeline.length) cursor = 0;
  if (clip && clip.end - cursor < .01) cursor = clip.start;
  draw(true);
  setPlaying(true);
  const beat = timeline[Math.min(timeline.length - 1, Math.floor(cursor))];
  cue(beat.i, beat.j);
};
$('replay').onclick = () => {
  selectScene(0, false);
  setPlaying(true);
  cue(0, 0);
};
$('reset').onclick = () => setEdition(false, false);
$('original').onclick = () => setEdition(false, true);
$('recap').onclick = () => setEdition(true, true);
$('seek').oninput = () => {
  openingPending = false;
  setPlaying(false);
  clip = null;
  cursor = Number($('seek').value);
  draw(true);
};
motion.addEventListener('change', event => { if (event.matches) setPlaying(false); });
document.addEventListener('visibilitychange', () => { if (document.hidden) setPlaying(false); });
setEdition(false, false);
openingPending = true;
if ('IntersectionObserver' in window) {
  const opening = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= .35 || !openingPending) {
      if (openingPending && !motion.matches && !document.hidden) setPlaying(true);
      openingPending = false;
      opening.disconnect();
    }
  }, { threshold: .35 });
  opening.observe(stage);
  const viewport = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && playing) setPlaying(false);
  });
  viewport.observe($('player-frame'));
} else if (!motion.matches) {
  setPlaying(true);
}

function silence() {
  for (const source of sounding) source.stop();
  sounding.clear();
}

function playSound(source, frequency, volume, time, length) {
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = frequency;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(.0001, time);
  gain.gain.exponentialRampToValueAtTime(volume, time + .035);
  gain.gain.exponentialRampToValueAtTime(.0001, time + length);
  source.connect(filter).connect(gain).connect(audio.destination);
  sounding.add(source);
  source.onended = () => { sounding.delete(source); source.disconnect(); filter.disconnect(); gain.disconnect(); };
  source.start(time);
  source.stop(time + length + .01);
}

function cue(i, j) {
  if (!effectsOn || audio?.state !== 'running') return;
  silence();
  const time = audio.currentTime + .01;
  if ((i === 3 && j === 3) || (i === 0 && j === 0) || (i === 4 && j === 3)) {
    const river = i === 3;
    const horse = i === 4;
    const lengths = river ? [1.7] : horse ? [.13, .12, .15] : [.65];
    lengths.forEach((length, index) => {
      const source = audio.createBufferSource();
      source.buffer = noise;
      playSound(source, river ? 660 : horse ? 300 : 420, river ? .12 : horse ? .18 : .055, time + index * .17, length);
    });
    if (horse) {
      const whinny = audio.createOscillator();
      whinny.type = 'triangle';
      whinny.frequency.setValueAtTime(460, time + .37);
      whinny.frequency.exponentialRampToValueAtTime(880, time + .49);
      whinny.frequency.exponentialRampToValueAtTime(315, time + .87);
      playSound(whinny, 1050, .045, time + .37, .54);
    }
  }
}

const SoundContext = window.AudioContext || window.webkitAudioContext;
function showSoundStatus(message) {
  soundStatus = message;
  $('sound-status').hidden = !message;
  if (message) set('sound-status', message);
}
$('sound').onclick = async () => {
  if (!SoundContext) { showSoundStatus(wording.soundError); return; }
  const request = ++soundRequest;
  effectsOn = !effectsOn;
  $('sound').setAttribute('aria-pressed', String(effectsOn));
  if (!effectsOn) { silence(); showSoundStatus(wording.off); return; }
  try {
    if (!audio) {
      audio = new SoundContext();
      noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    await audio.resume();
    if (request !== soundRequest) return;
    showSoundStatus(wording.on);
    if (playing) {
      const { i, j } = timeline[lastBeat];
      cue(i, j);
    }
  } catch {
    if (request !== soundRequest) return;
    effectsOn = false;
    $('sound').setAttribute('aria-pressed', 'false');
    showSoundStatus(wording.soundError);
  }
};

const echoNotes = [
  B('“At dawn she leaves” begins both days. On the second morning, the river is what she leaves behind.',
    '两段都从“旦辞”开始。第二天清晨，她辞别的是前一晚投宿的黄河。'),
  B('“At dusk” begins both phrases. She camps by the river and reaches the mountain the next evening.',
    '两句都用“暮”开头。她前一晚宿在黄河边，后一晚到达黑山。'),
  B('The whole phrase repeats. The poem brings back the same missing voices each evening.',
    '“不闻爷娘唤女声”整句重复。诗两次写出她听不到父母的呼唤。'),
  B('“She hears only” introduces two sounds. First comes the rushing river. Later horses whinny.',
    '两句都用“但闻”开头。先写黄河的流水声，后写战马的嘶鸣。')
];
const echoRows = [stories[3].lines, stories[4].lines];
const echoCells = [...document.querySelectorAll('.echo-row')].map((rail, row) =>
  echoRows[row].map((_, i) => {
    const cell = document.createElement('button');
    cell.className = 'echo-cell';
    cell.type = 'button';
    cell.dataset.clause = i;
    rail.append(cell);
    return cell;
  })
);
let bracket = [2, 3];
let drag = null;
function paintBracket([start, end]) {
  echoCells.forEach(cells => cells.forEach((cell, i) => {
    cell.classList.toggle('is-picked', i >= start && i <= end);
    cell.classList.toggle('is-start', i === start);
    cell.classList.toggle('is-end', i === end);
  }));
}
function commitBracket(start, end) {
  bracket = [start, end];
  paintBracket(bracket);
  for (const [i, handle] of ['start', 'end'].entries()) {
    $('bracket-' + handle).value = bracket[i] + 1;
    const cueLabel = show(bracketCues[bracket[i]]);
    $('bracket-' + handle).setAttribute('aria-valuetext', `${bracket[i] + 1} · ${cueLabel}`);
    $(handle + '-num').value = bracket[i] + 1;
  }
  echoCells.forEach(cells => cells.forEach((cell, i) => cell.setAttribute('aria-pressed', String(i >= start && i <= end))));
  $('echo-result').replaceChildren(...echoNotes.slice(start, end + 1).map(note => {
    const line = document.createElement('p');
    line.textContent = show(note);
    return line;
  }));
}
const bracketCues = [B('Dawn', '旦辞'), B('Dusk', '暮'), B('Her parents', '不闻'), B('What she hears', '但闻')];
$('bracket-start').oninput = event => {
  const first = +event.target.value - 1;
  commitBracket(first, Math.max(first, bracket[1]));
};
$('bracket-end').oninput = event => {
  const last = +event.target.value - 1;
  commitBracket(Math.min(bracket[0], last), last);
};
$('echo-reset').onclick = () => commitBracket(2, 3);

for (const cells of echoCells) {
  const rail = cells[0].parentElement;
  const cellAt = x => {
    const index = cells.findIndex(cell => x < cell.getBoundingClientRect().right);
    return index < 0 ? cells.length - 1 : index;
  };
  cells.forEach((cell, i) => {
    cell.onclick = event => { if (event.detail === 0) commitBracket(i, i); };
  });
  rail.addEventListener('pointerdown', event => {
    const cell = event.target.closest('button[data-clause]');
    if (!cell || drag || !event.isPrimary || event.button !== 0) return;
    drag = { rail, id: event.pointerId, start: Number(cell.dataset.clause) };
    rail.setPointerCapture(event.pointerId);
    paintBracket([drag.start, drag.start]);
  });
  rail.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const next = cellAt(event.clientX);
    paintBracket([Math.min(drag.start, next), Math.max(drag.start, next)]);
  });
  rail.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    const next = cellAt(event.clientX);
    commitBracket(Math.min(drag.start, next), Math.max(drag.start, next));
    drag = null;
  });
  const cancelBracket = event => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    paintBracket(bracket);
  };
  rail.addEventListener('pointercancel', cancelBracket);
  rail.addEventListener('lostpointercapture', cancelBracket);
}
function abortBracket() {
  if (!drag) return;
  const { rail, id } = drag;
  drag = null;
  if (rail.hasPointerCapture(id)) rail.releasePointerCapture(id);
  paintBracket(bracket);
}
window.addEventListener('blur', abortBracket);

const pauseOptions = [
  [B('She cannot hear', '不闻'), B('her parents calling to her.', '爷娘唤女声'),
    B('This pause keeps “her parents calling to her” together. Those words name what Mulan cannot hear.',
      '停在“不闻”后，后面五个字连在一起。“爷娘唤女声”是她没听见的声音。')],
  [B('She cannot hear her parents', '不闻爷娘'), B('calling to her.', '唤女声'),
    B('This pause separates “her parents” from what they are doing.',
      '停在“爷娘”后，“爷娘”和后面的“唤女”就被分开了。')]
];
let pauseChoice = 0;
let reading = null;
let pauseTimer = 0;
function paintReading() {
  set('pause-read', reading?.source === 'pause' ? wording.stopReading : wording.hearPause);
  voiceRead.textContent = show(reading?.source === 'voice' ? wording.stopReading : wording.voice);
}
function cancelReading() {
  if (!reading) return;
  clearTimeout(pauseTimer);
  reading = null;
  Lab.stopSpeech();
  paintReading();
}
function speakParts(source, parts) {
  const wasReading = reading?.source === source;
  cancelReading();
  const status = $(source + '-status');
  status.hidden = true;
  if (wasReading) return;
  const ticket = { source };
  reading = ticket;
  paintReading();
  const lang = Lab.lang;
  const settled = (ok, index) => {
    if (reading !== ticket) return;
    clearTimeout(pauseTimer);
    if (ok && index + 1 < parts.length) {
      pauseTimer = setTimeout(() => {
        if (reading === ticket && !Lab.speaking() && !Lab.speechHalted()) speak(index + 1);
        else if (reading === ticket) { reading = null; paintReading(); }
      }, 420);
      return;
    }
    reading = null;
    paintReading();
    if (!ok) {
      status.hidden = false;
      status.textContent = show(wording.speechError);
    }
  };
  function speak(index) {
    Lab.unhalt();
    Lab.speak(show(parts[index]), { lang, onend: ok => settled(ok, index) });
    if (!window.speechSynthesis && reading === ticket) {
      pauseTimer = setTimeout(() => { if (!Lab.speaking()) settled(false, index); }, 1800);
    }
  }
  speak(0);
}
function paintPause() {
  const [first, second, note] = pauseOptions[pauseChoice];
  const line = document.createElement('p');
  line.textContent = show(first);
  const mark = document.createElement('span');
  mark.className = 'pause-mark';
  mark.setAttribute('aria-hidden', 'true');
  mark.textContent = '│';
  line.append(mark, (Lab.lang === 'zh' ? '' : ' ') + show(second));
  $('pause-sample').replaceChildren(line);
  $('pause-verb').setAttribute('aria-pressed', String(pauseChoice === 0));
  $('pause-noun').setAttribute('aria-pressed', String(pauseChoice === 1));
  set('pause-reason', note);
}
function pickPause(choice) {
  cancelReading();
  $('pause-status').hidden = true;
  pauseChoice = choice;
  paintPause();
}
$('pause-verb').onclick = () => pickPause(0);
$('pause-noun').onclick = () => pickPause(1);
$('pause-read').onclick = () => speakParts('pause', pauseOptions[pauseChoice].slice(0, 2));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { abortBracket(); cancelReading(); }
}, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelReading(); });
document.addEventListener('click', event => {
  if (event.target.closest('.lab-player button[data-a="st"], .lab-hsay')) cancelReading();
}, true);

const voices = [
  {
    name: B('Narrator', '叙述者'),
    quote: B('Her parents hear she is coming and help each other outside the city wall.', '爷娘闻女来，出郭相扶将；'),
    clue: B('The narrator describes what the parents do after they hear the news.',
      '叙述者交代父母听到消息后的动作。这里写“闻”，没有直接引出他们说的话。')
  },
  {
    name: B('Mulan’s voice', '木兰的口吻'),
    quote: B('I take off my service robe and put on my old clothes.', '脱我战时袍，著我旧时裳。'),
    clue: B('“I” and “my” mark Mulan’s point of view as she changes clothes.',
      '两次用“我”，写出木兰自己换衣时的口吻。')
  },
  {
    name: B('Companions', '火伴'),
    quote: B('“We served together for years. We never knew Mulan was a woman.”', '同行十二年，不知木兰是女郎。'),
    clue: B('In the Chinese text, a colon introduces the companions’ words. They finally learn who Mulan is.',
      '“火伴皆惊忙”后的冒号引出火伴的话。他们这才知道木兰是女子。')
  }
];
let voiceChoice = 0;
const cards = [];
voices.forEach((voice, i) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'voice-card';
  card.append(document.createElement('span'), document.createElement('span'));
  card.lastChild.className = 'job';
  card.lastChild.dataset.work = '木兰诗';
  card.onclick = () => {
    cancelReading();
    $('voice-status').hidden = true;
    voiceChoice = i;
    paintVoice();
  };
  $('voice-excerpt').append(card);
  cards.push(card);
});
const voiceRead = document.createElement('button');
voiceRead.type = 'button';
voiceRead.className = 'm-btn';
voiceRead.onclick = () => speakParts('voice', [voices[voiceChoice].quote]);
$('voice-controls').append(voiceRead);
function paintVoice() {
  set('voice-note', voices[voiceChoice].clue);
  cards.forEach((card, i) => {
    card.classList.toggle('active', voiceChoice === i);
    card.setAttribute('aria-pressed', String(voiceChoice === i));
  });
}

let showPinyin = null;
let showPauses = false;
let showNotes = true;
let version = null;
let renderedLanguage = null;
const reader = document.querySelector('.reader');
const versions = { en: wording.english, zh: wording.modern };
const glossNodes = [];
const translationNodes = [];
const originalNode = line => {
  const element = document.createElement('p');
  element.className = 'verse-line';
  element.dataset.lineText = line.parts.join('');
  line.parts.forEach((part, i) => {
    const punct = part.match(/[，。；：？]$/u)?.[0] || '';
    const ruby = document.createElement('ruby');
    ruby.textContent = punct ? part.slice(0, -1) : part;
    const rt = document.createElement('rt');
    rt.setAttribute('aria-hidden', 'true');
    rt.textContent = line.pinyin[i];
    ruby.append(rt);
    element.append(ruby, punct);
    if (line.pauses[i]) {
      const mark = document.createElement('span');
      mark.textContent = '│';
      mark.className = 'pause-mark';
      mark.setAttribute('aria-hidden', 'true');
      element.append(mark);
    }
    element.append(document.createElement('wbr'));
  });
  return element;
};
const stanzaHeadings = [];
poem.forEach(stanza => {
  const article = document.createElement('article');
  article.className = 'poem-stanza';
  const caption = document.createElement('h3');
  article.append(caption);
  stanzaHeadings.push(caption);
  const original = document.createElement('div');
  original.className = 'verse-original';
  original.lang = 'zh-CN';
  original.dataset.nopy = '';
  original.dataset.readStyle = 'verse';
  original.dataset.work = '木兰诗';
  original.dataset.readPara = JSON.stringify(stanza.lines.map(line => line.parts.join('')));
  original.dataset.readParaLines = '';
  original.append(...stanza.lines.map(originalNode));
  article.append(original);
  stanza.lines.forEach(line => {
    const translation = document.createElement('p');
    translation.className = 'translation';
    translationNodes.push({ translation, line });
    article.append(translation);
  });
  const gloss = document.createElement('p');
  gloss.className = 'gloss';
  glossNodes.push(gloss);
  article.append(gloss);
  $('poem-text').append(article);
});

const basePinyin = () => Lab.lang === 'zh' && document.querySelector('.lab-py')?.getAttribute('aria-pressed') === 'true';
function paintReader() {
  const chosenLanguage = version ?? Lab.lang;
  set('translation', versions[chosenLanguage === 'en' ? 'zh' : 'en']);
  $('translation').setAttribute('aria-controls', 'poem-text');
  $('pinyin').setAttribute('aria-pressed', String(showPinyin ?? basePinyin()));
  $('pauses').setAttribute('aria-pressed', String(showPauses));
  $('glosses').setAttribute('aria-pressed', String(showNotes));
  reader.classList.toggle('follow-pinyin', showPinyin === null);
  reader.classList.toggle('show-pinyin', showPinyin === true);
  reader.classList.toggle('show-pauses', showPauses);
  glossNodes.forEach(node => { node.hidden = !showNotes; });
  translationNodes.forEach(({ translation, line }) => {
    translation.textContent = line[chosenLanguage];
    translation.lang = chosenLanguage === 'zh' ? 'zh-CN' : 'en';
  });
}
$('pinyin').onclick = () => { showPinyin = !(showPinyin ?? basePinyin()); paintReader(); };
$('pauses').onclick = () => { showPauses = !showPauses; paintReader(); };
$('glosses').onclick = () => { showNotes = !showNotes; paintReader(); };
$('translation').onclick = () => { version = (version ?? Lab.lang) === 'en' ? 'zh' : 'en'; paintReader(); };
document.addEventListener('click', event => {
  if (event.target.closest('.lab-py')) {
    showPinyin = null;
    paintReader();
  }
});

const quiz = [
  {
    q: B('Which words signal that the first day’s travel is over?', '哪一句表明第一天的行程结束了？'),
    options: [B('At dawn she leaves her parents.', '旦辞爷娘去'), B('At dusk she camps by the Yellow River.', '暮宿黄河边'), B('She hears only horses whinny.', '但闻燕山胡骑鸣啾啾')],
    answer: 1,
    explain: B('“At dusk” gives the time. “Camps by the Yellow River” names the stop that ends the day.',
      '“暮”点明时间，“宿黄河边”写出当晚的落脚处。')
  },
  {
    q: B('What changes when the market scene becomes a one-line recap?', '把集市一段压成一句，发生了什么变化？'),
    options: [B('Mulan buys fewer things.', '木兰买的东西变少了。'), B('The preparations take more story time.', '故事里的准备时间变长了。'), B('The telling gives less space to the same purchases.', '同样的购置，叙述用的篇幅变少了。')],
    answer: 2,
    explain: B('The recap keeps what she bought and drops the four market names. The telling moves ahead faster.',
      '概述保留购置的东西，省去四处集市的名称，叙述推进得更快。')
  },
  {
    q: B('Which complete phrase repeats in both departures?', '哪一句在两次启程中原样重复？'),
    options: [B('She hears no voices calling from home.', '不闻爷娘唤女声'), B('At dawn she leaves her parents.', '旦辞爷娘去'), B('At dusk she reaches Black Mountain.', '暮至黑山头')],
    answer: 0,
    explain: B('The sounds change from river to horses. The poem repeats the absence of her parents’ voices.',
      '先写水声，后写马鸣。两处都写木兰听不到父母的呼唤。')
  },
  {
    q: B('What is an example of a long story time told in few words?', '哪一处用很少的文字写了很长的故事时间？'),
    options: [B('Mulan looks in the mirror.', '木兰对镜梳妆。'), B('Mulan visits the markets.', '木兰到各处集市采购。'), B('The poem covers the years of service in six phrases.', '诗用六个分句写多年征战。')],
    answer: 2,
    explain: B('The poem moves from the crossing and night watch to the end of years of service.',
      '诗只选了过关、守夜等片段，很快写到多年征战后的归来。')
  },
  {
    q: B('Who speaks after the colon in the homecoming?', '归家一段的冒号后，是谁在说话？'),
    options: [B('Mulan’s father', '木兰的父亲'), B('Her companions', '木兰的火伴'), B('The khan', '可汗')],
    answer: 1,
    explain: B('“Her companions are stunned” introduces their words. They recall the years they spent together.',
      '“火伴皆惊忙”引出火伴的话。他们惊讶于一起征战多年才知道实情。')
  },
  {
    q: B('Why can a pause after 不闻 work in this line?', '“不闻爷娘唤女声”为什么可以在“不闻”后停顿？'),
    options: [B('It keeps the words for the absent sound together.', '它保留了“爷娘唤女声”这个完整的意思。'), B('It splits the two characters in 爷娘.', '它把“爷”和“娘”分开。'), B('It marks a change of speaker.', '它标明接下来换一个人说话。')],
    answer: 0,
    explain: B('The words after the pause tell us what Mulan cannot hear. Keeping them together makes the sentence clearer.',
      '停顿之后是一整个部分，交代她听不到什么。连起来读，句意更清楚。')
  },
  {
    q: B('What do the steps of changing clothes do to the pace?', '逐句写木兰换衣和梳妆，对叙述节奏有什么作用？'),
    options: [B('They skip ahead to another year.', '它们让故事跳到多年以后。'), B('They delay the companions’ moment of surprise.', '它们让火伴的惊讶来得晚一些。'), B('They summarize the journey to the mountains.', '它们概括了去黑山的行程。')],
    answer: 1,
    explain: B('Readers follow Mulan indoors before they hear the companions’ reaction outside.',
      '读者先跟着木兰读完屋里的动作，才读到门外火伴的反应。')
  }
];

const renderLanguage = () => {
  if (renderedLanguage && renderedLanguage !== Lab.lang) {
    cancelReading();
    abortBracket();
    version = null;
  }
  renderedLanguage = Lab.lang;
  $('play').querySelector('#play-text').textContent = show(playing ? wording.pause : wording.play);
  document.querySelector('[data-control-group]').setAttribute('aria-label', show(wording.transport));
  const photo = document.querySelector('[data-alt-zh]');
  photo.alt = Lab.lang === 'zh' ? photo.dataset.altZh : 'Woodblock print of Mulan';
  [...$('filmstrip').children].forEach((button, index) => { button.textContent = show(stories[index].name); });
  set('edit-effect', recapped ? wording.recapEffect : wording.originalEffect);
  draw(true);
  echoRows.forEach((row, i) => row.forEach((line, j) => { echoCells[i][j].textContent = show(line); }));
  commitBracket(...bracket);
  paintPause();
  voices.forEach((voice, i) => {
    cards[i].firstChild.textContent = show(voice.name);
    cards[i].lastChild.textContent = show(voice.quote);
    if (Lab.lang === 'zh') cards[i].lastChild.dataset.readStyle = 'verse';
    else delete cards[i].lastChild.dataset.readStyle;
  });
  paintReading();
  paintVoice();
  showSoundStatus(soundStatus);
  for (const id of ['voice-status', 'pause-status']) {
    if (!$(id).hidden) set(id, wording.speechError);
  }
  poem.forEach((stanza, i) => {
    stanzaHeadings[i].textContent = show(stanza.name);
    glossNodes[i].textContent = show(stanza.note);
  });
  paintReader();
  const localCrumb = $('mulan-crumb');
  if (localCrumb) {
    const title = document.querySelector('.mulan-title h1').textContent;
    localCrumb.textContent = '/ ' + title;
    document.title = title + ' · ' + show(Lab.UI.home);
  }
};

const quizBox = $('quiz');
Lab.quiz(quizBox, quiz, { count: quiz.length });
const quizQuestion = quizBox.querySelector('.qtext');
const quizFeedback = quizBox.querySelector('.feedback');
quizQuestion.tabIndex = -1;
quizFeedback.setAttribute('role', 'status');
quizFeedback.classList.add('job');
function exposeScore() {
  const done = !quizBox.querySelector('.opt');
  quizQuestion.toggleAttribute('data-read-live', done);
  if (done) quizQuestion.querySelector('span')?.removeAttribute('data-noread');
}
quizBox.addEventListener('click', event => {
  if (event.target.closest('.opt')) quizBox.querySelector('.qnext').focus();
  if (event.target.closest('.qnext')) {
    exposeScore();
    quizQuestion.focus();
  }
});
Lab.onLang(exposeScore);
Lab.onLang(renderLanguage);
Lab.ready(() => {
  // The hub's "coming soon" flag temporarily omits the topic from shared chrome.
  const crumb = document.querySelector('.lab-nav .crumb');
  if (crumb && !crumb.querySelector('.t')) {
    const topic = document.createElement('span');
    topic.className = 't';
    topic.id = 'mulan-crumb';
    crumb.append(topic);
    renderLanguage();
  }
  const pinyinWatcher = new MutationObserver(() => {
    const navPinyin = document.querySelector('.lab-py');
    if (!navPinyin) return;
    $('pinyin').setAttribute('aria-pressed', String(showPinyin ?? basePinyin()));
  });
  const nav = document.querySelector('.lab-nav');
  if (nav) pinyinWatcher.observe(nav, {
    attributes: true, subtree: true, childList: true, attributeFilter: ['aria-pressed']
  });
});

const verseMeta = { style: 'verse', work: '木兰诗' };
const textPairs = pair => [[pair.en, 'en'], [pair.zh, 'zh']];
const fixedText = () => {
  const out = [
    ...Object.entries(wording).flatMap(([key, value]) => ['screenUnit', 'transport'].includes(key) ? [] : textPairs(value)),
    ...stories.flatMap(({ name, time, lines }) => [
      ...textPairs(name), ...textPairs(time),
      ...lines.flatMap(line => [[line.en, 'en'], [line.zh, 'zh', verseMeta]])
    ]),
    ...echoNotes.flatMap(textPairs),
    ...pauseOptions.flatMap(([first, second, note]) => [
      ...textPairs(first), ...textPairs(second), ...textPairs(note),
      [`${first.en} ${second.en}`, 'en'], [first.zh + second.zh, 'zh']
    ]),
    ...voices.flatMap(({ name, quote, clue }) => [
      ...textPairs(name), [quote.en, 'en'], [quote.zh, 'zh', verseMeta], ...textPairs(clue)
    ]),
    ...poem.flatMap(({ name, lines, note }) => [
      ...textPairs(name), ...textPairs(note),
      ...lines.flatMap(line => [[line.parts.join(''), 'zh', verseMeta], ...textPairs(line)])
    ])
  ];
  document.querySelectorAll('.mulan [data-zh]').forEach(node => {
    out.push([node.dataset.en || node.textContent, 'en'], [node.dataset.zh, 'zh']);
  });
  out.push(
    ['Wang Hui (artist) · Wikimedia Commons · CC BY-SA 4.0', 'en'],
    ['王翙（绘） · 维基共享资源 · CC BY-SA 4.0', 'zh'],
    ['CC BY-SA 4.0', 'en'],
    ['将军百战死，壮士十年归。', 'zh', verseMeta]
  );
  return out;
};
Lab.readAll(fixedText);
Lab.readAll(() => Lab.blockTexts(document.querySelector('.woodblock')));
if (window.Lab && Lab.collectAll && Lab.registerPool) {
  const spokenFeedback = text => text.replace(/[✅❌]/gu, '').trim();
  const feedback = quiz.flatMap(({ answer, options }) => {
    const { en, zh } = options[answer];
    return textPairs(B(spokenFeedback(Lab.UI.wrong.en + en), spokenFeedback(Lab.UI.wrong.zh + zh)));
  });
  const right = B(spokenFeedback(Lab.UI.right.en), spokenFeedback(Lab.UI.right.zh));
  Lab.registerPool([
    ...quiz.flatMap(item => [item.q, ...item.options, item.explain].flatMap(textPairs)),
    ...[right, Lab.UI.nextQ, Lab.UI.again].flatMap(textPairs),
    ...feedback
  ]);
}
})();
