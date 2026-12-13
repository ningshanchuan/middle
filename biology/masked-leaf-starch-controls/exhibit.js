(() => {
  'use strict';

  const B = (en, zh) => ({en, zh});
  const positions = [
    {x:159, label:B('Near the base', '靠近叶基')},
    {x:244, label:B('Middle', '居中')},
    {x:329, label:B('Near the tip', '靠近叶尖')}
  ];
  const text = {
    opaque:B('Opaque strip', '不透光盖条'),
    clear:B('Clear strip', '透明盖条'),
    destarched:B('Destarched leaf', '已暗处理的叶片'),
    old:B('Leaf with old starch', '保留原有淀粉的叶片'),
    setup:B('Light setup', '光照设置'),
    prepared:B('Decolorized leaf', '脱色后的叶片'),
    result:B('Iodine result', '碘液检验结果'),
    developing:B('Stain developing', '正在显色'),
    paused:B('Stain paused', '显色已暂停'),
    pause:B('Pause stain', '暂停显色'),
    resume:B('Resume stain', '继续显色'),
    inspect:B('Inspect mid-stain', '查看显色中途'),
    lit:B('Receives light', '有光照'),
    shaded:B('Light blocked', '光线被挡住'),
    pale:B('Pale before iodine', '加碘液前呈浅色'),
    ink:B('Blue-black', '蓝黑色'),
    gold:B('Yellow-brown', '黄褐色'),
    needsLabel:B('Choose a color', '选择颜色'),
    label:B('Your label', '你的标签'),
    setupOpaque:B('The opaque strip blocks light. The rest of the leaf receives light.', '不透光的盖条挡住光线。叶片其余部位仍能受光。'),
    setupClear:B('The clear strip lets light reach the covered area.', '光能穿过透明盖条，照到盖住的部位。'),
    preparedNote:B('The strip is off and the green pigment is gone. The stain will be easier to see.', '已取下盖条，叶片也已脱色。滴上碘液后，颜色变化会更容易看清。'),
    developingNote:B('Iodine is spreading across the prepared leaf.', '碘液正在脱色后的叶片上铺开。'),
    pausedNote:B('Resume the stain or show the final result.', '可以继续显色，也可以直接查看结果。'),
    resultOpaque:B('Starch shows up in the uncovered area. The shaded band stays yellow-brown.', '未盖住处检出淀粉。遮光处仍呈黄褐色。'),
    resultClear:B('Both areas received light. Starch shows up in both.', '两处都能受光，也都检出了淀粉。'),
    resultOld:B('Old starch also turns blue-black. The stain cannot tell us when it formed.', '原有的淀粉也会显蓝黑色。单凭颜色无法判断淀粉是在何时形成的。'),
    compareOpaque:B('Starch detected only in the uncovered area.', '只有未盖住处检出淀粉。'),
    compareOld:B('Both areas turn blue-black. Old starch can hide the band.', '两处均显蓝黑色。原有淀粉可能让浅色带消失。'),
    compareClear:B('Starch detected in both areas.', '两处都检出淀粉。'),
    refStarch:B('Blue-black. The known starch sample is the positive control.', '蓝黑色。已知含淀粉的样品是阳性对照。'),
    refWater:B('Yellow-brown. Water is the negative control.', '黄褐色。水是不含淀粉的阴性对照。'),
    noteReady:B('Use the leaf to choose color labels for both areas.', '根据叶片的显色结果，给两处加上颜色标签。'),
    noteWait:B('Show the final iodine result to label the colors.', '请先查看最终显色结果，再加上颜色标签。')
  };

  function question(q, correct, other, another, explain) {
    return {q, options:[correct, other, another], answer:0, explain};
  }
  const quiz = [
    question(B('Why keep the plant in darkness before the trial?', '实验前为什么要把植物放在暗处？'),
      B('To reduce starch already in the leaves', '减少叶片原有的淀粉'), B('To remove the green pigment', '除去叶片的绿色色素'), B('To make iodine react faster', '加快碘液显色'),
      B('The plant uses stored starch in darkness. With less leftover starch, a dark stain gives clearer evidence of starch formed during the trial.', '植物在暗处会消耗原有淀粉。原有淀粉越少，显色越能反映实验中新积累的淀粉。')),
    question(B('Which two areas form the first comparison?', '实验中首先比较哪两个部位？'),
      B('Covered and uncovered areas of the same leaf', '同一片叶上盖住和未盖住的部位'), B('The tips of two different plants', '两株植物的叶尖'), B('A leaf tested with iodine and a leaf left green', '加碘液的叶片与保持绿色的叶片'),
      B('Areas on the same leaf share the plant’s water supply and the time in the setup.', '同一片叶的两处共用水分来源，接受实验处理的时间也相同。')),
    question(B('After adding iodine, what does a blue-black area show?', '加碘液后，显蓝黑色的部位说明了什么？'),
      B('The test detected starch there', '该处检出了淀粉'), B('The leaf lost extra water there', '该处失去了较多水分'), B('The green pigment is darker there', '该处的绿色色素较深'),
      B('Iodine turns blue-black with enough starch. Removing green pigment helps us see the change.', '有足够淀粉时，碘液会显蓝黑色。脱色后，这种变化更容易看清。')),
    question(B('Which sample works as a positive control for the iodine test?', '哪种样品可作为碘液检验的阳性对照？'),
      B('A sample known to contain starch', '已知含淀粉的样品'), B('Water alone', '只有水的样品'), B('An untested leaf from an unknown plant', '来历不明且未经检验的叶片'),
      B('Known starch should turn blue-black with the same iodine. This checks that the test can detect starch.', '同一份碘液应能使已知含淀粉的样品显蓝黑色。这样可以检查碘液是否有效。')),
    question(B('Which comparison checks whether covering the leaf itself affected the result?', '哪项比较有助于判断盖条本身是否影响了结果？'),
      B('A clear strip of the same size, attached the same way', '换用大小和固定方式相同的透明盖条'), B('A thicker strip that also blocks light', '换用更厚的不透光盖条'), B('A second sample of known starch', '再用一个已知含淀粉的样品'),
      B('The clear strip covers the leaf while letting light through. That helps separate covering from shading.', '透明盖条同样盖住叶片，但允许光通过。这样有助于区分盖条和遮光的影响。')),
    question(B('A shaded patch stays yellow-brown. What can you report?', '遮光处仍呈黄褐色。可以记录什么？'),
      B('The test did not detect starch in the patch', '该处未检出淀粉'), B('There are no sugars of any kind in the patch', '该处完全没有糖'), B('The patch made sugar at the same rate as the rest', '该处制造糖的速度和其余部位相同'),
      B('A small amount of starch could be below the test’s detection limit. Soluble sugars need a different test.', '少量淀粉可能检不出来。检验可溶性糖需要用别的方法。')),
    question(B('Why might the whole leaf turn blue-black if you skip destarching?', '跳过暗处理，为什么整片叶可能都显蓝黑色？'),
      B('Old starch remains in the shaded area', '遮光处仍有原先储存的淀粉'), B('Opaque strips let more light through', '不透光盖条透过了更多光'), B('Darkness makes iodine turn blue-black on its own', '碘液在黑暗中自行变成蓝黑色'),
      B('Iodine gives the same color with old and newly made starch.', '原有淀粉和新积累的淀粉遇到碘液，都会显蓝黑色。')),
    question(B('Which cell structure captures light energy for making sugars?', '哪种细胞结构能吸收光能，帮助植物制造糖？'),
      B('The chloroplast, which contains chlorophyll', '含有叶绿素的叶绿体'), B('The cell wall, which supports the cell', '支撑细胞的细胞壁'), B('The nucleus, which holds genetic information', '含有遗传信息的细胞核'),
      B('Chlorophyll in chloroplasts absorbs light. The plant can store some of the sugars it makes as starch.', '叶绿体中的叶绿素能吸收光能。植物能把制造的一部分糖转成淀粉储存。'))
  ];

  Lab.ready(() => {
    const { $, $$, L } = Lab;
    const bench = $('#starch-bench');
    const slider = $('#mask-position');
    const oldStarch = $('#old-starch');
    const reference = $('#reference-sample');
    const wipe = $('#wipe-rect');
    const leaf = $('.main-leaf');
    const comparison = $('#comparison-tray');
    const notebook = $('#notebook');
    const pause = $('#stain-pause');
    const notes = [$('#note-covered'), $('#note-exposed')];
    const noteTags = [$('#tag-covered'), $('#tag-exposed')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const defaults = {position:1, mask:'opaque', old:false, stage:'result'};
    const trial = {...defaults};
    let animation = null;
    let paused = false;
    let drag = null;

    function sayIn(element, value) {
      if (element.dataset.rendered !== value) {
        element.dataset.rendered = value;
        element.textContent = value;
      }
    }

    // Both trials use the same starting leaf and exposure. The simplified test is binary.
    function coveredHasStarch(mask) {
      return trial.old || mask === 'clear';
    }

    function region(id, value, tone) {
      const message = L(value);
      $(`#${id}-swatch`).dataset.tone = tone;
      sayIn($(`#${id}-state`), message);
      sayIn($(`#note-${id}-reading`), message);
    }

    function renderStage() {
      const opaque = trial.mask === 'opaque';
      const positive = coveredHasStarch(trial.mask);
      const ready = trial.stage === 'result' && !animation;
      const stageName = animation ? (paused ? text.paused : text.developing) : text[trial.stage];
      const count = $('#test-count');
      sayIn($('#phase-name'), L(stageName));
      sayIn(pause, L(animation ? (paused ? text.resume : text.pause) : text.inspect));
      count.hidden = !ready;
      if (ready) {
        const hits = positive ? 2 : 1;
        const display = Lab.lang === 'zh' ? `${hits} / 2 处检出淀粉` : `${hits} of 2 areas tested positive`;
        sayIn(count, display);
      }
      bench.dataset.stage = trial.stage;
      bench.dataset.maskType = notebook.dataset.maskType = trial.mask;
      comparison.dataset.stage = notebook.dataset.stage = trial.stage;
      for (const button of $$('[data-phase]', bench)) {
        button.setAttribute('aria-pressed', String(button.dataset.phase === trial.stage));
      }

      let note;
      if (trial.stage === 'setup') {
        region('covered', opaque ? text.shaded : text.lit, opaque ? 'shade' : 'green');
        region('exposed', text.lit, 'green');
        note = opaque ? text.setupOpaque : text.setupClear;
      } else if (trial.stage === 'prepared' || animation) {
        region('covered', animation ? stageName : text.pale, 'pale');
        region('exposed', animation ? stageName : text.pale, 'pale');
        note = animation ? (paused ? text.pausedNote : text.developingNote) : text.preparedNote;
      } else {
        region('covered', positive ? text.ink : text.gold, positive ? 'ink' : 'gold');
        region('exposed', text.ink, 'ink');
        if (trial.old) note = text.resultOld;
        else note = opaque ? text.resultOpaque : text.resultClear;
      }
      sayIn($('#trial-note'), L(note));
      $('#color-table').hidden = !ready;
      $('#table-wait').hidden = ready;
      sayIn($('#note-stage'), L(ready ? text.noteReady : text.noteWait));
      notes.forEach(select => { select.disabled = !ready; });
      renderTags();
      renderComparison();
    }

    function renderComparison() {
      const positive = coveredHasStarch('opaque');
      $('#compare-amber').style.display = positive ? 'none' : '';
      let captions;
      if (trial.stage === 'setup') captions = [text.setupOpaque, text.setupClear];
      else if (trial.stage === 'prepared') captions = [text.prepared, text.prepared];
      else if (animation) captions = paused ? [text.paused, text.paused] : [text.developing, text.developing];
      else captions = [positive ? text.compareOld : text.compareOpaque, text.compareClear];
      sayIn($('#opaque-caption'), L(captions[0]));
      sayIn($('#clear-caption'), L(captions[1]));
      const cell = $('#table-opaque');
      cell.dataset.tone = positive ? 'ink' : 'gold';
      sayIn(cell, L(positive ? text.ink : text.gold));
      const starch = reference.value === 'starch';
      $('#reference-well').dataset.tone = starch ? 'ink' : 'gold';
      sayIn($('#reference-caption'), L(starch ? text.refStarch : text.refWater));
    }

    function renderTags() {
      for (const [index, select] of notes.entries()) {
        const tag = noteTags[index];
        tag.hidden = !select.value || trial.stage !== 'result' || !!animation;
        if (select.value) sayIn(tag, L(labelText(text[select.value])));
      }
    }

    function labelText(color) {
      return B(`${text.label.en} · ${color.en}`, `${text.label.zh} · ${color.zh}`);
    }

    function renderPosition(index) {
      const position = positions[index];
      const {x} = position;
      const near = L(position.label);
      slider.value = index;
      slider.setAttribute('aria-valuetext', near);
      sayIn($('#position-value'), near);
      $('#cover-art').setAttribute('transform', `translate(${x} 0)`);
      $('#trial-band-rect').setAttribute('x', x);
      $('#band-location').setAttribute('transform', `translate(${x} 0)`);
    }

    function render() {
      renderPosition(drag?.position ?? trial.position);
      oldStarch.checked = trial.old;
      for (const button of $$('[data-mask]', bench)) {
        button.setAttribute('aria-pressed', String(button.dataset.mask === trial.mask));
      }
      $('#trial-amber').style.display = coveredHasStarch(trial.mask) ? 'none' : '';
      const condition = [L(text[trial.mask]), L(trial.old ? text.old : text.destarched)].join(' · ');
      sayIn($('#notebook-condition'), condition);
      renderStage();
    }

    function cancelReveal() {
      if (!animation) return;
      animation.onfinish = null;
      animation.cancel();
      animation = null;
      paused = false;
    }

    function replay(midway = false) {
      cancelReveal();
      trial.stage = 'result';
      if (!motion.matches && wipe.animate) {
        // Animate the width of a single clip. Leaf art and hatching are reusable SVG shapes.
        animation = wipe.animate([{width:'40px'}, {width:'560px'}], {duration:2100, easing:'cubic-bezier(.42,0,.33,1)'});
        if (midway) {
          animation.pause();
          animation.currentTime = 1050;
          paused = true;
        }
        animation.onfinish = () => {
          animation = null;
          paused = false;
          renderStage();
        };
      }
      renderStage();
    }

    function clearLabels() {
      for (const select of notes) select.value = '';
    }

    function setPosition(index) {
      if (index !== trial.position) {
        clearLabels();
        trial.position = index;
      }
      render();
    }

    function startDrag(event) {
      if (drag || !event.isPrimary || event.button !== 0) return;
      drag = {id:event.pointerId, position:trial.position, control:event.currentTarget};
    }

    function previewPosition(index) {
      if (drag) drag.position = index;
      renderPosition(index);
    }

    function finishDrag(event, commit) {
      if (!drag || (event && event.pointerId !== drag.id)) return;
      const {position, cancelled} = drag;
      drag = null;
      setPosition(commit && !cancelled ? position : trial.position);
    }

    function moveOnLeaf(event) {
      if (drag?.id !== event.pointerId || drag.control !== leaf || drag.cancelled) return;
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(leaf.getScreenCTM().inverse());
      previewPosition(Math.max(0, Math.min(2, Math.round((point.x - positions[0].x - 42) / 85))));
    }

    for (const select of notes) {
      for (const [value, label] of [['', text.needsLabel], ['gold', text.gold], ['ink', text.ink]]) {
        select.add(new Option(label.en, value));
        select.lastElementChild.dataset.zh = label.zh;
      }
      select.addEventListener('change', renderTags);
    }
    for (const button of $$('[data-mask]', bench)) {
      button.addEventListener('click', () => {
        if (trial.mask === button.dataset.mask) return;
        cancelReveal();
        clearLabels();
        trial.mask = button.dataset.mask;
        render();
      });
    }
    for (const button of $$('[data-phase]', bench)) {
      button.addEventListener('click', () => {
        if (button.dataset.phase === 'result') {
          replay();
          return;
        }
        cancelReveal();
        trial.stage = button.dataset.phase;
        renderStage();
      });
    }
    slider.addEventListener('pointerdown', startDrag);
    slider.addEventListener('input', () => {
      if (drag?.control === slider) previewPosition(drag.cancelled ? trial.position : slider.valueAsNumber);
      else setPosition(slider.valueAsNumber);
    });
    leaf.addEventListener('pointerdown', event => {
      startDrag(event);
      if (drag?.control !== leaf || drag.id !== event.pointerId) return;
      leaf.setPointerCapture(event.pointerId);
      moveOnLeaf(event);
    });
    leaf.addEventListener('pointermove', moveOnLeaf);
    leaf.addEventListener('lostpointercapture', event => finishDrag(event, false));
    window.addEventListener('pointerup', event => finishDrag(event, true));
    window.addEventListener('pointercancel', event => finishDrag(event, false));
    window.addEventListener('blur', () => finishDrag(null, false));
    window.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !drag) return;
      drag.cancelled = true;
      renderPosition(trial.position);
    });
    oldStarch.addEventListener('change', () => {
      cancelReveal();
      clearLabels();
      trial.old = oldStarch.checked;
      render();
    });
    reference.addEventListener('change', renderComparison);
    $('#stain-replay').addEventListener('click', () => replay());
    $('#stain-finish').addEventListener('click', () => {
      cancelReveal();
      trial.stage = 'result';
      renderStage();
    });
    pause.addEventListener('click', () => {
      if (!animation) return replay(true);
      paused = !paused;
      if (paused) animation.pause();
      else animation.play();
      renderStage();
    });
    $('#stain-reset').addEventListener('click', () => {
      finishDrag(null, false);
      Object.assign(trial, defaults);
      reference.value = 'starch';
      clearLabels();
      render();
      replay();
    });
    function updateMotion() {
      pause.hidden = motion.matches;
      if (motion.matches && animation) {
        cancelReveal();
        renderStage();
      }
    }
    motion.addEventListener('change', updateMotion);
    updateMotion();

    const photo = $('#moss-photo');
    const marker = $('#cell-marker');
    const cellButton = $('#show-cell');
    const alt = B('Moss leaf cells with green chloroplasts and pale starch grains', '藓类叶细胞，能看见绿色的叶绿体和浅色淀粉粒');
    function noPhoto() {
      photo.hidden = cellButton.hidden = $('#cell-key').hidden = true;
      marker.setAttribute('hidden', '');
      $('#moss-fallback').hidden = false;
    }
    photo.addEventListener('error', noPhoto);
    if (photo.complete && !photo.naturalWidth) noPhoto();
    cellButton.addEventListener('click', () => {
      const marked = !marker.toggleAttribute('hidden');
      $('#cell-key').hidden = !marked;
      cellButton.setAttribute('aria-pressed', String(marked));
    });

    Lab.onLang(() => {
      photo.alt = L(alt);
      render();
    });
    const quizBox = $('#starch-quiz');
    Lab.quiz(quizBox, quiz, {count:quiz.length});
    const quizPrompt = $('.qtext', quizBox);
    const quizNext = $('.qnext', quizBox);
    $('.feedback', quizBox).setAttribute('role', 'status');
    quizPrompt.tabIndex = -1;
    quizBox.addEventListener('click', event => {
      if (event.detail !== 0) return;
      if (event.target.closest('.opt')) quizNext.focus();
      if (event.target === quizNext) quizPrompt.focus();
    });

    const pairs = values => values.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
    const readControls = $$('main :is(button,option,legend,label,summary,a,small,.range-ends span,#moss-fallback,#cell-key,#table-wait,.starch-details p)[data-zh]')
      .map(el => B(el.dataset.en || el.textContent, el.dataset.zh));
    const conditions = [text.opaque, text.clear].flatMap(mask => [text.old, text.destarched].map(start =>
      B(`${mask.en} · ${start.en}`, `${mask.zh} · ${start.zh}`)));
    const quizFeedback = [B('Correct!', '答对了！'), B('Next question', '下一题'), B('Play again', '再来一轮'),
      ...quiz.map(q => B(`Not quite. Answer: ${q.options[q.answer].en}`, `不对，正确答案：${q.options[q.answer].zh}`))];
    Lab.readAll?.(() => [
      ...pairs([...readControls, ...conditions, ...quizFeedback, labelText(text.ink), labelText(text.gold),
        ...Object.values(text).filter(value => value !== text.label)]),
      ['CC BY-SA 4.0', 'en'], ['CC BY-SA 4.0', 'zh']
    ]);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(pairs(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }

    // Deep links leave the opening ready to play when the exhibit first enters view.
    render();
    const intro = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      intro.disconnect();
      replay();
    });
    intro.observe(leaf);
    bench.addEventListener('pointerdown', () => intro.disconnect(), {once:true});
    bench.addEventListener('keydown', () => intro.disconnect(), {once:true});
  });
})();
