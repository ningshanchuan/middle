(() => {
'use strict';

const { $, $$, L } = Lab;
const t = (en, zh) => ({ en, zh });
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const tt = text => escape(L(text));
const es = text => '<span lang="es">' + escape(text) + '</span>';
const plain = text => text.replace(/\[\[(.*?)\]\]/g, '$1');
const rich = text => tt(text).replace(/\[\[(.*?)\]\]/g, '<span lang="es">$1</span>');
const audio = (text, label = t('Listen in Spanish', '听西班牙语')) =>
  '<button type="button" class="sp-audio" data-audio="' + escape(text) + '" title="' +
  tt(label) + '" aria-label="' + tt(label) + '">🔊</button>';
const gloss = text => '<span class="sp-gloss">' + tt(text) + '</span>';
const phrase = text => '<span class="sp-phrase">' + es(text) + '</span>';
const example = (text, meaning) => '<div class="sp-row">' + phrase(text) + audio(text) +
  '</div>' + gloss(meaning);
const button = (label, attrs = '') => '<button type="button" class="sp-choice" ' + attrs + '>' + label + '</button>';
const counter = (n, total) => '<span class="sp-score">' + n + ' / ' + total + '</span>';
const mount = (id, render) => Lab.onLang(() => { $(id).innerHTML = render(); });
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

document.addEventListener('click', event => {
  const control = event.target.closest('button[data-audio]');
  if (control) Lab.speak(control.dataset.audio, {lang:'es', rate:.85});
});

Lab.onLang(() => {
  document.title = $('h1').textContent + ' · ' + L(t('Genius Classroom', '天才课堂'));
  $('.sp-photo img').alt = L(t('Suspended bookshelves flank the central hall of the library',
    '图书馆中央大厅的两侧是层层悬空的书架'));
  const controls = $('#word-controls');
  controls.setAttribute('aria-label', Lab.lang === 'zh' ? controls.dataset.labelZh : controls.dataset.label);
});

const dialogueLines = [
  ['¿Qué haces en tu tiempo libre?', t('What do you do in your free time?', '你空闲时做什么？')],
  ['Leo. ¿Y tú?', t('I read. How about you?', '我看书。你呢？')],
  ['Me gusta dibujar.', t('I like drawing.', '我喜欢画画。')]
];
const replayLabels = {
  play: t('▶ Replay scene', '▶ 重播对话'),
  pause: t('Ⅱ Pause scene', 'Ⅱ 暂停对话'),
  step: t('Show next line', '显示下一句')
};
const replay = $('#replay');
let activeLine = -1;
let turnTimer = 0;
function paintDialogue() {
  [...$$('#dialogue .sp-bubble'), ...$$('.sp-beats i')].forEach((element, i) => {
    element.classList.toggle('is-speaking', i % dialogueLines.length === activeLine);
  });
  replay.textContent = L(reduced.matches ? replayLabels.step : turnTimer ? replayLabels.pause : replayLabels.play);
}
function pauseDialogue() {
  clearTimeout(turnTimer);
  turnTimer = 0;
  paintDialogue();
}
function advanceDialogue(index) {
  activeLine = index;
  turnTimer = setTimeout(() => {
    if (index + 1 < dialogueLines.length) advanceDialogue(index + 1);
    else pauseDialogue();
  }, 1800);
  paintDialogue();
}
mount('#dialogue', () => dialogueLines.map(([sentence, translation], index) =>
  '<div class="sp-bubble"><p>' + phrase(sentence) + gloss(translation) + '</p>' +
  audio(sentence, t('Hear line ' + (index + 1), '听第 ' + (index + 1) + ' 句')) + '</div>').join(''));
Lab.onLang(paintDialogue);
replay.addEventListener('click', () => {
  if (turnTimer) pauseDialogue();
  else if (reduced.matches) {
    activeLine = (activeLine + 1) % dialogueLines.length;
    paintDialogue();
  } else advanceDialogue(0);
});
$('#dialogue').addEventListener('click', event => {
  const bubble = event.target.closest('.sp-bubble');
  if (!bubble || !event.target.closest('button')) return;
  activeLine = $$('#dialogue .sp-bubble').indexOf(bubble);
  pauseDialogue();
});
reduced.addEventListener('change', pauseDialogue);

const wordScenes = [
  ['Qué', t('Thing or action', '事物或动作'), '¿Qué lees?', t('What are you reading?', '你在读什么？'),
    'Leo una novela.', t('I’m reading a novel.', '我在读一本小说。'), 'una novela'],
  ['Quién', t('Person', '人物'), '¿Quién habla?', t('Who is speaking?', '谁在说话？'),
    'Habla Ana.', t('Ana is speaking.', '安娜在说话。'), 'Ana'],
  ['Cómo', t('Way or manner', '方式'), '¿Cómo se escribe?', t('How is it written?', '这个怎么写？'),
    'Se escribe con h.', t('It’s spelled with an h.', '这个词要写字母 h。'), 'con h'],
  ['Cuándo', t('Time', '时间'), '¿Cuándo lees?', t('When do you read?', '你什么时候看书？'),
    'Los sábados.', t('On Saturdays.', '每周六。'), 'Los sábados'],
  ['Dónde', t('Place', '地点'), '¿Dónde lees?', t('Where do you read?', '你在哪里看书？'),
    'En la biblioteca.', t('At the library.', '在图书馆。'), 'En la biblioteca'],
  ['Adónde', t('Destination', '目的地'), '¿Adónde vas?', t('Where are you going?', '你要去哪里？'),
    'Voy a la biblioteca.', t('I’m going to the library.', '我要去图书馆。'), 'a la biblioteca'],
  ['Por qué', t('Reason', '原因'), '¿Por qué estudias español?', t('Why do you study Spanish?', '你为什么学西班牙语？'),
    'Porque me gusta.', t('Because I like it.', '因为我喜欢。'), 'Porque'],
  ['Cuál', t('Choice', '选择'), '¿Cuál prefieres?', t('Which one do you prefer?', '你更喜欢哪一个？'),
    'Prefiero el azul.', t('I prefer the blue one.', '我更喜欢蓝色的那个。'), 'el azul'],
  ['Cuántos', t('Count', '数量'), '¿Cuántos libros tienes?', t('How many books do you have?', '你有多少本书？'),
    'Tengo tres libros.', t('I have three books.', '我有三本书。'), 'tres libros']
];
const extraWords = [
  ['Cuánto', t('How much · masculine singular', '多少 · 阳性单数'), '¿Cuánto dinero tienes?', t('How much money do you have?', '你有多少钱？')],
  ['Cuánta', t('How much · feminine singular', '多少 · 阴性单数'), '¿Cuánta leche bebes?', t('How much milk do you drink?', '你喝多少牛奶？')],
  ['Cuántos', t('How many · masculine plural', '多少 · 阳性复数'), '¿Cuántos libros tienes?', t('How many books do you have?', '你有多少本书？')],
  ['Cuántas', t('How many · feminine plural', '多少 · 阴性复数'), '¿Cuántas películas ves?', t('How many movies do you watch?', '你看多少部电影？')]
];
const wordSideExamples = [
  ['¿De dónde eres?', t('Where are you from?', '你来自哪里？')],
  ['Soy de México.', t('I’m from Mexico.', '我来自墨西哥。')],
  ['¿Dónde vives?', t('Where do you live?', '你住在哪里？')],
  ['¿A dónde vas?', t('Where are you going?', '你要去哪里？')],
  ['¿Dónde vas?', t('Where are you going?', '你要去哪里？')]
];
const wordLabels = {
  ask: t('Question', '问句'), answer: t('Reply gives', '回答给出'),
  compare: t('Same verb, different clues', '同一个动词，不同的线索'),
  origin: t('Ask about someone’s home country', '询问对方来自哪个国家'),
  agreement: t('Match the noun', '和名词保持一致'),
  agreementRule: t('Gender means masculine or feminine. Number means singular or plural. The form of [[cuánto]] matches both.',
    '名词的「性」分阳性和阴性，「数」分单数和复数。[[cuánto]] 的形式要和名词的性、数一致。'),
  amountExample: t('[[Libros]] is masculine plural, so use [[cuántos libros]]. [[Leche]] is feminine singular, so use [[cuánta leche]].',
    '[[libros]] 是阳性复数，所以用 [[cuántos libros]]。[[leche]] 是阴性单数，所以用 [[cuánta leche]]。')
};
let activeWord = 3;
const wordControls = $('#word-controls');
function highlight(text, part) {
  const index = text.indexOf(part);
  return escape(text.slice(0, index)) + '<mark>' + escape(part) + '</mark>' + escape(text.slice(index + part.length));
}
function paintWord() {
  const [word, category, question, translation, answer, answerTranslation, answerPart] = wordScenes[activeWord];
  const callout = (label, sentence, meaning, focus) => '<div class="sp-callout"><div><dl><dt>' + label +
    '</dt><dd><span class="sp-phrase" lang="es">' + highlight(sentence, focus) +
    '</span>' + gloss(meaning) + '</dd></dl></div>' + audio(sentence) + '</div>';
  $('#word-scene').innerHTML = '<div class="sp-callouts" aria-live="polite">' +
    callout(tt(wordLabels.ask), question, translation, word) +
    callout(tt(wordLabels.answer) + ' · ' + tt(category), answer, answerTranslation, answerPart) + '</div>';
  $$('[data-scene]', wordControls).forEach((choice, i) =>
    choice.setAttribute('aria-pressed', i === activeWord));
}
Lab.onLang(() => {
  wordControls.innerHTML = wordScenes.map(([word, category], i) =>
    button(es(word) + gloss(category), 'data-scene="' + i + '"')).join('');
  paintWord();
});
wordControls.addEventListener('click', event => {
  const choice = event.target.closest('[data-scene]');
  if (!choice) return;
  activeWord = Number(choice.dataset.scene);
  paintWord();
});
mount('#word-model', () =>
  '<div class="sp-model"><b>' + tt(wordLabels.compare) + '</b><div>' +
  example(wordScenes[3][2], wordScenes[3][3]) + '</div><div>' +
  example(wordScenes[4][2], wordScenes[4][3]) + '</div></div>');
mount('#word-bank', () =>
  '<ul class="sp-bank">' + wordScenes.map(([word, category, question, translation]) =>
    '<li>' + es(word) + ' · ' + rich(category) + '<br>' + example(question, translation) + '</li>').join('') +
  '</ul><h4>' + tt(wordLabels.agreement) + '</h4><p>' + rich(wordLabels.agreementRule) + '</p><p>' +
  rich(wordLabels.amountExample) + '</p><ul class="sp-bank">' + extraWords.map(([, category, sentence, meaning]) =>
    '<li>' + tt(category) + '<br>' + example(sentence, meaning) + '</li>').join('') + '</ul><h4>' +
  tt(wordLabels.origin) + '</h4><div class="sp-models">' + wordSideExamples.slice(0, 2).map(row =>
    '<div class="sp-model">' + example(...row) + '</div>').join('') + '</div><ul class="sp-bank">' +
  wordSideExamples.slice(2).map(row => '<li>' + example(...row) + '</li>').join('') + '</ul>');

const models = [
  { words:['Dónde','vive','ella'], roles:['question','verb','subject'], meaning:t('Where does she live?', '她住在哪里？') },
  { words:['Qué','música','escuchas'], roles:['question','noun','verb'], meaning:t('What kind of music do you listen to?', '你听什么音乐？') },
  { words:['Cuántos','libros','tienes'], roles:['question','noun','verb'], meaning:t('How many books do you have?', '你有多少本书？') },
  { words:['Adónde','van','ustedes'], roles:['question','verb','subject'], meaning:t('Where are you all going?', '你们要去哪里？') },
  { words:['Por qué','te','gusta','leer'], roles:['question','pronoun','verb','infinitive'], meaning:t('Why do you like to read?', '你为什么喜欢阅读？') }
];
const orderLabels = {
  model: t('Worked example', '问句范例'),
  arr: t('Your arrangement', '你排出的语序'),
  choose: t('Example to rearrange', '选择要调整的例句'),
  restore: t('Restore model order', '恢复范例语序'),
  question: t('Question word', '疑问词'),
  verb: t('Verb', '动词'),
  subject: t('Subject', '主语'),
  noun: t('Noun', '名词'),
  pronoun: t('Pronoun', '代词'),
  infinitive: t('Infinitive', '动词原形'),
  left: t('Move left', '向左移动'),
  right: t('Move right', '向右移动')
};
const orderComparisons = [
  [t('Subject understood', '省略主语'), '¿Dónde vives?', t('Where do you live?', '你住在哪里？'),
    t('[[Vives]] already tells us the subject is “you.”', '从动词 [[vives]] 就能知道主语是「你」。')],
  [t('Question word as subject', '疑问词作主语'), '¿Quién habla?', t('Who is speaking?', '谁在说话？'),
    t('[[Quién]] stands for the person doing the speaking.', '[[quién]] 指正在说话的人，本身就是主语。')]
];
const tiles = $('#tiles');
let modelIndex = 0;
let tileOrder = models[0].words.map((_, i) => i);
let draggedTile = null;

function questionText(words) {
  const text = words.join(' ');
  return '¿' + text.charAt(0).toUpperCase() + text.slice(1) + '?';
}
function paintOrderModel() {
  const {words, roles, meaning} = models[modelIndex];
  $('#order-model').innerHTML = '<div class="sp-order-model"><span class="sp-label">' +
    tt(orderLabels.model) + '</span>' + example(questionText(words), meaning) +
    '<ol class="sp-parts">' + words.map((word, i) =>
      '<li class="sp-part" data-role="' + roles[i] + '">' + es(word) + gloss(orderLabels[roles[i]]) +
      '</li>').join('') + '</ol></div>';
}
function paintTiles() {
  const {words} = models[modelIndex];
  $('#tile-strip').innerHTML = tileOrder.map((index, position) => {
    const text = words[index];
    const arrow = (dir, symbol, disabled) => '<button type="button" data-move="' + dir +
      '" aria-label="' + tt(dir < 0 ? orderLabels.left : orderLabels.right) + ' · ' +
      escape(text) + '"' + (disabled ? ' disabled' : '') + '>' + symbol + '</button>';
    return '<li class="sp-tile" data-index="' + index + '"><span draggable="true">' + es(text.toLowerCase()) +
      '</span>' + arrow(-1, '←', position === 0) + arrow(1, '→', position === words.length - 1) + '</li>';
  }).join('');
  $('#tile-output').innerHTML = phrase(questionText(tileOrder.map(i => words[i].toLowerCase())));
}
function resetTiles() {
  tileOrder = models[modelIndex].words.map((_, i) => i);
  paintOrderModel();
  paintTiles();
}
function moveTile(index, to, focusDirection) {
  const from = tileOrder.indexOf(index);
  if (from === to || to < 0 || to >= tileOrder.length) return;
  tileOrder.splice(from, 1);
  tileOrder.splice(to, 0, index);
  paintTiles();
  if (focusDirection) {
    const moved = $('[data-index="' + index + '"]', tiles);
    const sameDirection = $('[data-move="' + focusDirection + '"]:enabled', moved);
    (sameDirection || $('button:enabled', moved)).focus({preventScroll:true});
  }
}
Lab.onLang(() => {
  tiles.innerHTML = '<label class="sp-tile-form"><span class="sp-label">' + tt(orderLabels.choose) +
    '</span><select class="sp-select" id="tile-model">' + models.map(({meaning}, i) =>
      '<option value="' + i + '"' + (i === modelIndex ? ' selected' : '') + '>' + tt(meaning) + '</option>').join('') +
    '</select></label><ol class="sp-tile-strip" id="tile-strip"></ol><div class="sp-row sp-output">' +
    '<span class="sp-label">' + tt(orderLabels.arr) + '</span><output id="tile-output" aria-live="polite"></output></div>' +
    '<div class="sp-row sp-reset">' + button(tt(orderLabels.restore), 'data-reset-tiles') + '</div>';
  paintOrderModel();
  paintTiles();
});
tiles.addEventListener('change', event => {
  if (event.target.id !== 'tile-model') return;
  modelIndex = Number(event.target.value);
  resetTiles();
});
tiles.addEventListener('click', event => {
  if (event.target.closest('[data-reset-tiles]')) resetTiles();
  const arrow = event.target.closest('[data-move]');
  if (!arrow) return;
  const index = Number(arrow.closest('.sp-tile').dataset.index);
  const direction = Number(arrow.dataset.move);
  moveTile(index, tileOrder.indexOf(index) + direction, direction);
});
tiles.addEventListener('dragstart', event => {
  const tile = event.target.closest('.sp-tile');
  if (!tile) return;
  draggedTile = Number(tile.dataset.index);
  event.dataTransfer.setData('text/plain', tile.textContent);
  event.dataTransfer.effectAllowed = 'move';
});
tiles.addEventListener('dragover', event => {
  const tile = event.target.closest('.sp-tile');
  if (!tile || draggedTile === null) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  tile.classList.add('is-dragover');
});
tiles.addEventListener('dragleave', event => {
  const tile = event.target.closest('.sp-tile');
  if (tile && !tile.contains(event.relatedTarget)) tile.classList.remove('is-dragover');
});
function endDrag() {
  draggedTile = null;
  $$('.is-dragover', tiles).forEach(tile => tile.classList.remove('is-dragover'));
}
tiles.addEventListener('dragend', endDrag);
tiles.addEventListener('drop', event => {
  const tile = event.target.closest('.sp-tile');
  if (!tile || draggedTile === null) return;
  event.preventDefault();
  moveTile(draggedTile, tileOrder.indexOf(Number(tile.dataset.index)));
  endDrag();
});
mount('#order-compares', () => '<div class="sp-models">' + orderComparisons.map(([label,sentence,meaning,why]) =>
  '<div class="sp-model"><b>' + tt(label) + '</b>' + example(sentence, meaning) + '<p>' +
  rich(why) + '</p></div>').join('') + '</div>');

const pitchModes = [
  {label:t('Statement','陈述'), text:'Te gusta nadar.', translation:t('You like swimming.', '你喜欢游泳。'),
    contour:[.55,.69,.55,.44,.58,.22]},
  {label:t('Yes/no question','是非问句'), text:'¿Te gusta nadar?', translation:t('Do you like swimming?', '你喜欢游泳吗？'),
    contour:[.54,.69,.52,.48,.35,.84]},
  {label:t('Confirm with verdad','用 verdad 确认'), text:'Te gusta nadar, ¿verdad?', translation:t('You like swimming, right?', '你喜欢游泳，对吧？'),
    contour:[.53,.66,.54,.38,.27,.46,.76]},
  {label:t('Confirm with no','用 no 确认'), text:'Te gusta nadar, ¿no?', translation:t('You like swimming, right?', '你喜欢游泳，对吧？'),
    contour:[.52,.65,.53,.41,.29,.69]}
];
const pitchLabels = {
  high:t('Higher', '较高'), low:t('Lower', '较低'), time:t('Time →', '时间 →'),
  fall:t('This statement ends lower.', '这个陈述句以降调结尾。'),
  rise:t('This example rises at the end.', '这个例句以升调结尾。')
};
const slider = $('#pitch-mode');
const pitch = $('#intonation');
let pitchFrame = 0;
let shownPitch = 1;
const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden', 'true');
const ctx = canvas.getContext('2d');
function drawPitch(reveal = 1) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!ctx || !width || !height) return;
  const dpr = devicePixelRatio || 1;
  const pixelWidth = Math.round(width * dpr);
  const pixelHeight = Math.round(height * dpr);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const colors = getComputedStyle(pitch);
  ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = colors.getPropertyValue('--line').trim();
  ctx.lineWidth = 1;
  for (const ratio of [.22,.5,.78]) {
    ctx.beginPath();
    ctx.moveTo(0, height * ratio);
    ctx.lineTo(width, height * ratio);
    ctx.stroke();
  }
  const contour = pitchModes[shownPitch].contour;
  const points = contour.map((position, i) => [
    8 + (width - 16) * i / (contour.length - 1), height * (1 - position)
  ]);
  const [startX, startY] = points[0];
  const [endX, endY] = points.at(-1);
  const curve = new Path2D();
  curve.moveTo(startX, startY);
  points.slice(1).forEach(([x,y], i) => {
    const [previousX, previousY] = points[i];
    const mid = (x + previousX) / 2;
    curve.bezierCurveTo(mid, previousY, mid, y, x, y);
  });
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  const accent = colors.getPropertyValue('--sp-accent').trim();
  ctx.strokeStyle = accent;
  ctx.globalAlpha = .24;
  ctx.stroke(curve);
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width * reveal, height);
  ctx.clip();
  ctx.stroke(curve);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(endX, endY, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function tracePitch() {
  cancelAnimationFrame(pitchFrame);
  if (reduced.matches) {
    drawPitch();
    return;
  }
  const start = performance.now();
  function frame(now) {
    const progress = Math.max(0, Math.min(1, (now - start) / 520));
    drawPitch(1 - (1 - progress) ** 2);
    if (progress < 1) pitchFrame = requestAnimationFrame(frame);
  }
  pitchFrame = requestAnimationFrame(frame);
}
function paintPitch() {
  const {label,text,translation} = pitchModes[shownPitch];
  pitch.innerHTML = '<div class="sp-pitch"><div class="sp-row">' + phrase(text) +
    audio(text) + '</div>' + gloss(translation) +
    '<div class="sp-pitch-graph"><div class="sp-pitch-axes" aria-hidden="true"><span>' +
    tt(pitchLabels.high) + '</span><span>' + tt(pitchLabels.low) +
    '</span></div><div id="pitch-drawing"></div><span class="sp-pitch-time" aria-hidden="true">' +
    tt(pitchLabels.time) + '</span></div><p class="sp-gloss">' +
    tt(shownPitch ? pitchLabels.rise : pitchLabels.fall) + '</p></div>';
  $('#pitch-drawing').append(canvas);
  $('#pitch-value').textContent = (shownPitch + 1) + '/4 · ' + L(label);
  slider.setAttribute('aria-valuetext', L(label));
  drawPitch();
}
Lab.onLang(paintPitch);
slider.addEventListener('input', () => {
  shownPitch = Number(slider.value);
  paintPitch();
  tracePitch();
});
pitch.addEventListener('click', event => { if (event.target.closest('[data-audio]')) tracePitch(); });
new ResizeObserver(() => drawPitch()).observe(pitch);
addEventListener('labtheme', () => drawPitch());
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => drawPitch());
reduced.addEventListener('change', () => {
  cancelAnimationFrame(pitchFrame);
  drawPitch();
});
const pitchObserver = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  tracePitch();
  pitchObserver.disconnect();
}, {threshold:.35});
pitchObserver.observe(pitch);

