import { $, background, localize, path, rng, words } from './core.js?v=15';
import { fernMaps } from './plants.js?v=15.1';
import { branchSegments, drawSierpinski, koch, line } from './geometry.js?v=15';

const entries = [
  ["Fractal_Broccoli.jpg","romanesco","Romanesco","罗马花椰菜","Little cones grow on bigger cones.","大花球上长着小花球。","Jon Sullivan · David Monniaux · Scott Chiste","pd"],
  ["Closeup_of_very_large_fern_frond.jpg","fern","Fern frond","蕨叶","Small leaflets branch off larger stalks.","大叶轴上分出一片片小叶。",["Phyzome (United States Botanic Garden)","Phyzome（美国国家植物园）"],"by-sa/3.0"],
  ["Lena_River_Delta_-_Landsat_2000.jpg","lena","Lena River Delta","勒拿河三角洲","The satellite picture uses false color to make details stand out. Trace how channels split and meet again.","卫星图用假彩色突出细节。看看水道怎样分开又汇合。","USGS EROS · NASA Landsat 7","pd"],
  ["Cloud-to-ground_lightning_strike.jpg","lightning","Lightning","闪电","Thin forks split off brighter bolts.","粗亮的电光分出细小的叉。","The Modern Polymath","by/4.0"],
  ["Aerial_view_of_the_Dengie_Coastline_-_geograph.org.uk_-_2165462.jpg","dengie","Dengie coast","登吉海岸","Small bends line the bigger bends.","海岸的大弯里还有小弯。","terry joyce / Geograph","by-sa/2.0"],
  ["Casts_of_lungs,_Marco_resin,_1951_(24334363325).jpg","lung","Lung cast","肺部铸型","Wide airways split into narrower tubes.","粗气道层层分岔，变成细气道。",["Centre for Research Collections, University of Edinburgh","爱丁堡大学研究馆藏中心"],"by-sa/2.0"],
  ["Snowflake_macro_photography_1.jpg","snow","Snow crystal","雪晶","Each of the six arms sprouts smaller branches.","六条主枝上都长着小分枝。","Alexey Kljatov","by-sa/4.0"],
  ["Oak_branches_winter.JPG","oak","Winter oak","冬天的橡树","Large branches divide into twigs.","大树枝分出细细的小枝。","gunthercox","zero/1.0"],
  ["Satellite_image_of_Great_Britain_and_Northern_Ireland_in_April_2002.jpg","britain","Britain and Ireland","大不列颠岛与爱尔兰岛","Compare the west coast of Great Britain with the ruler walk.","对照尺子走过的路线，找找大不列颠岛西岸的海湾。","Jacques Descloitres · MODIS Land Rapid Response Team · NASA/GSFC","pd"]
];
const models = [
  ['similar','Compare smaller copies','对照缩小的副本'], ['grow','Grow the model fern','让模型蕨叶生长'],
  ['tree','Compare a branching tree','对照树的分枝'], ['grow','Compare branching rules','对照分枝规则'],
  ['boxes','Count boxes on a coast','给海岸数格子'], ['uses','Trace the airway model','查看气道模型'],
  ['snow','Compare the Koch snowflake','对照科赫雪花'], ['tree','Shape your own tree','调整树形'],
  ['measure','Measure the outline','测量海岸线']
];
const comparisons = [
  ['A triangle holds exact copies. Look for rough copies in the cones.', '三角形里的副本完全相似。找找花球里近似的副本。'],
  ['The four moves make a flat fern. Where does the real leaf curl?', '四条规则画出平面的蕨叶。真蕨叶在哪里卷了起来？'],
  ['Our tree only splits. Real channels can join again.', '树形模型只分叉。河道还会重新汇合。'],
  ['Every fork in the model uses one angle. Do the lightning forks match?', '模型每次分叉的角度相同。闪电也这样吗？'],
  ['Compare bends within bends. This sketch uses the Koch rule with random turns.', '对照大弯里的小弯。示意图让科赫曲线随机向两侧弯折。'],
  ['Our tree splits evenly. Look for unequal forks in the cast.', '树形模型的分枝一样长。找找铸型中长短不一的分枝。'],
  ['The ice grows arms. The Koch rule adds bumps around an edge.', '雪晶长出分枝。科赫规则沿着边缘添加凸起。'],
  ['Count the twigs at a fork. Our tree always makes two.', '数数分叉处的细枝。模型每次都长出两枝。'],
  ['The map leaves out nearby islands. Which ones can you see in the photo?', '地图只保留主岛。照片里还能找到哪些小岛？']
];
const commons = 'https://commons.wikimedia.org/wiki/File:';
const enlarge = words('Enlarge photo', '放大照片');
const photoLink = words('Open on Wikimedia Commons ↗', '在维基共享资源中打开 ↗');
const unavailable = words('Photo unavailable here.', '照片暂时无法加载。');
const galleryUI = [enlarge, photoLink, unavailable, words('Previous photo', '上一张照片'), words('Next photo', '下一张照片'), words('Close', '关闭')];
export function galleryNarration() { return [...galleryUI, ...comparisons.map(pair=>words(...pair))]; }

