(() => {
  'use strict';

  const T = (en, zh) => ({en, zh});
  const CATALOG = 'https://www.shicile.com/j/guide/jingdianchangtan/';
  const WIKI = 'https://zh.wikisource.org/zh-hans/';
  const VIDEO = 'https://www.youtube-nocookie.com/embed/G6jgcVPF6do';
  const STORE = 'gc-classics-common-reading-map-v1';

  const chapters = [
    {number: 1, glyph: '木', lens: 'images', short: T('Characters', '汉字'), title: T('Explaining Written Characters', '《说文解字》'), source: CATALOG + '1_shuowenjiezi.html',
      preview: T('A tree inside a character', '字里有一棵树'),
      caption: T('Which strokes in 木 look like a tree’s branches or roots?', '「木」的哪些笔画像树枝或树根？')},
    {number: 3, glyph: '芽', lens: 'images', short: T('Early records', '古代记言'), title: T('Book of Documents', '《尚书》'), source: CATALOG + '3_shangshu.html',
      preview: T('A new shoot on a fallen trunk', '断木长出新芽'),
      caption: T('A tiny shoot gives Pan Geng an image for starting again.', '盘庚用小小的新芽来比喻新的开始。')},
    {number: 4, glyph: '歌', lens: 'keeps', short: T('Poetry', '诗歌'), title: T('Book of Songs', '《诗经》'), source: CATALOG + '4_shijing.html',
      preview: T('Gather, gather plantain', '采采芣苢'),
      caption: T('See the same four beats in the next line. The marks show word rhythm.', '看看下一句怎样重复这四拍。亮点表示词句的节奏。')}
  ];

  const questions = {
    images: {
      label: T('Follow an image', '追踪图景'),
      question: T('Pictures that do different jobs', '图景在书里的不同用法'),
      guide: T('Trace how an image can shape a character, explain a change, or praise a person.', '看看图景怎样进入字形、说明变化，或用来赞美一个人。'),
      sample: ['tree', 'sprout', 'jade']
    },
    keeps: {
      label: T('What writing preserves', '文字能留下什么'),
      question: T('What writing can preserve', '文字能留下什么'),
      guide: T('Compare what the written texts preserve of old character forms, Pan Geng’s speech, and a song’s rhythm.', '看看旧字形、盘庚的讲话和歌谣的节奏是怎样保存在文字里的。'),
      sample: ['refrain', 'speech', 'bamboo']
    }
  };

  const evidence = [
    {
      id: 'tree', chapter: 0, lens: 'images', glyph: '木', label: T('A tree in a character', '字里有一棵树'),
      hook: T('Look at the branches and roots in 木 (mù), the character for tree or wood.', '看看「木」字里像树枝和树根的笔画。'),
      diagram: [T('Branches and trunk', '枝干'), T('Roots below', '下方的根'), T('The character 木', '汉字「木」')],
      diagramCaption: T('This diagram compares a tree with the modern form. Xu Shen described an older form.', '示意图用今天的「木」和树作对比。许慎解释的是古字形。'),
      source: 'https://zh.wikisource.org/wiki/説文解字_(四部叢刊本)/卷第六上',
      original: {name: T('Xu Shen · Explaining Written Characters, entry for “tree”', '许慎《说文解字》·「木」条'),
        quote: T('“The lower part pictures its roots.”', '「下象其根。」'),
        gloss: T('Xu Shen was a scholar of the Eastern Han dynasty. He saw roots in the lower part of the old form.', '许慎是东汉学者。他把古字的下半部分看作树根。')},
      guide: {quote: T('Early characters could look like the things they stood for.', '有些早期汉字的字形和它所表示的事物相像。'),
        gloss: T('A character shaped like the thing it represents is a pictograph. 木 is one example.', '模仿事物形状造出来的字叫象形字。「木」就是一个例子。')},
      link: T('Here the image helps someone recognize what a character stands for.', '这里的图景帮助人认出字形所表示的事物。')
    },
    {
      id: 'bamboo', chapter: 0, lens: 'keeps', glyph: '篆', label: T('Old forms on the page', '留下旧字形'),
      hook: T('Bamboo strips could be tied together, with a line of writing on each strip.', '写了字的竹简可以串在一起，每片竹简写一行字。'),
      diagram: [T('Bamboo strips', '竹简'), T('Silk', '丝帛'), T('Texts are copied', '抄写文字')],
      diagramCaption: T('A text can be copied from one material to another.', '同一篇文字，可以从一种材料抄到另一种材料上。'),
      source: WIKI + '說文解字/15',
      original: {name: T('Xu Shen · Preface to Explaining Written Characters', '许慎《说文解字·叙》'),
        quote: T('“What is written on bamboo or silk is called a book.”', '「著于竹帛谓之书。」'),
        gloss: T('Bamboo strips and silk were writing materials. Xu names them while explaining the word shū, or book.', '竹简和丝帛都可以写字。许慎用这两种材料来解释「书」字。')},
      guide: {quote: T('Xu’s dictionary preserves small seal script alongside some older forms.', '许慎的字书保存了小篆，也收了一些更早的字形。'),
        gloss: T('Small seal script, or xiǎozhuàn, is an old style of writing. A dictionary lets you compare it with modern forms.', '小篆是一种古老的字体。借助字书，可以把它和今天的字形作比较。')},
      link: T('The dictionary preserves old character forms. Its preface also names materials people wrote on.', '字书保存了旧字形，叙文还记下了古人用来写字的材料。')
    },
    {
      id: 'sprout', chapter: 1, lens: 'images', glyph: '芽', label: T('A fallen tree sprouts', '倒树冒出新芽'),
      hook: T('Even a fallen tree can send up a green shoot.', '已经倒下的树，也能冒出新芽。'),
      diagram: [T('Fallen tree', '倒下的树'), T('New shoot', '长出的新芽'), T('A fresh start', '迁居后的新开始')],
      diagramCaption: T('Pan Geng uses the new shoot to show what he hopes will happen after the move.', '盘庚用新芽来比喻他期待的迁居后的新生活。'),
      source: WIKI + '尚書/盤庚上',
      original: {name: T('Book of Documents · Pan Geng, Part One', '《尚书·盘庚上》'),
        quote: T('“Like a fallen tree sending up a new shoot.”', '「若颠木之有由蘗。」'),
        gloss: T('In the speech, Pan Geng compares moving to a new settlement with a tree growing again.', '「由蘗」指树上新生的芽。盘庚把迁居新邑比作倒树发芽。')},
      guide: {quote: T('Recording speech is one way to record events.', '记下人说过的话，也是一种记事的方法。'),
        gloss: T('Zhu calls this way of writing “recording speech.” Pan Geng’s words tell us about the move and his hopes for it.', '朱自清用「记言」来说明这种写法。盘庚的话让人读到迁居这件事，也能读出他的期待。')},
      link: T('Here the image makes a hoped-for fresh start easier to picture.', '这里的图景让听者更容易想象迁居后的新开始。')
    },
    {
      id: 'speech', chapter: 1, lens: 'keeps', glyph: '言', label: T('A voice in the record', '写在书里的讲话'),
      hook: T('Pan Geng addresses a group. We read the words as his speech.', '盘庚对众人讲话。文中写出了他对大家说的话。'),
      diagram: [T('Pan Geng speaks', '盘庚讲话'), T('The text records it', '古书记下'), T('Readers find a voice', '后人读到')],
      diagramCaption: T('Words like “I” and “you” give a clue to the speaker and audience.', '「予」和「汝」提示了说话人和听话人。'),
      source: WIKI + '尚書/盤庚上',
      original: {name: T('Book of Documents · Pan Geng, Part One', '《尚书·盘庚上》'),
        quote: T('“Come here, all of you. I have something to tell you.”', '「格汝众。予告汝训。」'),
        gloss: T('“I” and “you” make it sound like someone speaking face to face. They mark who speaks and who listens.', '「予」是「我」，「汝」是「你」。这两个字让我们看出谁在说，又是对谁说。')},
      guide: {quote: T('A speech record can keep the speaker’s words and still be edited.', '记言可以保留说话人的用语，也可能经过剪裁。'),
        gloss: T('Zhu compares recording a speech with retelling events. Think of an interview quote and a reporter’s summary.', '朱自清比较了记言和转述。今天读采访，也能对照原话和记者的概述。')},
      link: T('A speech can preserve a speaker’s point of view. This text gives us words on a page, with no sound recording.', '记言能留下说话人的视角。这一页传下的是文字，声音还得靠读者想象。')
    },
    {
      id: 'jade', chapter: 2, lens: 'images', glyph: '玉', label: T('A person like polished jade', '如玉一般的人'),
      hook: T('Picture a craftsperson shaping bone or polishing jade.', '想象工匠加工骨料、打磨玉石的动作。'),
      diagram: [T('Shape the material', '加工材料'), T('Smooth the surface', '打磨表面'), T('Praise a person', '赞美人的品格')],
      diagramCaption: T('The poem uses craft as an image of a person’s refinement.', '这首诗用做器物的工夫来写人的品格。'),
      source: WIKI + '詩經/淇奧',
      original: {name: T('Book of Songs · “By the Bend of the Qi River”', '《诗经·卫风·淇奥》'),
        quote: T('“Like something cut and filed, like something carved and polished.”', '「如切如磋，如琢如磨。」'),
        gloss: T('The poem praises a person through the work of craftspeople. The four verbs evoke work on bone, ivory, jade, and stone.', '《淇奥》（qí yù）借工匠的手艺赞美人。切、磋、琢、磨让人想到加工骨、象牙、玉和石。')},
      guide: {quote: T('Readers can take the image of polished jade into a new conversation.', '读者可以借玉石打磨的图景来谈另一件事。'),
        gloss: T('Zhu highlights a dialogue in the Analects. Zigong quotes the poem while talking with Confucius about improving oneself.', '朱自清提到《论语》里的一段对话。子贡和孔子谈怎样提高修养时，引用了这两句诗。')},
      link: T('The image praises a person. A later reader can use it to talk about learning, too.', '诗里的图景用来赞美人，后来的读者也能借它谈学习。')
    },
    {
      id: 'refrain', chapter: 2, lens: 'keeps', glyph: '歌', label: T('A line comes back', '一句诗反复唱'),
      hook: T('Say the first few words twice. Even without a tune, you can hear a pattern.', '把开头的几个字念两遍。即使没有曲调，也能听出规律。'),
      diagram: [T('Same opening', '相同的开头'), T('One verb changes', '换一个动词'), T('A pattern returns', '节拍又回来了')],
      diagramCaption: T('Read the two lines aloud. The opening returns, while “pick” changes to “gather up.”', '念念这两句，开头原样重复，后面却把「采」换成了「有」。'),
      source: WIKI + '詩經/芣苢',
      original: {name: T('Book of Songs · “Gathering Plantain”', '《诗经·周南·芣苢》'),
        quote: T('“Gather, gather plantain, go and pick it. Gather, gather plantain, go and take it.”', '「采采芣苢，薄言采之。采采芣苢，薄言有之。」'),
        gloss: T('Here plantain is a leafy herb. The opening repeats. The verb changes from picking to gathering up.', '芣苢（fú yǐ）指车前草。「采采芣苢」反复出现。「采」和「有」写的是采摘和收取。')},
      guide: {quote: T('Song lyrics survived when the old musical scores were lost.', '古乐谱失传了，一些唱词却保留了下来。'),
        gloss: T('Repetition with small changes is called fùtà. The words still carry a rhythm readers can hear.', '词句有规律地反复，常带一点变化，这种写法叫复沓。读出来还能听到节奏。')},
      link: T('The repeated words give clues to rhythm. They leave the exact tune unknown.', '反复出现的词句能让人读出节奏，原来的曲调却难以从文字得知。')
    }
  ];

  const contents = [
    T('Explaining Written Characters', '《说文解字》'), T('Book of Changes', '《周易》'), T('Book of Documents', '《尚书》'), T('Book of Songs', '《诗经》'),
    T('Three Books of Rites', '三礼'), T('Three Commentaries on Spring and Autumn', '《春秋》三传（附《国语》）'), T('Four Books', '四书'),
    T('Strategies of the Warring States', '《战国策》'), T('Records of the Grand Historian and Book of Han', '《史记》《汉书》'), T('Early Thinkers', '诸子'),
    T('Rhapsodies', '辞赋'), T('Poetry', '诗'), T('Prose', '文')
  ];

  const UI = {
    title: T('Three Chapters of Classics for Everyone', '选读《经典常谈》的三篇'),
    altScan: T('A 1946 book notice. The boxed vertical heading reads New Books. The large title to its left reads Classics for Everyone.', '1946 年的竖排书讯。右边框内是「新書介紹」，左边的大字是「經典常談」。'),
    altPortrait: T('A black-and-white portrait of young Zhu Ziqing in round glasses.', '青年朱自清的黑白肖像，他戴着圆框眼镜。'),
    play: T('Replay', '重放'), pause: T('Pause', '暂停'),
    chapter: T('Chapter {n}', '第 {n} 篇'), chapters: T('Chapters', '篇目'),
    lenses: T('Reading approaches', '阅读角度'), layers: T('Text layers', '文本来源'), topics: T('Trail themes', '路线主题'),
    original: T('Ancient text', '古代原典'), guide: T('Zhu’s guide', '朱自清的导读'),
    guideName: T('Zhu Ziqing · Chapter {n}, in our words', '朱自清《经典常谈》第 {n} 篇 · 导读转述'),
    empty: [T('Start here', '起点'), T('Add a second stop', '第二站'), T('Add a third stop', '第三站')],
    open: T('Passage', '看原句'), selected: T('Choose a stop for this tag.', '给这张线索签选一站。'),
    pickTag: T('Choose a tag from the shelf first.', '先从线索签里选一张。'),
    three: T('★ Your trail now links three chapters.', '★ 路线已经串起三篇书。'),
    pin: T('Tag added to the trail.', '线索签已放进路线。'),
    pinned: T('This tag is on the trail.', '这张线索签已在路线中。'),
    full: T('The trail is full. Choose a stop to swap in this tag.', '路线已满。选一站，把这张签换进去。'),
    changed: T('Trail updated.', '路线已更新。'),
    removed: T('Tag removed from the trail.', '已从路线移除这张签。'),
    up: T('Move one stop earlier', '往前移一站'), down: T('Move one stop later', '往后移一站'), remove: T('Remove tag', '移除线索签'),
    saved: T('Changes are saved in this browser.', '路线和笔记会保存在当前浏览器。'),
    unsaved: T('Download to keep a copy of your work.', '可以下载一份路线和笔记留存。'),
    download: T('Your trail is ready. Check your browser’s downloads.', '路线文件已生成，请查看浏览器的下载记录。'),
    note: T('My reading note', '我的阅读笔记'),
    film: T('CCTV · Xu Shen and his dictionary', '央视《典籍里的中国》· 许慎与《说文解字》'),
    filmHelp: T('If the player stalls, use the YouTube link below.', '如果播放器卡住了，可以点下方的 YouTube 链接。'),
    audioOff: T('Audio is unavailable right now. You can still read the text here.', '暂时无法播放语音，仍可在这里阅读文字。'),
    worked: T('Follow the same kind of clue across three chapters. Select a stop to see what the image does there.', '沿着图景读三篇书。选一站，看看那里的图景有什么用。')
  };

  const quiz = [
    {q: T('Why does Zhu call his book a boat in the preface?', '朱自清为什么在序里把自己的书比作船？'),
      options: [T('It helps readers reach the classics themselves.', '它带领读者去接触经典原著。'), T('It records an ancient sea trip.', '它记下了古人的一次航海。'), T('It brings every classic into one volume.', '它把每部经典原著都收在一册里。')], answer: 0,
      explain: T('The boat is an introduction. The sea is the classics that readers can explore next.', '船指入门的导读，海指读者接着可以去读的经典原著。')},
    {q: T('If you have a reading question, what helps you choose which chapters to read?', '要带着一个问题读这本书，先用什么找想读的篇目？'),
      options: [T('The table of contents', '全书目录'), T('The physical size of the book', '书的开本大小'), T('The price in the 1946 notice', '1946 年书讯上的定价')], answer: 0,
      explain: T('Chapter titles give a first clue about each topic. Open promising chapters to check their passages.', '目录里的篇名提示各篇的内容。找到可能相关的篇目后，再翻开正文核对。')},
    {q: T('You read “Come here, all of you. I have something to tell you.” Which layer is this?', '读到「格汝众。予告汝训。」这里是哪一层文字？'),
      options: [T('An ancient passage from the Book of Documents', '《尚书》里的原典'), T('Zhu’s explanation of the speech', '朱自清对讲话的讲解'), T('A journal’s notice about Zhu’s book', '期刊介绍朱自清著作的书讯')], answer: 0,
      explain: T('The text presents these words as Pan Geng’s speech. Zhu explains how written works preserve speeches.', '这几句是《盘庚上》所记的盘庚讲话。朱自清的导读解释了这种记言方式。')},
    {q: T('What job does the fallen tree image do in Pan Geng’s speech?', '盘庚讲话中倒树发芽的图景有什么作用？'),
      options: [T('It helps listeners imagine a fresh start.', '让听者想象迁居后的新开始。'), T('It explains the strokes in the character for tree.', '解释「木」字的笔画。'), T('It tells readers which plant to gather.', '告诉读者该采哪一种植物。')], answer: 0,
      explain: T('Pan Geng compares new growth on a fallen tree with the new life he hopes the move will bring.', '盘庚借倒树发新芽，比喻他期待迁居后出现的新气象。')},
    {q: T('What survives in the written lines from “Gathering Plantain”?', '从《芣苢》留下的诗句里能读出什么？'),
      options: [T('A pattern of repeating words', '词句反复的规律'), T('Every note of the original tune', '原来曲调里的每一个音'), T('The identity of each singer', '每位歌唱者的身份')], answer: 0,
      explain: T('The words “gather, gather plantain” return in each line. The words give us clues to the rhythm.', '「采采芣苢」在每句开头重复出现。这些反复的词句留下了节奏的线索。')},
    {q: T('Which tag fits a trail about what writing keeps in the character chapter?', '主题是「文字能留下什么」，汉字一篇里的哪张线索签更贴切？'),
      options: [T('Old forms on the page', '留下旧字形'), T('A fallen tree sprouts', '倒树冒出新芽'), T('A line comes back', '一句诗反复唱')], answer: 0,
      explain: T('Xu’s dictionary preserves small seal script and older forms. Readers can compare them with characters they use today.', '许慎的字书保存了小篆和一些更早的字形。今天的读者还可以把它们和现在的字形对照。')},
    {q: T('What lets a reader with a different edition find your clue?', '别人手里的书版本不同，怎样帮对方找到你记下的线索？'),
      options: [T('Give the book, chapter, and a few key words.', '记下书名、篇名和几个关键词。'), T('Write “near the middle.”', '只写「在中间附近」。'), T('Give a page number by itself.', '只记下一个页码。')], answer: 0,
      explain: T('Page numbers can change. A chapter title and key words still point to the same passage.', '各版本的页码可能不同，篇名和关键词仍能帮人找到同一处。')},
    {q: T('You swap the sprout tag for the speech tag. Which question fits the new tag?', '把「倒树冒出新芽」换成「写在书里的讲话」后，哪个问题更贴合新线索？'),
      options: [T('What can writing keep?', '文字能留下什么？'), T('How does cutting stone make it shiny?', '石头怎样才能磨亮？'), T('How many chapters are in the book?', '全书有多少篇正文？')], answer: 0,
      explain: T('The new tag shows how a text preserves Pan Geng’s speech. Compare it with what the written lines of a song preserve.', '新签写的是文字怎样记下盘庚的讲话。再读读诗歌，看看写下来的唱词保留了什么。')}
  ];

  function paintChapter(canvas, chapter, progress) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const t = 1 - Math.pow(1 - progress, 3);
    const gold = '#ffe2ac';
    const green = '#bce4a1';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const line = (points, color, width) => {
      ctx.beginPath();
      points.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    };
    const leaf = (x, y, rotation, length, color) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.scale(Math.max(.01, length), Math.max(.01, length));
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(11, -22, 38, -8);
      ctx.quadraticCurveTo(27, 12, 0, 0);
      ctx.fill();
      ctx.restore();
    };

    if (chapter === 0) {
      const trunk = [[300, 27], [296, 67], [303, 103], [300, 137]];
      const branches = [[242, 33], [272, 51], [296, 67], [331, 49], [362, 30]];
      const roots = [[242, 124], [275, 114], [303, 87], [331, 114], [362, 124]];
      const straight = [[300, 25], [300, 68], [300, 103], [300, 138]];
      const cross = [[244, 61], [272, 61], [300, 61], [330, 61], [360, 61]];
      const strokes = [[243, 122], [273, 100], [300, 68], [327, 100], [359, 122]];
      ctx.globalAlpha = .28;
      line(trunk, green, 3);
      line(branches, green, 3);
      line(roots, green, 3);
      ctx.globalAlpha = Math.max(.12, 1 - t);
      for (const [x, y, angle] of [[244, 35, -2.5], [265, 47, -1.7], [333, 47, -.9], [356, 32, -.4], [301, 31, -1.1]]) {
        leaf(x, y, angle, .76, green);
      }
      ctx.globalAlpha = 1;
      for (const [from, to] of [[trunk, straight], [branches, cross], [roots, strokes]]) {
        line(from.map(([x, y], i) => [x + (to[i][0] - x) * t, y + (to[i][1] - y) * t]), gold, 7);
      }
    } else if (chapter === 1) {
      line([[112, 121], [237, 121], [324, 116], [479, 117]], '#617e64', 2);
      line([[184, 112], [264, 99], [334, 109], [413, 95]], '#c89464', 17);
      line([[196, 112], [257, 104], [334, 112], [402, 98]], '#e9b77a', 2);
      line([[310, 104], [315, 104 - 33 * t], [333, 104 - 67 * t]], green, 4);
      leaf(333, 104 - 67 * t, -.65, t, green);
      leaf(320, 104 - 43 * t, -2.4, t * .78, '#91b67e');
    } else {
      for (const [row, y] of [55, 106].entries()) {
        line([[203, y], [397, y]], '#617e64', 2);
        for (let i = 0; i < 4; i += 1) {
          const phase = Math.min(1, Math.max(0, progress * 8 - row * 4 - i));
          ctx.beginPath();
          ctx.arc(222 + 52 * i, y, 7 + phase * 6, 0, Math.PI * 2);
          ctx.fillStyle = phase > 0 ? gold : '#7e9b7b';
          ctx.fill();
        }
      }
    }
  }

  Lab.ready(() => {
    const $ = id => document.getElementById(id);
    const L = Lab.L;
    const say = (id, text) => { $(id).textContent = L(text); };
    const byId = new Map(evidence.map(item => [item.id, item]));
    const chapterLabel = n => T(UI.chapter.en.replace('{n}', n), UI.chapter.zh.replace('{n}', n));
    const guideName = n => T(UI.guideName.en.replace('{n}', n), UI.guideName.zh.replace('{n}', n));
    const blank = () => Array(UI.empty.length).fill(null);
    const current = {chapter: 0, lens: 'images', layer: 'original', topic: 'images'};
    let saved = {};
    let storage = true;
    try {
      saved = JSON.parse(localStorage.getItem(STORE)) || {};
    } catch {
      storage = false;
    }
    function trailSlots(ids) {
      const seen = new Set();
      return blank().map((_, i) => {
        const id = ids?.[i];
        if (!byId.has(id) || seen.has(id)) return null;
        seen.add(id);
        return id;
      });
    }
    const routes = Object.fromEntries(Object.keys(questions).map(key => {
      const previous = saved[key];
      const slots = trailSlots(previous?.slots);
      return [key, {slots, note: typeof previous?.note === 'string' ? previous.note.slice(0, 600) : ''}];
    }));

    const route = () => routes[current.topic];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let playing = !reduce.matches;
    let mapTimer;
    let animation;
    let inView = false;
    let selected = null;
    let feedback = null;
    let pinFeedback = null;
    let dragged = null;
    let didDownload = false;
    let videoLoaded = false;
    let passageAudioError = false;
    let noteAudioError = false;
    let workedStop = null;

    function button(action, className = 'cm-button pline') {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = className;
      if (action) el.addEventListener('click', action);
      return el;
    }

    function setPressed(el, value) { el.setAttribute('aria-pressed', String(value)); }

    function group(id, entries, onClick) {
      const nodes = entries.map(([key, label]) => {
        const el = button(() => onClick(key));
        $(id).append(el);
        return {key, label, el};
      });
      return value => nodes.forEach(({key, label, el}) => {
        el.textContent = L(label);
        setPressed(el, key === value);
      });
    }

    const doors = chapters.map((chapter, index) => {
      const door = button(() => turnPage(index), 'cm-door');
      const glyph = document.createElement('span');
      glyph.className = 'cm-glyph';
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = chapter.glyph;
      const number = document.createElement('span');
      number.className = 'cm-overline pline';
      const name = document.createElement('span');
      name.className = 'cm-door-title pline';
      door.append(glyph, name, number);
      $('doors').append(door);
      return {door, name, number};
    });

    const chapterControls = group('chapters', chapters.map((ch, i) => [i, ch.title]), openChapter);
    const lensEntries = Object.entries(questions).map(([key, value]) => [key, value.label]);
    const layerControls = group('layers', [['original', UI.original], ['guide', UI.guide]], layer => {
      current.layer = layer;
      pinFeedback = null;
      passageAudioError = false;
      renderReader();
    });
    const lensControls = group('lenses', lensEntries, lens => {
      current.lens = lens;
      pinFeedback = null;
      passageAudioError = false;
      renderReader();
    });
    const topicControls = group('topics', lensEntries, topic => {
      if (topic === current.topic) return;
      current.topic = topic;
      current.lens = topic;
      selected = feedback = pinFeedback = null;
      passageAudioError = noteAudioError = false;
      didDownload = false;
      renderReader();
      renderTrail();
      renderNote();
    });

    const contentsRows = contents.map(() => {
      const li = document.createElement('li');
      $('contents').append(li);
      return li;
    });

    const workedButtons = questions.images.sample.map(id => {
      const item = byId.get(id);
      const li = document.createElement('li');
      const el = button(() => {
        workedStop = item.id;
        renderWorked();
      }, 'cm-button cm-worked-stop');
      const mark = document.createElement('span');
      mark.textContent = item.glyph;
      mark.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.className = 'pline';
      el.append(mark, label);
      li.append(el);
      $('worked-stops').append(li);
      return {el, label, item};
    });

    function renderWorked() {
      for (const {el, label, item} of workedButtons) {
        label.textContent = L(item.label);
        setPressed(el, workedStop === item.id);
      }
      say('worked-caption', byId.get(workedStop)?.link || UI.worked);
    }

    function renderMap() {
      const stop = current.chapter;
      const entry = chapters[stop];
      $('atlas').dataset.door = stop;
      $('atlas').classList.toggle('is-playing', playing);
      doors.forEach(({door, name, number}, index) => {
        name.textContent = L(chapters[index].short);
        number.textContent = L(chapterLabel(chapters[index].number));
        setPressed(door, stop === index);
      });
      say('map-quote', entry.preview);
      say('map-caption', entry.caption);
      say('map-play', playing ? UI.pause : UI.play);
      $('map-scrub').value = stop;
      $('map-scrub').setAttribute('aria-valuetext', `${L(chapterLabel(entry.number))} · ${L(entry.title)}`);
      $('map-position').value = `${stop + 1} / ${chapters.length}`;
    }

    function animateMap() {
      cancelAnimationFrame(animation);
      const canvas = $('map-art');
      if (reduce.matches || !inView) {
        paintChapter(canvas, current.chapter, 1);
        return;
      }
      const start = performance.now();
      const draw = now => {
        const progress = Math.max(0, Math.min(1, (now - start) / 1350));
        paintChapter(canvas, current.chapter, progress);
        if (progress < 1) animation = requestAnimationFrame(draw);
      };
      paintChapter(canvas, current.chapter, 0);
      animation = requestAnimationFrame(draw);
    }

    function scheduleMap() {
      clearTimeout(mapTimer);
      if (!playing || !inView) return;
      mapTimer = setTimeout(() => {
        if (current.chapter === chapters.length - 1) {
          playing = false;
          renderMap();
          return;
        }
        turnPage(current.chapter + 1, true);
      }, 3100);
    }

    function turnPage(index, auto = false) {
      current.lens = chapters[index].lens;
      openChapter(index, auto);
    }

    function openChapter(index, auto = false) {
      current.chapter = index;
      current.layer = 'original';
      pinFeedback = null;
      passageAudioError = false;
      playing = auto;
      renderMap();
      renderReader();
      animateMap();
      scheduleMap();
    }

    function activeEvidence() { return evidence.find(item => item.chapter === current.chapter && item.lens === current.lens); }

    function renderReader() {
      const item = activeEvidence();
      const chapter = chapters[item.chapter];
      const reading = item[current.layer];
      const excerpt = $('excerpt');
      chapterControls(current.chapter);
      lensControls(current.lens);
      layerControls(current.layer);
      $('spread').dataset.evidence = item.id;
      const glyph = document.createElement('span');
      glyph.textContent = item.glyph;
      $('illustration').replaceChildren(glyph);
      say('chapter-number', chapterLabel(chapter.number));
      say('passage-title', chapter.title);
      say('passage-hook', item.hook);
      $('diagram').replaceChildren(...item.diagram.map(label => {
        const part = document.createElement('span');
        part.className = 'pline';
        part.textContent = L(label);
        return part;
      }));
      say('diagram-caption', item.diagramCaption);
      say('attribution', current.layer === 'guide' ? guideName(chapter.number) : item.original.name);
      excerpt.textContent = L(reading.quote);
      if (current.layer === 'original' && Lab.lang === 'zh') {
        excerpt.dataset.readStyle = item.chapter === 2 ? 'verse' : 'wenyan';
        excerpt.dataset.work = chapter.title.zh;
      } else {
        delete excerpt.dataset.readStyle;
        delete excerpt.dataset.work;
      }
      say('gloss', reading.gloss);
      $('passage-source').href = current.layer === 'guide' ? chapter.source : item.source;
      say('passage-link', item.link);
      $('place-tag').hidden = pinFeedback !== UI.full || selected !== item.id;
      say('pin-feedback', pinFeedback);
      say('passage-audio', passageAudioError ? UI.audioOff : null);
    }

    function save() {
      try {
        localStorage.setItem(STORE, JSON.stringify(routes));
        storage = true;
      } catch {
        storage = false;
      }
      say('save-status', storage ? UI.saved : UI.unsaved);
    }

    function renderNote() {
      $('note').value = route().note;
      $('read-note').disabled = !route().note.trim();
      $('download').disabled = !route().slots.some(Boolean) && !route().note.trim();
      say('save-status', didDownload ? UI.download : storage ? UI.saved : UI.unsaved);
      say('note-audio', noteAudioError ? UI.audioOff : null);
    }

    function selectTag(id) {
      selected = selected === id ? null : id;
      feedback = selected ? UI.selected : null;
      renderTrail();
      $('place-tag').hidden = pinFeedback !== UI.full || selected !== activeEvidence().id;
    }

    function dropTag(id, index) {
      if (!byId.has(id) || index < 0 || index >= UI.empty.length) return;
      const slots = route().slots;
      const previous = slots.indexOf(id);
      if (previous >= 0) slots[previous] = slots[index];
      slots[index] = id;
      selected = null;
      if (pinFeedback === UI.full) {
        pinFeedback = route().slots.includes(activeEvidence().id) ? UI.pin : null;
        $('place-tag').hidden = true;
        say('pin-feedback', pinFeedback);
      }
      feedback = UI.changed;
      didDownload = false;
      save();
      renderTrail();
      renderNote();
    }

    function removeTag(index) {
      if (selected === route().slots[index]) selected = null;
      route().slots[index] = null;
      feedback = UI.removed;
      didDownload = false;
      save();
      renderTrail();
      renderNote();
      focusStop(index);
    }

    function focusStop(index) {
      $('stops').querySelector(`[data-stop="${index}"] button`)?.focus({preventScroll: true});
    }

    function draggable(el, id) {
      el.draggable = true;
      el.addEventListener('dragstart', event => {
        dragged = id;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', id);
        $('stops').classList.add('is-dragging');
        for (const stop of $('stops').children) stop.classList.add('is-target');
      });
      el.addEventListener('dragend', () => {
        dragged = null;
        $('stops').classList.remove('is-dragging');
        for (const stop of $('stops').children) stop.classList.remove('is-target', 'is-over');
      });
    }

    const tagButtons = evidence.map(item => {
      const el = button(event => {
        selectTag(item.id);
        if (event.detail === 0 && selected) {
          const index = route().slots.indexOf(null);
          focusStop(index < 0 ? 0 : index);
        }
      }, 'cm-tag');
      const name = document.createElement('span');
      const chapter = document.createElement('span');
      name.className = chapter.className = 'pline';
      el.append(name, chapter);
      draggable(el, item.id);
      $('tags').append(el);
      return {item, el, name, chapter};
    });

    function stopControls(id, index) {
      const stop = document.createElement('li');
      stop.className = 'cm-stop';
      stop.dataset.stop = index;
      if (selected) stop.classList.add('is-target');
      const item = byId.get(id);
      const place = button(() => {
        if (selected) {
          dropTag(selected, index);
          focusStop(index);
        } else if (item) {
          selectTag(item.id);
          focusStop(index);
        } else {
          feedback = UI.pickTag;
          say('route-feedback', feedback);
          tagButtons[0].el.focus();
        }
      }, 'cm-stop-button pline');
      place.textContent = L(item?.label || UI.empty[index]);
      if (item) {
        setPressed(place, selected === id);
        draggable(place, id);
      }
      stop.append(place);
      stop.addEventListener('dragover', event => {
        if (!dragged) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        stop.classList.add('is-over');
      });
      stop.addEventListener('dragleave', event => {
        if (!stop.contains(event.relatedTarget)) stop.classList.remove('is-over');
      });
      stop.addEventListener('drop', event => {
        if (!dragged) return;
        event.preventDefault();
        const tag = dragged;
        dragged = null;
        $('stops').classList.remove('is-dragging');
        dropTag(tag, index);
      });
      if (!item) return stop;

      const link = document.createElement('a');
      link.href = '#evidence-' + id;
      link.className = 'cm-button cm-stop-link pline';
      link.textContent = L(UI.open);
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        openAnchor();
      });
      stop.append(link);
      const addMini = (symbol, label, action) => {
        const el = button(action, 'cm-button cm-mini');
        el.textContent = symbol;
        el.setAttribute('aria-label', L(label));
        el.title = L(label);
        stop.append(el);
      };
      for (const [delta, symbol, label] of [[-1, '↑', UI.up], [1, '↓', UI.down]]) {
        const destination = index + delta;
        if (destination < 0 || destination >= UI.empty.length) continue;
        addMini(symbol, label, () => { dropTag(id, destination); focusStop(destination); });
      }
      addMini('×', UI.remove, () => removeTag(index));
      return stop;
    }

    function renderTrail() {
      const trail = route();
      topicControls(current.topic);
      say('question', questions[current.topic].question);
      say('question-guide', questions[current.topic].guide);
      // Keep the shelf in chapter order. Marks and chapter labels work without color.
      tagButtons.forEach(({item, el, name, chapter}) => {
        name.textContent = L(item.label);
        chapter.textContent = L(chapters[item.chapter].short);
        setPressed(el, selected === item.id);
      });
      $('stops').replaceChildren(...trail.slots.map(stopControls));
      const linked = new Set(trail.slots.filter(Boolean).map(id => byId.get(id).chapter)).size;
      say('route-feedback', selected ? feedback : linked === chapters.length && feedback !== UI.removed ? UI.three : feedback);
      $('sample').hidden = trail.slots.some(Boolean);
    }

    function openAnchor() {
      const prefix = '#evidence-';
      if (!location.hash.startsWith(prefix)) return false;
      const item = byId.get(location.hash.slice(prefix.length));
      if (!item) return false;
      current.lens = item.lens;
      openChapter(item.chapter);
      $('passages').scrollIntoView({block: 'start'});
      $('passage-title').focus({preventScroll: true});
      return true;
    }

    $('map-play').addEventListener('click', () => {
      if (!playing) {
        turnPage(0, true);
        return;
      }
      playing = false;
      renderMap();
      scheduleMap();
    });
    $('map-scrub').addEventListener('input', event => turnPage(event.currentTarget.valueAsNumber));
    $('atlas').querySelector('a[href="#passages"]').addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      playing = false;
      renderMap();
      scheduleMap();
      if (location.hash !== '#passages') history.pushState(null, '', '#passages');
      $('passages').scrollIntoView({block: 'start'});
      $('passage-title').focus({preventScroll: true});
    });
    new IntersectionObserver(([entry]) => {
      const wasInView = inView;
      inView = entry.isIntersecting && entry.intersectionRatio >= .35;
      if (inView && !wasInView && playing) animateMap();
      if (!inView) cancelAnimationFrame(animation);
      scheduleMap();
    }, {threshold: .35}).observe($('atlas'));
    reduce.addEventListener('change', () => {
      if (!reduce.matches) return;
      playing = false;
      renderMap();
      animateMap();
      scheduleMap();
    });
    window.addEventListener('hashchange', openAnchor);

    function playText(text, lang, status, setError) {
      setError(false);
      say(status, null);
      Lab.speak(text, {lang, inner: true, onend: ok => {
        if (ok !== false) return;
        setError(true);
        say(status, UI.audioOff);
      }});
    }
    $('listen').addEventListener('click', () => {
      playText(L(activeEvidence()[current.layer].quote), Lab.lang, 'passage-audio', error => { passageAudioError = error; });
    });
    $('pin').addEventListener('click', () => {
      const id = activeEvidence().id;
      const index = route().slots.indexOf(null);
      if (route().slots.includes(id)) {
        pinFeedback = UI.pinned;
      } else if (index >= 0) {
        dropTag(id, index);
        pinFeedback = UI.pin;
      } else {
        selected = id;
        feedback = pinFeedback = UI.full;
        renderTrail();
      }
      $('place-tag').hidden = pinFeedback !== UI.full;
      say('pin-feedback', pinFeedback);
    });
    $('place-tag').addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== '#trail') history.pushState(null, '', '#trail');
      $('trail-title').scrollIntoView({block: 'center'});
      $('trail-title').focus({preventScroll: true});
    });
    $('sample').addEventListener('click', () => {
      route().slots = [...questions[current.topic].sample];
      selected = feedback = null;
      didDownload = false;
      save();
      renderTrail();
      renderNote();
      focusStop(0);
    });
    $('note').addEventListener('input', () => {
      route().note = $('note').value;
      didDownload = false;
      noteAudioError = false;
      say('note-audio', null);
      $('read-note').disabled = !route().note.trim();
      $('download').disabled = !route().slots.some(Boolean) && !route().note.trim();
      save();
    });
    $('read-note').addEventListener('click', () => {
      const note = route().note.trim();
      if (!note) return;
      playText(note, /\p{Script=Han}/u.test(note) ? 'zh' : 'en', 'note-audio', error => { noteAudioError = error; });
    });
    $('download').addEventListener('click', () => {
      const lines = [L(UI.title), L(questions[current.topic].question), ''];
      const permalink = new URL(location.href);
      permalink.search = `?lang=${Lab.lang}`;
      route().slots.forEach((id, index) => {
        const item = byId.get(id);
        if (!item) return;
        const chapter = chapters[item.chapter];
        permalink.hash = `evidence-${id}`;
        lines.push(`${index + 1}. ${L(item.label)} · ${L(chapter.title)}`, L(item.original.quote), L(UI.guide) + ' · ' + L(item.guide.quote),
          permalink.href, item.source, chapter.source, '');
      });
      lines.push(L(UI.note), route().note);
      const url = URL.createObjectURL(new Blob(['\uFEFF', lines.join('\r\n')], {type: 'text/plain;charset=utf-8'}));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'classics-reading-trail.txt';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      didDownload = true;
      say('save-status', UI.download);
    });
    $('load-video').addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.title = L(UI.film);
      frame.allow = 'autoplay; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src = VIDEO + '?autoplay=1&hl=' + (Lab.lang === 'zh' ? 'zh-CN' : 'en');
      $('video').replaceChildren(frame);
      frame.focus();
      videoLoaded = true;
      say('video-status', UI.filmHelp);
    });

    const zoom = $('notice-zoom');
    function magnify() {
      $('archive-notice').style.setProperty('--cm-zoom', zoom.valueAsNumber / 100);
      $('notice-size').value = `${zoom.value}%`;
    }
    zoom.addEventListener('input', magnify);
    magnify();

    // The archive already includes the curriculum alignment in both languages.
    document.querySelector('.lab-footer > p')?.remove();
    Lab.onLang(() => {
      document.title = L(UI.title) + ' | ' + L(Lab.UI.home);
      $('notice-image').alt = L(UI.altScan);
      $('portrait-image').alt = L(UI.altPortrait);
      $('archive-notice').alt = L(UI.altScan);
      for (const [selector, label] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', T('Read-aloud voice', '朗读声音')]]) {
        const control = document.querySelector(selector);
        if (control) {
          control.title = L(label);
          control.setAttribute('aria-label', L(label));
        }
      }
      for (const name of ['chapters', 'layers', 'lenses', 'topics']) $(name).setAttribute('aria-label', L(UI[name]));
      const frame = $('video').querySelector('iframe');
      if (frame) frame.title = L(UI.film);
      say('video-status', videoLoaded ? UI.filmHelp : null);
      contentsRows.forEach((row, i) => { row.textContent = L(contents[i]); });
      renderMap();
      renderReader();
      renderTrail();
      renderNote();
      renderWorked();
    });
    if (!openAnchor()) animateMap();

    Lab.quiz($('quiz'), quiz, {count: quiz.length});
    const quizText = $('quiz').querySelector('.qtext');
    const quizFeedback = $('quiz').querySelector('.feedback');
    quizText.tabIndex = -1;
    quizFeedback.tabIndex = -1;
    quizFeedback.classList.add('pline');
    quizFeedback.setAttribute('role', 'status');
    $('quiz').querySelector('.qnext').classList.add('pline');
    $('open-quiz').addEventListener('click', () => {
      $('quiz-intro').hidden = true;
      $('quiz').hidden = false;
      quizText.focus();
    });
    $('quiz').addEventListener('click', event => {
      if (event.target.closest('.qnext')) quizText.focus({preventScroll: true});
      else if (event.detail === 0 && event.target.closest('.opt')) quizFeedback.focus({preventScroll: true});
    });

    const rows = pairs => pairs.flatMap(pair => ['en', 'zh'].map(lang => [
      Lab.speechNorm(pair[lang].replace(/[★▶]/gu, ' ')), lang
    ]));
    const cleanQuote = quote => quote.replace(/^[“「]|[”」]$/g, '');
    const clipRows = evidence.flatMap(item => ['original', 'guide'].flatMap(layer => ['en', 'zh'].flatMap(lang => {
      const quote = item[layer].quote[lang];
      const style = lang === 'zh' && layer === 'original'
        ? {style: item.chapter === 2 ? 'verse' : 'wenyan', work: chapters[item.chapter].title.zh} : undefined;
      return [[quote, lang, style], [cleanQuote(quote), lang, style]];
    })));
    const pairs = [
      ...Object.values(UI).flat(), ...contents,
      ...chapters.flatMap(ch => [ch.title, ch.short, ch.preview, ch.caption, chapterLabel(ch.number), guideName(ch.number)]),
      ...Object.values(questions).flatMap(question => [question.label, question.question, question.guide]),
      ...evidence.flatMap(item => [item.label, item.hook, ...item.diagram, item.diagramCaption, item.original.name, item.original.gloss, item.guide.gloss, item.link]),
      ...Array.from(document.querySelectorAll('.cm-hero [data-zh], .cm-section [data-zh]'),
        el => T(el.dataset.en ?? el.textContent, el.dataset.zh)),
      T('These passages connect because…', '这几处可以连起来读，因为……')
    ];
    Lab.readAll(() => [...rows(pairs), ...clipRows]);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(rows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
      Lab.registerPool(rows([Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
        ...quiz.map(({options, answer}) => T(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh))]));
    }
  });
})();