const listeningExamples = [
  ['¿Cómo te llamas?', t('What’s your name?', '你叫什么名字？'), 'Cómo', t('how', '怎样')],
  ['¿Quién habla?', t('Who is speaking?', '谁在说话？'), 'Quién', t('who', '谁')],
  ['¿Adónde vas?', t('Where are you going?', '你要去哪里？'), 'Adónde', t('where to', '去哪里')],
  ['¿Por qué lees?', t('Why do you read?', '你为什么看书？'), 'Por qué', t('why', '为什么')],
  ['¿Cuántas películas ves?', t('How many movies do you watch?', '你看多少部电影？'), 'Cuántas', t('how many · feminine plural', '多少 · 阴性复数')],
  ['¿Cuál prefieres?', t('Which one do you prefer?', '你更喜欢哪一个？'), 'Cuál', t('which one', '哪一个')]
];
mount('#silent-h', () => '<p class="sp-row">' + phrase('¿Quién habla?') + audio('¿Quién habla?') + '</p>');
mount('#listening', () => '<ul class="sp-bank">' + listeningExamples.map(([sentence, translation, word, cue]) =>
  '<li><div class="sp-row"><b lang="es">' + highlight(sentence, word) + '</b>' + audio(sentence) +
  '</div>' + gloss(translation) + gloss(cue) + '</li>').join('') + '</ul>');

