(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const both = (en, zh) => ({ en, zh });
  const title = both('Bare Rims and How Ding Bowls Were Fired', '定窑碗的涩边和烧法');
  const description = both(
    'Turn two Ding ware bowls in the light. Move the kiln supports to see where they touch the bowls.',
    '在灯光下翻动两只定窑白瓷碗。移动窑具，看看它碰到碗的哪里。'
  );
  const words = {
    pause: both('Pause light', '暂停灯光'),
    resume: both('Resume light', '继续让灯光移动'),
    top: both('Light reflects off the glazed round rim. A matte band borders the five-petaled rim.', '五代白釉碗的圆口泛着光。葵口碗的五瓣边缘有一圈无光的涩边。'),
    edge: both('At eye level, compare the walls and the two rim shapes.', '平视两只碗，比一比碗壁和碗口形状。'),
    base: both('The Five Dynasties bowl has a bare underside inside and around its foot ring.', '五代碗的碗底无釉，留意凸起的圈足。'),
    noVoice: both('Audio is unavailable. The angle is shown beside the slider.', '暂时无法朗读。滑块旁显示当前角度。'),
    upright: both('In the kiln · opening up', '窑内 · 碗口朝上'),
    upsideDown: both('In the kiln · opening down', '窑内 · 碗口朝下'),
    finished: both('Possible marks after firing', '出窑后可能留下的痕迹'),
    separated: both('0 contacts', '0 处接触'),
    gapReason: both('There is a gap between the bowl and support. Slide all the way to see where they touch.', '碗与窑具之间还留着空隙。把滑块推到尽头，观察接触处。'),
    presetReason: both('These marks show what this setup could leave if the support were fully seated.', '图中是窑具就位并完成烧制后可能留下的痕迹。'),
    firedCaption: both('The bowl is upright for display. Compare the possible traces with a museum photo.', '碗口转回朝上。把示意中的痕迹和故宫照片对照看看。'),
    ringCaption: both('A contact ring appears as two short marks in section.', '一圈接触在剖面上显示为左右两小段。'),
    pointCaption: both('Each dot marks one spur tip touching the base.', '每个点标出一个支钉尖端的接触处。'),
    gapCaption: both('Look for the gap between the bowl and the outlined support.', '找一找碗与轮廓线所示窑具之间的空隙。'),
    zoomed: both('The close-up shows the dark line and some of the carved reeds.', '特写中可以看见深色细边和一部分刻出的芦苇。'),
    traceSpurs: both('In the left diagram, the spur tips touch underneath. The tan band is away from those points.', '左图中，支钉尖端接触碗底。棕色涩边与这些接触点分开。'),
    traceRim: both('In the right diagram, the inverted bowl rests on its lip. Part of the tan band touches the ring.', '右图的碗倒扣在支圈上。棕色涩边的一部分接触支圈。'),
    museumAlt: both('Two incised ducks inside an ivory-white bowl with a fine dark line around its rim.', '象牙白釉碗内刻有两只鸭子，口沿有一道深色细线。')
  };
  const modeInfo = {
    foot: {
      contact: both('1 ring at the foot', '底足一圈'),
      diagram: both('Foot rest', '底托'),
      reason: both('The foot ring sits on a flat rest. Potters can leave the clay bare at that ring.', '圈足落在平托上。工匠可以把这一圈留作无釉区。')
    },
    rim: {
      contact: both('1 ring at the lip', '口沿一圈'),
      diagram: both('Rim ring', '支圈'),
      reason: both('The inverted bowl rests on its lip. The contact runs around the opening.', '倒扣的碗把口沿搁在支圈上。接触区围着碗口绕一圈。')
    },
    spurs: {
      contact: both('3 points underneath', '碗底 3 个接触点'),
      diagram: both('Spurs', '支钉'),
      reason: both('Three small tips hold up the bowl. They can leave three tiny marks of exposed clay.', '三枚支钉托住碗底。尖端可能留下三个露胎小点。')
    },
    hung: {
      contact: both('1 ring outside the lip', '口沿外侧一圈'),
      diagram: both('Hanging ring', '挂烧支圈'),
      reason: both('In the older proposal, the outer rim rests on a ring and the foot hangs clear.', '按旧说，口沿外侧搭在支圈上，底足悬空。')
    }
  };
  const specimens = {
    early: {
      alt: both('A round white bowl with a smooth, glazed rim.', '圆形白瓷碗，口沿光滑有釉。'),
      note: both('The rim is glazed.', '碗口朝上，口沿有釉。'),
      undersideAlt: both('The base of the Five Dynasties bowl, with a raised ring and exposed clay.', '五代白釉碗的底部，有凸起的圈足和露出的瓷胎。'),
      underside: both('Bare clay shows inside and around the foot ring.', '圈足内外可见无釉的瓷胎。'),
      label: both('Show underside photo · Five Dynasties bowl', '翻看碗底照片 · 五代白釉碗')
    },
    song: {
      alt: both('An ivory-white bowl with a five-lobed rim and a band around its outer edge.', '象牙白瓷碗，口沿有五瓣，外侧有一圈涩边。'),
      note: both('A wide bare band runs just outside the lobed lip.', '花瓣形口沿外侧有一圈宽涩边。'),
      undersideAlt: both('The underside of the lobed bowl, with its raised foot ring and flared wall.', '葵口碗的底部，圈足凸起，碗壁向外展开。'),
      underside: both('Find the raised foot ring, then follow the wall out to the lobed rim.', '先找凸起的圈足，再顺着碗壁往外看葵口。'),
      label: both('Show underside photo · Northern Song bowl', '翻看碗底照片 · 北宋葵口碗')
    }
  };
  const quiz = [
    {
      q: both('Which museum bowl is earlier?', '哪只馆藏碗的年代更早？'),
      options: [both('The Five Dynasties white-glazed bowl', '五代定窑白釉碗'), both('The Northern Song lobed bowl', '北宋定窑白釉葵口碗'), both('Both are dated to the Jin dynasty', '两只都属于金代')],
      explain: both('The Five Dynasties came before the Northern Song. The object records give the dates.', '五代早于北宋。两只碗的年代见故宫的藏品记录。')
    },
    {
      q: both('What is glaze on a fired bowl?', '碗上的釉是什么？'),
      options: [both('A thin, glassy surface layer', '附在表面的玻璃质薄层'), both('The raised ring underneath', '碗底凸起的一圈'), both('A heatproof kiln case', '窑内的耐火容器')],
      explain: both('Glaze forms a glassy layer over the clay body when fired.', '烧成后，釉在瓷胎表面形成玻璃质薄层。')
    },
    {
      q: both('Which surface touches the flat support in the upright foot model?', '在底足正烧模型中，哪里接触平托？'),
      options: [both('The foot ring', '圈足'), both('The outer rim', '口沿外侧'), both('The inside of the bowl', '碗的内壁')],
      explain: both('The opening faces up. The raised foot ring rests on the support below.', '碗口朝上，碗底凸起的圈足搁在下方窑具上。')
    },
    {
      q: both('Why might a potter leave a contact ring bare?', '工匠为什么可能在接触处留出一圈无釉区？'),
      options: [both('Melted glaze can stick to the support', '熔融的釉可能粘在窑具上'), both('Bare clay makes the bowl rounder', '露胎能让碗更圆'), both('Glaze makes it impossible to stack any bowls', '有釉的碗都无法叠放装烧')],
      explain: both('Melted glaze can bond the bowl to the support as it cools. Exposed clay reduces that risk.', '熔融的釉冷却时可能把碗粘在窑具上。让接触处露胎可以减小粘连风险。')
    },
    {
      q: both('Which detail could help identify a bowl fired upright on spurs?', '哪种细节有助于判断碗是否采用支钉正烧？'),
      options: [both('Small contact dots underneath', '碗底的小点状接触痕'), both('The width of the opening alone', '单凭碗口的大小'), both('The number of lobes alone', '单凭花瓣的数量')],
      explain: both('Small pointed supports can leave little bare dots at their contact points.', '尖头支钉接触碗底，可能留下点状的露胎痕。')
    },
    {
      q: both('What firing methods did the fragments with wide bare bands show?', '带宽涩边的出土残片显示了哪些烧法？'),
      options: [both('Examples of spur firing and inverted firing', '支钉正烧和覆烧的例子'), both('Proof that every wide band came from rim hanging', '所有宽涩边都来自支圈挂烧的证据'), both('A new museum date for the Five Dynasties bowl', '五代白釉碗的新断代')],
      explain: both('The museum reports wide-band examples made by both methods. A wide bare band alone can’t tell us which method a potter used.', '故宫记录了两种烧法的宽涩边标本。仅凭宽涩边，还不能确定用了哪种烧法。')
    },
    {
      q: both('Which museum label fits the evidence about the Northern Song lobed bowl?', '哪条展签符合北宋葵口碗的现有证据？'),
      options: [both('Its band is about 1 cm wide. Its firing setup still needs more evidence.', '涩边约宽 1 厘米。要判定烧法，还需要更多证据。'), both('Its wide band proves it hung from a ring.', '宽涩边证明它一定是挂烧的。'), both('Its wide band proves it was fired on three points.', '宽涩边证明它一定用三枚支钉烧成。')],
      explain: both('The band is an observation. Choosing a firing setup takes further evidence, such as matching contact traces.', '宽涩边是观察结果。要判定烧法，还需相符的接触痕等证据。')
    },
    {
      q: both('What does a newly excavated kiln support help researchers do?', '新出土的窑具有助于研究者做什么？'),
      options: [both('Compare its shape with traces on pieces from the site', '把窑具的形状与遗址器物的痕迹对照'), both('Read the exact kiln temperature from its color', '凭颜色读出当时精确的窑温'), both('Assume every bowl came from that same support', '认定每只碗都用了同一种窑具')],
      explain: both('Tools and fragments give different clues. A match can strengthen an explanation of how a bowl was fired.', '窑具与残片提供不同线索。痕迹与窑具吻合，能让对烧法的解释更有依据。')
    }
  ].map(q => ({ ...q, answer: 0 }));

  Lab.ready(() => {
    const L = Lab.L;
    const { bowl, drawSection } = window.DingDraw;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const angle = $('#tilt');
    const early = $('#early-bowl');
    const song = $('#song-bowl');
    const lamp = $('#lamp');
    const scene = $('#kiln-scene');
    const seat = $('#seat');
    const modes = $$('[data-mode]');
    const traceButtons = $$('[data-evidence]');
    const photo = $('#museum-photo');
    const zoom = $('#zoom-photo');
    // The public catalog can still mark this page as coming soon during proof review.
    const crumb = !Lab.topic && $('.lab-nav .crumb');
    let localTitle;
    if (crumb) {
      localTitle = document.createElement('span');
      localTitle.className = 't';
      crumb.appendChild(localTitle);
    }

    function clips(text) {
      return Lab.readMax && text.length > Lab.readMax(Lab.lang) && Lab.paragraphClips
        ? Lab.paragraphClips(text, Lab.lang) : [text];
    }

    function readable(el, text) {
      const note = JSON.stringify(text ? clips(text) : []);
      if (el.dataset.readPara !== note) el.dataset.readPara = note;
    }

    function put(el, value) {
      const text = L(value);
      if (Lab.mixText(el) !== text) el.textContent = text;
      if (!el.hasAttribute('aria-hidden')) readable(el, text);
    }

    function press(el, on) {
      el.setAttribute('aria-pressed', String(on));
    }

    const staticNodes = $$('header.wing [data-zh],main [data-zh]');
    const staticPairs = staticNodes.map(el => both(el.dataset.en ?? el.textContent.trim(), el.dataset.zh));
    const navPairs = $$('[data-nav]').map(el => both(el.dataset.nav, el.dataset.navZh));

    let playing = !motion.matches;
    let inView = true;
    let lampTime = 0;
    let frame = 0;
    let last = 0;
    let mode = 'foot';
    let display = false;
    let trace = 'spurs';
    let enlarged = false;
    let soundRequest = 0;

    function paintBowls() {
      const light = -.45 * Math.cos(lampTime / 1250) + .14;
      bowl(early, +angle.value, light, false);
      bowl(song, +angle.value, light, true);
    }

    function lightFrame(now) {
      if (last) lampTime += Math.min(now - last, 55);
      last = now;
      paintBowls();
      frame = requestAnimationFrame(lightFrame);
    }

    function syncLamp(repaint = true) {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (repaint) paintBowls();
      if (playing && inView && !document.hidden) frame = requestAnimationFrame(lightFrame);
      put(lamp, playing ? words.pause : words.resume);
      lamp.hidden = motion.matches;
      $('#replay-light').hidden = motion.matches;
    }

    function updateAngle() {
      const value = +angle.value;
      $('#tilt-value').textContent = value.toString().replace('-', '−') + '°';
      angle.setAttribute('aria-valuetext', spokenAngle());
      press($('#rim-view'), value > 8);
      press($('#foot-view'), value < -8);
      put($('#turn-note'), value < -8 ? words.base : value > 8 ? words.top : words.edge);
      paintBowls();
    }

    function spokenAngle() {
      const value = +angle.value;
      if (Lab.lang === 'zh') return (value < 0 ? '负' : '') + Math.abs(value) + ' 度';
      return (value < 0 ? 'minus ' : '') + Math.abs(value) + (Math.abs(value) === 1 ? ' degree' : ' degrees');
    }

    function startLight(animate) {
      cancelBowlDrag();
      cancelAngleDrag();
      lampTime = 0;
      playing = animate;
      setRange(angle, 32, updateAngle);
      syncLamp(false);
    }

    function setRange(range, value, render) {
      range.value = value;
      render();
    }

    function bindDrag(range, target, render) {
      const isSlider = range === target;
      let drag;
      const move = event => {
        const bounds = target.getBoundingClientRect();
        // Canvas drags are relative. Slider clicks and drags go directly to a value.
        const min = Number(range.min);
        const span = Number(range.max) - min;
        const position = isSlider
          ? min + span * (event.clientX - bounds.left - 10) / (bounds.width - 20)
          : drag.value + span * (event.clientX - drag.x) / bounds.width;
        setRange(range, Math.round(position), render);
      };
      target.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0 || drag) return;
        drag = { id: event.pointerId, value: Number(range.value), x: event.clientX };
        target.setPointerCapture(event.pointerId);
        if (isSlider) {
          event.preventDefault();
          range.focus({ preventScroll: true });
          move(event);
        }
      });
      target.addEventListener('pointermove', event => {
        if (drag?.id === event.pointerId) move(event);
      });
      target.addEventListener('pointerup', event => {
        if (drag?.id === event.pointerId) {
          if (isSlider || event.clientX !== drag.x) move(event);
          drag = null;
        }
      });
      const cancel = () => {
        if (!drag) return;
        const { id, value } = drag;
        drag = null;
        if (target.hasPointerCapture(id)) target.releasePointerCapture(id);
        setRange(range, value, render);
      };
      for (const name of ['pointercancel', 'lostpointercapture']) {
        target.addEventListener(name, event => {
          if (drag?.id === event.pointerId) cancel();
        });
      }
      return cancel;
    }

    const cancelAngleDrag = bindDrag(angle, angle, updateAngle);
    const cancelBowlDrag = bindDrag(angle, $('#bowls'), updateAngle);
    angle.addEventListener('input', () => {
      const value = angle.value;
      cancelBowlDrag();
      setRange(angle, value, updateAngle);
    });
    $('#rim-view').addEventListener('click', () => {
      cancelBowlDrag();
      cancelAngleDrag();
      setRange(angle, 57, updateAngle);
    });
    $('#foot-view').addEventListener('click', () => {
      cancelBowlDrag();
      cancelAngleDrag();
      setRange(angle, -55, updateAngle);
    });
    lamp.addEventListener('click', () => { playing = !playing; syncLamp(); });
    $('#replay-light').addEventListener('click', () => startLight(true));
    $('#reset-view').addEventListener('click', () => startLight(!motion.matches));
    $('#hear-angle').addEventListener('click', () => {
      const note = $('#sound-note p');
      const request = ++soundRequest;
      note.hidden = true;
      const showError = () => {
        if (request !== soundRequest) return;
        put(note, words.noVoice);
        note.hidden = false;
      };
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        showError();
        return;
      }
      const utterance = new SpeechSynthesisUtterance(spokenAngle());
      utterance.lang = Lab.lang === 'zh' ? 'zh-CN' : 'en-US';
      utterance.addEventListener('error', event => {
        if (event.error !== 'canceled' && event.error !== 'interrupted') showError();
      }, { once: true });
      speechSynthesis.cancel();
      speechSynthesis.speak(utterance);
    });

    if (window.IntersectionObserver) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        syncLamp();
      }).observe($('.display-case'));
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelBowlDrag();
        cancelAngleDrag();
        cancelSeatDrag();
      }
      syncLamp();
    });
    motion.addEventListener('change', () => {
      if (motion.matches) playing = false;
      syncLamp();
    });

    function renderBench() {
      const fit = Number(seat.value) / 100;
      const contact = fit === 1;
      const info = modeInfo[mode];
      modes.forEach(button => press(button, mode === button.dataset.mode));
      press($('#display-view'), display);
      put($('#model-state'), display ? words.finished : mode === 'rim' ? words.upsideDown : words.upright);
      const contactCaption = mode === 'spurs' ? words.pointCaption : words.ringCaption;
      put($('#kiln-caption'), display ? words.firedCaption : contact ? contactCaption : words.gapCaption);
      put($('#contact-count'), display || contact ? info.contact : words.separated);
      put($('#contact-reason'), display ? words.presetReason : contact ? info.reason : words.gapReason);
      put($('#diagram-label'), info.diagram);
      $('#diagram-label').hidden = display;
      $('#contact-key').hidden = display || !contact;
      $('#trace-key').hidden = !display;
      $('#seat-control').hidden = display;
      $('#seat-value').textContent = seat.value + '%';
      seat.setAttribute('aria-valuetext', Lab.lang === 'zh' ? '百分之' + seat.value : seat.value + ' percent');
      drawSection(scene, mode, display, fit);
    }

    const cancelSeatDrag = bindDrag(seat, seat, renderBench);
    seat.addEventListener('input', renderBench);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        cancelBowlDrag();
        cancelAngleDrag();
        cancelSeatDrag();
      }
    });
    modes.forEach(button => button.addEventListener('click', () => {
      cancelSeatDrag();
      mode = button.dataset.mode;
      display = false;
      renderBench();
    }));
    $('#display-view').addEventListener('click', () => {
      cancelSeatDrag();
      display = !display;
      renderBench();
    });
    $('#reset-kiln').addEventListener('click', () => {
      cancelSeatDrag();
      mode = 'foot';
      display = false;
      setRange(seat, 100, renderBench);
    });

    function renderTrace() {
      traceButtons.forEach(button => press(button, trace === button.dataset.evidence));
      drawSection($('#spur-trace'), 'spurs', true, 1, true, trace === 'spurs');
      drawSection($('#rim-trace'), 'rim', true, 1, true, trace === 'rim');
      put($('#trace-note'), trace === 'spurs' ? words.traceSpurs : words.traceRim);
    }
    traceButtons.forEach(button => button.addEventListener('click', () => {
      trace = button.dataset.evidence;
      renderTrace();
    }));

    function renderPhoto() {
      press(zoom, enlarged);
      $('#photo-well').classList.toggle('zoomed', enlarged);
      photo.alt = L(words.museumAlt);
      put($('#zoom-note'), words.zoomed);
      $('#zoom-note').hidden = !enlarged || photo.hidden;
    }

    function photoFailure() {
      const hadFocus = document.activeElement === zoom;
      photo.hidden = true;
      zoom.hidden = true;
      $('#photo-fallback').hidden = false;
      $('#zoom-note').hidden = true;
      if (hadFocus) $('#museum-record').focus();
    }
    photo.addEventListener('error', photoFailure);
    if (photo.complete && !photo.naturalWidth) photoFailure();
    zoom.addEventListener('click', () => { enlarged = !enlarged; renderPhoto(); });

    const renderSpecimens = $$('[data-specimen]').map(card => {
      const item = specimens[card.dataset.specimen];
      const img = $('img', card);
      if (!img) return () => put($('.photo-note', card), item.note);
      const flip = $('.specimen-flip', card);
      const fallback = $('.specimen-fallback', card);
      const source = [
        img.getAttribute('src'),
        $('.source-links a:last-child', card).getAttribute('href')
      ];
      let back = false;
      function showPhoto(ok) {
        img.hidden = !ok;
        fallback.hidden = ok;
      }
      function render() {
        press(flip, back);
        flip.setAttribute('aria-label', L(item.label));
        img.alt = L(back ? item.undersideAlt : item.alt);
        put($('.photo-note', card), back ? item.underside : item.note);
      }
      img.addEventListener('error', () => showPhoto(false));
      img.addEventListener('load', () => showPhoto(true));
      if (img.complete && !img.naturalWidth) showPhoto(false);
      flip.addEventListener('click', () => {
        back = !back;
        showPhoto(true);
        img.src = source[Number(back)];
        render();
      });
      return render;
    });

    const quizHost = $('#ding-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const question = $('.qtext', quizHost);
    const explain = $('.explain', quizHost);
    const feedback = $('.feedback', quizHost);
    const next = $('.qnext', quizHost);
    question.tabIndex = -1;
    explain.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) explain.focus();
      else if (event.target === next) question.focus();
    });

    function quizRead() {
      $$('.qtext [data-noread]', quizHost).forEach(el => {
        el.removeAttribute('data-noread');
        readable(el, Lab.mixText(el));
      });
      [feedback, next].forEach(el => readable(el, Lab.mixText(el)));
    }
    new MutationObserver(quizRead).observe(quizHost, { childList: true, subtree: true });
    quizRead();

    const rows = values => [...new Set(values.map(value => L(value)))].flatMap(text => clips(text).map(clip => [clip, Lab.lang]));
    Lab.readAll(() => rows([
      ...staticPairs, ...navPairs, ...Object.values(words),
      ...Object.values(modeInfo).flatMap(Object.values),
      ...Object.values(specimens).flatMap(item => [item.note, item.underside]),
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again
    ]));
    if (Lab.collectAll && Lab.registerPool) {
      const format = (word, values) => both(...['en', 'zh'].map(lang =>
        word[lang].replace(/\{([nst])\}/g, (_, key) => values[key])));
      Lab.registerPool(() => rows([
        ...quiz.flatMap((item, index) => [
          item.q, ...item.options, item.explain,
          both(Lab.UI.wrong.en + item.options[0].en, Lab.UI.wrong.zh + item.options[0].zh),
          format(Lab.UI.q, { n: index + 1, t: quiz.length })
        ]),
        ...Array.from({ length: quiz.length + 1 }, (_, score) =>
          format(Lab.UI.done, { s: score, t: quiz.length }))
      ]));
    }

    Lab.onLang(() => {
      if (localTitle) {
        localTitle.textContent = '/ ' + L(title);
        document.title = L(title) + ' · ' + L(Lab.UI.home);
      }
      $('meta[name="description"]').content = L(description);
      staticNodes.forEach((el, i) => readable(el, L(staticPairs[i])));
      if (!$('#sound-note p').hidden) put($('#sound-note p'), words.noVoice);
      syncLamp();
      updateAngle();
      renderBench();
      renderTrace();
      renderPhoto();
      renderSpecimens.forEach(render => render());
      quizRead();
    });
  });
})();
