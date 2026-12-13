(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const B = (en, zh) => ({ en, zh });
  const L = text => Lab.L(text);
  const paragraphs = [
    {
      name: B('Ye’s overall impression', '叶圣陶的总印象'),
      note: B('Ye gives his overall impression. He calls Suzhou’s gardens a model for garden design elsewhere in China.', '叶圣陶先谈总印象，称苏州园林为我国各地园林的标本。')
    },
    {
      name: B('A picture from each viewpoint', '处处成画的总特征'),
      note: B('The overall feature is a quality the gardens share. Ye states it here and previews all four main aspects.', '总特征是园林共有的特点。这一段概括总特征，并引出下文的四个方面。')
    },
    {
      name: B('Layout of buildings', '亭台轩榭的布局'),
      note: B('Ye compares the two sides of a garden. If one side has a pavilion, the other side never has an identical one.', '作者比较园林的两侧。东边有了亭子，西边决不会再来一个同样的亭子。'),
      excerpt: B('“never aim for symmetry”', '“绝不讲究对称”')
    },
    {
      name: B('Rockwork and ponds', '假山池沼的配合'),
      note: B('Ye describes curving banks and rocks set beside the water. These details help the pond fit its surroundings.', '作者写弯曲的池岸和水边的石头，说明池沼怎样与周围景物配合。'),
      excerpt: B('“high and low, bending naturally”', '“高低屈曲任其自然”')
    },
    {
      name: B('Arrangement of plants', '花草树木的映衬'),
      note: B('Tall and short trees set each other off. Trees that bloom at different times also change the view through the year.', '高树和低树相互映衬。花树的花期不同，四季景色也随之变化。'),
      excerpt: B('“tall trees and short trees set each other off”', '“高树与低树俯仰生姿”')
    },
    {
      name: B('Layers of near and far views', '近景远景的层次'),
      note: B('An openwork wall has patterned gaps. It divides the garden and lets visitors see through it.', '花墙上有镂空图案。隔着花墙，游人仍能从墙洞看到远处的景物。'),
      excerpt: B('“the view gains depth”', '“景致就见得深了”')
    },
    {
      name: B('Small corners', '园林的角落'),
      note: B('Ye gives examples of small places. A few bamboo stalks can add detail to a view of a plain white wall.', '作者补写小范围的景物。例如，白墙前栽几竿竹子，窗外的景物就有了变化。')
    },
    {
      name: B('Door and window patterns', '门窗的图案和做工'),
      note: B('This paragraph looks closely at how doors and windows are designed and carved.', '这一段细看门窗上的图案，说明雕刻和制作的讲究。'),
      excerpt: B('“pattern design and carving”', '“图案设计和雕镂琢磨功夫”')
    },
    {
      name: B('Colors', '园林的色彩'),
      note: B('White walls and gray tiles are among the colors Ye describes. They sit beside green plants.', '作者写白墙、灰瓦等颜色，说明它们怎样与绿色草木配合。')
    },
    {
      name: B('Closing', '收尾'),
      note: B('Ye ends with one sentence. He leaves room for more examples beyond those already discussed.', '作者用一句话收尾，指出园林还有其他可以说明的地方。')
    }
  ];
  const evidence = [
    {
      name: B('Pavilion on one bank', '单侧的亭子'),
      note: B('A pavilion stands on one side of the model. Across the pond, there is no matching pavilion.', '模型中的亭子在一侧，池塘对面没有与它对称的亭子。'),
      sketch: '<use href="#pavilion" transform="translate(0 22) scale(.88)"/>',
      sources: [3]
    },
    {
      name: B('Rocks at the water’s edge', '水边的石头'),
      note: B('The rockwork sits where the bank bends. Its uneven edge follows the shape of the water.', '石头堆在池岸弯折处。高低不平的石沿顺着水边伸展。'),
      sketch: '<use href="#rocks" transform="translate(0 23) scale(.88)"/>',
      sources: [4]
    },
    {
      name: B('Willow above low plants', '高柳和低草'),
      note: B('The willow’s hanging branches stand above a strip of low plants. The difference in height illustrates planting.', '柳条垂在低矮草木上方。高低相间，可以用来说明花草树木的映衬。'),
      sketch: '<use href="#willow" transform="translate(0 34) scale(.58)"/>',
      sources: [5]
    },
    {
      name: B('Window and willow', '窗框与柳树'),
      note: B('The willow beyond the lattice shows depth. The lattice itself has a pattern you can describe.', '花窗外的柳树可以说明景物的层次。也可以单独说明花窗上的图案。'),
      sketch: '<use href="#garden-lattice" transform="translate(-37 -37) scale(.57)"/>',
      sources: [6, 8]
    }
  ];

  const wording = {
    prev: B('Move one stop left', '向左移动一格'),
    next: B('Move one stop right', '向右移动一格'),
    stop: B('Viewpoint {n} of 5', '第 {n} 个观景点，共 5 个'),
    windowOn: B('Window frame on', '显示窗框'),
    windowOff: B('Window frame off', '隐藏窗框'),
    pause: B('Pause motion', '暂停动态'),
    resume: B('Resume motion', '继续动态'),
    walk: B('Replay the walk', '重走一遍'),
    reduced: B('Step through the walk', '逐点沿廊走'),
    framedScene: B('A round window frames a pond, a willow, and a pavilion', '圆窗里有池塘、柳树和亭子'),
    openScene: B('An open view of a pond, a willow, and a pavilion', '开阔的园景里有池塘、柳树和亭子'),
    open: B('With the frame off, the view extends beyond the circular opening.', '隐藏窗框后，可以看到圆洞以外的景物。'),
    frame: [
      B('At the left stop, the right rim hides most of the pavilion.', '到了左端，窗框右边遮住了亭子的大半。'),
      B('The right rim cuts across the pavilion roof.', '亭顶有一部分被窗框右边遮住。'),
      B('The willow sits inside the opening, with lilies below it.', '柳树在窗洞里，树下的水面有睡莲。'),
      B('The left-hand lilies move out of the opening.', '左边的睡莲移出了窗洞。'),
      B('The left rim cuts across the willow. The pavilion sits closer to the center of the opening.', '窗框左边挡住了部分柳树。亭子更靠近窗洞中央。')
    ],
    guide: B('The outline marks passages related to the selected detail.', '提纲已标出与这张卡有关的段落。'),
    oneMatch: B('This paragraph uses a detail like this to explain its main point.', '这一段用同类细节来说明段落重点。'),
    twoMatches: B('The outline marks two uses. Each paragraph draws attention to a different feature of the opening.', '提纲标出两种用法。两个段落分别说明窗的不同特点。'),
    otherMatch: B('Try reading this paragraph’s focus beside the marked passage. Each uses details for a different purpose.', '对照这一段和标出的段落，看看各自要用细节说明什么。'),
    cleared: B('The detail is back on the workbench.', '景物卡已取回。'),
    source: B('Related passage', '相关段落'),
    pin: B('Attached', '有景物卡'),
    photoAlt: B('A pond reflects bare branches. Rocks and a tiled roof line the far bank.', '池水映出树枝。对岸有山石和带瓦顶的建筑。'),
    empty: B('The draft for this focus is blank.', '这一条配文还没写。')
  };
  const captions = {
    water: {
      name: B('Rocks and water', '假山和池沼'),
      model: B('Rocks follow the curve of the far bank and shape the edge of the pond.', '对岸的石头顺着岸线排列，围出了池塘弯曲的边沿。'),
      note: B('This caption explains how the rocks and the pond fit together, the focus of paragraph 4.', '这句话说明石头和池水怎样配合，对应第 4 段。'),
      draft: B('Your caption about rocks and water', '写一条说明假山和池沼的配文')
    },
    depth: {
      name: B('Near and far', '近景和远景'),
      model: B('The pond fills the foreground. Across the water, a tiled roof is visible through the branches.', '近处是水面。隔着池水，可以看见树丛间露出的瓦顶。'),
      note: B('This caption places visible features at different distances, the focus of paragraph 6.', '这两句按远近写出景物，对应第 6 段的层次。'),
      draft: B('Your caption about near and far views', '写一条说明近景和远景的配文')
    }
  };

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(
      B('Which sentence states the gardens’ overall feature?', '哪一句概括了苏州园林的总特征？'),
      [B('At every viewpoint, the garden looks like a well-composed picture.', '无论站在哪里，眼前的景物都能构成一幅完整的图画。'),
       B('A few bamboo stalks can stand in front of a wall.', '白墙前可以栽几竿竹子。'),
       B('The doors have carved patterns.', '门上有雕刻的图案。')],
      0, B('Paragraph 2 states the shared goal of making every view look like a picture.', '第 2 段概括园林共同追求的效果：各处景物都能成画。')
    ),
    question(
      B('Where does Ye develop the four main aspects he lists in paragraph 2?', '第 2 段列出的四个方面，分别在哪几段展开？'),
      [B('Paragraphs 1–4', '第 1 至 4 段'), B('Paragraphs 3–6', '第 3 至 6 段'), B('Paragraphs 7–10', '第 7 至 10 段')],
      1, B('The order is buildings, rocks and ponds, plants, then layers of near and far views.', '这四段依次写建筑布局、假山池沼、花草树木和近景远景。')
    ),
    question(
      B('Which example supports the paragraph about the layout of buildings?', '哪一个例子适合说明亭台轩榭的布局？'),
      [B('The trees bloom in different seasons.', '树木在不同季节开花。'),
       B('The white wall sits behind a bamboo clump.', '一丛竹子长在白墙前。'),
       B('A pavilion on one bank has no matching building on the other.', '这边岸上有亭子，对岸没有与它对称的建筑。')],
      2, B('The example compares where buildings are placed. It shows the layout Ye describes in paragraph 3.', '这个例子比较建筑的位置，说明第 3 段写到的布局特点。')
    ),
    question(
      B('Which paragraph best fits a caption about how rocks follow a curving bank?', '配文写石头沿着弯曲的水岸排列，最适合对应哪一段？'),
      [B('Paragraph 2, the overall feature', '第 2 段，总特征'),
       B('Paragraph 4, rockwork and ponds', '第 4 段，假山池沼'),
       B('Paragraph 9, colors', '第 9 段，园林色彩')],
      1, B('The caption explains how the stones fit the curved bank. That relationship is the focus of paragraph 4.', '配文说明山石怎样顺着池岸排列。这种配合是第 4 段的重点。')
    ),
    question(
      B('Which subject does Ye discuss after the four main aspects?', '说明四个主要方面后，叶圣陶又补写了哪项内容？'),
      [B('Colors of walls and roof tiles', '墙壁和屋瓦的颜色'),
       B('The layout of pavilions', '亭台的布局'),
       B('Tall and short trees', '高树和低树')],
      0, B('Colors are a later detail in paragraph 9. Paragraphs 3 and 5 cover buildings and plants.', '色彩是第 9 段补充的细节。第 3 段和第 5 段已分别说明建筑布局和植物。')
    ),
    question(
      B('Which caption explains how a window adds depth to a view?', '哪条配文说明窗怎样增加景物的层次？'),
      [B('The frame has a repeating pattern of squares.', '窗框上是重复排列的方形图案。'),
       B('The frame is painted dark green.', '窗框漆成深绿色。'),
       B('Beyond the nearby window frame, a willow stands across the pond.', '透过近处的窗框，可以看见池塘对面的柳树。')],
      2, B('The caption connects the nearby frame to a distant tree. It gives the reader two layers.', '配文把近处的窗框和远处的柳树联系起来，写出了两个层次。')
    ),
    question(
      B('How can two paragraphs discuss the same window?', '同一扇窗怎样写进两个不同的段落？'),
      [B('Describe the view through it in one paragraph and its carved pattern in another.', '一段写透过窗洞看到的景物，另一段写窗上的雕刻图案。'),
       B('Repeat the same caption in each paragraph.', '两个段落里都用完全一样的配文。'),
       B('Use only the name of the window in both paragraphs.', '两个段落都只写窗的名称。')],
      0, B('The same object can serve different purposes. Select the feature that supports each paragraph’s focus.', '同一景物可以说明不同的方面。写作时选能说明段落重点的细节。')
    ),
    question(
      B('What can the Lingering Garden photo support directly?', '哪项说法可以直接用留园照片说明？'),
      [B('The pond is two meters deep.', '池水有两米深。'),
       B('The pond reflects branches from trees on its banks.', '池水映出岸边树木的枝条。'),
       B('Every Suzhou garden has this same pond shape.', '苏州各园林的池塘形状都一样。')],
      1, B('The reflection is visible. Depth needs a measurement, and other gardens need separate evidence.', '照片里能看到倒影。水深需要测量，其他园林的池塘要另找资料。')
    )
  ];

  function buildView() {
    const picture = byId('garden-picture');
    const position = byId('garden-position');
    const prev = byId('garden-prev');
    const next = byId('garden-next');
    const frameButton = byId('garden-frame-button');
    const replay = byId('garden-replay');
    const pause = byId('garden-pause');
    const reset = byId('garden-reset');
    const status = byId('garden-status');
    const view = byId('garden-view');
    const layers = [...picture.querySelectorAll('[data-shift]')];
    const markers = new Map([...view.querySelectorAll('[data-track]')].map(track => [track.dataset.track, track.firstElementChild]));
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const center = 3;
    const walk = [center, 2, 1, 2, center, 4, 5, 4, center];
    let showingFrame = true;
    let paused = false;
    let inView = !('IntersectionObserver' in window);
    let walkIndex = reducedMotion.matches ? null : 0;
    let pictureDrag = null;
    let sliderDrag = null;
    let timer;

    function showMotion() {
      const enabled = !paused && !reducedMotion.matches && inView && !document.hidden;
      view.classList.toggle('is-moving', enabled);
      view.classList.toggle('no-easing', paused || reducedMotion.matches || !!pictureDrag);
      pause.disabled = reducedMotion.matches;
      pause.textContent = L(paused ? wording.resume : wording.pause);
      replay.textContent = L(reducedMotion.matches ? wording.reduced : wording.walk);
    }

    function draw(announce = false) {
      const n = Number(position.value);
      for (const layer of layers) {
        const x = (center - n) * Number(layer.dataset.shift);
        layer.style.transform = `translateX(${x}px)`;
        markers.get(layer.dataset.layer)?.style.setProperty('--shift', `${50 + x / 3}%`);
      }
      picture.classList.toggle('is-open', !showingFrame);
      byId('scene-title').textContent = L(showingFrame ? wording.framedScene : wording.openScene);
      frameButton.setAttribute('aria-pressed', String(showingFrame));
      frameButton.title = L(showingFrame ? wording.windowOn : wording.windowOff);
      prev.setAttribute('aria-disabled', String(n === Number(position.min)));
      next.setAttribute('aria-disabled', String(n === Number(position.max)));
      position.setAttribute('aria-valuetext', L(wording.stop).replace('{n}', n));
      byId('view-count').value = `${n} / ${position.max}`;
      const description = L(showingFrame ? wording.frame[n - 1] : wording.open);
      if (status.textContent !== description) status.textContent = description;
      if (announce) byId('garden-view-announcement').textContent = description;
    }

    function stopWalk() {
      clearTimeout(timer);
      walkIndex = null;
    }

    function queueWalk() {
      clearTimeout(timer);
      if (walkIndex === null || paused || reducedMotion.matches || !inView || document.hidden || pictureDrag || sliderDrag) return;
      timer = setTimeout(() => {
        walkIndex += 1;
        position.value = walk[walkIndex];
        draw();
        if (walkIndex === walk.length - 1) stopWalk();
        else queueWalk();
      }, 1050);
    }

    function step(delta) {
      const n = Number(position.value) + delta;
      if (n < Number(position.min) || n > Number(position.max)) return;
      stopWalk();
      position.value = n;
      draw(true);
    }

    prev.onclick = () => step(-1);
    next.onclick = () => step(1);
    picture.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || sliderDrag) return;
      pictureDrag = { id: event.pointerId, x: event.clientX, start: Number(position.value) };
      picture.setPointerCapture(event.pointerId);
      showMotion();
      queueWalk();
    });
    picture.addEventListener('pointermove', event => {
      if (pictureDrag?.id !== event.pointerId) return;
      const dx = event.clientX - pictureDrag.x;
      const stopWidth = Math.max(24, picture.clientWidth / 8);
      position.value = pictureDrag.start - Math.round(dx / stopWidth);
      draw();
    });
    function finishPictureDrag(id, cancelled) {
      if (pictureDrag?.id !== id) return;
      if (cancelled) position.value = pictureDrag.start;
      else if (Number(position.value) !== pictureDrag.start) stopWalk();
      pictureDrag = null;
      if (picture.hasPointerCapture(id)) picture.releasePointerCapture(id);
      showMotion();
      draw(!cancelled);
      queueWalk();
    }
    picture.addEventListener('pointerup', event => finishPictureDrag(event.pointerId, false));
    for (const type of ['pointercancel', 'lostpointercapture']) {
      picture.addEventListener(type, event => finishPictureDrag(event.pointerId, true));
    }
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && pictureDrag) finishPictureDrag(pictureDrag.id, true);
    });
    position.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || pictureDrag) return;
      sliderDrag = { id: event.pointerId, start: position.value };
      queueWalk();
    });
    function finishSliderDrag(id, cancelled) {
      if (sliderDrag?.id !== id) return;
      if (cancelled) position.value = sliderDrag.start;
      else stopWalk();
      sliderDrag = null;
      draw();
      queueWalk();
    }
    window.addEventListener('pointerup', event => finishSliderDrag(event.pointerId, false));
    window.addEventListener('pointercancel', event => finishSliderDrag(event.pointerId, true));
    window.addEventListener('blur', () => {
      if (pictureDrag) finishPictureDrag(pictureDrag.id, true);
      if (sliderDrag) finishSliderDrag(sliderDrag.id, true);
    });
    position.addEventListener('input', () => {
      if (!sliderDrag) stopWalk();
      draw();
    });
    frameButton.onclick = () => { showingFrame = !showingFrame; draw(true); };
    pause.onclick = () => {
      paused = !paused;
      showMotion();
      queueWalk();
    };
    replay.onclick = () => {
      if (reducedMotion.matches && walkIndex !== null) {
        walkIndex += 1;
      } else {
        stopWalk();
        walkIndex = 0;
      }
      showingFrame = true;
      paused = false;
      position.value = walk[walkIndex];
      if (walkIndex === walk.length - 1) stopWalk();
      showMotion();
      draw(true);
      queueWalk();
    };
    reset.onclick = () => {
      stopWalk();
      position.value = center;
      showingFrame = true;
      paused = false;
      showMotion();
      draw(true);
    };
    const refreshMotion = () => { showMotion(); queueWalk(); };
    document.addEventListener('visibilitychange', refreshMotion);
    reducedMotion.addEventListener('change', () => { stopWalk(); paused = false; refreshMotion(); });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        refreshMotion();
      });
      observer.observe(picture);
    }
    Lab.onLang(() => {
      prev.setAttribute('aria-label', L(wording.prev));
      next.setAttribute('aria-label', L(wording.next));
      showMotion();
      draw();
    });
  }

  function buildOutline() {
    const detailHost = byId('garden-evidence');
    const select = byId('garden-destination');
    const clear = byId('garden-clear');
    const feedback = byId('garden-match');
    const places = new Map();
    const rowButtons = [];
    const detailButtons = [];
    const reading = byId('garden-reading');
    const pinned = byId('garden-placed');
    const pinnedList = pinned.querySelector('ul');
    let selected = 3;
    let active = 6;
    let message = wording.guide;

    for (const [i, item] of evidence.entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.key = `detail-${i}`;
      button.innerHTML = `<svg viewBox="-100 -40 200 80" aria-hidden="true">${item.sketch}</svg><span></span>`;
      button.onclick = () => {
        selected = i;
        active = item.sources[0];
        select.value = active;
        message = wording.guide;
        render();
      };
      detailHost.append(button);
      detailButtons.push(button);
    }
    for (let n = 1; n <= paragraphs.length; n += 1) {
      const button = document.createElement('button');
      const option = document.createElement('option');
      button.type = 'button';
      button.className = 'garden-outline-item';
      button.dataset.key = `paragraph-${n}`;
      button.setAttribute('aria-controls', 'garden-reading');
      button.innerHTML = '<span class="garden-outline-num"></span><span></span><span class="garden-outline-meta"><span class="garden-source"></span><span class="garden-pin-count"></span></span>';
      button.firstChild.textContent = n;
      button.onclick = () => {
        if (active !== n) message = wording.guide;
        active = n;
        select.value = n;
        render();
      };
      const group = n < 3 ? 'garden-intro' : n < 7 ? 'garden-main' : 'garden-extra';
      byId(group).append(button);
      rowButtons.push(button);
      option.value = n;
      select.append(option);
    }
    select.value = active;
    select.onchange = () => {
      active = Number(select.value);
      message = wording.guide;
      render();
    };

    function render() {
      const card = evidence[selected];
      detailButtons.forEach((button, i) => {
        button.lastElementChild.textContent = L(evidence[i].name);
        button.setAttribute('aria-pressed', String(i === selected));
      });
      byId('garden-detail').textContent = L(card.note);
      const placed = [...places.entries()];
      rowButtons.forEach((button, i) => {
        const n = i + 1;
        const source = card.sources.includes(n);
        button.setAttribute('aria-pressed', String(n === active));
        button.classList.toggle('is-source', source);
        button.children[1].textContent = L(paragraphs[i].name);
        button.children[2].children[0].textContent = source ? L(wording.source) : '';
        button.children[2].children[1].textContent = placed.some(([, p]) => p === n) ? L(wording.pin) : '';
        select.options[i].textContent = `${n}. ${L(paragraphs[i].name)}`;
      });
      const activeRow = rowButtons[active - 1];
      if (activeRow.nextElementSibling !== reading) activeRow.after(reading);
      const paragraph = paragraphs[active - 1];
      byId('garden-paragraph').textContent = `${active}. ${L(paragraph.name)}`;
      byId('garden-paragraph-note').textContent = L(paragraph.note);
      byId('garden-excerpt').hidden = !paragraph.excerpt;
      byId('garden-gloss').hidden = !paragraph.excerpt;
      byId('garden-excerpt').textContent = paragraph.excerpt?.zh ?? '';
      byId('garden-gloss-text').textContent = paragraph.excerpt?.en ?? '';
      const names = placed.filter(([, n]) => n === active).map(([i]) => L(evidence[i].name));
      pinned.hidden = !names.length;
      pinnedList.replaceChildren(...names.map(name => {
        const item = document.createElement('li');
        item.textContent = name;
        return item;
      }));
      clear.disabled = !places.has(selected);
      if (feedback.textContent !== L(message)) feedback.textContent = L(message);
    }

    byId('garden-pin').onclick = () => {
      const card = evidence[selected];
      places.set(selected, active);
      message = !card.sources.includes(active) ? wording.otherMatch
        : card.sources.length > 1 ? wording.twoMatches : wording.oneMatch;
      render();
    };
    clear.onclick = () => {
      places.delete(selected);
      message = wording.cleared;
      render();
      byId('garden-pin').focus();
    };
    Lab.onLang(render);
  }

  function buildCaptions() {
    const photo = byId('garden-photo');
    const photoImage = byId('garden-photo-image');
    const draft = byId('garden-draft');
    const compare = byId('garden-compare');
    const draftsPanel = byId('garden-drafts');
    const drafts = { en: {}, zh: {} };
    const buttons = [...document.querySelectorAll('[data-caption]')];
    let focus = 'water';
    let comparison = false;
    const showPhotoFallback = () => {
      photo.hidden = true;
      photoImage.classList.add('has-error');
      byId('garden-photo-fallback').hidden = false;
    };
    photo.addEventListener('error', showPhotoFallback);
    if (photo.complete && !photo.naturalWidth) showPhotoFallback();

    function renderComparison() {
      compare.setAttribute('aria-expanded', String(comparison));
      draftsPanel.hidden = !comparison;
      if (!comparison) return;
      const list = document.createElement('dl');
      for (const [key, copy] of Object.entries(captions)) {
        const label = document.createElement('dt');
        const sentence = document.createElement('dd');
        label.textContent = L(copy.name);
        const written = drafts[Lab.lang][key]?.trim();
        sentence.textContent = written || L(wording.empty);
        if (written) sentence.dataset.readLive = '';
        list.append(label, sentence);
      }
      draftsPanel.replaceChildren(list);
    }

    function render() {
      const copy = captions[focus];
      photo.alt = L(wording.photoAlt);
      photoImage.dataset.focus = focus;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.caption === focus)));
      byId('garden-caption-model').textContent = L(copy.model);
      byId('garden-caption-note').textContent = L(copy.note);
      byId('garden-draft-label').textContent = L(copy.draft);
      draft.value = drafts[Lab.lang][focus] ?? '';
      renderComparison();
    }
    draft.oninput = () => {
      drafts[Lab.lang][focus] = draft.value;
      if (comparison) renderComparison();
    };
    for (const button of buttons) {
      button.onclick = () => { focus = button.dataset.caption; render(); };
    }
    compare.onclick = () => { comparison = !comparison; renderComparison(); };
    Lab.onLang(render);
  }

  function readText(text, lang = Lab.lang) {
    return [text, lang];
  }

  function collectReadAloud() {
    const staticText = document.querySelectorAll([
      '.garden-hero :is(button,label)[data-zh]',
      '.garden-section :is(button,label,summary)[data-zh],.garden-section a',
      '.garden-deeper p,#garden-gloss .garden-translation,#garden-placed p,#garden-photo-fallback'
    ].join(','));
    return [
      ...Object.entries(wording).filter(([key]) => key !== 'stop')
        .flatMap(([, value]) => (Array.isArray(value) ? value : [value]).map(copy => readText(L(copy)))),
      ...paragraphs.flatMap((p, i) => [
        readText(L(p.name)),
        readText(`${i + 1}. ${L(p.name)}`),
        readText(L(p.note)),
        ...(p.excerpt ? [readText(p.excerpt.zh, 'zh'), readText(p.excerpt.en, 'en')] : [])
      ]),
      ...evidence.flatMap(card => [readText(L(card.name)), readText(L(card.note))]),
      ...Object.values(captions).flatMap(copy => Object.values(copy).map(value => readText(L(value)))),
      ...[...staticText].flatMap(el => {
        const units = Lab.readUnits(el);
        return units ? units.parts.map(text => readText(text, units.lang)) : [readText(el.textContent.trim())];
      }),
      ...[...document.querySelectorAll('[data-nav]')].map(el => readText(L({en: el.dataset.nav, zh: el.dataset.navZh}))),
      readText(byId('garden-draft').placeholder),
      ...Lab.blockTexts(document.body)
    ];
  }

  function buildQuiz() {
    const host = byId('garden-quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const next = host.querySelector('.qnext');
    const prompt = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    const explanation = host.querySelector('.explain');
    prompt.tabIndex = -1;
    feedback.id = 'garden-quiz-feedback';
    feedback.classList.add('pline');
    explanation.id = 'garden-quiz-explanation';
    next.setAttribute('aria-describedby', 'garden-quiz-feedback garden-quiz-explanation');
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target === next) prompt.focus();
    });
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => ['en', 'zh'].flatMap(lang => [
        ...[Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(copy => readText(copy[lang].replace(/^✅\s*|[▶↺]\s*$/gu, '').trim(), lang)),
        ...quiz.flatMap(q => [
          ...[q.q, ...q.options, q.explain].map(copy => readText(copy[lang], lang)),
          readText(Lab.UI.wrong[lang].replace(/^❌\s*/u, '') + q.options[q.answer][lang], lang)
        ])
      ]));
    }
  }

  Lab.ready(() => {
    buildView();
    buildOutline();
    buildCaptions();
    buildQuiz();
    Lab.readAll(collectReadAloud);
  });
})();