const orderChecks = [
  q(t('Complete [[¿___ libros tienes?]]','补全 [[¿___ libros tienes?]]'), ['Cuántos','Cuántas','Cuánta','Cuánto'], t('[[Libros]] is masculine plural.','[[libros]] 是阳性复数。')),
  q(t('Build “Where does she live?” with the verb before the subject.','按动词在主语前的语序，选出“她住在哪里？”。'), ['¿Dónde vive ella?','¿Dónde ella vive?','¿Adónde va ella?','¿Quién vive aquí?'],
    t('[[Vive]] is the verb and [[ella]] is the subject. This prompt asks for that order.','[[vive]] 是动词，[[ella]] 是主语。按题意，动词放在前面。'))
];
const yesNoChecks = [
  q(t('Which is a direct yes/no question?','哪句是直接的是非问句？'), ['¿Te gusta nadar?','¿Qué te gusta?','Te gusta nadar.','¿Dónde nadas?'],
    t('You can answer [[¿Te gusta nadar?]] with [[sí]] or [[no]].','[[¿Te gusta nadar?]] 可以用 [[sí]] 或 [[no]] 回答。')),
  q(t('How could you end [[Te gusta nadar, ___]] to ask “right?”','怎样补全 [[Te gusta nadar, ___]] 来问“对吧？”，请对方确认？'), ['¿verdad?','¿quién?','¿dónde?','¿cuándo?'],
    t('The tag [[¿verdad?]] asks for confirmation.','句末加上 [[¿verdad?]] 可以请对方确认。'))
];

