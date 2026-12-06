import { $, nextRound, words } from './core.js';
import { setupConstruction, constructionNarration } from './construction.js';
import { setupComplex, explorerNarration } from './explorer.js';
import { setupGallery, galleryNarration } from './gallery.js';
import { setupMeasure } from './measure.js';
import { setupPlants, plantNarration } from './plants.js';
import { setupSponge } from './sponge.js';
import { predictionNarration } from './predict.js';

setupGallery();
setupConstruction();
setupPlants();
setupComplex();
setupSponge();
setupMeasure();

function question(q, correct, a, b, c, why) {
  return { q: words(...q), options: [correct,a,b,c].map(answer => words(...answer)), answer: 0, explain: words(...why) };
}
const questions = [
  question(['How does the top piece show self-similarity?', '顶端的小三角形怎样体现了自相似？'],
    ['It has the same pattern at a smaller scale.', '它有相同的图案，只是更小。'],
    ['It is the same size as the whole.', '它和整体一样大。'],
    ['It has no smaller pieces.', '它没有更小的部分。'],
    ['Its color matches the whole.', '它和整体颜色相同。'],
    ['Zoom in and the triangles and gaps line up with the whole pattern.', '放大后，小角里的三角形和空隙排布与整体相同。']),
  question(['How many triangles remain after two rounds of cutting out the middle?', '挖去中间的小三角形，两轮以后还剩几个？'],
    ['Nine triangles','九个三角形'], ['Three triangles','三个三角形'], ['Six triangles','六个三角形'], ['Sixteen triangles','十六个三角形'],
    ['The first round leaves three triangles. Each one leaves three more. That makes nine.','第一轮留下三个三角形，每个又留下三个，所以第二轮剩下九个。']),
  question(['Which entries do you light up in Pascal’s triangle to see the fractal?', '在杨辉三角里点亮哪些数，就能看见分形图案？'],
    ['Odd numbers','奇数'], ['Even numbers','偶数'], ['All numbers','所有的数'], ['Only the number two','只有数字二'],
    ['The odd numbers mark the three small corners of each repeating triangle.','奇数正好出现在每个重复三角形的三个小角上。']),
  question(['Which rule does the chaos game repeat?', '混沌游戏重复使用哪条规则？'],
    ['Jump halfway toward a random corner.','随机选一个顶点，朝它走一半。'],
    ['Jump all the way to a random corner.','随机选一个顶点，一步跳到那里。'],
    ['Jump halfway toward the middle.','朝三角形中心走一半。'],
    ['Put a dot anywhere on the screen.','在屏幕上随便画个点。'],
    ['The chosen corner changes at random, while the halfway rule stays the same.','顶点是随机选的，但“走一半”的规则始终相同。']),
  question(['If the Koch rule repeats forever, what happens to the perimeter and area?', '如果一直重复科赫雪花的规则，周长和面积会怎样？'],
    ['The perimeter grows without limit and the area approaches a fixed value.','周长无限增长，面积趋近于一个固定值。'],
    ['Both grow without limit.','两者都无限增长。'],
    ['Only the area grows without limit.','只有面积无限增长。'],
    ['Both stay at their starting values.','两者都保持原来的值。'],
    ['Each round stretches the boundary, while the added triangles get smaller.','每轮都拉长边界，但新添的小三角形越来越小。']),
  question(['What operation repeats in both the Mandelbrot and Julia pictures?', '曼德博图和朱利亚图重复使用什么运算？'],
    ['Square the current value, then add c.','把当前值平方，再加上 c。'],
    ['Double c.','把 c 翻倍。'], ['Add one, then divide by c.','先加一，再除以 c。'],
    ['Move halfway to a corner.','朝一个顶点走一半。'],
    ['Both pictures use the same square-and-add rule. They use the rule with different starting points or values of c.','两张图都用先平方再相加的规则，改变的是起点或 c 的取值。']),
  question(['What happens to the Julia set if you move c outside the Mandelbrot set?', '把 c 移到曼德博集合外，朱利亚集合会怎样？'],
    ['It breaks into dust-like points.','它会散成像尘埃一样的小点。'],
    ['It becomes a filled square.','它变成实心正方形。'], ['It stays connected.','它依然连成一片。'],
    ['It becomes a single line.','它变成一条直线。'],
    ['Outside the Mandelbrot set, the orbit from zero escapes. The Julia set breaks apart.','在曼德博集合外，从零出发的轨道会逃远，朱利亚集合也会散开。']),
  question(['Which shape has a dimension between one and two?', '哪个图形的维数在一和二之间？'],
    ['A Koch curve','科赫曲线'], ['A straight line','直线'], ['A filled square','实心正方形'], ['A single point','一个点'],
    ['As the grid shrinks, a Koch curve touches more boxes than a line. It touches fewer than a filled square.','方格变小时，科赫曲线碰到的格子比直线多，又比实心正方形少。'])
];
Lab.quiz($('practice-quiz'), questions, { count: questions.length });

