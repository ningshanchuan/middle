function stepExhibit({ rangeId, outId, viewId, jumpsId, items, stops, date, label, markup }) {
  const range = Lab.$('#' + rangeId), out = Lab.$('#' + outId);
  const view = Lab.$('#' + viewId), jumps = Lab.$('#' + jumpsId);
  let index = +range.value;

  function render(next = index) {
    index = next;
    range.value = index;
    const item = items[index];
    out.textContent = date(item);
    range.setAttribute('aria-valuetext', date(item) + ' · ' + label(item));
    const html = markup(item);
    if (html !== view.dataset.content) {
      view.innerHTML = html;
      view.dataset.content = html;
    }
    for (const button of jumps.children) {
      const active = +button.dataset.index === index;
      button.classList.toggle('on', active);
      button.setAttribute('aria-pressed', active);
    }
  }

  range.max = items.length - 1;
  range.oninput = () => render(+range.value);
  jumps.onclick = e => {
    const button = e.target.closest('[data-index]');
    if (button) render(+button.dataset.index);
  };

  Lab.onLang(() => {
    jumps.innerHTML = stops.map(i => '<button class="tbtn" type="button" data-index="' + i
      + '"><span>' + label(items[i]) + '</span><small>' + date(items[i]) + '</small></button>').join('');
    reserveSpace(view, items.map(markup));
    render();
  });
  registerViews('#' + viewId, items, markup);
  Lab.registerPool(() => items.flatMap(item => [[date(item), Lab.lang], [label(item), Lab.lang]]));
}

stepExhibit({
  rangeId:'tpRange', outId:'tpOut', viewId:'tpEvent', jumpsId:'tpJumps',
  items:TP, stops:[18610412, 18630101, 18630701, 18630704, 18640902, 18650409]
    .map(day => TP.findIndex(item => item.k === day)),
  date:item => Lab.L(item.d), label:item => Lab.L(item.t),
  markup:item => '<p class="cw-date">' + Lab.L(item.d) + '</p><h4>' + Lab.L(item.t)
    + '</h4><p>' + Lab.L(item.w) + '</p>'
});

const amendments = [
  {
    number: 13, year: 1865, name: o('Freedom', '自由'),
    rule: o('The 13th Amendment abolished slavery nationwide, except as punishment for a crime.', '第十三条修正案在全国废除奴隶制，但保留了对犯罪的惩罚这一例外。'),
    example: o('Take a Kentucky family that was enslaved during the war. The wartime proclamation had exempted Kentucky. When the states ratified the amendment in December 1865, the family became legally free.', '以肯塔基州一个在战争期间受奴役的家庭为例。战时宣言不适用于肯塔基州。1865年12月各州批准修正案后，这家人在法律上获得自由。')
  },
  {
    number: 14, year: 1868, name: o('Citizenship', '公民身份'),
    rule: o('The 14th Amendment defined citizenship for people born or naturalized in the U.S. and subject to U.S. jurisdiction. It required states to give everyone equal protection of the law.', '第十四条修正案规定，在美国出生或依法入籍并受其管辖的人是美国公民。各州必须给予所有人平等的法律保护。'),
    example: o('The family’s U.S.-born child was a citizen. The state had to protect the child under the same laws that protected others.', '这家人在美国出生的孩子是美国公民。州政府必须用同样的法律保护这个孩子和其他人。')
  },
  {
    number: 15, year: 1870, name: o('Voting', '选举权'),
    rule: o('The 15th Amendment barred denying the vote because of race, color or former enslavement. In 1920, the 19th Amendment barred denying it because of sex.', '第十五条修正案禁止以种族、肤色或曾受奴役为由剥夺选举权。1920年，第十九条修正案禁止以性别为由剥夺选举权。'),
    example: o('The state could no longer use past enslavement to deny a man in the family the vote. Women in his family still faced voting restrictions.', '这个家庭中的男子不能因为曾受奴役而被依法剥夺选举权。家中的女性仍面临投票限制。')
  }
];

stepExhibit({
  rangeId:'amdRange', outId:'amdOut', viewId:'amdDetail', jumpsId:'amdJumps',
  items:amendments, stops:[0, 1, 2],
  date:item => String(item.year) + (Lab.lang === 'zh' ? '年' : ''),
  label:item => item.number + ' · ' + Lab.L(item.name),
  markup:item => '<h4>' + Lab.L(o(item.number + 'th Amendment', '第' + item.number + '条修正案')) + '</h4>'
    + '<p>' + Lab.L(item.rule) + '</p><p class="cw-example">' + Lab.L(item.example) + '</p>'
});

