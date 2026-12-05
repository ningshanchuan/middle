'use strict';

Lab.ready(() => {
  const { $, $$, L } = Lab;
  const { pair, routes, scenarios, copy, quiz } = YouthFutures;
  const blank = pair('', '');
  const format = (value, fields) => pair(...['en', 'zh'].map(lang =>
    value[lang].replaceAll(/\{(\w+)\}/g, (token, key) => fields[key] ?? token)));
  const routeNames = Object.fromEntries($$('[data-route]').map(card => {
    const title = $('h3', card);
    return [card.dataset.route, pair(title.dataset.en ?? title.textContent, title.dataset.zh)];
  }));

  function put(element, value) {
    const text = L(value);
    if (element.dataset.futuresText !== text) {
      element.dataset.futuresText = text;
      element.textContent = text;
    }
  }

  const title = $('h1');
  const nav = $('.lab-nav');
  const crumb = $('.crumb', nav);
  if (crumb) {
    const subject = $('a span', crumb);
    subject.dataset.en = 'Civics';
    subject.dataset.zh = '道德与法治';
    const suffix = $('.t', crumb) ?? document.createElement('span');
    suffix.className = 't';
    const topic = document.createElement('span');
    topic.dataset.zh = '走向未来的少年';
    topic.textContent = 'Youth futures';
    suffix.replaceChildren('/ ', topic);
    if (!suffix.isConnected) crumb.append(suffix);
  }
  const footer = $('.lab-footer');
  $(':scope > p', footer).replaceChildren();
  if (!$('.pn', footer)) {
    footer.insertAdjacentHTML('afterbegin', `
      <div class="pn">
        <a class="card prev" href="china-world.html" data-lab-link>
          <small data-zh="道德与法治">Civics</small><b data-zh="中国与世界">China and the world</b>
        </a>
        <a class="card next" href="../projects/career-shadowing.html" data-lab-link>
          <small data-zh="继续探索">Keep exploring</small><b data-zh="职业体验">Try a job shadow</b>
        </a>
      </div>`);
  }

  const planner = $('#planner');
  const host = $('#plan-slots');
  const template = $('#plan-template');
  const slots = copy.planNames.map((name, index) => {
    const card = template.content.firstElementChild.cloneNode(true);
    host.append(card);
    const nameHeading = $('[data-plan-name]', card);
    const select = $('[data-route-choice]', card);
    const radios = $$('[data-step-copy]', card).map(text => text.parentElement.firstElementChild);
    select.dataset.readSelection = '';
    select.id = `route-${index}`;
    select.parentElement.htmlFor = select.id;
    for (const key of Object.keys(routes)) {
      const option = document.createElement('option');
      option.value = key;
      select.append(option);
    }
    select.value = Object.keys(routes)[index];
    radios.forEach(radio => { radio.name = `first-step-${index}`; });
    radios[0].checked = true;
    return {
      name, nameHeading, select, radios, labels: $$('[data-step-copy]', card),
      milestone: $('[data-milestone]', card), status: $('[data-plan-status]', card),
      hours: $$('.futures-hours span', card)
    };
  });
  Lab.translate(document);

  const budget = $('#week-budget');
  const preferred = $('#preferred-plan');
  const reason = $('#plan-reason');
  const comparison = $('#plan-comparison');
  const defense = $('#plan-defense');
  const formatHours = (value, hours) => format(value, { hours, unit: hours === 1 ? 'hour' : 'hours' });
  const stepLabel = step => {
    const cost = formatHours(step.bus ? copy.cost : copy.homeCost, step.hours);
    return pair(`${step.action.en} (${cost.en})`, `${step.action.zh}（${cost.zh}）`);
  };
  const slotText = (slot, key) => {
    const route = routeNames[key];
    return pair(`${slot.name.en} · ${route.en}`, `${slot.name.zh} · ${route.zh}`);
  };

  function renderPlan() {
    const situation = scenarios[$('input[name="situation"]:checked', planner).value];
    put(budget, situation.description);
    const plans = slots.map((slot, index) => {
      const key = slot.select.value;
      for (const option of slot.select.options) {
        option.disabled = option.value === slots[1 - index].select.value;
        put(option, routeNames[option.value]);
      }
      put(slot.nameHeading, slot.name);
      slot.select.setAttribute('aria-label', slotText(slot, key)[Lab.lang]);
      const steps = routes[key];
      slot.labels.forEach((label, i) => put(label, stepLabel(steps[i])));
      const step = steps[Number(slot.radios[1].checked)];
      const spare = situation.hours - step.hours;
      const busBlocked = step.bus && !situation.bus;
      const blocked = busBlocked || spare < 0;
      const status = busBlocked ? copy.blocked : spare < 0 ? formatHours(copy.over, -spare) : formatHours(copy.fit, spare);
      put(slot.status, status);
      slot.status.toggleAttribute('data-blocked', blocked);
      put(slot.milestone, step.milestone);
      slot.hours.forEach((cell, i) => {
        cell.toggleAttribute('data-used', i < step.hours);
        cell.toggleAttribute('data-available', i < situation.hours);
      });
      return { step, spare, blocked };
    });

    const feasible = plans.filter(plan => !plan.blocked).length;
    put(comparison, [copy.neitherFits, copy.oneFits, copy.bothFit][feasible]);
    const plan = plans[preferred.value];
    let feedback = copy.choose;
    if (plan && reason.value) {
      if (plan.blocked) feedback = copy.revise;
      else if (reason.value === 'time') feedback = formatHours(copy.time, plan.spare);
      else if (reason.value === 'access') feedback = plan.step.bus ? copy.accessConflict : copy.access;
      else feedback = copy.skill;
    }
    put(defense, feedback);
  }

  const quizCount = 8;
  const box = $('#quiz-box');
  Lab.quiz(box, quiz, { count: quizCount });
  const question = $('.qtext', box);
  const feedback = $('.feedback', box);
  const explanation = $('.explain', box);
  const next = $('.qnext', box);
  question.tabIndex = -1;
  feedback.id = 'futures-quiz-feedback';
  feedback.setAttribute('role', 'status');
  explanation.id = 'futures-quiz-explanation';
  next.setAttribute('aria-describedby', `${feedback.id} ${explanation.id}`);
  box.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      Lab.stopSpeech();
      next.focus();
    } else if (event.target === next) {
      Lab.stopSpeech();
      question.focus();
    }
  });
  planner.addEventListener('change', () => {
    Lab.stopSpeech();
    renderPlan();
  });

  const image = $('.futures-photo img');
  Lab.onLang(() => {
    document.title = `${Lab.lang === 'zh' ? title.dataset.zh : title.dataset.en} · ${L(Lab.UI.home)}`;
    image.alt = L(copy.image);
    const switcher = $('.lab-lang', nav);
    switcher.setAttribute('role', 'group');
    switcher.setAttribute('aria-label', L(copy.language));
    $('.home', nav).setAttribute('aria-label', L(Lab.UI.home));
    if (crumb && Lab.subject) $('a', crumb).setAttribute('aria-label', L(Lab.subject));
    $$('[data-lang]', switcher).forEach(button => {
      button.lang = button.dataset.lang === 'zh' ? 'zh-CN' : 'en';
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
    for (const [selector, label] of [['.lab-voice', copy.voice], ['.lab-theme', Lab.UI.theme]]) {
      const button = $(selector, nav);
      button.title = L(label);
      button.setAttribute('aria-label', L(label));
    }
    renderPlan();
  });

  const rows = pairs => pairs.flatMap(value => [[value.en, 'en'], [value.zh, 'zh']]);
  const staticPairs = $$('[data-zh]').map(el => pair(el.dataset.en ?? el.textContent, el.dataset.zh));
  const range = (length, start = 0) => Array.from({ length }, (_, i) => start + i);
  const wrong = item => {
    const answer = item.options[item.answer];
    return pair(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh);
  };
  const quizBank = quiz.flatMap(item => [item.q, ...item.options, item.explain, wrong(item)]);
  const quizUi = [
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...range(quizCount, 1).map(n => format(Lab.UI.q, { n, t: quizCount })),
    ...range(quizCount + 1).map(s => format(Lab.UI.done, { s, t: quizCount }))
  ];
  Lab.readAll(() => rows([
    ...staticPairs, ...Object.values(routeNames),
    ...Object.values(scenarios).map(scenario => scenario.description),
    ...Object.values(routes).flatMap(steps => steps.flatMap(step => [stepLabel(step), step.milestone])),
    ...slots.flatMap(slot => [slot.name, ...Object.keys(routes).map(key => slotText(slot, key))]),
    copy.blocked, copy.neitherFits, copy.oneFits, copy.bothFit,
    copy.choose, copy.revise, copy.access, copy.accessConflict, copy.skill,
    copy.image, copy.language, copy.voice, Lab.UI.theme,
    ...range(4).flatMap(hours => [formatHours(copy.fit, hours), formatHours(copy.time, hours)]),
    ...[1, 2].map(hours => formatHours(copy.over, hours)),
    ...quizUi
  ]));
  Lab.readAll(() => [...Lab.blockTexts(), ['EN', 'en'], ['中文', 'zh'], ['拼', 'zh']]);
  if (Lab.collectAll && Lab.registerPool) Lab.registerPool(rows(quizBank));
  else Lab.readAll(() => rows(quizBank));

  function textToRead(element) {
    if (element === image) return [image.alt];
    if (element instanceof HTMLSelectElement) return [element.selectedOptions[0].textContent];
    if (element === question && $('small', question)) {
      return [$('small', question).textContent, ...(Lab.readUnits(question)?.parts ?? [])];
    }
    if (element.dataset.zh !== undefined) {
      return [Lab.lang === 'zh' ? element.dataset.zh : element.dataset.en ?? element.textContent];
    }
    if (element.dataset.futuresText !== undefined) return [element.dataset.futuresText];
    const clone = element.cloneNode(true);
    $$('rt, rp, [aria-hidden="true"]', clone).forEach(node => node.remove());
    return [clone.textContent];
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-read-area]');
    if (!button) return;
    const area = $(button.dataset.readArea);
    const targets = $$('[data-zh], [data-futures-text], [data-read-selection], img, .qtext, .opt, .feedback, .explain, .qnext', area);
    const queue = targets
      .filter(element => element.getClientRects().length && !element.matches('option, [data-read-area]'))
      .flatMap(textToRead)
      .map(text => text.trim()).filter(Boolean);
    const lang = Lab.lang;
    let index = 0;
    Lab.stopSpeech();
    function readNext(completed) {
      if (completed === false || index >= queue.length) return;
      const text = queue[index++];
      Lab.speak(text, { lang, inner: index < queue.length, onend: readNext });
    }
    readNext();
  });
});