function local(node, label) { return localize(node, label.en, label.zh); }
function element(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}
function photoURL(data) { return 'fractals/' + data[1] + '.jpg?v=15'; }
function pageURL(data) { return commons + data[0]; }
function imageFit(img, index) { img.style.objectPosition = index === 5 ? '50% 45%' : '50% 50%'; }

export function setupGallery() {
  const gallery = $('nature-photos');
  const dialog = element('dialog', 'fr-lightbox');
  const pic = element('img');
  const sketch = element('canvas');
  const match = element('div','fr-match');
  const cue = element('p');
  match.append(sketch,cue);
  const panel = element('div', 'fr-pad');
  const title = element('h3');
  const caption = element('p');
  const failed = local(element('p','fr-note'), unavailable);
  const credit = element('small');
  const source = local(element('a'), photoLink);
  source.dataset.noread = '';
  source.target = '_blank'; source.rel = 'noopener';
  const controls = element('div', 'btnrow');
  const [prev, next, close] = galleryUI.slice(3).map(label => local(element('button','tbtn'),label));
  controls.append(prev,next,close);
  panel.append(title,caption,match,failed,controls,credit,source);
  dialog.append(pic,panel);
  document.body.append(dialog);
  sketch.width = 360; sketch.height = 270;
  sketch.setAttribute('aria-hidden','true');
  credit.setAttribute('data-noread','');
  let current = 0;
  let returnTo;
  function creditLine(host, entry) {
    const author = Array.isArray(entry[6]) ? words(...entry[6]) : words(entry[6], entry[6]);
    const name = element('span'); name.append(local(element('span'), author));
    if (entry[1] === 'lung') name.append(' · ',local(element('span'),words('Casts of lungs, Marco resin, 1951','肺部铸型，Marco 树脂，1951 年')));
    if (entry[1] === 'dengie') name.append(' · ',local(element('span'),words('Aerial view of the Dengie Coastline','登吉海岸航拍')));
    if ([2,3,5,6,7,8].includes(entries.indexOf(entry))) name.append(' · ',local(element('span'),words('Web copy','网页压缩版')));
    if (entry[7] === 'pd') {
      host.replaceChildren(name, ' · ', local(element('span'), words('Public domain','公有领域')));
      return;
    }
    const [type, version] = entry[7].split('/');
    const license = element('a');
    license.href = 'https://creativecommons.org/' + (type === 'zero' ? 'publicdomain/' : 'licenses/') + entry[7] + '/';
    license.textContent = type === 'zero' ? 'CC0 ' + version : 'CC ' + type.toUpperCase() + ' ' + version;
    license.target = '_blank'; license.rel = 'noopener';
    host.replaceChildren(name,' · ',license);
  }
  function show(i) {
    current = (i + entries.length) % entries.length;
    const entry = entries[current];
    localize(title, entry[2], entry[3]);
    localize(caption, entry[4], entry[5]);
    creditLine(credit,entry);
    source.href = pageURL(entry);
    pic.hidden = true;
    failed.hidden = true;
    drawModel(sketch, current);
    localize(cue, ...comparisons[current]);
    pic.alt = Lab.L(words(entry[2],entry[3]));
    pic.src = photoURL(entry);
  }
  pic.onload = () => { pic.hidden = false; };
  pic.onerror = () => { pic.hidden = true; failed.hidden = false; };
  prev.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => returnTo?.focus({ preventScroll: true }));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  dialog.setAttribute('aria-labelledby', 'fr-photo-title');
  title.id = 'fr-photo-title';

  entries.forEach((entry, i) => {
    const card = element('figure', 'fr-photo');
    const button = element('button');
    button.type = 'button';
    button.dataset.labelEn = enlarge.en + ' · ' + entry[2];
    button.dataset.labelZh = enlarge.zh + ' · ' + entry[3];
    button.setAttribute('aria-haspopup','dialog');
    const preview = element('canvas');
    preview.width = 320; preview.height = 240;
    preview.setAttribute('aria-hidden','true');
    drawModel(preview,i);
    const img = element('img');
    img.alt = '';
    img.loading = 'lazy'; img.decoding = 'async'; img.referrerPolicy = 'no-referrer';
    imageFit(img,i);
    img.onload = () => img.classList.add('fr-loaded');
    img.onerror = () => img.classList.remove('fr-loaded');
    img.src = photoURL(entry);
    button.append(preview,img);
    button.addEventListener('click', () => {
      returnTo = button;
      show(i);
      dialog.showModal();
      close.focus();
    });
    const cap = element('figcaption');
    const byline = element('small');
    byline.setAttribute('data-noread','');
    creditLine(byline,entry);
    const file = local(element('a'),words('Commons file','维基原图'));
    file.href = pageURL(entry); file.target = '_blank'; file.rel = 'noopener';
    byline.append(' · ',file);
    cap.append(localize(element('strong'),entry[2],entry[3]),localize(element('p'),entry[4],entry[5]),byline);
    const [target,en,zh] = models[i];
    const model = localize(element('a','fr-model-link'),en+' →',zh+' →');
    model.href = '#' + target;
    if (target === 'boxes') model.addEventListener('click', () => document.querySelector('[data-shape="coast"]').click());
    cap.insertBefore(model,byline);
    card.append(button,cap);
    gallery.append(card);
  });
  Lab.onLang(() => {
    const entry = entries[current];
    pic.alt = Lab.L(words(entry[2],entry[3]));
  });
}

