(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const source = (en, zh, url) => ({ name: pair(en, zh), url });
  const oceanHall = source('Smithsonian · Ocean Hall description', '史密森尼 · 海洋展厅展品描述',
    'https://naturalhistory.si.edu/visit/accessibility/audio-and-visual-description/sant-ocean-hall-visual-description-highlights-tour');
  const fossilPhoto = source('Tim Evanson · Wikimedia Commons · CC BY-SA 2.0 (resized)',
    '蒂姆·埃文森 · 维基共享资源 · CC BY-SA 2.0（已缩放）',
    'https://commons.wikimedia.org/wiki/File:Basilosaurus_cetoides_(1).jpg');
  const moonPhoto = source('Luc Viatour · Wikimedia Commons · CC BY-SA 3.0 (re-encoded)',
    '吕克·维亚图尔 · 维基共享资源 · CC BY-SA 3.0（已重新编码）',
    'https://commons.wikimedia.org/wiki/File:Full_Moon_Luc_Viatour.jpg');
  const nasa = source('NASA Space Place · What Are the Moon’s Phases?',
    '美国航天局科普网站 · 什么是月相？', 'https://spaceplace.nasa.gov/moon-phases/en/');

  const panels = {
    opening: {
      name: pair('Opening', '开场'),
      tip: pair('Name the exhibit and tell visitors which part to look at first.', '说出展品是什么，再告诉观众先看哪个部位。')
    },
    evidence: {
      name: pair('Evidence', '证据'),
      tip: pair('Use one or two facts to explain what the visual helps the visitor notice.', '用一两条事实，解释图中值得留意的细节。')
    },
    closing: {
      name: pair('Closing', '收束'),
      tip: pair('Return to your main idea. Leave the visitor with something to look for next.', '回扣重点，再给观众一个可以继续观察的线索。')
    }
  };

  const topics = {
    whale: {
      name: pair('Fossil whales', '古鲸化石'),
      facts: [
        { text: pair('The mount shows a flipper below the ribs.', '骨架展品的肋骨下方有一只鳍肢。'),
          label: pair('Museum photo · direct observation', '博物馆照片 · 直接观察'), source: fossilPhoto },
        { text: pair('Basilosaurus had paddle-shaped front limbs.', '龙王鲸的前肢呈桨状。'),
          label: pair('Smithsonian · body shape', '史密森尼 · 身体形态'), source: oceanHall },
        { text: pair('Basilosaurus lived entirely in water about 40 to 35 million years ago.', '约四千万到三千五百万年前，龙王鲸完全生活在水中。'),
          label: pair('Smithsonian · fossil history', '史密森尼 · 化石与年代'), source: oceanHall }
      ],
      copy: {
        opening: pair('Meet Basilosaurus, an ancient whale. Start at its long jaws. Then follow the ribs down to a flipper.', '这是一头古老的龙王鲸。先看长长的颌骨，再沿肋骨往下找鳍肢。'),
        evidence: pair('The bones below the ribs formed a front flipper. A flipper is a flat limb shaped like a paddle.', '肋骨下方是前鳍肢的骨骼。鳍肢是扁平、形似船桨的肢体。'),
        closing: pair('A single flipper gives us a clue about life in water. Look for the same feature on another whale.', '一只鳍肢就是动物在水中生活的线索。再找找另一头鲸有没有这个特征。')
      },
      visuals: {
        diagram: {
          name: pair('Labeled bone diagram', '带标注的骨骼示意图'),
          caption: pair('Follow the ribs to the spread of bones at the tip of the front flipper.', '顺着肋骨找前鳍肢，留意它末端展开的骨头。'),
          description: pair('Curved ribs hang from the spine. The front flipper angles down and left from the shoulder.', '弯曲的肋骨从脊柱向下伸展。前鳍肢从肩部斜伸向左下方。'),
          credit: source('Lesson diagram · Photo reference: Tim Evanson · Wikimedia Commons · CC BY-SA 2.0',
            '本课示意图 · 参考照片：蒂姆·埃文森 · 维基共享资源 · CC BY-SA 2.0', fossilPhoto.url)
        },
        photo: {
          name: pair('Museum skeleton photo', '博物馆骨架照片'),
          caption: pair('Look below the ribs for the bones of a front flipper.', '看看肋骨下方的前鳍肢骨骼。'),
          description: pair('The skeleton hangs with its long jaws at the right. A flipper angles down and left beneath the ribs.', '骨架悬在空中，长颌朝右。一只鳍肢从肋骨下方斜伸向左下方。'),
          credit: fossilPhoto,
          image: 'fossil.jpg'
        }
      }
    },
    moon: {
      name: pair('Moon phases', '月相'),
      facts: [
        { text: pair('Moonlight is sunlight reflected by the Moon.', '月光是月球反射的太阳光。'),
          label: pair('NASA Space Place · Moonlight', '美国航天局 · 月光'), source: nasa },
        { text: pair('As the Moon orbits Earth, we see different amounts of its sunlit half.', '月球绕地球运行时，我们能看到的受光部分大小不同。'),
          label: pair('NASA Space Place · Orbit diagram', '美国航天局 · 轨道图解'), source: nasa },
        { text: pair('At full moon, the side facing Earth looks fully lit.', '满月时，从地球看去，整个月面都亮了。'),
          label: pair('NASA Space Place · Phase labels', '美国航天局 · 月相图注'), source: nasa }
      ],
      copy: {
        opening: pair('The Moon can look like a bright disk or a thin crescent. Start by comparing two shapes.', '月亮有时像亮圆盘，有时像细月牙。先比较两种形状。'),
        evidence: pair('Moonlight is reflected sunlight. As the Moon travels around Earth, we see different amounts of its sunlit half.', '月光是月球反射的太阳光。月球绕地球运行时，我们能看到的受光部分大小不同。'),
        closing: pair('A phase is how the lit part looks from Earth. Look for a different phase next week.', '从地球看见的月亮受光形状叫月相。下周再观察一次，试着找出变化。')
      },
      visuals: {
        diagram: {
          name: pair('Four-phase diagram', '四种月相示意图'),
          caption: pair('Compare the bright area in four views from Earth. These are four points in one repeating cycle.', '比较从地球看到的四种亮面。这是同一循环中的四个时刻。'),
          description: pair('The new Moon is dark. Next, the right half shines, then the whole disk, then the left half.', '新月的月面画成暗色。接着依次是右半边亮、全亮、左半边亮。'),
          credit: source('Lesson diagram · Based on NASA Space Place', '本课示意图 · 参考美国航天局科普网站', nasa.url)
        },
        photo: {
          name: pair('Full Moon photograph', '满月照片'),
          caption: pair('At full moon, the sunlit face looks like a round disk from Earth.', '满月时，从地球看去，月亮的亮面像一个圆盘。'),
          description: pair('A bright round Moon fills the frame. Dark patches cover parts of its face.', '明亮的圆月占据画面中央，月面有几块深色区域。'),
          credit: moonPhoto,
          image: 'moon.jpg'
        }
      }
    }
  };

  const gallery = {
    whole: {
      focus: pair('The wide layout helps new visitors get their bearings before looking for the flipper.', '先看全貌，初次参观的观众就能辨明方向，再去找鳍肢。'),
      panels: [
        pair('Follow the long skeleton from its jaws to its tail.', '沿着长长的骨架，从颌骨看到尾部。'),
        pair('Find the front flipper below the ribs.', '在肋骨下方找到前鳍肢。'),
        pair('Remember the flipper as a clue to life in water.', '记住这只鳍肢，它是水中生活的线索。')
      ]
    },
    detail: {
      focus: pair('The close layout leads with the same flipper. It suits visitors who already know the exhibit.', '先看细节的版式一开始就指向鳍肢，适合已经熟悉展品的观众。'),
      panels: [
        pair('Start with the front flipper in the spotlight.', '从亮圈标出的前鳍肢看起。'),
        pair('Trace those long bones back to the shoulder.', '沿着细长的骨头向上找到肩部。'),
        pair('Step back and see where the flipper fits.', '退一步，看看鳍肢在整具骨架上的位置。')
      ]
    }
  };

  const text = {
    pause: pair('Pause tour', '暂停轮播'),
    play: pair('Play tour', '播放导览'),
    photoAlt: pair('A suspended whale skeleton with its jaws at right and a flipper below the ribs.', '悬挂的古鲸骨架右侧是长颌，肋骨下方是一只鳍肢。'),
    firstVisit: pair('First-time visitors', '初次参观的观众'),
    returning: pair('Returning visitors', '再次参观的观众'),
    firstHint: pair('Start with a familiar shape or an easy detail to find.', '从熟悉的形状或容易找到的细节讲起。'),
    returnHint: pair('Start with a detail visitors may have missed on their first visit.', '从观众上次可能没留意的细节讲起。'),
    notice: pair('Help visitors spot a detail', '帮助观众发现一个细节'),
    explain: pair('Explain how something works', '说明展品背后的原理'),
    noticeHint: pair('Use a place or shape word so they know where to look.', '用表示方位或形状的词，帮观众找到它。'),
    explainHint: pair('Connect what they see to how it works.', '把看见的现象和背后的原理联系起来。'),
    source: pair('Source', '来源'),
    factLimit: pair('Two notes are pinned. Unpin one to try a different detail.', '已选两条资料。取消一条，再试试别的细节。'),
    factReady: pair('Pinned notes go into your draft’s source list.', '选中的资料会列在导览草稿的来源清单里。'),
    editOpening: pair('Edit the opening', '编辑开场'),
    editEvidence: pair('Edit the evidence panel', '编辑证据页'),
    editClosing: pair('Edit the closing', '编辑收束页'),
    visualChanged: pair('Visual changed. The preview now uses this image’s caption, description, and credit.', '已换图，预览使用这张图对应的图注、描述和署名。'),
    visualExample: pair('Sample text added. Try putting the key detail into your own words.', '已加入示例。试着用自己的话写出关键细节。'),
    emptyCopy: pair('Add a line to this panel.', '给这一页添一句导览词。'),
    emptyDescription: pair('Add a description so visitors can picture this visual.', '补上一段图像描述，让观众能想象这张图。'),
    ready: pair('Your guide is ready for a final read.', '三项复核已完成，可以通读导览了。'),
    canvasLabel: pair('Simplified bone diagram. Look for the ribs and the front flipper.', '简化的骨骼图。留意肋骨和前鳍肢。'),
    ribs: pair('Ribs', '肋骨'),
    flipper: pair('Front flipper', '前鳍肢'),
    newMoon: pair('New moon', '新月'),
    firstQuarter: pair('First quarter', '上弦月'),
    fullMoon: pair('Full moon', '满月'),
    thirdQuarter: pair('Third quarter', '下弦月'),
    moonDiagram: pair('Compare the bright areas. This diagram uses one common view from the Northern Hemisphere.',
      '比较各个亮面。图示采用北半球常见的一种视角。'),
    descriptionHint: pair('Words for shape and position tell visitors what the object looks like and where it is.', '说明形状和位置，观众就能知道物体长什么样、在哪里。'),
    captionHint: pair('The caption gives the person looking at the photo one detail to find.', '图注给正在看图的观众指出一个值得找的细节。'),
    workingTitle: pair('Two-Minute Museum Guide', '两分钟博物馆导览'),
    audienceLabel: pair('Audience', '观众'),
    purposeLabel: pair('Purpose', '目的'),
    descriptionLabel: pair('Image description', '图像描述'),
    captionLabel: pair('Caption', '图注'),
    visualLabel: pair('Visual', '配图'),
    creditLabel: pair('Visual credit', '图片来源'),
    sourceNotes: pair('Selected source notes', '选用的资料'),
    speakStop: pair('Stop reading', '停止朗读'),
    speechUnavailable: pair('Audio is unavailable. The panel text is still here to read.', '暂时无法播放朗读。你可以直接阅读本页文字。'),
    panelPosition: pair('{panel}, panel {index} of {total}', '第 {index} 页，共 {total} 页：{panel}')
  };

  function question(q, options, explain) {
    return { q, options, answer: 0, explain };
  }

  const quiz = [
    question(pair('First-time visitors pass the whale on a short visit. What is a useful goal?', '初次参观的观众时间不多，经过古鲸展品时，导览宜设什么目标？'), [
      pair('Help them spot the front flipper.', '帮助他们找到前鳍肢。'),
      pair('List every fossil whale species.', '列出所有已知的古鲸物种。'),
      pair('Give only the photographer’s name.', '只告诉他们摄影师的名字。'),
      pair('Ask them to memorize each bone.', '请他们记住每一块骨头。')
    ], pair('On a short first visit, it’s enough to help people find one feature, such as the front flipper.',
      '第一次参观时，如果时间不多，导览可以只帮观众找到一个部位，比如前鳍肢。')),
    question(pair('What can a labeled diagram do better than a sentence here?', '在这份古鲸导览里，带标注的示意图更适合展示什么？'), [
      pair('Show where the flipper sits near the ribs.', '展示鳍肢和肋骨的相对位置。'),
      pair('Explain in detail how a claim was checked.', '详细说明一个说法是如何核实的。'),
      pair('Give the photographer credit on its own.', '单独交代摄影师的署名。'),
      pair('State why the guide was written.', '说明制作导览的目的。')
    ], pair('An image shows relative positions at a glance. Words can explain why that position matters.',
      '图片能直观呈现相对位置。文字可以解释这个位置为什么值得留意。')),
    question(pair('Which detail helps explain how the whale’s body suited life in water?', '哪项细节有助于解释龙王鲸的身体怎样适应水中生活？'), [
      pair('Its front limbs were shaped like paddles.', '它的前肢形似船桨。'),
      pair('It lived millions of years ago.', '它生活在几千万年前。'),
      pair('Its skeleton is suspended from the ceiling.', '它的骨架悬在天花板下。'),
      pair('Its name appears on the exhibit label.', '展牌写着它的名字。')
    ], pair('The front limbs were shaped like paddles, a shape suited to moving in water.',
      '龙王鲸的前肢形似船桨，这种形状适合在水中活动。')),
    question(pair('Which order helps someone who has never seen the exhibit?', '哪种顺序最能帮助没见过这件展品的观众？'), [
      pair('Introduce the whale, inspect the flipper, then give a takeaway.', '先介绍龙王鲸，再观察鳍肢，最后点明收获。'),
      pair('Give the takeaway, then open a new topic.', '先点明收获，再换一个新话题。'),
      pair('Explain steering before naming the exhibit.', '先解释它如何调整方向，再说展品是什么。'),
      pair('Start with a credit and finish with the opening.', '从来源署名讲起，把开场留到最后。')
    ], pair('The opening gives context. Evidence develops the idea, and the closing returns to it.',
      '开场交代背景，证据展开重点，结尾再回扣这个重点。')),
    question(pair('Which caption directs attention to the fossil photo’s key detail?', '哪条图注能把观众的视线引向化石照片的关键细节？'), [
      pair('Look below the ribs for the front flipper.', '在肋骨下方找一找前鳍肢。'),
      pair('Here is a photo.', '这是一张照片。'),
      pair('Welcome to the next exhibit.', '欢迎参观下一个展区。'),
      pair('Photography is a way to make pictures.', '摄影是制作图片的一种方式。')
    ], pair('A useful caption guides the eye to something that supports the main idea.',
      '有用的图注会把观众的视线引向一个能说明重点的细节。')),
    question(pair('Which description still works when the photo is hidden?', '照片隐藏后，哪条描述依然能说清关键细节？'), [
      pair('A flipper angles down and left beneath the curved ribs.', '弯曲的肋骨下方，一只鳍肢斜伸向左下方。'),
      pair('You can see the feature here.', '你可以在这里看到这个特征。'),
      pair('It is the beautiful part of the photo.', '这是照片里最美的部分。'),
      pair('Photo by Tim Evanson.', '摄影：蒂姆·埃文森。')
    ], pair('Shape and position let the visitor picture the feature with the image hidden.',
      '即使看不到图片，观众也能根据形状和位置想象出这个特征。')),
    question(pair('You replace a bone diagram with a museum photo. What needs review?', '你把骨骼示意图换成了博物馆照片。需要核对哪些内容？'), [
      pair('The caption, description, and visual credit.', '图注、图像描述和图片来源。'),
      pair('Only the color of the opening panel.', '只需核对开场页的颜色。'),
      pair('Only the time of the visit.', '只需核对参观时间。'),
      pair('Only the name of the exhibit.', '只需核对展品名称。')
    ], pair('Each visual shows its own details and has its own source. Update the words and credit to match.',
      '每张图呈现的细节和来源都可能不同。文字与署名要跟着配图更新。')),
    question(pair('A Moon guide opens with a phase diagram, but visitors get lost in text-only mode. What helps?', '月相导览用示意图开场。关掉图片后观众读不懂。怎么改？'), [
      pair('Introduce phases and describe how the lit shapes differ in the diagram.', '先介绍月相，再描述图中几个亮面的不同形状。'),
      pair('Remove all phase names so the page looks cleaner.', '删掉所有月相名称，让版面更简洁。'),
      pair('Replace the visual credit with a longer title.', '用更长的标题替换图片署名。'),
      pair('Move the diagram to the end and leave all the wording as it is.', '把示意图移到最后，文字照旧。')
    ], pair('Introduce moon phases so visitors know what the sequence shows. Describe how the lit shape changes so they can follow the sequence without the diagram.',
      '先介绍月相，再描述亮面的形状怎样变化。这样，观众不用看图也能读懂变化的顺序。'))
  ];

  window.MuseumGuide = { panels, topics, gallery, text, quiz };
})();
