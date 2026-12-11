(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const copy = (en, zh) => ({ en, zh });
  const events = [
    {
      date: copy('March 2, 1930', '1930年3月2日'), progress: 0,
      title: copy('A letter before the march', '出发前的一封信'),
      detail: copy('From Sabarmati Ashram, Gandhi tells the British viceroy why he plans to break the salt laws.', '甘地在萨巴尔马蒂修道院写信给英国驻印度总督，说明他为何打算违反食盐法规。')
    },
    {
      date: copy('March 12, 1930', '1930年3月12日'), progress: 0,
      title: copy('Departing from Sabarmati', '从萨巴尔马蒂出发'),
      detail: copy('Gandhi and his companions leave their ashram near the Sabarmati River. It is a place for study and spiritual practice. They head south through Gujarat.', '甘地和同行者从萨巴尔马蒂河畔的修道院出发。他们曾在这里共同学习和修行。队伍一路向南。')
    },
    {
      date: copy('March 1930 · On the road', '1930年3月 · 进军途中'), progress: 0.48,
      title: copy('On foot through Gujarat', '徒步穿过古吉拉特'),
      detail: copy('The group walks through villages. Gandhi speaks at stops along the way. The photograph shows a moment from March. Its exact date and place are unknown.', '队伍走过一个个村庄。甘地沿途停下来向人群讲话。照片拍于3月，具体日期和地点不详。')
    },
    {
      date: copy('April 1, 1930', '1930年4月1日'),
      title: copy('Across the Tapi River to Surat', '渡过塔皮河，到达苏拉特'),
      detail: copy('The marchers cross the Tapi River to reach Surat. Dandi lies farther south, on the coast.', '队伍渡过塔皮河，到达苏拉特。丹迪还在更南边的海岸上。')
    },
    {
      date: copy('April 6, 1930', '1930年4月6日'), progress: 1,
      title: copy('Salt at Dandi', '在丹迪海边取盐'),
      detail: copy('The group reaches Dandi on April 5. The next morning, Gandhi picks up natural salt on the shore. This publicly breaks the salt law.', '4月5日，队伍抵达丹迪。第二天清晨，甘地在海边拾起天然盐。他用这个动作公开违反了食盐法规。')
    },
    {
      date: copy('May 5, 1930', '1930年5月5日'), progress: 1,
      title: copy('The protests spread', '食盐抗议扩展开来'),
      detail: copy('People in other parts of India break the salt laws, too. Colonial authorities arrest Gandhi on May 5.', '印度其他地方也有人违反食盐法规。5月5日，殖民当局逮捕了甘地。')
    },
    {
      date: copy('August 15, 1947', '1947年8月15日'), progress: 1,
      title: copy('India gains independence', '印度获得独立'),
      detail: copy('British rule ends after a long independence movement. Seventeen years have passed since the Salt March.', '印度经历了长期的独立运动，终于结束英国殖民统治。此时距食盐进军已有17年。')
    }
  ];
  const milestones = [
    {
      date: events[4].date,
      title: copy('Salt protests spread', '食盐抗议扩展开来'),
      detail: copy('After Dandi, people elsewhere make or sell salt without permission. Reporters bring news of the protests to readers in India and abroad.', '丹迪取盐后，印度各地陆续有人自行制盐或售盐。新闻报道让印度和国外的读者了解了这场抗议。')
    },
    {
      date: events[5].date,
      title: copy('Gandhi is arrested', '甘地被捕'),
      detail: copy('Colonial authorities arrest Gandhi. Many other participants are also arrested. The salt protests continue.', '殖民当局逮捕了甘地。许多参与者也被捕。食盐抗议仍在继续。')
    },
    {
      date: copy('March 5, 1931', '1931年3月5日'),
      title: copy('An agreement with Irwin', '甘地与欧文达成协议'),
      detail: copy('Gandhi and Irwin sign an agreement. It allows some coastal residents to make salt for their own use.', '甘地和欧文签署协议。协议允许部分沿海居民为自家制盐。')
    },
    events[6]
  ];

  const words = {
    replay: copy('Replay route', '重播路线'), pause: copy('Pause route', '暂停播放'), resume: copy('Resume route', '继续播放'),
    showStart: copy('Show the start', '查看出发地'), showDandi: copy('Show Dandi', '查看丹迪'),
    ghostLetter: copy('March 2 letter', '3月2日的信'), ghostPhoto: copy('March photograph', '3月的照片'),
    letterPlaced: copy('Letter pinned to March 2.', '信件已固定在3月2日。'),
    photoPlaced: copy('Photo pinned along the route.', '照片已固定在进军途中。'),
    letterRemoved: copy('Letter unpinned.', '信件已取下。'), photoRemoved: copy('Photo unpinned.', '照片已取下。'),
    done: copy('★ Both records are linked to the route.', '★ 两份档案都已与路线关联。'),
    empty: copy('Ready to pin', '可固定档案'), pinned: copy('Pinned to timeline', '已固定在时间线上'),
    seeResults: copy('See results', '查看结果'),
    curriculum: copy('Curriculum: India’s nonviolent resistance movement (Grade 9 world history in China) and Georgia SS7H3a–b.', '对应教材：统编《世界历史》九年级下册“印度的非暴力不合作运动”；佐治亚州课程标准 SS7H3a–b。'),
    film: copy('Gujarat Tourism video about the National Salt Satyagraha Memorial at Dandi', '古吉拉特邦旅游局介绍丹迪国家食盐进军纪念馆的视频')
  };

  const makeQuestion = (q, options, explain) => ({ q, options, answer: 0, explain });
  const questions = [
    makeQuestion(copy('Where did the Salt March begin and end?', '食盐进军从哪里出发，到哪里结束？'), [
      copy('Sabarmati Ashram to Dandi', '从萨巴尔马蒂修道院到丹迪'), copy('Dandi to Sabarmati Ashram', '从丹迪到萨巴尔马蒂修道院'), copy('Surat to the Sabarmati River', '从苏拉特到萨巴尔马蒂河'), copy('Dandi to New Delhi', '从丹迪到新德里')
    ], copy('The marchers walked from inland Sabarmati Ashram to Dandi on the Arabian Sea.', '队伍从内陆的萨巴尔马蒂修道院步行到阿拉伯海边的丹迪。')),
    makeQuestion(copy('Why did the salt law affect so many families?', '食盐法规为什么影响了许多家庭？'), [
      copy('They used salt in everyday life.', '许多家庭日常生活中都要用盐。'), copy('Only farming villages could buy taxed salt.', '只有农业村庄才能购买含税的盐。'), copy('The tax applied to boats that carried salt overseas.', '税款只针对运盐出海的船只。'), copy('The government required every family to make its own salt.', '政府要求每家每户自行制盐。')
    ], copy('Salt was used in cooking and preserving food. The tax took a bigger share of a poor family’s budget.', '做饭和保存食物都用得到盐。贫困家庭收入少，食盐税在他们的预算中占比更大。')),
    makeQuestion(copy('Which order matches the records?', '哪一项符合事件发生的先后顺序？'), [
      copy('Letter → departure → salt at Dandi', '写信→出发→在丹迪取盐'), copy('Departure → salt at Dandi → letter', '出发→在丹迪取盐→写信'), copy('Salt at Dandi → letter → departure', '在丹迪取盐→写信→出发'), copy('Departure → letter → salt at Dandi', '出发→写信→在丹迪取盐')
    ], copy('Gandhi wrote on March 2, left on March 12, and gathered salt on April 6, 1930.', '1930年3月2日甘地写信，3月12日出发，4月6日在丹迪取盐。')),
    makeQuestion(copy('What can the March photograph show directly?', '从3月的照片中，可以直接看到什么？'), [
      copy('The people in one frame walking together', '镜头里一群人一起步行'), copy('Every village on the route', '沿途经过的所有村庄'), copy('The exact day the picture was taken', '拍摄照片的具体日期'), copy('Why each marcher chose to join', '每位步行者加入队伍的原因')
    ], copy('A photograph shows what was in view. The archive dates this one only to March 1930.', '照片记录了镜头所见。这张照片的档案只标明了1930年3月。')),
    makeQuestion(copy('Which pairing links a record to a place it identifies?', '哪一项把档案和档案中注明的地点正确地对应起来？'), [
      copy('The March 2 letter → Sabarmati Ashram', '3月2日的信 → 萨巴尔马蒂修道院'), copy('The March 2 letter → Dandi', '3月2日的信 → 丹迪'), copy('The March photograph → Surat', '3月的照片 → 苏拉特'), copy('The March photograph → Dandi', '3月的照片 → 丹迪')
    ], copy('The letter names the ashram at Sabarmati. The photo’s archive entry gives the month. Its exact location is unknown.', '信件注明了写于萨巴尔马蒂修道院。照片档案只记录了拍摄月份，具体地点不详。')),
    makeQuestion(copy('What made Gandhi’s act at Dandi civil disobedience?', '为什么说甘地在丹迪的做法是公民不服从？'), [
      copy('He openly broke the salt law he opposed.', '他公开违反了自己反对的食盐法规。'), copy('He traveled to a village with friends.', '他和朋友走到一个村庄。'), copy('He bought government-taxed salt.', '他购买了政府征税的盐。'), copy('He waited for independence to be declared.', '他等待印度宣布独立。')
    ], copy('By publicly gathering salt without permission, Gandhi used a nonviolent act to challenge the law.', '甘地公开取盐，违反了当时的食盐法规，用非暴力的方式表达反对。')),
    makeQuestion(copy('How did the Salt March contribute to the wider independence movement?', '食盐进军对印度独立运动有什么影响？'), [
      copy('It drew more people into nonviolent protest.', '它带动更多人参加非暴力抗议。'), copy('It ended British rule that April.', '它在当年4月结束了英国殖民统治。'), copy('It kept news of the salt tax inside Dandi.', '它使食盐税的消息只在丹迪传播。'), copy('It stopped all further campaigns for self-rule.', '它使之后所有争取自治的运动都停止了。')
    ], copy('People elsewhere also challenged the salt laws. The campaign drew attention to the wider struggle for self-rule.', '其他地方的人也开始反对食盐法规。越来越多人关注印度争取自治的运动。')),
    makeQuestion(copy('Which statement places the march and independence correctly in time?', '哪一项正确说出了食盐进军和印度独立的时间？'), [
      copy('The march was in 1930. India gained independence in 1947.', '食盐进军发生在1930年，印度于1947年获得独立。'), copy('The march and independence both happened in 1930.', '食盐进军和印度独立都发生在1930年。'), copy('The march and independence both happened in 1947.', '食盐进军和印度独立都发生在1947年。'), copy('The march began after independence.', '印度独立之后才开始食盐进军。')
    ], copy('The Salt March was one event in a long movement. India gained independence 17 years later.', '食盐进军是长期独立运动中的一次行动。17年后，印度获得独立。'))
  ];

  const priceTotal = total => copy(`${total} tokens total`, `共${total}枚代币`);
  const priceParts = (base, tax) => copy(`${base} for salt + ${tax} in tax`, `盐价${base}枚 ＋ 食盐税${tax}枚`);

  function setupRoute() {
    const map = $('#salt-map');
    const track = $('#salt-route-track');
    const ink = track.cloneNode();
    ink.removeAttribute('id');
    ink.setAttribute('class', 'salt-route-line');
    ink.setAttribute('pathLength', '100');
    track.after(ink);
    const length = track.getTotalLength();
    const walker = $('#salt-walker');
    const range = $('#route-date');
    const play = $('#route-play');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const pins = $$('[data-jump]');

    // Match the Surat stop to the drawn route, even if the path geometry is edited.
    let surat = 0;
    let bestDistance = Infinity;
    for (let step = 1; step < 1000; step++) {
      const point = track.getPointAtLength(length * step / 1000);
      const distance = Math.hypot(point.x - 300, point.y - 261);
      if (distance < bestDistance) {
        bestDistance = distance;
        surat = step / 1000;
      }
    }
    const positions = events.map(event => event.progress ?? surat);
    let index = 1;
    let frame = 0;
    let autostart = true;
    let paused = false;
    let elapsed = 0;
    let start = 0;
    const runningTime = 4800;

    function paintMap(progress, showWalker = true) {
      const point = track.getPointAtLength(progress * length);
      ink.setAttribute('stroke-dasharray', `${progress * 100} 101`);
      ink.style.visibility = progress ? 'visible' : 'hidden';
      walker.setAttribute('transform', `translate(${point.x} ${point.y})`);
      walker.style.visibility = showWalker ? '' : 'hidden';
      map.classList.toggle('reached-coast', showWalker && progress === 1);
    }

    function labelPlay() {
      const label = frame ? words.pause : paused ? words.resume : words.replay;
      play.textContent = Lab.L(reduceMotion.matches ? (index === 4 ? words.showStart : words.showDandi) : label);
    }

    function renderEvent() {
      const event = events[index];
      range.value = index;
      range.setAttribute('aria-valuetext', Lab.L(event.date));
      $('#route-date-label').textContent = Lab.L(event.date);
      $('#route-title').textContent = Lab.L(event.title);
      $('#route-detail').textContent = Lab.L(event.detail);
      pins.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.jump) === index)));
      labelPlay();
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      labelPlay();
    }

    function jump(next) {
      autostart = false;
      paused = false;
      stop();
      index = next;
      paintMap(index === 2 ? 0 : positions[index], index !== 2 && index <= 4);
      renderEvent();
    }

    function animate(now) {
      elapsed = Math.min(now - start, runningTime);
      const fraction = elapsed / runningTime;
      const progress = fraction * fraction * (3 - 2 * fraction);
      const next = progress === 1 ? 4 : progress >= positions[3] ? 3 : progress >= positions[2] ? 2 : 1;
      paintMap(progress);
      if (next !== index) {
        index = next;
        renderEvent();
      }
      if (progress < 1) frame = requestAnimationFrame(animate);
      else stop();
    }

    function playRoute() {
      if (reduceMotion.matches) {
        jump(index === 4 ? 1 : 4);
        return;
      }
      if (!paused) {
        jump(1);
        elapsed = 0;
      }
      paused = false;
      start = performance.now() - elapsed;
      frame = requestAnimationFrame(animate);
      labelPlay();
    }

    play.addEventListener('click', () => {
      if (frame) {
        paused = true;
        stop();
      } else playRoute();
    });
    range.addEventListener('input', () => jump(Number(range.value)));
    pins.forEach(button => button.addEventListener('click', () => jump(Number(button.dataset.jump))));
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches && (frame || paused)) jump(index);
      else labelPlay();
    });
    Lab.onLang(renderEvent);
    paintMap(0);
    renderEvent();

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (autostart && !reduceMotion.matches) playRoute();
    }, { threshold: 0.4 });
    observer.observe(map);
  }

  function setupPrice() {
    const quantity = $('#salt-count');
    const taxToggle = $('#salt-tax');
    const bags = $$('#salt-bags > svg');
    const coinRow = $('#salt-coins');
    const coins = Array.from({ length: 9 }, () => {
      const coin = document.createElement('span');
      coin.className = 'salt-coin';
      coinRow.append(coin);
      return coin;
    });

    function render() {
      const count = Number(quantity.value);
      const base = count * 2;
      const tax = taxToggle.checked ? count : 0;
      $('#salt-count-label').textContent = count;
      $('#salt-total').textContent = Lab.L(priceTotal(base + tax));
      $('#salt-equation').textContent = Lab.L(priceParts(base, tax));
      bags.forEach((bag, i) => bag.classList.toggle('is-filled', i < count));
      coins.forEach((coin, i) => {
        const isTax = i >= base;
        coin.classList.toggle('tax-coin', isTax);
        coin.classList.toggle('inactive', i >= base + tax);
        coin.textContent = isTax ? '+' : '•';
      });
    }

    quantity.addEventListener('input', render);
    taxToggle.addEventListener('change', render);
    Lab.onLang(render);
    render();
  }

  function setupTimeline() {
    const slider = $('#salt-years');
    function render() {
      const event = milestones[Number(slider.value)];
      $('#salt-year-label').textContent = Lab.L(event.date);
      $('#salt-year-title').textContent = Lab.L(event.title);
      $('#salt-year-detail').textContent = Lab.L(event.detail);
      slider.setAttribute('aria-valuetext', Lab.L(event.date));
    }
    slider.addEventListener('input', render);
    Lab.onLang(render);
  }

  function setupPinning() {
    const cards = $$('[data-source]');
    const drop = $('#pin-drop');
    const status = $('#pin-status');
    const placed = new Set();
    let message = null;
    let drag = null;
    let scrollFrame = 0;
    const shortLabel = key => words[key === 'letter' ? 'ghostLetter' : 'ghostPhoto'];

    function render() {
      cards.forEach(card => {
        const key = card.dataset.source;
        const pinned = placed.has(key);
        const target = $(`[data-target="${key}"]`);
        card.setAttribute('aria-pressed', String(pinned));
        target.classList.toggle('is-pinned', pinned);
        $(`#pin-${key}`).textContent = Lab.L(pinned ? words.pinned : words.empty);
        $(`[data-map-record="${key}"]`).hidden = !pinned;
      });
      $('#salt-map-records').hidden = placed.size === 0;
      status.textContent = Lab.L(message);
    }

    function setPin(key, pinned) {
      if (pinned) {
        placed.add(key);
        message = placed.size === cards.length ? words.done : words[`${key}Placed`];
      } else {
        placed.delete(key);
        message = words[`${key}Removed`];
      }
      render();
    }

    function overTimeline(x, y) {
      return drop.contains(document.elementFromPoint(x, y));
    }

    function showGhost() {
      const { ghost, x, y } = drag;
      const left = Math.max(4, Math.min(x + 12, innerWidth - ghost.offsetWidth - 6));
      ghost.style.left = `${left}px`;
      ghost.style.top = `${Math.max(4, y - ghost.offsetHeight - 8)}px`;
      drop.classList.toggle('is-hovered', overTimeline(x, y));
    }

    function scrollWhileDragging() {
      const bottom = 82;
      const top = 88;
      if (drag.y > innerHeight - bottom) window.scrollBy({ top: 8, behavior: 'instant' });
      if (drag.y < top) window.scrollBy({ top: -8, behavior: 'instant' });
      showGhost();
      scrollFrame = requestAnimationFrame(scrollWhileDragging);
    }

    cards.forEach(card => {
      const key = card.dataset.source;
      let suppressClick = false;
      card.addEventListener('click', event => {
        if (!suppressClick || event.detail === 0) setPin(key, !placed.has(key));
        suppressClick = false;
      });
      card.addEventListener('pointerdown', event => {
        if (event.button !== 0 || drag) return;
        suppressClick = false;
        drag = { card, pointer: event.pointerId, x: event.clientX, y: event.clientY };
        card.setPointerCapture(event.pointerId);
      });
      card.addEventListener('pointermove', event => {
        if (drag?.card !== card || drag.pointer !== event.pointerId) return;
        if (!drag.ghost) {
          if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
          drag.ghost = document.createElement('p');
          drag.ghost.className = 'salt-ghost';
          drag.ghost.setAttribute('aria-hidden', 'true');
          drag.ghost.textContent = Lab.L(shortLabel(key));
          $('#records').append(drag.ghost);
          scrollFrame = requestAnimationFrame(scrollWhileDragging);
        }
        drag.x = event.clientX;
        drag.y = event.clientY;
        showGhost();
      });

      function endDrag(event) {
        if (drag?.card !== card || drag.pointer !== event.pointerId) return;
        if (drag.ghost) {
          suppressClick = true;
          cancelAnimationFrame(scrollFrame);
          const over = event.type === 'pointerup' && overTimeline(event.clientX, event.clientY);
          drag.ghost.remove();
          drop.classList.remove('is-hovered');
          if (over) setPin(key, true);
        }
        drag = null;
      }

      card.addEventListener('pointerup', endDrag);
      card.addEventListener('pointercancel', endDrag);
      card.addEventListener('lostpointercapture', endDrag);
    });

    Lab.onLang(render);
  }

  function setupFilm() {
    const container = $('#salt-film-screen');
    const poster = $('#salt-film-poster');
    const play = $('#salt-film-play');
    const close = $('#salt-film-close');
    let frame;

    function localizePlayer(autoplay) {
      frame.title = Lab.L(words.film);
      const lang = Lab.lang === 'zh' ? 'zh-CN' : 'en';
      frame.src = `https://www.youtube-nocookie.com/embed/aYdFXwzZNZY?autoplay=${Number(autoplay)}&rel=0&hl=${lang}&cc_lang_pref=${lang}`;
    }

    play.addEventListener('click', () => {
      frame = document.createElement('iframe');
      localizePlayer(true);
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      poster.hidden = play.hidden = true;
      container.append(frame);
      close.hidden = false;
      close.focus({ preventScroll: true });
    });
    close.addEventListener('click', () => {
      frame.remove();
      frame = null;
      poster.hidden = play.hidden = false;
      play.focus();
      close.hidden = true;
    });
    Lab.onLang(() => {
      if (frame) localizePlayer(false);
    });
  }

  function setupQuiz() {
    const quiz = $('#salt-quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const prompt = $('.salt-quiz .qtext');
    const feedback = $('.salt-quiz .feedback');
    const explanation = $('.salt-quiz .explain');
    const next = $('.salt-quiz .qnext');
    let round = 1;
    prompt.tabIndex = feedback.tabIndex = -1;
    feedback.setAttribute('role', 'group');
    feedback.setAttribute('aria-describedby', 'salt-quiz-explanation');
    explanation.id = 'salt-quiz-explanation';

    function labelNext() {
      if (round === questions.length) next.textContent = Lab.L(words.seeResults);
    }
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        labelNext();
        feedback.focus();
      } else if (event.target === next) {
        round = round > questions.length ? 1 : round + 1;
        prompt.focus();
      }
    });
    Lab.onLang(labelNext);
  }

  function setupNavigation() {
    const nav = $('.lab-nav');
    const footer = $('.lab-footer > p');
    const theme = nav.querySelector('.lab-theme');
    const voice = nav.querySelector('.lab-voice');
    const labels = [
      [nav.querySelector('.home'), Lab.UI.home],
      [nav.querySelector('.crumb a'), copy(Lab.subject.en, Lab.subject.zh)],
      [theme, Lab.UI.theme],
      [voice, copy('Read-aloud voice', '朗读声音')]
    ];
    // The shared shell builds the lesson breadcrumb and footer once the catalog lists the page.
    const lessonTitle = copy('Follow the Salt March Through Two Records', '沿着地图和档案读懂食盐进军');
    if (!Lab.topic) {
      const current = document.createElement('span');
      current.className = 't';
      current.dataset.zh = `/ ${lessonTitle.zh}`;
      current.textContent = `/ ${lessonTitle.en}`;
      nav.querySelector('.crumb').append(current);
      footer.before($('#salt-footer-links').content.cloneNode(true));
      Lab.translate(nav);
      Lab.translate(footer.parentElement);
    }
    Lab.onLang(() => {
      footer.textContent = Lab.L(words.curriculum);
      if (!Lab.topic) document.title = `${Lab.L(lessonTitle)} · ${Lab.L(Lab.UI.home)}`;
      labels.forEach(([control, label]) => control.setAttribute('aria-label', Lab.L(label)));
      theme.title = Lab.L(Lab.UI.theme);
      voice.title = voice.getAttribute('aria-label');
      nav.querySelectorAll('.lab-lang button').forEach(button => {
        const isEnglish = button.dataset.lang === 'en';
        button.lang = isEnglish ? 'en' : 'zh-CN';
        button.setAttribute('aria-label', isEnglish ? 'English' : '中文');
        button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      });
    });
  }

  function setupReading() {
    const combine = (parts, lang) => parts.map((part, i) =>
      i === parts.length - 1 || /[.!?。！？]$/.test(part) ? part : part + (lang === 'zh' ? '。' : '.')
    ).join(lang === 'zh' ? '' : ' ');
    const plain = block => {
      const clone = block.cloneNode(true);
      clone.querySelectorAll('rt,rp,.py,[aria-hidden="true"]').forEach(annotation => annotation.remove());
      return clone.textContent.trim();
    };
    $$('[data-read]').forEach(button => {
      button.addEventListener('click', () => {
        const panel = document.getElementById(button.dataset.read);
        const date = document.getElementById(panel.dataset.speechDate);
        Lab.speak(combine([date, ...panel.querySelectorAll('h2,h3,p')].map(plain), Lab.lang));
      });
    });

    const priceStates = [1, 2, 3].flatMap(count => [0, count].flatMap(tax => [priceTotal(count * 2 + tax), priceParts(count * 2, tax), copy(String(count), String(count))]));
    const eventText = [...events, ...milestones].flatMap(({ date, title, detail }) => [date, title, detail,
      copy(combine([date.en, title.en, detail.en], 'en'), combine([date.zh, title.zh, detail.zh], 'zh'))]);
    const panelText = [...Object.values(words), ...priceStates, ...eventText];
    const staticText = $$('.salt [data-zh], .lab-nav [data-zh], .lab-footer [data-zh]')
      .map(el => copy(el.dataset.en ?? plain(el), el.dataset.zh));
    const toRows = (texts, langs) => langs.flatMap(lang => texts.map(value => [value[lang], lang]));

    const format = (value, fields) => copy(...['en', 'zh'].map(lang =>
      value[lang].replace(/\{(\w+)\}/g, (_, key) => fields[key])));
    const total = questions.length;
    const quizUi = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...questions.map(({ options, answer }) => copy(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh)),
      ...Array.from({ length: total }, (_, i) => format(Lab.UI.q, { n: i + 1, t: total })),
      ...Array.from({ length: total + 1 }, (_, s) => format(Lab.UI.done, { s, t: total }))];
    Lab.readAll(() => [...toRows([...staticText, ...panelText, ...quizUi], [Lab.lang]), ...Lab.blockTexts($('.salt'))]);
    if (Lab.collectAll) {
      const quizPool = questions.flatMap(({ q, options, explain }) => [q, ...options, explain]);
      Lab.registerPool(toRows([...panelText, ...quizUi, ...quizPool], ['en', 'zh']));
    }
  }

  Lab.ready(() => {
    setupRoute();
    setupPrice();
    setupPinning();
    setupTimeline();
    setupFilm();
    setupQuiz();
    setupNavigation();
    setupReading();
  });
})();