const quizLabels = {
  correct:t('Correct!', '答对了！'),
  see:t('Look at the marked answer.', '请看标出的正确答案。'),
  score:t('Correct answers', '答对题数'),
  done:t('★ Finished', '★ 已完成'),
  again:t('Try again', '再练一次'),
  next:t('Continue', '继续'),
  hear:t('Listen to the prompt', '听题目'),
  ears:t('Listen for the opening question word.', '听听句子开头是哪个疑问词。')
};
function q(prompt, choices, explain, {listen = false} = {}) {
  return {prompt, choices, explain, listen};
}
function quiz(host, questions) {
  let list, order, index, score, pick;
  function start() {
    list = Lab.shuffle(questions);
    index = 0;
    score = 0;
    load();
  }
  function load() {
    pick = null;
    order = index < list.length ? Lab.shuffle(list[index].choices.map((_, i) => i)) : [];
    render();
  }
  function render() {
    if (index === list.length) {
      host.innerHTML = '<p class="sp-status" role="status"><strong>' + tt(quizLabels.done) +
        '</strong> · ' + tt(quizLabels.score) + ' ' + counter(score, list.length) +
        '</p>' + button(tt(quizLabels.again), 'data-next');
      return;
    }
    const item = list[index];
    const prompt = typeof item.prompt === 'string' ? es(item.prompt) : rich(item.prompt);
    const spoken = typeof item.prompt === 'string' ? item.prompt :
      item.prompt.en.match(/\[\[(.*?)\]\]/)?.[1]?.replace('___', '…');
    const feedback = pick === null ? '' : (pick === 0 ? '✓ ' + tt(quizLabels.correct) :
      '↳ ' + tt(quizLabels.see)) + ' ' + rich(item.explain);
    host.innerHTML = counter(index + 1, list.length) + ' <span class="sp-score">· ' +
      tt(quizLabels.score) + ' ' + score + '</span><div class="sp-row sp-phrase"><p>' +
      (item.listen && pick === null ? tt(quizLabels.ears) : prompt) + '</p>' +
      (spoken ? audio(spoken, quizLabels.hear) : '') + '</div><div class="sp-options">' +
      order.map(i => {
        const choice = item.choices[i];
        const mark = pick !== null && i === 0 ? '✓ ' : pick === i ? '✗ ' : '';
        const cls = pick !== null && i === 0 ? 'sp-good' : pick === i ? 'sp-bad' : '';
        return '<div class="sp-option"><button type="button" class="sp-choice ' + cls +
          '" data-pick="' + i + '"' + (pick !== null ? ' disabled' : '') + '>' + mark + es(choice) +
          '</button>' + (item.listen && pick === null ? '' : audio(choice)) + '</div>';
      }).join('') + '</div><p class="sp-status" role="status">' + feedback + '</p>' +
      (pick === null ? '' : button(tt(quizLabels.next), 'data-next'));
  }
  host.addEventListener('click', event => {
    const control = event.target.closest('button');
    if (!control) return;
    if (control.hasAttribute('data-next')) {
      if (index === list.length) start();
      else {
        index++;
        load();
      }
      ($('[data-pick]', host) || $('[data-next]', host)).focus();
    } else if (control.hasAttribute('data-pick') && pick === null) {
      pick = Number(control.dataset.pick);
      if (pick === 0) score++;
      render();
      $('[data-next]', host).focus();
    }
  });
  start();
  Lab.onLang(render);
}

