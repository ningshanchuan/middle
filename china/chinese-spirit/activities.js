/* Original, schematic drawings. No measurements or reconstructions of the 1964 field. */
(() => {
  'use strict';
  const fixed = [];
  const B = (en, zh) => { const value = { en, zh }; fixed.push(value); return value; };
  const L = value => Lab.L(value);
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = (tag, value, attrs = '') => `<${tag} ${attrs} data-en="${esc(value.en)}" data-zh="${esc(value.zh)}">${esc(L(value))}</${tag}>`;
  const P = (en, zh, attrs = '') => T('p', B(en, zh), attrs);
  const button = (id, value, attrs = '') => T('button', value, `id="${id}" type="button" class="btn ghost" ${attrs}`);
  const $ = id => document.getElementById(id);
  const sources = {
    yuan: 'https://www.thepaper.cn/newsDetail_forward_12803619',
    academy: 'https://en.cae.cn/cae/html/main/col2263/2024-06/13/20240613143042904609886_1.html',
    irri: 'https://ricetoday.irri.org/a-hybrid-history/',
    anatomy: 'https://labs.plb.ucdavis.edu/rost/rice/Reproduction/flower/flower.html',
    growth: 'https://www.lsuagcenter.com/MCMS/RelatedFiles/%7BF7E930BF-346A-45DA-A989-37FE3D0B0F11%7D/6---Chapter-4-Rice-Growth.pdf',
    genetics: 'https://bio.libretexts.org/Bookshelves/Agriculture_and_Horticulture/Crop_Genetics_%28Suza_and_Lamkey%29/01%3A_Chapters/1.07%3A_Inbreeding_and_Heterosis',
    photo: 'https://commons.wikimedia.org/wiki/File:Red_Flag_Canal_(10196876324).jpg',
    history: 'https://www.forestry.gov.cn/c/www/xxyd/8958.jhtml',
    museum: 'https://www.qingdaomuseum.cn/news/detail/7756'
  };
  const link = (url, en, zh) => T('a', B(en, zh), `href="${esc(url)}"`);
  const rice = $('rice-search');
  const detective = $('source-detective');
  const ui = {
    pause: B('Pause motion', '暂停动画'), play: B('Play motion', '播放动画'),
    reduced: B('Motion off: reduced motion', '已按偏好关闭动画'),
    reset: B('Start again', '重新开始'), show: B('Show me the plant', '帮我找到它'),
    previous: B('Previous ear', '上一穗'), next: B('Next ear', '下一穗'),
    field: B('Rice field. Arrow keys move the magnifier between ears.', '稻田。用方向键把放大镜移到不同稻穗上。'),
    normal: B('Plump yellow anthers release pollen. This is an ordinary flower.', '饱满的黄色花药正在散粉。这是普通稻花。'),
    special: B('Found it. These thin, pale anthers release no usable pollen.', '找到了。细瘦、苍白的花药没有散出可用花粉。'),
    found: B('The seed-making part still works. Bring pollen from another plant below.', '它结籽的部分仍然正常。把下方另一株的花粉送来。'),
    ordinaryTarget: B('Ordinary flower', '普通稻花'), specialTarget: B('Male-sterile flower', '雄性不育稻花'),
    donorB: B('Donor B: a promising pairing', '父本B：有优势的组合'), donorC: B('Donor C: a pairing without extra growth', '父本C：长势未提高的组合'),
    carry: B('Pick up donor pollen', '取另一株的花粉'), carrying: B('Pollen picked up. Select the receiving flower.', '已取花粉。点接收花粉的稻花。'),
    receive: B('Place pollen here', '把花粉送到这里'), own: B('Try its own pollen', '试用自身花粉'),
    noSeeds: B('No seeds formed. This plant has no usable pollen of its own. Try donor pollen.', '没有结籽。这株没有可用的自身花粉。试试另一株的花粉。'),
    selfSeeds: B('Seeds formed from its own pollen. These are self-pollinated seeds, with no second parent.', '自身花粉让它结了籽。这是自花授粉，没有引入另一亲本。'),
    crossSeeds: B('Donor pollen reached the stigma. Fertilization lets seeds develop inside the flower.', '另一株的花粉落在柱头上。受精后，花内逐渐形成种子。'),
    ready: B('Try its own pollen, or carry pollen from the other plant.', '试试自身花粉，或把另一株的花粉送过来。'),
    pickFirst: B('Pick up donor pollen first. Then place it on this flower.', '先取另一株的花粉，再送到这朵花上。'),
    close: B('Close the hulls', '让内外稃闭合'), fill: B('Watch grains fill', '看谷粒灌浆'),
    closed: B('The hulls close around the flower. After fertilization, grain can develop inside.', '内外稃在花外闭合。受精后，谷粒才能在里面发育。'),
    filling: B('Grains swell on the seed plant’s panicle. Time is shortened here to show the change.', '种子亲本的稻穗上，谷粒逐渐饱满。这里缩短了时间，便于观察。'),
    landed: B('Pollen lands on the two feathery stigmas. Next, close the hulls.', '花粉落在两个羽毛状柱头上。接着让内外稃闭合。'),
    selfLanded: B('Its own pollen reaches the stigmas. Next, close the hulls.', '自身花粉落到柱头上。接着让内外稃闭合。'),
    recipient: B('Seed plant', '种子亲本'), donorLabel: B('Pollen donor', '花粉亲本'),
    sow: B('Plant the seeds', '播下种子'), grow: B('Grow the seedlings', '让幼苗长大'),
    seedling: B('The seeds have sprouted. Grow them to compare the plants.', '种子发芽了。让幼苗长大，再比较长势。'),
    vigor: B('In this example, the hybrid grows more roots and leaves than the parent comparison.', '这个示例中，杂交后代比亲本对照长出了更多根叶。'),
    noVigor: B('This cross made seeds, but its offspring show no extra growth in this example.', '这个组合结了籽，但示例中的后代长势没有提高。'),
    selfGrowth: B('These self-pollinated offspring resemble the parent comparison in this simplified example.', '这个简化示例中，自花授粉的后代与亲本对照长势相近。'),
    parent: B('Parent comparison', '亲本对照'), offspring: B('Offspring', '后代'),
    listen: B('Read this explanation', '朗读这段解释'),
    inspected: B('Choose a claim card to connect this detail.', '点一张结论卡，把这个细节连过去。')
  };

  rice.innerHTML = `<div class="sec-head">${T('h2', B('Find the odd rice plant', '寻找特别的水稻'), 'id="f02-rice-title"')}
    ${P('Move the magnifier over flowering ears. Look for thin, pale anthers that release no pollen.', '把放大镜移到开花的稻穗上。找找细瘦、苍白、不散粉的花药。')}</div>
    <div class="card f02-shell">
      <div class="f02-rice-layout">
        <div class="f02-field"><svg id="f02-field" viewBox="0 0 900 550" preserveAspectRatio="xMidYMid meet" tabindex="0" role="group" aria-describedby="f02-field-help f02-ear-detail"></svg></div>
        <div class="f02-lens-panel">${T('h3', B('Inside the magnifier', '放大镜里'))}
          <svg class="f02-flower" id="f02-flower" viewBox="0 0 260 240" aria-hidden="true"></svg>
          <p id="f02-ear-detail" role="status"></p>
        </div>
      </div>
      <div class="f02-controls">${button('f02-prev', ui.previous)}${button('f02-next', ui.next)}${button('f02-show', ui.show)}${button('f02-rice-motion', ui.pause)}${button('f02-rice-reset', ui.reset)}</div>
      <p class="f02-live" id="f02-ear-number" data-read-live></p>
      ${P('Drag the glass, tap an ear, or focus the field and use arrow keys. Buttons also reach every ear.', '拖动镜片或点稻穗；也可聚焦稻田，用方向键移动。按钮也能到达每一穗。', 'id="f02-field-help" class="f02-note"')}
      ${P('Original drawing: 15 plants, one ear each. The real search examined far more ears. This is no measurement.', '原创示意图：15株，每株画一穗。真实搜寻检查的稻穗远多于此。图中数量不能用于测量。', 'class="f02-note"')}
      ${P('Count six hanging anthers and two feathery stigmas in the open floret. Two green hulls surround them.', '张开的稻花里有六枚下垂的花药和两个羽毛状柱头，外面围着两片绿色的内外稃。', 'class="f02-note"')}
      <div id="f02-cross" class="f02-cross" hidden>
        ${T('h3', B('Bring pollen to the flower', '把花粉送给稻花'))}
        ${T('p', ui.found)}
        <div class="f02-controls" role="group" aria-label="Receiving flower" id="f02-target-controls">
          ${button('f02-sterile', ui.specialTarget, 'aria-pressed="true"')}${button('f02-ordinary', ui.ordinaryTarget, 'aria-pressed="false"')}
        </div>
        ${T('label', B('Choose a pollen donor', '选择提供花粉的父本'), 'for="f02-donor"')}
        <select id="f02-donor" class="btn ghost">${T('option', ui.donorB, 'value="B"')}${T('option', ui.donorC, 'value="C"')}</select>
        <div class="f02-cross-stage" id="f02-transfer-stage">
          <button type="button" class="f02-transfer" id="f02-pollen" draggable="true" aria-pressed="false"><svg id="f02-donor-flower" viewBox="0 0 260 240" aria-hidden="true"></svg>${T('span', ui.donorLabel, 'class="f02-card-label"')}${T('span', ui.carry)}</button>
          <svg id="f02-pollen-flight" viewBox="0 0 600 220" preserveAspectRatio="none" aria-hidden="true"></svg>
          <button type="button" class="f02-transfer" id="f02-receive"><svg id="f02-receiver-flower" viewBox="0 0 260 240" aria-hidden="true"></svg>${T('span', ui.recipient, 'class="f02-card-label"')}${T('span', ui.receive)}</button>
        </div>
        ${P('Pick up pollen, then tap the seed plant. You can also drag between the flowers. Each button advances one stage.', '先取花粉，再点种子亲本。也可在两朵花之间拖动。点下方按钮，逐步观察变化。', 'class="f02-note"')}
        <div class="f02-seeds" id="f02-seeds" hidden><svg id="f02-seed-ear" viewBox="0 0 420 260" aria-hidden="true"></svg>${T('p', B('Grain develops on the seed plant', '谷粒在种子亲本上发育'))}</div>
        <p id="f02-seed-count" class="f02-live" data-read-live aria-live="polite"></p>
        <div class="f02-controls">${button('f02-own', ui.own)}${button('f02-advance', ui.close, 'hidden')}${button('f02-grow', ui.sow, 'hidden')}${button('f02-cross-reset', ui.reset)}</div>
        <p id="f02-cross-status" class="f02-status" role="status"></p>
        ${button('f02-cross-listen', ui.listen)}
        <div id="f02-growth-view" hidden>
          <div class="f02-growth-pair"><figure><svg id="f02-parent-growing" viewBox="0 0 240 290" aria-hidden="true"></svg>${T('figcaption', ui.parent)}</figure><figure><svg id="f02-child-growing" viewBox="0 0 240 290" aria-hidden="true"></svg>${T('figcaption', ui.offspring)}</figure></div>
        </div>
        ${P('The highlighted grains and plant sizes are teaching symbols, not measured seed counts or yields.', '图中突出的谷粒和植株大小都是教学符号，不是实测结籽数或产量。', 'class="f02-note"')}
      </div>
      <div class="f02-explain f02-rice-explain">
        <section>${T('h3', B('What an anther does', '花药有什么用'))}
        ${P('Anthers hold pollen. Count six in the open rice flower; each hangs on a thin filament. The two feathery stigmas receive pollen. Two green hulls, the lemma and palea, protect the flower.', '花药装着花粉。张开的稻花有六枚花药，各由一根细花丝悬着。两个羽毛状柱头接收花粉。外稃和内稃像两片绿色小船，保护花内的部分。')}</section>
        <section>${T('h3', B('Why ordinary rice is hard to cross', '普通水稻为什么难杂交'))}
        ${P('Rice usually uses its own pollen to fertilize its eggs. This is self-pollination. Its pollen-making and seed-making parts sit close together. Its own pollen may arrive before a breeder adds another plant’s pollen. Removing every tiny anther takes work.', '水稻通常用自身花粉让卵细胞受精，这叫自花授粉。产生花粉和结籽的部分挨得很近。育种人员送来外来花粉前，自身花粉可能已先授粉。逐朵去掉小花药很费工。')}</section>
        <section>${T('h3', B('Why this plant helps', '这种水稻为什么有用'))}
        ${P('A male-sterile plant has no usable pollen. Another plant’s pollen can still fertilize its eggs. Seeds inherit gene versions from both parents. Genes carry growth instructions. Some versions work well together, helping roots and leaves grow. A working version can sometimes cover a weaker version’s effects. These and other gene interactions may contribute to hybrid vigor: better growth in some crosses.', '雄性不育株没有可用花粉。另一株的花粉仍能让它的卵细胞受精。种子从双亲获得不同版本的基因。基因携带生长信息，有些版本配合得好，有利于根叶生长。有时，正常版本能弥补较弱版本的影响。这是一种可能原因，其他基因相互作用也可能参与。有些杂交组合因此长势更好，称为杂种优势。')}</section>
        <section>${T('h3', B('What a cross can promise', '杂交能带来什么'))}
        ${P('Crossing does not guarantee improvement. Breeders compare plants in field trials under the same conditions. A grain crop also needs a donor that restores offspring pollen fertility; that requires further breeding. Donors B and C illustrate possible outcomes, not Yuan’s original crosses.', '杂交不保证长势提高。育种人员要在相同条件下做田间比较。要让后代正常产粮，还需选用能恢复后代花粉育性的父本。这需要继续育种。B、C两个父本演示可能的结果，没有复原袁隆平当年的组合。')}</section>
      </div>
      <div class="f02-search-story">${T('h3', B('The real search', '真实的搜寻'))}
      ${P('In 1964, Yuan Longping searched near Anjiang Agricultural School in Hunan. His recollection describes over 140,000 ears checked before the first male-sterile plant. Imagine spending ten seconds on each ear: 140,000 × 10 = 1,400,000 seconds. That is 388 hours, 53 minutes, 20 seconds—over 16 days without a break. The real count was higher. This imagined pace is not his recorded working time.', '1964年，袁隆平在湖南安江农校一带寻找不育株。据他的口述，检查14万多个稻穗，才找到第一株。假设每穗只看10秒：140,000×10＝1,400,000秒，即388小时53分20秒，连续不停也超过16天。实际穗数还更多。这是假设的速度，不是他的实际工时。')}
      ${P('His wife Deng Ze joined the search in 1965. Across 1964–1965, he recalls several hundred thousand ears and six male-sterile plants. These are different totals: one first find, then six across two years. The two-year ear count is approximate.', '1965年，妻子邓则也参与寻找。据同一口述，1964—1965年共检查几十万个稻穗，找到6株雄性不育株。两组数字范围不同：先找到1株，两年共找到6株。两年的稻穗总数只是约数。')}
      ${P('Pale anthers alone cannot prove sterility. Ordinary anthers also turn pale after shedding pollen. Yuan describes repeated checks, microscope work, pollen staining, and seed-setting tests. Our drawing shows a flowering-time clue; real identification needs those further checks.', '仅凭苍白花药不能证明不育。普通花药散粉后也会变白。袁隆平还记述了反复检查、镜检、花粉染色和结实试验。图中只画开花时的线索，实际鉴定还要进一步检验。')}</div>
      <ul class="f02-source-list">
        <li>${link(sources.yuan, 'Yuan’s recollection, published by The Paper (2021)', '澎湃新闻所载袁隆平口述（2021）')}${P('Supports the two years, Deng Ze’s participation, both search totals, anther clues, and follow-up tests.', '支持搜寻年份、邓则参与、两组数量、花药特征与后续检验。')}</li>
        <li>${link(sources.academy, 'Chinese Academy of Engineering: Wang Haohao, China Science Daily (2024)', '中国工程院所载王昊昊《中国科学报》文章（2024）')}${P('Also reports over 140,000 ears before the first find in 1964. It gives no two-year total here.', '也记载1964年检查14万多个稻穗才找到第一株；此处未给出两年总数。')}</li>
        <li>${link(sources.irri, 'IRRI, Rice Today: A hybrid history (2007)', '国际水稻研究所《今日水稻》：杂交稻历史（2007）')}${P('Explains self-pollination, male sterility, hybrid vigor, and the need to restore offspring fertility.', '解释自花授粉、雄性不育、杂种优势及恢复后代育性的需要。')}</li>
        <li>${link(sources.genetics, 'Iowa State University, Crop Genetics: Inbreeding and Heterosis', 'Suza与Lamkey《作物遗传学》：近交与杂种优势')}${P('Explains masking of harmful gene versions as one possible mechanism. Other gene interactions also matter.', '说明弥补有害基因版本影响是可能机制之一，也讨论其他基因相互作用。')}</li>
        <li>${link(sources.anatomy, 'UC Davis: Rice flower anatomy', '加州大学戴维斯分校：稻花结构')}${P('Six stamens, anthers on thin filaments, and the enclosing lemma and palea.', '六枚雄蕊、细花丝上的花药，以及包围花内部分的内外稃。')}</li>
        <li>${link(sources.growth, 'LSU AgCenter: Rice Growth and Development, pp. 42–51', '路易斯安那州立大学农业中心：水稻生长发育，第42—51页')}${P('Successive leaves, basal tillers, branched panicles, two feathery stigmas, flowering, and grain filling.', '依次抽生的叶片、基部分蘖、分枝的圆锥花序、两个羽毛状柱头、开花及灌浆。')}</li>
      </ul>
    </div>`;

  // Original vector drawings: basal tillers, narrow blades, one branched panicle per clump.
  const specialIndex = 8;
  const feather = (x, y, direction) => `<g class="f02-stigma" transform="translate(${x} ${y}) rotate(${direction * 39})"><path d="M0 0V-45${Array.from({length:8}, (_, i) => `M0 ${-5-i*5}l-8 -8M0 ${-5-i*5}l8 -8`).join('')}" fill="none" stroke="#a65e83" stroke-width="1.7" stroke-linecap="round"/></g>`;
  const flowerArt = (pale, closed = false, face = 1) => `<g class="${closed ? 'f02-hulls-closed' : ''}"><g transform="${face === -1 ? 'translate(260 0) scale(-1 1)' : ''}">
    <path d="M130 240Q124 210 130 188" fill="none" stroke="#618345" stroke-width="4"/>
    <g class="f02-floral-organs"><ellipse cx="130" cy="181" rx="8" ry="12" fill="#c3d69a" stroke="#547d45"/>
    <path d="M130 179L128 144M130 179L132 144" fill="none" stroke="#a65e83" stroke-width="1.7"/>
    ${feather(128, 144, -.64)}${feather(132, 144, .64)}
    ${[[46,116],[64,145],[89,172],[173,174],[202,147],[222,118]].map(([x,y],i)=>`<g class="f02-anther"><path d="M${128+i%2*4} 179Q${x} ${y-66} ${x} ${y-12}" fill="none" stroke="#c4c18f" stroke-width="1.4"/><rect x="${x-(pale ? 2 : 4)}" y="${y-12}" width="${pale ? 4 : 8}" height="24" rx="${pale ? 1.8 : 3.8}" fill="${pale ? '#e4dfc5' : '#efc347'}" stroke="${pale ? '#777961' : '#9a6c21'}" stroke-width="1.2"/><path d="M${x} ${y-9}v18" stroke="${pale ? '#b1ad97' : '#c08c27'}" stroke-width=".8"/></g>`).join('')}</g>
    <g class="f02-hull-left"><path d="M130 200C99 167 50 75 65 30C94 59 123 141 130 200Z" fill="#83b25d" stroke="#426d3d" stroke-width="2"/><path d="M128 192C103 158 66 66 65 34Q97 89 128 192Z" fill="#c0d68b"/><path d="M123 184Q86 105 69 52M119 182Q78 108 65 61" fill="none" stroke="#71964f" stroke-width=".8"/></g>
    <g class="f02-hull-right"><path d="M130 200C136 143 164 65 189 45C197 91 166 170 130 200Z" fill="#b2cc7c" stroke="#527b45" stroke-width="2"/><path d="M134 191Q176 115 188 49Q176 140 134 191Z" fill="#dde5a9"/><path d="M138 184Q177 110 187 61" fill="none" stroke="#8cac60" stroke-width=".8"/></g>
    ${pale || closed ? '' : '<g class="f02-shed" fill="#bf8a25"><circle cx="36" cy="137" r="1.5"/><circle cx="51" cy="164" r="1.4"/><circle cx="190" cy="169" r="1.4"/><circle cx="232" cy="135" r="1.5"/></g>'}
    <path d="M130 202l-9 -14 10 5 10-5Z" fill="#709553"/>
  </g></g>`;
  // Spikelets stay green at flowering. The pale, slender anthers are the only odd-ear clue.
  function panicle(pale = false, filled = false) {
    return `<g class="f02-panicle" fill="none" stroke="#799047" stroke-width="1.2"><path d="M0 0Q20 -31 40 -17Q59 -3 62 37"/>${Array.from({length:7},(_,i)=>{
      const x=8+i*7, y=-14+Math.pow(i-2,2)*1.5, side=i%2 ? -1 : 1;
      return `<path d="M${x} ${y}q${side*17} 4 ${side*22} 27"/>${Array.from({length:4},(_,j)=>{
        const sx=x+side*(7+j*5), sy=y+7+j*7;
        const open = !filled && j%3===0;
        return `<g transform="translate(${sx} ${sy}) rotate(${side*-21})"><path d="M0 -5L-3 -9"/><path class="f02-spikelet" d="M0 -6Q${filled?9:5} 0 0 10Q${filled?-9:-5} 0 0 -6Z" fill="${filled?'#dcb85b':'#bdce79'}" stroke="${filled?'#96702a':'#668347'}"/>${open ? `<path d="M-1 -5L-5 3L0 9M1 -5L5 3L0 9" fill="#d7dfa0"/>${[-5,-3,-1,1,3,5].map((n,k)=>`<path d="M0 3L${n*1.5} ${12+k%2*3}" stroke="#c5c09d" stroke-width=".55"/><path d="M${n*1.5} ${12+k%2*3}v${pale?2.5:3.5}" stroke="${pale?'#e2dec4':'#f1d26c'}" stroke-width="${pale?.75:1.35}"/>`).join('')}` : ''}</g>`;
      }).join('')}`;
    }).join('')}</g>`;
  }
  function blades() {
    return `<g fill="none" stroke="#547c39" stroke-width="2"><path d="M-7 0Q-18 -64 -32 -123M-3 0Q-8 -93 -12 -165M2 0Q9 -102 0 -177M5 0Q28 -80 29 -142M9 0Q36 -58 48 -111"/></g>
    <g stroke="#5b883d" stroke-width=".6">${[
      ['M-7 -15Q-45 -102 -76 -107Q-35 -88 -7 -15Z','#5e913e'],
      ['M-11 -58Q-54 -161 -76 -157Q-43 -140 -11 -58Z','#74a346'],
      ['M-10 -92Q-40 -185 -48 -195Q-28 -159 -10 -92Z','#87b74e'],
      ['M1 -42Q37 -143 76 -137Q34 -124 1 -42Z','#4d853b'],
      ['M12 -78Q51 -190 69 -186Q45 -162 12 -78Z','#8cb950'],
      ['M28 -74Q79 -123 88 -109Q65 -113 28 -74Z','#6d9c42'],
      ['M-2 -120Q1 -183 -11 -213Q8 -183 -2 -120Z','#a1c660'],
      ['M4 -5Q-21 -78 -45 -82Q-13 -63 4 -5Z','#77a448']
    ].map(([d,c])=>`<path d="${d}" fill="${c}"/>`).join('')}</g><path d="M0 0Q6 -101 0 -177" fill="none" stroke="#739443" stroke-width="2.1"/>`;
  }
  const phone = matchMedia('(max-width: 600px)');
  let points = [], sceneWidth = 900, sceneHeight = 550;
  let ear = 0, found = false, receiver = 'sterile', donor = 'B', carrying = false, seeds = false, origin = '', growth = 0, phase = 0;
  let riceStatus = ui.ready;
  function buildField() {
    const mobile = phone.matches;
    sceneWidth = mobile ? 460 : 900; sceneHeight = mobile ? 820 : 550;
    points = Array.from({length:15},(_,i)=>{
      const row=Math.floor(i/(mobile?3:5)), col=i%(mobile?3:5), scale=mobile ? .59+row*.085 : .64+row*.18;
      const baseX=mobile ? 48+col*134+row%2*67 : 52+col*168+row%2*84, baseY=mobile ? 245+row*137 : 270+row*127;
      return {baseX,baseY,scale,x:baseX+28*scale,y:baseY-174*scale};
    });
    const w=sceneWidth,h=sceneHeight;
    $('f02-field').setAttribute('viewBox',`0 0 ${w} ${h}`);
    $('f02-field').innerHTML = `<defs>
      <linearGradient id="f02-sky" x2="0" y2="1"><stop stop-color="#f5dca5"/><stop offset="1" stop-color="#fff3cb"/></linearGradient>
      <linearGradient id="f02-water" x2="0" y2="1"><stop stop-color="#bccdb2"/><stop offset=".5" stop-color="#91b6a6"/><stop offset="1" stop-color="#d0d5a4"/></linearGradient>
      <radialGradient id="f02-sun"><stop stop-color="#fff9df" stop-opacity=".9"/><stop offset="1" stop-color="#fff6d5" stop-opacity="0"/></radialGradient>
      <clipPath id="f02-lens-clip"><circle r="42"/></clipPath>
      <g id="f02-blades">${blades()}</g><g id="f02-ear-normal">${panicle()}</g><g id="f02-ear-sterile">${panicle(true)}</g>
    </defs>
    <g id="f02-landscape"><rect width="${w}" height="${h}" fill="url(#f02-sky)"/>
    <circle cx="${w*.78}" cy="55" r="110" fill="url(#f02-sun)"/><circle cx="${w*.78}" cy="55" r="24" fill="#fff5d1"/>
    <path d="M0 132Q${w*.1} 61 ${w*.25} 117T${w*.6} 106T${w} 121V185H0Z" fill="#94ad91"/>
    <path d="M0 155Q${w*.22} 117 ${w*.39} 151T${w*.75} 139T${w} 150V190H0Z" fill="#6e977c"/>
    <path d="M0 181Q${w*.4} 160 ${w} 181V${h}H0Z" fill="url(#f02-water)"/>
    <path d="M0 180Q${w*.4} 167 ${w} 182" fill="none" stroke="#80965a" stroke-width="8"/>
    <g fill="none" stroke="#ecedc9" opacity=".48">${Array.from({length:12},(_,i)=>`<path d="M${i%2*40} ${198+i*(h-190)/12}Q${w*.4} ${187+i*(h-190)/12} ${w} ${200+i*(h-190)/12}" stroke-width="${i%3+1}"/>`).join('')}</g>
    ${points.map((p,i)=>`<g transform="translate(${p.baseX} ${p.baseY}) scale(${p.scale})"><ellipse cy="8" rx="55" ry="8" fill="#466f50" opacity=".12"/><g transform="translate(0 4) scale(1 -.26)" opacity=".13"><use href="#f02-blades"/></g><g class="f02-stalk" style="--delay:-${(i%(mobile?3:5))*.55+Math.floor(i/(mobile?3:5))*.3}s"><use href="#f02-blades"/><g transform="translate(0 -177)"><use href="#f02-ear-${i===specialIndex?'sterile':'normal'}"/></g></g><ellipse cy="2" rx="16" ry="3" fill="#597d48" opacity=".6"/><path d="M-37 11Q0 20 38 11M-21 18Q0 23 24 18" fill="none" stroke="#e4e7be" stroke-width="1.2" opacity=".8"/></g>`).join('')}</g>
    ${points.map((p,i)=>`<circle data-ear="${i}" cx="${p.x}" cy="${p.y}" r="25" fill="transparent"/>`).join('')}
    <g id="f02-glass" pointer-events="none"><path d="M30 32L58 64" stroke="#725532" stroke-width="12" stroke-linecap="round"/><g clip-path="url(#f02-lens-clip)"><g id="f02-lens-scene"><use href="#f02-landscape"/></g><circle r="42" fill="#fffae0" opacity=".06"/></g><circle r="44" fill="none" stroke="#725532" stroke-width="5"/><circle r="40" fill="none" stroke="#fff7cf" stroke-width="2"/><path d="M-29 -10Q-26 -28 -12 -30" fill="none" stroke="#fff" stroke-width="3" opacity=".85"/></g>`;
  }
  buildField();
  phone.addEventListener('change',()=>{buildField();inspect(ear);renderCross();});
  function setText(id, value) { const el = $(id); el.textContent = L(value); }
  function glass(x, y) {
    $('f02-glass').setAttribute('transform',`translate(${x} ${y})`);
    $('f02-lens-scene').setAttribute('transform',`scale(2.6) translate(${-x} ${-y})`);
  }
  function inspect(index, position) {
    ear=(index+15)%15;
    const odd=ear===specialIndex,p=points[ear];
    glass(position?.x??p.x, position?.y??p.y);
    $('f02-flower').innerHTML=flowerArt(odd);
    setText('f02-ear-detail',odd?ui.special:ui.normal);
    $('f02-ear-number').textContent=Lab.lang==='zh'?`正在看第 ${ear+1} 穗 / 共 15 穗`:`Viewing ear ${ear+1} / 15`;
    if(odd){found=true;$('f02-cross').hidden=false;}
  }
  const roots = `<g stroke="#a88960" stroke-width="1.2" fill="none">${Array.from({length:9},(_,i)=>`<path d="M0 0Q${(i-4)*8} 17 ${(i-4)*9} ${28+i%3*8}m${-(i-4)*3} -12l${(i%2?1:-1)*8} 10"/>`).join('')}</g>`;
  function growthArt(child) {
    const large=growth===2, strong=large&&child&&origin==='cross'&&donor==='B';
    const scale=large?(strong?.93:.73):.75;
    return `<path d="M10 239H230V288H10Z" fill="var(--f02-soil)"/><path d="M10 239H230" stroke="#aa9270" stroke-width="2"/>
    <g transform="translate(120 238) scale(${scale})">${large?'':'<ellipse cy="9" rx="13" ry="6" fill="#d9b259" stroke="#9f7736" transform="rotate(-25)"/>'}<g class="f02-emerge">${roots}${large?`<use href="#f02-blades"/>${strong?'<use href="#f02-blades" transform="translate(7 0) scale(.82)"/>':''}`:`<path d="M0 0Q-17 -82 -41 -97Q-15 -84 0 0M0 0Q-8 -112 9 -145Q-1 -93 0 0M0 0Q29 -94 52 -106Q23 -87 0 0" fill="#7ca748" stroke="#57813d" stroke-width="1"/>`}</g></g>`;
  }
  function seedEarArt() {
    return `<ellipse cx="205" cy="240" rx="130" ry="9" fill="#5c795a" opacity=".12"/><g transform="translate(170 240) scale(.95)"><use href="#f02-blades"/><g transform="translate(0 -177) scale(1.55)">${panicle(receiver==='sterile',seeds)}${[[-5,17],[17,37],[38,33],[61,51]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><path d="M0 -10Q${seeds?9:3} 0 0 12Q${seeds?-9:-3} 0 0 -10Z" class="f02-highlight-grain" style="--delay:${i*.12}s" fill="${seeds?'#ecc45e':'#a2ba72'}" stroke="#8a702e"/></g>`).join('')}</g></g>`;
  }
  function renderPollen() {
    const flight = $('f02-pollen-flight');
    flight.innerHTML = '';
    if (phase !== 1) return;
    // Map the real floral organs into the overlay, including both facing transforms.
    const matrix = flight.getScreenCTM();
    if (!matrix) return;
    const map = (id, x, y) => new DOMPoint(x, y)
      .matrixTransform($(id).querySelector('g > g').getScreenCTM()).matrixTransform(matrix.inverse());
    const target = map('f02-receiver-flower', 130, 122);
    const start = map(origin === 'self' ? 'f02-receiver-flower' : 'f02-donor-flower', 202, 147);
    flight.innerHTML = Array.from({length:14},(_,i)=>`<circle class="f02-flight" cx="${target.x+(i%5-2)*3}" cy="${target.y+(Math.floor(i/5)-1)*4}" r="${i%3===0?2.2:1.5}" style="--delay:${i*.09}s;--flight-x:${start.x-target.x}px;--flight-y:${start.y-target.y}px"/>`).join('');
  }
  function renderCross() {
    $('f02-sterile').setAttribute('aria-pressed',String(receiver==='sterile'));
    $('f02-ordinary').setAttribute('aria-pressed',String(receiver==='ordinary'));
    $('f02-pollen').setAttribute('aria-pressed',String(carrying));
    $('f02-transfer-stage').dataset.phase=String(phase);
    $('f02-donor-flower').innerHTML=flowerArt(false,false,1);
    $('f02-receiver-flower').innerHTML=flowerArt(receiver==='sterile',phase>=2,-1);
    renderPollen();
    $('f02-seeds').hidden=phase<2||growth>0;
    $('f02-seeds').classList.toggle('has-seeds',seeds);
    $('f02-seed-ear').innerHTML=phase>=2?seedEarArt():'';
    $('f02-seed-count').textContent=Lab.lang==='zh'?`突出的示意谷粒：${seeds?4:0} 粒`:`Highlighted drawn grains: ${seeds?4:0}`;
    setText('f02-cross-status',riceStatus);
    $('f02-advance').hidden=phase<1||phase>=3;
    setText('f02-advance',phase===2?ui.fill:ui.close);
    $('f02-grow').hidden=!seeds||growth===2;
    setText('f02-grow',growth?ui.grow:ui.sow);
    $('f02-growth-view').hidden=growth===0;
    $('f02-parent-growing').innerHTML=growth?growthArt(false):'';
    $('f02-child-growing').innerHTML=growth?growthArt(true):'';
    for (const id of ['f02-parent-growing', 'f02-child-growing']) {
      $(id).setAttribute('viewBox', growth === 1 ? '50 100 140 175' : '0 0 240 290');
    }
  }
  function clearCross(){carrying=false;seeds=false;origin='';growth=0;phase=0;riceStatus=ui.ready;renderCross();}
  function deposit(){
    if(!carrying){riceStatus=ui.pickFirst;renderCross();return;}
    seeds=false;origin='cross';growth=0;phase=1;carrying=false;riceStatus=ui.landed;renderCross();
  }

  // Visibility controls CSS motion. No animation loop runs outside the viewport.
  const motion = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function motionSetup(root, id) {
    const state = { root, id, running: !reduced.matches, visible: false };
    motion.set(root, state);
    $(id).onclick = () => { state.running = !state.running; syncMotion(state); };
    return state;
  }
  function syncMotion(state) {
    state.root.classList.toggle('f02-moving', state.running && state.visible && !document.hidden && !reduced.matches);
    setText(state.id, reduced.matches ? ui.reduced : state.running ? ui.pause : ui.play);
    $(state.id).disabled = reduced.matches;
    $(state.id).setAttribute('aria-pressed', String(state.running && !reduced.matches));
  }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    const state = motion.get(entry.target); state.visible = entry.isIntersecting; syncMotion(state);
  }), { threshold: .08 });
  const riceMotion = motionSetup(rice, 'f02-rice-motion');
  observer.observe(rice);
  function takeOver(state) { if (state.running) { state.running = false; syncMotion(state); } }
  $('f02-prev').onclick = () => { takeOver(riceMotion); inspect(ear - 1); };
  $('f02-next').onclick = () => { takeOver(riceMotion); inspect(ear + 1); };
  $('f02-show').onclick = () => { takeOver(riceMotion); inspect(specialIndex); };
  $('f02-field').addEventListener('keydown', e => {
    const columns = phone.matches ? 3 : 5;
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[e.key];
    if (delta === undefined) return;
    e.preventDefault(); takeOver(riceMotion); inspect(ear + delta);
  });
  // Commit the newly inspected ear on release. A cancelled touch restores the previous state.
  let drag = null;
  function pointFromEvent(e) { const point = new DOMPoint(e.clientX, e.clientY).matrixTransform($('f02-field').getScreenCTM().inverse()); return { x: Math.max(36, Math.min(sceneWidth - 36, point.x)), y: Math.max(36, Math.min(sceneHeight - 36, point.y)) }; }
  function previewPointer(e) {
    const p = pointFromEvent(e);
    const nearest = points.reduce((best, value, i) => Math.hypot(value.x - p.x, value.y - p.y) < Math.hypot(points[best].x - p.x, points[best].y - p.y) ? i : best, 0);
    glass(p.x, p.y); return { nearest, p };
  }
  const field = $('f02-field');
  field.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    takeOver(riceMotion); drag = { id: e.pointerId, ear, found };
    field.setPointerCapture(e.pointerId); field.classList.add('f02-dragging'); previewPointer(e);
  });
  field.addEventListener('pointermove', e => {
    if (drag?.id === e.pointerId) {
      const preview = previewPointer(e);
      $('f02-flower').innerHTML = flowerArt(preview.nearest === specialIndex);
      setText('f02-ear-detail', preview.nearest === specialIndex ? ui.special : ui.normal);
    }
  });
  field.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    const preview = previewPointer(e); drag = null; field.classList.remove('f02-dragging'); inspect(preview.nearest, preview.p);
  });
  function cancelPointer() { if (!drag) return; const old = drag; drag = null; found = old.found; $('f02-cross').hidden = !found; field.classList.remove('f02-dragging'); inspect(old.ear); }
  field.addEventListener('pointercancel', cancelPointer);
  field.addEventListener('lostpointercapture', cancelPointer);
  $('f02-rice-reset').onclick = () => {
    takeOver(riceMotion); found = false; receiver = 'sterile'; donor = 'B'; $('f02-donor').value = donor;
    $('f02-cross').hidden = true; clearCross(); inspect(0);
  };
  $('f02-cross-reset').onclick = clearCross;
  $('f02-sterile').onclick = () => { receiver = 'sterile'; clearCross(); };
  $('f02-ordinary').onclick = () => { receiver = 'ordinary'; clearCross(); };
  $('f02-donor').onchange = e => { donor = e.target.value; clearCross(); };
  $('f02-pollen').onclick = () => { if (phase !== 0 || growth) clearCross(); carrying = !carrying; riceStatus = carrying ? ui.carrying : ui.ready; renderCross(); };
  $('f02-receive').onclick = deposit;
  $('f02-own').onclick = () => { carrying = false; growth = 0; seeds = false; phase = receiver === 'ordinary' ? 1 : -1; origin = phase === 1 ? 'self' : ''; riceStatus = phase === 1 ? ui.selfLanded : ui.noSeeds; renderCross(); };
  $('f02-advance').onclick = () => { if (phase === 1) { phase = 2; riceStatus = ui.closed; } else if (phase === 2) { phase = 3; seeds = true; riceStatus = origin === 'self' ? ui.selfSeeds : ui.filling; } renderCross(); };
  $('f02-grow').onclick = () => {
    if (!seeds || growth === 2) return;
    growth++;
    riceStatus = growth === 1 ? ui.seedling : origin === 'self' ? ui.selfGrowth : donor === 'B' ? ui.vigor : ui.noVigor;
    renderCross();
  };
  let pollenDrag = false;
  $('f02-pollen').addEventListener('dragstart', e => { pollenDrag = true; e.dataTransfer.setData('text/plain', 'f02-pollen'); e.dataTransfer.effectAllowed = 'copy'; });
  $('f02-pollen').addEventListener('dragend', () => { pollenDrag = false; });
  $('f02-receive').addEventListener('dragover', e => { if (pollenDrag) e.preventDefault(); });
  $('f02-receive').addEventListener('drop', e => {
    if (!pollenDrag || e.dataTransfer.getData('text/plain') !== 'f02-pollen') return;
    e.preventDefault(); carrying = true; deposit(); pollenDrag = false;
  });
  $('f02-cross-listen').onclick = () => Lab.speak(L(riceStatus));

  const evidence = [
    {
      name: B('A · A photograph', 'A · 照片'),
      detail: B('Layered rock walls rise beside flowing water.', '层状岩壁耸立在流水两旁。'),
      credit: B('Gary Todd · 16 March 2008 · CC0 1.0. Same photograph as the canal story.', 'Gary Todd · 2008年3月16日 · CC0 1.0。与建设者故事使用同一张照片。'),
      url: sources.photo, type: 'photo',
      limits: B('The photo shows this canal section in 2008. It cannot date construction or reveal every worker’s feelings.', '照片显示2008年的这一段渠道。它不能给施工定年，也不能显示每名工人的心情。')
    },
    {
      name: B('B · A dated history account', 'B · 有日期的工程史述'),
      detail: B('July 1969: the channel network was completed.', '1969年7月：渠道配套体系全部建成。'),
      credit: B('People’s Daily, 11 November 2021; hosted by the National Forestry and Grassland Administration. Later reporting, not an original work log.', '《人民日报》，2021年11月11日；国家林草局网站刊载。这是后来的报道，不是施工原始日志。'),
      url: sources.history, type: 'history',
      quote: B('“1969年7月” · “全部建成”', '“1969年7月” · “全部建成”'),
      gloss: B('The passage names the main channel, other channels, and branches together.', '这段话把总干渠、干渠及各级支渠放在一起说明。'),
      limits: B('The account dates completion of the network. It does not describe every work team or everyone’s feelings.', '这篇史述给出配套体系建成的时间。它没有描述每个工组或每个人的心情。')
    },
    {
      name: B('C · A museum visit report', 'C · 纪念馆参观报道'),
      detail: B('One worker held two chisels; others swung hammers.', '一名工人扶两根钢钎，其他人抡锤。'),
      credit: B('Yang Yapeng, February 2025, National Cultural Heritage Administration; reposted by Qingdao Museum. A description of displayed work scenes.', '杨亚鹏，2025年2月，国家文物局；青岛市博物馆转载。文中描述馆内展示的施工场景。'),
      url: sources.museum, type: 'museum',
      quote: B('“一人双手扶两根钢钎”', '“一人双手扶两根钢钎”'),
      gloss: B('Paraphrase: one worker steadied two steel chisels for other workers to strike.', '转述：一人扶稳两根钢钎，其他工人敲击。'),
      limits: B('The report describes one division of labor. It cannot date the full network or tell us how everyone felt.', '报道描述了一种分工。它不能确定全线竣工时间，也不能说明所有人的心情。')
    }
  ];
  const claims = [
    B('This view shows steep rock walls beside water.', '这处景象中，陡峭岩壁紧邻流水。'),
    B('The full channel network was completed in July 1969.', '全线渠道配套体系于1969年7月建成。'),
    B('Some rock-cutting jobs required workers to coordinate different tasks.', '一些凿石作业需要工人分工配合。'),
    B('Every worker felt happy throughout construction.', '每名工人在整个施工期间都很开心。')
  ];
  // Every possible evidence → claim connection has its own explanation and next useful source.
  const feedback = [
    [
      B('Yes. Rock walls and water are visible together. Keep the claim to this view. A route map would show where it lies along the canal route.', '可以。画面中同时看得见岩壁和流水。结论限于此处。路线图可帮助确定它在渠线上的位置。'),
      B('This photo shows a finished section in 2008. It gives no 1969 completion date. Use account B for the network date.', '照片显示2008年已建成的一段，没有给出1969年竣工日期。查史述B可确定全线日期。'),
      B('The cliff suggests difficult access. This view does not show the rock-cutting team at work. Report C describes their separate jobs.', '崖壁提示通行不易，但这张照片没有拍到凿石工组作业。报道C描述了工人的分工。'),
      B('No worker’s whole experience is visible here. Interviews from different workers could reveal some experiences. They still could not prove “every worker” felt happy throughout.', '这里看不到任何工人的完整经历。访谈不同工人可了解部分经历，仍不能证明每人始终开心。')
    ],
    [
      B('The account names the completed network. That alone does not describe these rock walls. Photo A supplies the visible landscape detail.', '史述说明配套体系建成，单凭这句不能描述这里的岩壁。照片A提供可见的地形细节。'),
      B('Yes. The passage names July 1969 and the completed network. The 1965 date above concerns the main channel opening. An original acceptance record would strengthen this later account.', '可以。原文同时写明1969年7月和配套体系全部建成。上方1965年指总干渠通水。原始验收记录可进一步核实。'),
      B('A completion date does not show how people shared a rock-cutting job. Use report C for the chisel holder and hammer users.', '竣工日期没有说明工人怎样分工凿石。报道C描述了扶钎者和抡锤者。'),
      B('An engineering milestone cannot establish everyone’s feelings over nine years. Different workers’ letters or interviews would add individual experiences, not proof about everyone.', '工程节点不能确定九年里所有人的心情。不同工人的书信或访谈可补充个人经历，仍不能代表所有人。')
    ],
    [
      B('The description tells us about tools and workers. It does not locate this canal section. Compare photo A or a surveyed route map.', '这段描述谈工具和工人，没有确定这一段渠道的位置。可对照照片A或实测路线图。'),
      B('The work scene does not give the network’s completion date. Account B supplies July 1969. Keep a work detail separate from a date claim.', '施工场景没有给出全线竣工日期。史述B写明1969年7月。工序细节和日期要分别核实。'),
      B('Yes. Holding chisels steady and striking them are different jobs that must coordinate. The report supports “some jobs.” Original footage could show one such sequence.', '可以。扶稳钢钎和抡锤是需要配合的不同工作。报道支持“一些作业”。原始影像可展示一次具体过程。'),
      B('A description of work cannot reveal every worker’s feelings. Personal accounts would help us hear some workers. No piece on this desk proves this universal claim.', '工作描述不能揭示每名工人的心情。个人讲述可让我们了解部分工人。桌上没有一件证据能证明这个概括。')
    ]
  ];
  detective.innerHTML = `<div class="sec-head">${T('h2', B('Source detective', '史料侦探'), 'id="f02-detective-title"')}
    ${P('Move a magnifier across each piece. Select a detail, then connect it to any claim card.', '移动放大镜查看各件史料。选一个细节，再连到任意结论卡。')}</div>
    <div class="card f02-shell">
      <div class="f02-controls f02-evidence-choices">${evidence.map((item, i) => T('button', item.name, `type="button" class="btn ghost" data-detail="${i}" aria-pressed="${i === 0}"`)).join('')}</div>
      <div class="f02-desk"><div class="f02-evidence-grid">${evidence.map((item, i) => `<article class="f02-evidence" data-evidence="${i}">
        ${T('h4', item.name)}
        <div class="f02-inspect ${i === 0 ? 'f02-canal-photo' : ''}" data-inspect="${i}" ${i === 0 ? 'role="img"' : ''}>
          ${i === 0 ? '<span class="f02-photo-detail" aria-hidden="true"></span>' : `<blockquote>${T('span', item.quote, 'class="f02-highlight"')}</blockquote>`}
          <span class="f02-loupe" aria-hidden="true"></span>
        </div>
        ${i === 0 ? '' : T('p', item.gloss)}
        ${T('button', item.detail, `class="btn ghost f02-detail-button" type="button" data-detail="${i}" aria-pressed="${i === 0}"`)}
        ${T('p', item.credit, 'class="f02-credit"')}
        ${link(item.url, 'Open the source', '查看来源')}${i === 0 ? ' · ' + link('https://creativecommons.org/publicdomain/zero/1.0/', 'CC0 licence', 'CC0许可') : ''}
      </article>`).join('')}</div></div>
      <div class="f02-controls">${button('f02-desk-motion', ui.pause)}${button('f02-desk-reset', ui.reset)}</div>
      <p id="f02-evidence-detail" class="f02-status" role="status"></p>
      ${T('h3', B('Connect a detail to a claim', '把细节连到结论'))}
      ${P('All connections can be tried. A source can support a small claim and leave a bigger claim open.', '每种连接都能试。史料可能支持一个小结论，却不足以支持更大的概括。')}
      <div class="f02-claims">${claims.map((claim, i) => T('button', claim, `type="button" class="f02-claim" data-claim="${i}" aria-pressed="false"`)).join('')}</div>
      <p class="f02-connection" id="f02-connection" data-read-live></p>
      <div class="f02-feedback"><p id="f02-detective-feedback" role="status"></p>${button('f02-detective-listen', ui.listen)}</div>
      <div class="f02-explain">${T('h3', B('What the evidence lets us say', '证据能让我们说到哪一步'))}
        ${P('A photo records a view at one time. A dated account links an event to a year.', '照片记录某一时刻的景象。有日期的史述把事件与年份联系起来。')}
        ${P('A work description can show how tasks were shared. Check who wrote it and how they knew.', '施工描述能说明工序分工。还要查作者是谁、怎样得知这些事。')}
        ${P('B and C are later reports. The cards show real excerpts and summaries, not invented archival documents.', 'B、C都是后来的报道。卡上是实有原文短句和转述，没有虚构档案。')}
        ${P('None of these pieces proves every worker felt happy throughout construction. Feelings differ and change over time.', '这些材料都不能证明每人施工期间始终开心。个人感受各不相同，也会变化。')}
        ${P('Even a smiling face in one photograph would show only one moment.', '即使照片中有人微笑，也只能显示那一刻。')}
        ${T('h3', B('Worked example', '一个完整示例'))}
        ${P('Detail: report C describes one worker holding chisels while others hammer. → Careful claim: some rock-cutting work required coordinated tasks.', '细节：报道C描述一人扶钎、其他人抡锤。→ 稳妥结论：一些凿石作业需要分工配合。')}
        ${P('“Some” matches the evidence. This detail does not describe every job or every worker.', '“一些”与证据范围相符。这个细节没有描述每项工序或每名工人。')}
      </div>
    </div>`;
  const deskMotion = motionSetup(detective, 'f02-desk-motion'); observer.observe(detective);
  let selectedEvidence = 0, selectedClaim = null;
  let detectiveStatus = ui.inspected;
  function renderDetective() {
    detective.querySelectorAll('[data-evidence]').forEach(el => el.classList.toggle('is-selected', Number(el.dataset.evidence) === selectedEvidence));
    detective.querySelectorAll('[data-detail]').forEach(el => el.setAttribute('aria-pressed', String(Number(el.dataset.detail) === selectedEvidence)));
    detective.querySelectorAll('[data-claim]').forEach(el => el.setAttribute('aria-pressed', String(Number(el.dataset.claim) === selectedClaim)));
    setText('f02-evidence-detail', evidence[selectedEvidence].limits);
    $('f02-connection').textContent = selectedClaim === null ? (Lab.lang === 'zh' ? `已取细节：${'ABC'[selectedEvidence]}` : `Detail selected: ${'ABC'[selectedEvidence]}`) : `${'ABC'[selectedEvidence]} → ${L(claims[selectedClaim])}`;
    detectiveStatus = selectedClaim === null ? ui.inspected : feedback[selectedEvidence][selectedClaim];
    setText('f02-detective-feedback', detectiveStatus);
  }
  function inspectEvidence(index) {
    selectedEvidence = index;
    detective.querySelectorAll('[data-evidence]').forEach(el => el.classList.toggle('is-inspected', Number(el.dataset.evidence) === index));
    renderDetective();
  }
  detective.querySelectorAll('[data-detail]').forEach(el => {
    el.onclick = () => { takeOver(deskMotion); inspectEvidence(Number(el.dataset.detail)); };
    el.onfocus = () => { takeOver(deskMotion); inspectEvidence(Number(el.dataset.detail)); };
  });
  detective.querySelectorAll('[data-inspect]').forEach(el => {
    let pointer = null;
    el.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' && pointer !== e.pointerId) return;
      takeOver(deskMotion);
      const r = el.getBoundingClientRect(), loupe = el.querySelector('.f02-loupe');
      loupe.style.left = `${Math.max(15, Math.min(85, (e.clientX - r.left) / r.width * 100))}%`;
      loupe.style.top = `${Math.max(20, Math.min(70, (e.clientY - r.top) / r.height * 100))}%`;
      if (pointer === e.pointerId || e.pointerType === 'mouse') {
        el.closest('[data-evidence]').classList.add('is-inspected');
      }
    });
    el.addEventListener('pointerdown', e => { if (e.isPrimary) { pointer = e.pointerId; takeOver(deskMotion); el.setPointerCapture(e.pointerId); } });
    el.addEventListener('pointerup', e => { if (pointer === e.pointerId) { pointer = null; inspectEvidence(Number(el.dataset.inspect)); } });
    el.addEventListener('pointercancel', () => { pointer = null; });
  });
  detective.querySelectorAll('[data-claim]').forEach(el => el.onclick = () => {
    takeOver(deskMotion); selectedClaim = Number(el.dataset.claim); renderDetective();
  });
  $('f02-desk-reset').onclick = () => {
    takeOver(deskMotion); selectedClaim = null; inspectEvidence(0);
    detective.querySelectorAll('.f02-loupe').forEach(el => { el.style.left = ''; el.style.top = ''; });
  };
  $('f02-detective-listen').onclick = () => Lab.speak(L(detectiveStatus));
  document.addEventListener('visibilitychange', () => motion.forEach(syncMotion));
  reduced.addEventListener('change', () => { if (reduced.matches) motion.forEach(state => { state.running = false; syncMotion(state); }); });
  function translateActivities() {
    Lab.translate(rice); Lab.translate(detective);
    field.setAttribute('aria-label', L(ui.field));
    $('f02-target-controls').setAttribute('aria-label', L(Btarget));
    detective.querySelector('[role="img"]').setAttribute('aria-label', L(evidence[0].detail));
    inspect(ear); renderCross(); renderDetective(); motion.forEach(syncMotion);
  }
  const Btarget = B('Receiving flower', '接收花粉的稻花');
  Lab.onLang(translateActivities);
  // All fixed statuses and the complete 3 × 4 feedback matrix are available to the recording inventory.
  // Ear indices, generated connection labels and symbol counts use data-read-live instead.
  if (Lab.readAll) Lab.readAll(() => fixed.flatMap(value => [[value.en, 'en'], [value.zh, 'zh']]));
  translateActivities();
})();
