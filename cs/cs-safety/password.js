const Safety = (() => {
  const { $, $$, L:l } = Lab;
  const o = (en, zh) => ({ en, zh });
  const esc = value => String(value).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]);
  const register = copies => Lab.registerPool(() => copies.flatMap(copy => [
    [copy.en, 'en'], [copy.zh, 'zh']
  ]).filter(([text]) => text));
  const options = (element, label) => Lab.onLang(() => element.setAttribute('aria-label', l(label)));
  return { $, $$, l, o, esc, register, options };
})();

(() => {
  const COMMON = ['123456','password','123456789','12345678','12345','qwerty','abc123','111111','1234567','iloveyou','admin','welcome','monkey','dragon','football','baseball','letmein','sunshine','princess','password1','123123','000000','qwerty123','1q2w3e4r','minecraft','fortnite','roblox','pokemon','superman','batman','starwars','master','shadow','soccer','hello','freedom','whatever','trustno1','654321','666666','987654321','asdfgh','zxcvbnm','qwertyuiop','1234','passw0rd','iloveu','charlie','donald','hello123'];
  const WORDS = ('apple acorn actor agent alarm album alien amber angle ankle apron arrow atlas audio award bacon badge baker banjo basil beach beard bench berry bison blade blaze bloom board boat bonus boots brain brave bread brick bride broom brush bubble bucket buddy bugle cabin cable cactus camel candy canoe canyon cargo carpet castle cedar chalk charm cheese cherry chess chief chimp cider cinema circus clock cloud clown coach cobra cocoa comet coral couch cowboy crab crane crayon cricket crown crumb cubic daisy dance delta denim desert diary diner disco dolphin donut dragon dream drum eagle earth easel echo elbow ember engine falcon fancy feast fence ferry fiber fiddle field flame flute focus forest fossil frost fudge galaxy garden garlic gecko genie giant ginger glass globe glove goat gravy grape guitar hammer harbor hazel helmet hero hiker honey hoop horse hotel igloo inlet island ivory jacket jaguar jelly jewel jockey juice jungle kayak kettle kiwi koala ladder lagoon lamp laser lemon lilac lime llama lobster locket lotus magnet mango maple marble meadow melon metal meteor mint mirror mitten model moose motor muffin museum nacho napkin nectar noodle nugget oasis ocean olive onion opera orbit otter owl paddle panda paper parrot pasta peach pebble pencil pepper piano pickle pilot pirate pizza planet plum polar pony poppy potato prism puffin pumpkin puppy puzzle quartz quilt rabbit radar radio rain ranch raven rhino ribbon river robot rocket rodeo ruby saddle salad salmon sandal saturn scarf scout shark shell sierra silver skate sled snail sock sofa solar spark spider spoon squid stamp storm sugar summit sunny surf swan taco tango teapot tiger toast tomato tooth torch tower tractor trail tulip tuna turtle tuxedo umpire unicorn valley vapor velvet violin volcano waffle wagon walrus water whale wizard yacht yogurt zebra zipper').split(' ');
  const DICT = [...new Set(WORDS.concat(['password','love','monkey','dragon','soccer','football','baseball','summer','winter','spring','happy','hello','banana','orange','lion','shadow','master','sunshine','princess','school','house','family','friend','secret','cookie','gamer','minecraft','roblox','fortnite','pokemon','super','star','wars','batman','ninja','purple','green','black','white','blue','cold','eats','troubador','admin','welcome','qwerty','letmein','freedom','computer','internet','iloveyou']).filter(w => w.length >= 4))].sort((a, b) => b.length - a.length);
  const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890', 'abcdefghijklmnopqrstuvwxyz'];
  const adj = (a, b) => ROWS.some(r => { const i = r.indexOf(a); return i >= 0 && (r[i + 1] === b || r[i - 1] === b); });
  function estimate(pw){
    if (!pw) return null;
    const low = pw.toLowerCase(), de = low.replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!|]/g, 'i').replace(/0/g, 'o').replace(/[$5]/g, 's').replace(/7/g, 't');
    const N = { common:false, word:0, run:0, year:0 };
    const ci = Math.max(COMMON.indexOf(low), COMMON.indexOf(de));
    let cs = 0; if (/[a-z]/.test(pw)) cs += 26; if (/[A-Z]/.test(pw)) cs += 26; if (/[0-9]/.test(pw)) cs += 10; if (/[^a-zA-Z0-9]/.test(pw)) cs += 33;
    if (ci >= 0){ N.common = true; return { bits:Math.log2(ci + 2), cs, N }; }
    const per = Math.log2(cs); let bits = 0, i = 0, lastWord = false;
    while (i < pw.length){
      let m = 0; for (const w of DICT){ if (de.startsWith(w, i)){ m = w.length; break; } }
      if (m){ bits += 14.3; N.word++; i += m; lastWord = true; continue; }
      if (lastWord && " -_.".includes(pw[i])){ bits += 1; i++; continue; }
      lastWord = false;
      let r = 1; while (i + r < pw.length && adj(low[i + r - 1], low[i + r])) r++;
      if (r >= 3){ bits += 4 + Math.log2(r); N.run++; i += r; continue; }
      let q = 1; while (i + q < pw.length && low[i + q] === low[i]) q++;
      if (q >= 3){ bits += per + Math.log2(q); N.run++; i += q; continue; }
      if (/^(19|20)\d\d/.test(pw.slice(i, i + 4))){ bits += 7; N.year++; i += 4; continue; }
      bits += per; i++;
    }
    if (N.word && /[A-Z]/.test(pw)) bits += 1;
    return { bits, cs, N };
  }
  const fmtTime = (bits, rate = 1e10) => {
    const s = Math.pow(2, bits - 1) / rate, Y = 31557600;
    const n = (v, d = 0) => Number(v.toFixed(d)).toLocaleString('en-US');
    if (s < 1) return o('under one second', '不到一秒');
    if (s < 60) return o(`${n(s)} seconds`, `${n(s)} 秒`);
    if (s < 3600) return o(`${n(s / 60)} minutes`, `${n(s / 60)} 分钟`);
    if (s < 86400) return o(`${n(s / 3600)} hours`, `${n(s / 3600)} 小时`);
    if (s < Y) return o(`${n(s / 86400)} days`, `${n(s / 86400)} 天`);
    const y = s / Y;
    if (y > 1.38e10) return o('longer than the age of the universe', '比宇宙的年龄（约 138 亿年）还长');
    const en = y < 1e3 ? `${n(y)} years` : y < 1e6 ? `${n(y / 1e3)} thousand years` : y < 1e9 ? `${n(y / 1e6)} million years` : `${n(y / 1e9, 1)} billion years`;
    const zh = y < 1e4 ? `${n(y)} 年` : y < 1e8 ? `${n(y / 1e4)} 万年` : `${n(y / 1e8, 1)} 亿年`;
    return o(en, zh);
  };
  const SUP = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).replace('-', '⁻');
  const sci = x => { if (x < 1e6) return Math.round(x).toLocaleString('en-US'); const p = Math.floor(Math.log10(x)), m = x / Math.pow(10, p); return `${m.toFixed(1)} × 10${SUP(p)}`; };
  const { $, $$, l, o, esc, register, options } = Safety;
  const input = $('#pw');
  const count = $('#gn');
  const digits = $('#gDig');
  const rateControl = $('#rateS');
  const presets = ['', ...$$('[data-try]').map(button => button.dataset.try)];
  const set = (selector, value) => { $(selector).textContent = value; };

  function notesFor(sample, result) {
    if (!result) return [o('Try typing another sample.', '试着输入另一个示例。')];
    const length = [...sample].length;
    const notes = [o(`${length} characters in this sample.`, `这个示例有 ${length} 个字符。`)];
    if (result.N.common) notes.push(o('This sample is on the common-password list.', '这个示例在常见密码表里。'));
    if (result.N.word) notes.push(o('The model spotted familiar words.', '模型识别出了常见单词。'));
    if (result.N.run) notes.push(o('Runs and repeats narrow down the guesses.', '连续或重复的字符会缩小猜测范围。'));
    if (result.N.year) notes.push(o('A familiar year can make a password easier to guess.', '常见年份会让密码更容易猜。'));
    if (/[^\x20-\x7e]/.test(sample)) notes.push(o('This classroom estimate uses a simple ASCII character model.', '本课堂估算采用简化的 ASCII 字符模型。'));
    return notes;
  }

  function renderPassword() {
    const result = estimate(input.value);
    const bits = result?.bits ?? 0;
    $('#pwBar').style.width = `${Math.min(100, bits / 90 * 100)}%`;
    set('#pwBits', Math.round(bits));
    set('#pwTime', result ? l(fmtTime(bits)) : '—');
    $('#pwChecks').innerHTML = notesFor(input.value, result).map(note => `<li>${esc(l(note))}</li>`).join('');
    updateVisibilityLabel();
    renderAdvanced();
  }

  function updateVisibilityLabel() {
    set('#pwShow', l(input.type === 'password' ? o('Show sample', '显示示例') : o('Hide sample', '隐藏示例')));
  }

  const rates = [
    o('A model for occasional guesses.', '模拟零星的尝试。'),
    o('An illustrative rate for limited online attempts.', '模拟受限制的在线尝试。'),
    o('An illustrative offline rate with a slow hash.', '模拟慢哈希时的离线尝试。'),
    o('An illustrative offline rate with a fast hash.', '模拟快哈希时的离线尝试。'),
    o('An illustrative high-speed offline rate.', '模拟高速离线尝试。')
  ];
  const referenceRates = [1, 4, 10, 12];
  const year = 31557600;
  const challengeBits = Math.log2(1e12 * 1000 * year) + 1;
  const timeAt = (bits, rate) => Math.pow(2, bits - 1) / rate < 1
    ? o('under one second', '不到一秒') : fmtTime(bits, rate);

  function graphThreshold(exponent) {
    const need = Math.log2(10 ** exponent * 100 * year) + 1;
    return o(`At 10${SUP(exponent)} guesses a second, 100 years takes about ${Math.round(need)} bits.`,
      `每秒猜 10${SUP(exponent)} 次时，平均 100 年约需 ${Math.round(need)} 比特。`);
  }

  function renderGraph(length, bits, exponent) {
    const X = n => 42 + Math.min(n, 24) / 24 * 208;
    const Y = n => 154 - Math.min(n, 160) / 160 * 140;
    const styles = [[10, 'var(--ink-2)', 'none'], [26, 'var(--exhibit-ink)', '11 4'],
      [62, 'var(--ink-2)', '2 4'], [95, 'var(--exhibit-ink)', '8 3 2 3']];
    const grid = [0, 40, 80, 120, 160].map(n => `<line x1="${X(0)}" x2="${X(24)}" y1="${Y(n)}" y2="${Y(n)}" stroke="var(--line)"/><text x="35" y="${Y(n) + 5}" text-anchor="end">${n}</text>`);
    const ticks = [0, 6, 12, 18, 24].map(n => `<text x="${X(n)}" y="174" text-anchor="middle">${n}</text>`);
    const curves = styles.map(([symbols, color, dash]) => {
      const bitsPerCharacter = Math.log2(symbols);
      const end = Math.min(24, 160 / bitsPerCharacter);
      return `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(end)}" y2="${Y(end * bitsPerCharacter)}" stroke="${color}" stroke-width="2" stroke-dasharray="${dash}"/>`;
    });
    const thresholdY = Y(Math.log2(10 ** exponent * 100 * year) + 1);
    const dot = length ? `<circle cx="${X(length)}" cy="${Y(bits)}" r="5" fill="var(--ink)" stroke="var(--surface)" stroke-width="2"/>` : '';
    $('#pwGraph').innerHTML = `<svg viewBox="0 0 260 180" role="img" aria-label="${esc(l(o('Password entropy by length', '密码长度与熵的关系图')))}">
      <g fill="var(--ink)" font-size="14">${grid.join('')}${ticks.join('')}</g>${curves.join('')}
      <line x1="${X(0)}" x2="${X(24)}" y1="${thresholdY}" y2="${thresholdY}" stroke="var(--ink)" stroke-dasharray="5 5"/>${dot}</svg>`;
  }

  function challengeText(length, result) {
    if (!result) return o('Load a sample to see its estimated time.', '放入示例即可查看估算时间。');
    const bits = result.bits.toFixed(1);
    if (length <= 16 && result.bits >= challengeBits) {
      return o(`★ ${length} characters and ${bits} bits reach the 1,000-year mark.`,
        `★ ${length} 个字符、${bits} 比特，达到 1,000 年目标。`);
    }
    const time = timeAt(result.bits, 1e12);
    return o(`${length} characters · ${bits} bits · ${time.en}`, `${length} 个字符 · ${bits} 比特 · ${time.zh}`);
  }

  function renderAdvanced() {
    if (!$('#pwAdv').open) return;
    const exponent = Number(rateControl.value);
    const rate = 10 ** exponent;
    const sample = input.value;
    const length = [...sample].length;
    const result = estimate(sample);
    const speedNote = rates[exponent === 0 ? 0 : exponent < 4 ? 1 : exponent < 9 ? 2 : exponent < 12 ? 3 : 4];
    set('#rateOut', '10' + SUP(exponent));
    set('#rateWho', l(speedNote));
    set('#graphThreshold', l(graphThreshold(exponent)));
    renderGraph(length, result?.bits ?? 0, exponent);
    set('#pwChMsg', l(challengeText(length, result)));

    if (!result) {
      $('#pwMath').textContent = l(o('Load a sample to see the calculation.', '放入示例即可查看计算过程。'));
      $('#pwTable').replaceChildren();
      return;
    }
    const { bits, cs } = result;
    const uniformBits = length * Math.log2(cs);
    const steps = [
      o(`Random model: ${length} × log₂(${cs}) ≈ ${uniformBits.toFixed(1)} bits.`, `随机模型：${length} × log₂(${cs}) ≈ ${uniformBits.toFixed(1)} 比特。`),
      o(`Sample estimate after checking patterns: ${bits.toFixed(1)} bits.`, `考虑常见模式后，示例约有 ${bits.toFixed(1)} 比特。`),
      o(`Half the possibilities: about ${sci(2 ** (bits - 1))} guesses.`, `猜到一半：约 ${sci(2 ** (bits - 1))} 次。`),
      o(`Divide guesses by speed: ${timeAt(bits, rate).en}.`, `猜测次数除以速度：${timeAt(bits, rate).zh}。`)
    ];
    $('#pwMath').innerHTML = `<ol>${steps.map(step => `<li>${esc(l(step))}</li>`).join('')}</ol>`;
    $('#pwTable').innerHTML = `<table><thead><tr><th scope="col">${l(o('Guesses per second', '每秒猜测次数'))}</th><th scope="col">${l(o('Average model time', '模型中的平均时间'))}</th></tr></thead>
      <tbody>${referenceRates.map(r => `<tr><td>10${SUP(r)}</td><td>${l(timeAt(bits, 10 ** r))}</td></tr>`).join('')}</tbody></table>`;
  }

  function randomIndex(size) {
    const value = new Uint32Array(1);
    const limit = 2 ** 32 - (2 ** 32 % size);
    do { crypto.getRandomValues(value); } while (value[0] >= limit);
    return value[0] % size;
  }

  function generatorMath(n, spacedByDigits) {
    const combinations = `${WORDS.length}^${n}${spacedByDigits ? ` × 10^${n - 1}` : ''}`;
    return o(`The model assumes a known list of ${WORDS.length} words. It has ${combinations} possible draws.`,
      `假设词表中的 ${WORDS.length} 个词是公开的。共有 ${combinations} 种抽取结果。`);
  }

  function renderGenerator() {
    const n = Number(count.value);
    const spacedByDigits = digits.checked;
    const bits = n * Math.log2(WORDS.length) + (spacedByDigits ? (n - 1) * Math.log2(10) : 0);
    set('#gnOut', n);
    set('#gBits', Math.round(bits) + l(o(' bits', ' 比特')));
    set('#gTime', l(fmtTime(bits)));
    set('#gMath', l(generatorMath(n, spacedByDigits)));
  }

  function drawPhrase() {
    const n = Number(count.value);
    const words = Array.from({ length:n }, () => WORDS[randomIndex(WORDS.length)]);
    set('#gPhrase', digits.checked
      ? words.map((word, i) => i < n - 1 ? word + randomIndex(10) : word).join('')
      : words.join('-'));
    renderGenerator();
  }

  function loadSample(sample) {
    input.value = sample;
    input.type = 'text';
    renderPassword();
  }

  input.addEventListener('input', renderPassword);
  $('#pwShow').onclick = () => {
    input.type = input.type === 'password' ? 'text' : 'password';
    updateVisibilityLabel();
  };
  $$('[data-try]').forEach(button => { button.onclick = () => loadSample(button.dataset.try); });
  count.oninput = digits.onchange = $('#gGo').onclick = drawPhrase;
  $('#gTest').onclick = () => { loadSample($('#gPhrase').textContent); input.focus(); };
  rateControl.oninput = renderAdvanced;
  $('#pwAdv').open = Lab.adv();
  $('#pwAdv').addEventListener('toggle', renderAdvanced);
  input.setAttribute('aria-describedby', 'pwHelp');
  options(input, o('Practice password', '练习密码'));
  drawPhrase();
  Lab.onLang(() => { renderPassword(); renderGenerator(); });

  register([
    ...presets.flatMap(sample => notesFor(sample, estimate(sample))),
    ...rates,
    ...Array.from({ length:14 }, (_, i) => graphThreshold(i)),
    ...Array.from({ length:6 }, (_, i) => [generatorMath(i + 3, false), generatorMath(i + 3, true)]).flat(),
    o('Load a sample to see the calculation.', '放入示例即可查看计算过程。'),
    o('Load a sample to see its estimated time.', '放入示例即可查看估算时间。')
  ]);
  Lab.registerPool(() => {
    const panel = $('#pwAdv');
    const originalValue = input.value;
    const originalRate = rateControl.value;
    const wasOpen = panel.open;
    const clips = [];
    panel.open = true;
    try {
      for (const sample of presets) {
        input.value = sample;
        for (const rate of [0, 4, 10, 12, 13]) {
          rateControl.value = rate;
          renderAdvanced();
          clips.push(...Lab.blockTexts(panel));
        }
      }
    } finally {
      input.value = originalValue;
      rateControl.value = originalRate;
      renderAdvanced();
      panel.open = wasOpen;
    }
    return clips;
  });

})();