const questions = [
  ...orderChecks, ...yesNoChecks,
  q(t('Which question asks about time?', '哪句话询问时间？'), ['¿Cuándo lees?','¿Dónde lees?','¿Qué lees?','¿Por qué lees?'],
    t('[[Cuándo]] asks “when.”', '[[cuándo]] 问“什么时候”。')),
  q(t('Which question asks for a reason?','哪一项询问原因？'), ['¿Por qué?','¿Cuándo?','¿Quién?','¿Cuál?'],
    t('Ask with [[por qué]] and answer with [[porque]].','提问用 [[por qué]]，回答用 [[porque]]。')),
  q(t('Complete the answer: [[___ me gusta.]]','补全回答：[[___ me gusta.]]'), ['Porque','Por qué','Quién','Cuándo'],
    t('Use [[porque]] to introduce a reason in an answer.','用 [[porque]] 引出回答中的原因。')),
  q(t('Which asks for a destination?','哪句问的是要去哪里？'), ['¿Adónde vas?','¿Dónde vives?','¿Cuándo vas?','¿Con quién vas?'],
    t('[[Adónde]] asks “where to?”','[[adónde]] 问“去哪里？”。')),
  q(t('Which asks “Who is speaking?”','哪句话的意思是“谁在说话”？'), ['¿Quién habla?','¿Cómo habla?','¿Cuándo habla?','¿Dónde habla?'],
    t('[[Quién]] asks about a person.','[[quién]] 用来问人。')),
  q(t('Choose “Which one do you prefer?” for two colors.','面前有两种颜色。选出「你更喜欢哪一种？」。'), ['¿Cuál prefieres?','¿Quién dibuja?','¿Cuándo dibujas?','¿Dónde está?'],
    t('[[Cuál]] can ask for a choice from a known set.','已知有哪些选项时，可以用 [[cuál]] 询问选哪一个。')),
  q(t('Which direct question has both marks and the accent?','哪一句的问号和重音符号都正确？'), ['¿Cómo te llamas?','Cómo te llamas?','¿Como te llamas?','¿Cómo te llamas.'],
    t('Use [[¿]] and [[?]] and keep the accent in [[cómo]].','句首、句末都要有问号，[[cómo]] 要写重音符号。')),
  ...listeningExamples.map(([sentence,,word,cue], i) => q(sentence, [
    word, ...[
      ['Cuándo','Dónde','Cuál'], ['Qué','Cuál','Cuándo'], ['Dónde','Cuándo','Cómo'],
      ['Dónde','Cómo','Cuándo'], ['Cuántos','Cuándo','Cuál'], ['Quién','Cuándo','Qué']
    ][i]
  ], t('You heard [[' + word.toLowerCase() + ']], “' + cue.en + '.”',
    '句子开头是 [[' + word.toLowerCase() + ']]，意思是「' + cue.zh + '」。'), {listen:true}))
];
quiz($('#final-quiz'), questions);