const narrations = [...document.querySelectorAll('[data-narrate]')];
for (const paragraph of narrations) {
  const wrapper = document.createElement('div');
  wrapper.className = 'fr-copy';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'speak fr-speak';
  button.textContent = '🔊';
  button.dataset.noread = '';
  paragraph.before(wrapper);
  wrapper.append(paragraph, button);
  button.addEventListener('click', () => {
    const speech = Lab.readUnits(paragraph);
    if (speech) Lab.speak(speech.parts.join(' '), { lang: speech.lang });
  });
}
Lab.onLang(() => {
  const listen = Lab.L(Lab.UI.listen).replace('🔊 ', '');
  document.querySelectorAll('.fr-speak').forEach(button => {
    button.title = listen;
    button.setAttribute('aria-label', listen);
  });
  document.querySelectorAll('[data-label-en]').forEach(el => {
    const label = Lab.L(words(el.dataset.labelEn, el.dataset.labelZh));
    el.setAttribute('aria-label', label);
    if (el.matches('button')) el.title = label;
  });
  const footerNote = document.querySelector('.lab-footer > p');
  if (footerNote) footerNote.textContent = Lab.L(words('Math enrichment', '数学拓展'));
});

const extraSpeech = [
  ...galleryNarration(), ...explorerNarration(), ...constructionNarration(), ...plantNarration(), Lab.UI.nextQ, Lab.UI.again,
  ...predictionNarration(), nextRound, words('Add 250 dots', '再画 250 个点'),
  words('Play zoom','播放放大动画'), words('Pause zoom','暂停放大'), words('Zoom one step','逐步放大'),
  words('Loop the zoom','循环放大顶角'), words('Animate growth','播放生长过程'), words('Pause growth','暂停生长过程'),
  words('Play dots','开始画点'), words('Pause dots','暂停画点'), words('Replay orbit','重播轨道'), words('Pause orbit','暂停轨道')
];

Lab.registerPool(() => {
  const lang = Lab.lang;
  const clips = extraSpeech.map(label => [Lab.L(label), lang]);
  const closed = [...document.querySelectorAll('main details:not([open])')];
  closed.forEach(details => { details.open = true; });
  try {
    clips.push(...Lab.blockTexts(document.querySelector('header.hero')), ...Lab.blockTexts(document.querySelector('main')));
    const collect = 'button[data-zh],a[data-zh],p[hidden][data-zh],summary,option,.fr-range > span,.fr-select > span,.fr-metrics > span,.fr-coordinates > span,.fr-readout > span,dt,.fr-maps label,.fr-hero-coordinate > span,[data-label-en]';
    document.querySelectorAll(collect).forEach(node => {
      if (node.closest('[data-noread],.lab-nav,.lab-footer,.fr-lightbox')) return;
      const label = node.getAttribute('aria-label') || node.textContent.trim();
      if (label) clips.push([label,lang]);
    });
    return clips;
  } finally { closed.forEach(details => { details.open = false; }); }
});
