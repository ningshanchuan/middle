import { $, background, localize, path, rng, words } from './core.js';
import { branchSegments, drawSierpinski, koch, line } from './geometry.js';

const entries = [
  ["4/4f/Fractal_Broccoli.jpg",0,"Romanesco","罗马花椰菜","Little cones grow on bigger cones.","大花球上长着小花球。","Jon Sullivan","pd"],
  ["6/6e/Closeup_of_very_large_fern_frond.jpg",0,"Fern frond","蕨叶","Small leaflets branch off larger stalks.","大叶轴上分出一片片小叶。",["Phyzome (United States Botanic Garden)","Phyzome（美国国家植物园）"],"by-sa/3.0"],
  ["f/fb/Lena_River_Delta_-_Landsat_2000.jpg",960,"Lena River Delta","勒拿河三角洲","The satellite picture uses false color to make details stand out. Siberia’s Lena River splits into hundreds of channels.","卫星图用假彩色突出细节。西伯利亚的勒拿河分成了数百条水道。","NASA/USGS Landsat 7","pd"],
  ["c/c0/Cloud-to-ground_lightning_strike.jpg",960,"Lightning","闪电","Thin forks split off brighter bolts.","粗亮的电光分出细小的叉。","The Modern Polymath","by/4.0"],
  ["9/9d/Aerial_view_of_the_Dengie_Coastline_-_geograph.org.uk_-_2165462.jpg",0,"Dengie coast","登吉海岸","Small bends line the bigger bends.","海岸的大弯里还有小弯。","terry joyce","by-sa/2.0"],
  ["c/cf/Lungs_cast_preparation.jpg",500,"Human lung cast","人体肺部铸型","Wide airways split into narrower tubes.","粗气道层层分岔，变成细气道。","Tiia Monto","by-sa/3.0"],
  ["d/d7/Snowflake_macro_photography_1.jpg",960,"Snow crystal","雪晶","Each of the six arms sprouts smaller branches.","六条主枝上都长着小分枝。","Alexey Kljatov","by-sa/4.0"],
  ["1/1b/Oak_branches_winter.JPG",960,"Winter oak","冬天的橡树","Large branches divide into twigs.","大树枝分出细细的小枝。","gunthercox","zero/1.0"]
];
const cdn = 'https://upload.wikimedia.org/wikipedia/commons/';
const thumbnails = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/';
const commons = 'https://commons.wikimedia.org/wiki/File:';
const enlarge = words('Enlarge photo', '放大照片');
const photoLink = words('Open on Wikimedia Commons ↗', '在维基共享资源中打开 ↗');
const unavailable = words('Photo unavailable here.', '照片暂时无法加载。');
const galleryUI = [enlarge, photoLink, unavailable, words('Previous photo', '上一张照片'), words('Next photo', '下一张照片'), words('Close', '关闭')];
export function galleryNarration() { return galleryUI; }

function local(node, label) { return localize(node, label.en, label.zh); }
function element(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}
function photoURL(data, full = false) {
  const [file, size] = data;
  return !size || full ? cdn + file :
    thumbnails + file + '/' + size + 'px-' + file.split('/').at(-1);
}
function pageURL(data) { return commons + data[0].split('/').at(-1); }
function imageFit(img, index) { img.style.objectPosition = index === 5 ? '50% 45%' : '50% 50%'; }

export function setupGallery() {
  const gallery = $('nature-photos');
  const dialog = element('dialog', 'fr-lightbox');
  const pic = element('img');
  const standIn = element('canvas');
  const panel = element('div', 'fr-pad');
  const title = element('h3');
  const caption = element('p');
  const failed = local(element('p','fr-note'), unavailable);
  const credit = element('small');
  const source = local(element('a'), photoLink);
  source.target = '_blank'; source.rel = 'noopener';
  const controls = element('div', 'btnrow');
  const [prev, next, close] = galleryUI.slice(3).map(label => local(element('button','tbtn'),label));
  controls.append(prev,next,close);
  panel.append(title,caption,failed,credit,source,controls);
  dialog.append(pic,standIn,panel);
  document.body.append(dialog);
  standIn.width = 540; standIn.height = 385;
  standIn.setAttribute('aria-hidden','true');
  credit.setAttribute('data-noread','');
  let current = 0;
  let returnTo;
  function creditLine(host, entry) {
    const author = Array.isArray(entry[6]) ? words(...entry[6]) : words(entry[6], entry[6]);
    const name = local(element('span'), author);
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
    substitute(standIn, current);
    standIn.hidden = false;
    pic.alt = Lab.L(words(entry[2],entry[3]));
    pic.src = photoURL(entry, true);
  }
  pic.onload = () => { pic.hidden = false; standIn.hidden = true; };
  pic.onerror = () => { pic.hidden = true; standIn.hidden = false; failed.hidden = false; };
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
    substitute(preview,i);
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
    card.append(button,cap);
    gallery.append(card);
  });
  Lab.onLang(() => {
    const entry = entries[current];
    pic.alt = Lab.L(words(entry[2],entry[3]));
  });
}

function substitute(canvas, i) {
  const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  const colors = ['#b2d895','#91d4a8','#a8dbd5','#cec8ff','#b7d4b1','#f0bfae','#daecfc','#dfbf9a'];
  const color = colors[i];
  background({g,w,h}, i === 3 || i === 6 ? '#34405d' : '#28544a', '#0c2029');
  if (i === 0) {
    g.fillStyle = color;
    drawSierpinski(g,w/2,h*.16,h*.83,4);
  } else if (i === 4 || i === 3) {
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
    const branches = branchSegments(7,i===1?.68:.42,.69,base,i===2||i===5?Math.PI/2:-Math.PI/2,h*.29);
    g.lineCap = 'round';
    for (const { a,b,level } of branches) line(g,[a,b],color,Math.max(.6,5 / level));
  }
}