const resources = [
  { title:o('Population', '人口'), unit:o('million people', '百万人'), values:[22.3, 9.1] },
  { title:o('Railroads', '铁路里程'), unit:o('miles', '英里'), values:[22000, 9000] },
  { title:o('Manufacturing', '制造业'), unit:o('establishments', '家企业'), values:[110000, 18000] },
  { title:o('Pig iron', '生铁'), unit:o('relative output', '相对产量'), values:[20, 1] },
  { title:o('Cotton', '棉花'), unit:o('bales', '包'), values:[43000, 5344000] }
];

let chartScale = 'largest';
const sides = [o('Union', '联邦'), o('Confederacy', '南部同盟')];
const bars = Lab.$('#resRows');
const number = value => new Intl.NumberFormat(Lab.lang === 'zh' ? 'zh-CN' : 'en-US').format(value);
const fraction = value => new Intl.NumberFormat(Lab.lang === 'zh' ? 'zh-CN' : 'en-US', {
  style:'percent', maximumFractionDigits:1
}).format(value);

function updateBars() {
  [...bars.children].forEach((row, i) => {
    const { values } = resources[i];
    const total = values[0] + values[1], shares = chartScale === 'total';
    const max = shares ? total : Math.max(...values);
    row.querySelectorAll('.cw-bar').forEach((bar, j) => {
      bar.style.setProperty('--size', values[j] * 100 / max + '%');
      bar.querySelector('strong').textContent = shares ? fraction(values[j] / total) : number(values[j]);
    });
  });
  Lab.$$('[data-scale]').forEach(button => {
    const active = button.dataset.scale === chartScale;
    button.classList.toggle('on', active);
    button.setAttribute('aria-pressed', active);
  });
}

Lab.$$('[data-scale]').forEach(button => button.onclick = () => {
  chartScale = button.dataset.scale;
  updateBars();
});

Lab.onLang(() => {
  bars.innerHTML = resources.map(resource => '<div class="cw-bar-group"><h4>' + Lab.L(resource.title)
    + ' <small>' + Lab.L(resource.unit) + '</small></h4>'
    + sides.map(side => '<p class="cw-bar"><span>' + Lab.L(side)
      + '</span><span class="cw-track" aria-hidden="true"><i></i></span><strong></strong></p>').join('')
    + '</div>').join('');
  updateBars();
});

Lab.registerPool(() => resources.flatMap(resource => {
  const total = resource.values[0] + resource.values[1];
  return [[Lab.L(resource.title) + ' ' + Lab.L(resource.unit), Lab.lang], ...sides.flatMap((side, i) => {
    const value = resource.values[i];
    return [[Lab.L(side) + ' ' + number(value), Lab.lang], [Lab.L(side) + ' ' + fraction(value / total), Lab.lang]];
  })];
}));

Lab.$('#speakGA').onclick = () => {
  const excerpt = Lab.$('.speech blockquote').cloneNode(true);
  excerpt.querySelectorAll('rt,rp,.py').forEach(node => node.remove());
  Lab.speak(excerpt.textContent);
};

Lab.onLang(() => {
  Lab.$$('[data-aria-zh]').forEach(el => {
    el.dataset.ariaEn ??= el.getAttribute('aria-label');
    el.setAttribute('aria-label', Lab.lang === 'zh' ? el.dataset.ariaZh : el.dataset.ariaEn);
  });
});

Lab.quiz(Lab.$('#quiz'), QUIZ, { count:12 });
const sort = Lab.$('#sort');
Lab.sort(sort, SORT);

