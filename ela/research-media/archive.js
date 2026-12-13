(() => {
  const { $, $$, L } = Lab;
  const escape = value => String(value).replace(/[&<>"]/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  })[char]);
  const domain = 'https://commons.wikimedia.org/wiki/File:';
  const publicDomain = 'Public domain';
  const photos = [
    {
      src: 'research-media/canal-original.jpg',
      page: domain + 'Nikolai_Yezhov_with_Stalin_and_Molotov_along_the_Volga%E2%80%93Don_Canal,_original.jpg',
      credit: 'Unknown Soviet photographer', license: publicDomain,
      kind: t('Original photograph', '原始照片'),
      en: 'In the 1937 photo, Nikolai Yezhov walks near the canal with Joseph Stalin and Vyacheslav Molotov.',
      zh: '在这张 1937 年的照片中，尼古拉·叶若夫与斯大林、莫洛托夫走在运河旁。'
    },
    {
      src: 'research-media/canal-edited.jpg',
      page: domain + 'Stalin_and_Molotov_along_the_Volga%E2%80%93Don_Canal,_Nikolai_Yezhov_removed.jpg',
      credit: 'Unknown Soviet photographer', license: publicDomain,
      kind: t('Retouched photograph', '修改后的照片'),
      en: 'The later version erased Yezhov and filled the space with water and embankment. Photo retouching predates computers.',
      zh: '后来的版本抹掉了叶若夫，用水面和堤岸填上空缺。电脑出现以前，人们就能修改照片。'
    },
    {
      src: 'research-media/fairies.jpg',
      page: domain + 'Cottingley_Fairies_3.jpg',
      credit: 'Elsie Wright', license: publicDomain,
      kind: t('Historical photograph', '历史照片'),
      en: 'In the third Cottingley photograph, Frances Griffiths poses with a “fairy.” The cousins used cut-outs propped with hatpins.',
      zh: '第三张“科廷利仙子”照片里，弗朗西丝·格里菲思与“仙子”合影。表姐妹用帽针支起剪纸来拍照。'
    },
    {
      src: 'research-media/moon.jpg',
      page: domain + 'Great_Moon_Hoax.jpg',
      credit: 'Lithograph by Thierry Frères', license: publicDomain,
      kind: t('Historical print', '历史版画'),
      en: 'The French lithograph turns the 1835 newspaper hoax into a lush lunar landscape.',
      zh: '这幅法国石版画把 1835 年的报纸骗局画成了郁郁葱葱的月球景象。'
    },
    {
      src: 'research-media/truman.jpg',
      page: domain + 'Dewey_Defeats_Truman.jpg',
      credit: 'Byron H. Rollins', license: publicDomain,
      kind: t('Historical photograph', '历史照片'),
      en: 'Truman holds up the Chicago Daily Tribune’s mistaken headline in St. Louis in November 1948.',
      zh: '1948 年 11 月，杜鲁门在圣路易斯举起误登选举结果的《芝加哥每日论坛报》。'
    },
    {
      src: 'research-media/catalog.jpg',
      page: domain + 'Card_catalog_at_the_Indiana_State_Library_-_interior_view_of_catalog_cards.jpg',
      credit: 'TBurmeister (WMF)', license: 'CC BY-SA 4.0',
      kind: t('Photograph', '照片'),
      en: 'An Indiana State Library catalog drawer. Each card records a source’s details, much like a citation.',
      zh: '印第安纳州立图书馆的卡片目录。每张卡片都像一条引用，记录一份资料的信息。'
    }
  ];
  const videos = [
    {
      type: 'youtube', yt: 'GoQG6Tin-1E', credit: 'CrashCourse (YouTube)', license: 'YouTube',
      title: t('Watch someone read laterally', '看查证者怎样横向阅读'),
      en: 'Watch when the researcher leaves the original site to check independent sources.',
      zh: '留意查证者何时离开原网站，又从独立来源查到了什么。'
    },
    {
      type: 'youtube', yt: 'cSKGa_7XJkg', credit: 'TED-Ed (YouTube)', license: 'YouTube',
      title: t('Trace a claim', '追溯一条说法'),
      en: 'Follow a claim through several outlets to learn whether they all repeat the same source.',
      zh: '沿着一条消息往回查，看看几家媒体是不是都在转述同一个来源。'
    },
    {
      type: 'youtube', yt: 'E91bGT9BjYk', credit: 'TED-Ed (YouTube)', license: 'YouTube',
      title: t('How graph scales can make a change look larger', '图表刻度怎样让变化看起来更大'),
      en: 'Watch what the scale and axes do when a graph makes a small change look large.',
      zh: '小变化被画得很大时，看看坐标轴和刻度起了什么作用。'
    }
  ];
  const gallery = $('#gallery');
  const items = [...photos, ...videos];

  function inspect(itemIndex, trigger) {
    LabPhotos.open(items, itemIndex);
    const viewer = $('.lp-view');
    viewer.setAttribute('role', 'dialog');
    viewer.setAttribute('aria-modal', 'true');
    viewer.setAttribute('aria-label', L(t('Media viewer', '媒体查看器')));
    const updateViewer = () => {
      const cap = $('.cap', viewer);
      cap?.querySelector('small')?.setAttribute('data-noread', '');
      if (!viewer.contains(document.activeElement)) $('.x', viewer)?.focus();
    };
    updateViewer();
    const observer = new MutationObserver(() => {
      if (!viewer.isConnected) {
        observer.disconnect();
        trigger.focus();
      } else updateViewer();
    });
    observer.observe(document.body, { childList: true });
    observer.observe(viewer, { childList: true });
    viewer.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const targets = $$('button, a[href], iframe', viewer);
      const end = event.shiftKey ? targets[0] : targets.at(-1);
      if (document.activeElement !== end) return;
      event.preventDefault();
      (event.shiftKey ? targets.at(-1) : targets[0])?.focus();
    });
  }

  gallery.addEventListener('click', event => {
    const trigger = event.target.closest('[data-archive]');
    if (trigger) inspect(Number(trigger.dataset.archive), trigger);
  });

  Lab.onLang(() => {
    const translation = lang => escape(L(lang));
    gallery.innerHTML = `<div class="archive-grid">${photos.map((entry, index) => `
      <figure class="archive-item">
        <img class="archive-image" src="${entry.src}" alt="" loading="lazy">
        <figcaption><b>${translation(entry.kind)}.</b> ${translation(entry)}</figcaption>
        <button class="archive-open" type="button" data-archive="${index}" aria-label="${translation(t('Enlarge photograph', '放大图片'))}: ${translation(entry)}">${translation(t('Enlarge', '放大'))}</button>
        <div class="media-credit" data-noread data-nopy><a href="${entry.page}">${escape(entry.credit)} · ${entry.license === publicDomain ? translation(t(publicDomain, '公有领域')) : entry.license} ↗</a></div>
      </figure>`).join('')}</div>
      <h3 class="video-heading">${translation(t('Watch verification in action', '观看核查过程'))}</h3>
      <ul class="video-links">${videos.map((entry, index) => `
        <li>
          <h4>${translation(entry.title)}</h4>
          <p>${translation(entry)}</p>
          <button class="archive-open" type="button" data-archive="${photos.length + index}">${translation(t('Play video', '播放视频'))}</button>
          <a href="https://www.youtube.com/watch?v=${entry.yt}" target="_blank" rel="noopener">${translation(t('Open on YouTube', '在 YouTube 打开'))} ↗</a>
          <small class="media-credit" data-noread data-nopy>${escape(entry.credit)}</small>
        </li>`).join('')}</ul>`;
  });
})();