function drawModel(canvas, i) {
  const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  const colors = ['#b2d895','#91d4a8','#a8dbd5','#cec8ff','#b7d4b1','#f0bfae','#daecfc','#dfbf9a'];
  const color = colors[i] || colors[4];
  background({g,w,h}, i === 3 || i === 6 ? '#34405d' : '#28544a', '#0c2029');
  if (i === 0) {
    g.fillStyle = color;
    drawSierpinski(g,w/2,h*.16,h*.83,4);
  } else if (i === 1) {
    const random = rng(13);
    let x=0, y=0;
    g.fillStyle=color;
    for (let j=0;j<9000;j++){
      let at = 100*random();
      const {coefficients:[a,b,c,d,e,f]} = fernMaps.find(map => (at-=map.chance) < 0);
      [x,y] = [a*x+b*y+e,c*x+d*y+f];
      g.fillRect(w*.49+x*h*.09,h*.95-y*h*.09,1.4,1.4);
    }
  } else if (i === 8) {
    const outline=window.IF_COAST;
    g.beginPath();
    for(let j=0;j<outline.length;j+=2) g.lineTo(w/2+(outline[j]-62)*h/1100,h/2-(outline[j+1]+19)*h/1100);
    g.fillStyle=color; g.fill();
  } else if (i === 4) {
    const random = rng(i + 93);
    const trace = koch([[w*.08,h*.21],[w*.4,h*.54],[w*.63,h*.44],[w*.91,h*.78]],4,() => random()<.5 ? 1 : -1);
    for (let n=9;n>=0;n-=3) line(g,trace.map(([x,y])=>[x,y+n]),color+(n?'33':'ee'),n?1:2);
  } else if (i === 6) {
    const points = [[w*.5,h*.11],[w*.5+h*.32,h*.66],[w*.5-h*.32,h*.66],[w*.5,h*.11]];
    path(g,koch(points,4),true);
    g.fillStyle = '#b1d5ee66'; g.fill();
    g.strokeStyle = color; g.lineWidth = 1.4; g.stroke();
  } else {
    const base = i === 2 || i === 5 ? [w*.5,h*.1] : [w*.5,h*.87];
    const branches = branchSegments(7,.42,.69,base,i===2||i===5?Math.PI/2:-Math.PI/2,h*.29);
    g.lineCap = 'round';
    for (const { a,b,level } of branches) line(g,[a,b],color,Math.max(.6,5 / level));
  }
}