function labelSortControls() {
  sort.querySelectorAll('.pool .chip').forEach(chip => {
    chip.tabIndex = 0;
    chip.setAttribute('role', 'button');
    chip.setAttribute('aria-pressed', chip.classList.contains('sel'));
  });
  sort.querySelectorAll('.bin').forEach(bin => {
    bin.tabIndex = 0;
    bin.setAttribute('role', 'button');
    const title = SORT.bins.find(item => item.id === bin.dataset.bin);
    bin.setAttribute('aria-label', Lab.L(title));
  });
  sort.querySelectorAll('.bin .chip[role="button"]').forEach(chip => {
    chip.removeAttribute('role');
    chip.removeAttribute('tabindex');
    chip.removeAttribute('aria-pressed');
  });
  sort.querySelector('.result')?.setAttribute('aria-live', 'polite');
}
sort.addEventListener('click', labelSortControls);
sort.addEventListener('drop', labelSortControls);
sort.addEventListener('keydown', event => {
  const target = event.target.closest('.pool .chip, .bin');
  if (!target || !['Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  const fromPool = target.matches('.pool .chip');
  target.click();
  if (fromPool && target.classList.contains('sel')) sort.querySelector('.bin')?.focus();
  if (!fromPool) {
    const next = sort.querySelector('.pool .chip.badc') || sort.querySelector('.pool .chip') || sort.querySelector('.sreset');
    next?.focus();
  }
});
Lab.onLang(labelSortControls);

LabPhotos.render('#gallery', PHOTOS, {
  title:o('The Civil War in photographs and documents', '从照片和文件看南北战争'),
  sub:o('Click a photograph to enlarge it, or choose a video to watch.', '点按照片可放大，也可以选择一段视频观看。')
});
const gallery = Lab.$('#gallery');
function prepareGallery() {
  gallery.querySelectorAll('.lp-card').forEach(card => {
    const old = card.querySelector('.lp-cap > b');
    if (old) {
      const caption = document.createElement('p');
      caption.className = 'cw-media-caption';
      caption.append(...old.childNodes);
      old.replaceWith(caption);
    }
    const trigger = card.querySelector('.lp-imgwrap');
    if (!trigger.hasAttribute('role')) {
      trigger.tabIndex = 0;
      trigger.setAttribute('role', 'button');
      trigger.setAttribute('aria-label', card.querySelector('.cw-media-caption').textContent);
    }
  });
  gallery.querySelectorAll('.lp-credit:not([data-noread])').forEach(credit => credit.setAttribute('data-noread', ''));
}
gallery.addEventListener('keydown', e => {
  if (!e.target.matches('.lp-imgwrap') || !['Enter', ' '].includes(e.key)) return;
  e.preventDefault();
  e.target.click();
});
new MutationObserver(prepareGallery).observe(gallery, { childList:true, subtree:true });
prepareGallery();

const atlas = Lab.$('.cw-atlas');
const placePick = Lab.$('#placePick');
const openPlace = Lab.$('#openPlace');
window.LabGaz?.ready.then(() => {
  const ids = atlas.querySelector('.lab-atlas').dataset.places.split(',');
  const places = ids.map(id => LabGaz.P[id]).filter(Boolean);
  Lab.onLang(() => {
    const selected = placePick.value;
    placePick.replaceChildren(...places.map(place => new Option(Lab.L(place), place.id)));
    if (selected) placePick.value = selected;
  });
  openPlace.onclick = event => {
    event.stopPropagation();
    LabGaz.open(placePick.value, openPlace);
  };
  placePick.closest('.cw-place-picker').hidden = false;
  Lab.registerPool(() => places.map(place => [LabGaz.sayOf(place, Lab.lang), Lab.lang]));
});
const atlasObserver = new MutationObserver(() => {
  const canvas = atlas.querySelector('canvas');
  if (!canvas) return;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-labelledby', 'atlasCaption');
  const practice = Lab.$('#atlasPractice');
  practice.disabled = false;
  practice.onclick = () => {
    atlas.querySelector('[data-m="quiz"]')?.click();
    Lab.$('#lesson-map').scrollIntoView({ block:'start' });
    atlas.querySelector('[data-m="explore"]')?.focus({ preventScroll:true });
  };
  atlasObserver.disconnect();
});
atlasObserver.observe(atlas, { childList:true, subtree:true });

function markPopupCredits(node) {
  if (node.nodeType !== 1) return;
  const credits = '.pl-cr, .lp-credit, .lp-view .cap > small:first-of-type';
  if (node.matches(credits)) node.setAttribute('data-noread', '');
  node.querySelectorAll(credits).forEach(credit => credit.setAttribute('data-noread', ''));
}
new MutationObserver(records => {
  records.forEach(record => record.addedNodes.forEach(markPopupCredits));
}).observe(document.body, { childList:true, subtree:true });

Lab.onLang(() => LabPinyin.refresh());

Lab.registerPool(() => [
  ...PHOTOS.map(photo => [Lab.L(photo), Lab.lang]),
  ...SORT.items.map(item => [Lab.L(item), Lab.lang]),
  ...Lab.$$('[data-nav]').map(section => [Lab.lang === 'zh' ? section.dataset.navZh : section.dataset.nav, Lab.lang]),
  ...Lab.$$('main details').filter(el => !el.closest('[data-noread]')).flatMap(el => {
    const summary = el.querySelector('summary').cloneNode(true);
    summary.querySelectorAll('rt,rp').forEach(node => node.remove());
    const rows = [[summary.textContent.trim(), Lab.lang]];
    for (const para of el.querySelectorAll('p:not(.cn p), td, th')) {
      const units = Lab.readUnits(para);
      if (units) rows.push(...units.parts.map(part => [part, units.lang]));
    }
    return rows;
  })
]);
