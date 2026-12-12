window.ThreeBodyLesson = (() => {
  'use strict';

  const L = (en, zh) => ({ en, zh });
  const bank = document.getElementById('orbitCopy').content;
  const pair = node => L(node.textContent,node.dataset.zh);
  const copy = Object.fromEntries([...bank.querySelectorAll('[data-copy]')].map(node=>[node.dataset.copy,pair(node)]));
  const presets = {
    spatial: {
      name: copy.spatialName, story: copy.spatialStory,
      duration: 6.831622036284445, span: 0.97, rate: 1.25, arrowTime: 0.42
    },
    kozai: {
      name: copy.kozaiName, story: copy.kozaiStory,
      duration: 175, span: 2.9, rate: 12, trailInterval: 0.14, arrowTime: 0.75
    },
    inclined: {
      name: copy.inclinedName, story: copy.inclinedStory,
      duration: 28, span: 2.45, rate: 4.4, arrowTime: 0.43
    },
    moon: {
      name: copy.moonName, story: copy.moonStory,
      duration: 0.49, span: 0.9, rate: 0.55, arrowTime: 0.35
    },
    choreography: {
      name: copy.choreographyName, story: copy.choreographyStory,
      duration: 82.638396171, span: 1.3, rate: 8, arrowTime: 0.42
    },
    eight: {
      name: copy.eightName, story: copy.eightStory,
      duration: 6.32591398, span: 0.73, rate: 1.7, arrowTime: 0.38
    },
    butterfly: {
      name: copy.butterflyName, story: copy.butterflyStory,
      duration: 6.23564136316479, span: 0.96, rate: 1.6, arrowTime: 0.45
    },
    moth: {
      name: copy.mothName, story: copy.mothStory,
      duration: 25.8406180475758, span: 1.03, rate: 4.8, arrowTime: 0.4
    },
    yin: {
      name: copy.yinName, story: copy.yinStory,
      duration: 10.9625630756217, span: 1, rate: 2.4, arrowTime: 0.38
    },
    triangle: {
      name: copy.triangleName, story: copy.triangleStory,
      duration: 2 * Math.PI / Math.sqrt(1.02), span: 0.77, rate: 2.8, arrowTime: 0.42
    },
    euler: {
      name: copy.eulerName, story: copy.eulerStory,
      duration: 2 * Math.PI / Math.sqrt(1.25), span: 0.83, rate: 2, arrowTime: 0.4
    },
    trojan4: {
      name: copy.trojan4Name, story: copy.trojan4Story,
      duration: 90, span: 0.79, rate: 9, arrowTime: 0.44
    },
    trojan5: {
      name: copy.trojan5Name, story: copy.trojan5Story,
      duration: 90, span: 0.79, rate: 9, arrowTime: 0.44
    },
    burrau: {
      name: copy.burrauName, story: copy.burrauStory,
      duration: 85, span: 2.35, rate: 7, arrowTime: 0.37
    },
    burrauCollision: {
      name: copy.burrauCollisionName, story: copy.burrauCollisionStory,
      duration: 4.3, span: 2.35, rate: 0.6, arrowTime: 0.37, collision: true
    },
    equalTriangle: {
      name: copy.equalTriangleName, story: copy.equalTriangleStory,
      duration: 2 * Math.PI / Math.sqrt(3), span: 0.67, rate: 2.8, arrowTime: 0.39
    }
  };

  const quiz = [...bank.querySelectorAll('[data-answer]')].map(node => {
    const [q,...parts] = [...node.children].map(pair);
    const explain = parts.pop();
    return {q, options:parts, answer:Number(node.dataset.answer), explain};
  });

  const groups = {
    danceListen: ['crossing', 'balance'],
    twinListen: ['twinGuide', 'logGuide', 'limitGuide'],
    probeListen: ['probeGuide', 'probeModel', 'pointHint', 'probeResult', 'relayText', 'relayTwo', 'lucyText'],
    formulaListen: ['stepText', 'conservationText', 'collisionModel'],
    orbitListen: ['binaryText', 'chaosText', 'stabilityText'],
    realListen: ['tripleGuide', 'hierarchyText', 'alphaText', 'novelText', 'stellarCollision']
  };
  const plain = html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.textContent;
  };
  const translations = node => L(
    node.dataset.en ?? plain(node.dataset.enHtml ?? node.innerHTML),
    node.dataset.zh ?? plain(node.dataset.zhHtml ?? node.innerHTML)
  );
  const groupText = (ids, lang) => ids.map(id => translations(document.getElementById(id))[lang]).join(' ');

  function registerNarration(dynamicText) {
    const pairs = words => ['en', 'zh'].flatMap(lang => words.filter(word => word[lang]).map(word => [word[lang], lang]));
    // Lab.quiz registers its own items. Keep credits and changing readouts
    // outside the recording inventory, including after pinyin is enabled.
    const nodes = [...document.querySelectorAll('main [data-zh], main [data-zh-html], #threeHero [data-zh], #threeHero [data-zh-html]')]
      .filter(node => !node.closest('a, [data-noread], [data-read-live]'));
    const rows = pairs([...nodes.map(translations), ...dynamicText]);
    for (const ids of Object.values(groups)) {
      for (const lang of ['en','zh']) rows.push([groupText(ids,lang),lang]);
    }
    const unique = new Map(rows.map(row=>[row[1]+'|'+Lab.speechNorm(row[0]),row]));
    Lab.readAll(()=>[...unique.values()]);
  }

  Lab.ready(() => {
    Lab.quiz(document.getElementById('orbitQuiz'), quiz, { count: quiz.length });
    for (const [id, paragraphs] of Object.entries(groups)) {
      document.getElementById(id).addEventListener('click', () => Lab.speak(groupText(paragraphs, Lab.lang)));
    }
  });

  return { copy, presets, registerNarration, play:copy.play, pause:copy.pause };
})();