// Include alternate model states, folded text, and the entire shuffled quiz in the recording export.
Lab.registerPool(() => {
  const spoken = new Map();
  const add = (text, lang) => spoken.set(lang + '|' + text, [text, lang]);
  function collect(value) {
    if (typeof value === 'string') {
      add(value, 'es');
    } else if (Array.isArray(value)) {
      value.forEach(collect);
    } else if (value?.en && value?.zh) {
      add(plain(L(value)), Lab.lang);
    }
  }
  [
    dialogueLines, Object.values(replayLabels), wordScenes.map(row => row.slice(0, 6)),
    extraWords, wordSideExamples, Object.values(wordLabels), Object.values(orderLabels),
    orderComparisons, models.flatMap(({words,meaning}) => [words, questionText(words), meaning]),
    pitchModes.flatMap(({label,text,translation}) => [label,text,translation]),
    Object.values(pitchLabels), listeningExamples, Object.values(quizLabels),
    t('Listen in Spanish','听西班牙语')
  ].forEach(collect);
  dialogueLines.forEach((_, i) => collect(t('Hear line ' + (i + 1), '听第 ' + (i + 1) + ' 句')));
  questions.forEach(({prompt, choices, explain}) => {
    collect([prompt, choices, explain]);
    const sample = typeof prompt !== 'string' && prompt.en.match(/\[\[(.*?)\]\]/)?.[1];
    if (sample) add(sample.replace('___','…'), 'es');
    collect(t('Correct! ' + explain.en, '答对了！ ' + explain.zh));
    collect(t('Look at the marked answer. ' + explain.en, '请看标出的正确答案。 ' + explain.zh));
  });
  $$('.sp-hero :is(p,h1,h2,figcaption), main :is(p,h2,h3,h4,summary,figcaption), main .sp-slider label > span')
    .filter(node => !node.closest('[data-noread],#final-quiz')).forEach(node => {
      const unit = Lab.readUnits(node);
      unit?.parts.forEach(part => add(part, unit.lang));
    });
  add('No sé dónde vive.', 'es');
  add('No sé cuándo.', 'es');
  add('¡Me gusta nadar!', 'es');
  return [...spoken.values()];
});

// Paint the localized exhibit after the shared nav and pinyin are ready.
Lab.onLang(() => {
  const root = document.documentElement;
  if (!root.classList.contains('sp-booting')) return;
  window.LabPinyin?.refresh();
  requestAnimationFrame(() => {
    root.classList.remove('sp-booting');
    if (!reduced.matches) advanceDialogue(0);
  });
});
})();
