const SharedSpaceLesson = (() => {
  const text = (en, zh) => ({ en, zh });
  const supplies = {
    markers: text('Markers', '彩笔'),
    paper: text('Paper', '纸张'),
    puzzles: text('Puzzles', '拼图')
  };
  const copy = {
    tools: {
      inspect: text('Inspect', '查看'),
      clear: text('Clear tile', '清空方格'),
      low: text('Low shelf', '低架'),
      tall: text('Tall shelf', '高架'),
      aisle: text('Mark aisle', '标记通道'),
      markers: text('Markers bin', '彩笔盒'),
      paper: text('Paper bin', '纸盒'),
      puzzles: text('Puzzle bin', '拼图盒')
    },
    used: text('${cost} of $55 used', '已用 {cost} 美元，共 55 美元'),
    selected: text('{tool} selected. Now choose a square.', '已选「{tool}」。请选择一个方格。'),
    start: text('Look at the original layout. Select a square to inspect it, or choose a tool to make a change.', '先看看原布局。选一个方格查看，也可以选工具开始改造。'),
    restored: text('The original layout is restored. Run the tests again or start a new design.', '已恢复原布局。可以重新测试，也可以继续改造。'),
    fixed: text('This spot must stay clear or keep its fixed furniture. Choose another square.', '这个位置必须留空或保留固定桌椅。请选择别的方格。'),
    noShelf: text('Choose a shelf for this bin. Each shelf holds one group.', '请选择一个架子放收纳盒。每个架子只放一类物品。'),
    noAisle: text('A shelf is in the way. Clear the square before marking it as aisle.', '架子挡在这里。先清空这个方格，再标记通道。'),
    noSpace: text('This square is on the marked aisle. Clear the marking before placing a shelf.', '这个方格属于标出的通道。先清除标记，再放架子。'),
    tooCostly: text('That change would exceed $55. Reuse an existing shelf, swap to a cheaper shelf, or clear a tile.', '这项改动会超出 55 美元。试着利用现有架子、换便宜的架子，或清空一个方格。'),
    noChange: text('That square is already set up this way.', '这个方格已经是这样布置的。'),
    cleared: text('Square cleared.', '方格已清空。'),
    clearedBin: text('Square cleared. Place the removed bin on another shelf to give those supplies a home.', '方格已清空。请把拿下的收纳盒放到另一个架子上。'),
    shelfPlaced: text('Shelf placed. It can hold one supply group.', '架子已放好，可以容纳一类物品。'),
    shelfChanged: text('Shelf changed. The supplies and bin stayed in place.', '已更换架子，架上的盒子和物品仍在原位。'),
    binSet: text('Labeled bin placed. Each group has one home on the map.', '已放好带标签的收纳盒。图上每类物品只有一个固定存放位置。'),
    binReplaced: text('Labeled bin placed. Find a new shelf for the group it replaced.', '已放好带标签的收纳盒。请为被换下的那类物品另找一个架子。'),
    aisleSet: text('Aisle marked. Connect it to the other aisle squares.', '已标记通道。把它和其他通道方格连起来。'),
    original: text('Original', '原布局'),
    revised: text('New design', '新布局'),
    wait: text('Run the tests to compare the layouts.', '运行测试，对比两种布局。'),
    stale: text('The layout changed. Rerun the same test cards to compare the layouts again.', '布局已修改。重新运行同一组任务卡，再比较布局。'),
    newCards: text('New cards drawn. Run the tests to compare both layouts with these cards.', '已换一组任务卡。运行这些任务，对比两种布局。'),
    passed: text('{n} of 4 tasks complete.', '完成了 4 项任务中的 {n} 项。'),
    full: text('Design goal met. All groups have labeled homes and the marked aisle connects the door, work area and exit.', '已达成目标。每类物品都有带标签的固定位置，标出的通道连通了入口、操作区和出口。'),
    labelGoal: text('Give all three supply groups a labeled home.', '给三类物品都安排带标签的固定存放位置。'),
    aisleGoal: text('Mark a continuous aisle linking the door, work area and exit.', '标出一条连续通道，连通入口、操作区和出口。'),
    completeTasks: text('Check the unsuccessful tasks for changes to try.', '查看未完成的任务，找找可以改进的地方。'),
    mapReady: text('Route highlighted. Use the map button below the cards to jump to its starting square.', '已高亮显示路线。用任务卡下方的按钮可跳到起点。'),
    mapShown: text('Test route highlighted. The starting square is selected.', '已标出测试路线，并选中起点。'),
    testRun: text('Tests complete. Choose a card to see its route.', '测试完成。选择任务卡可查看路线。'),
    mapNoRoute: text('No complete test route is available for this card.', '这张任务卡没有完整的测试路线。'),
    seconds: text('{n} seconds', '{n} 秒'),
    walk: text('{n} steps to the exit', '走 {n} 格到达出口'),
    blocked: text('Blocked route. No clear path reaches the destination.', '路线受阻，没有通道能到达目标。'),
    farReach: text('Out of reach. The bin is on the upper level of a tall shelf.', '够不到收纳盒。它放在高架的上层。'),
    noBin: text('Missing bin. Give these supplies a home on a shelf.', '缺少收纳盒。请在架子上为这类物品安排存放位置。'),
    door: text('Door', '入口'),
    work: text('Work area', '操作区'),
    workTile: text('Work', '操作区'),
    exit: text('Exit', '出口'),
    desk: text('Fixed furniture', '固定桌椅'),
    floor: text('Open floor', '空地'),
    path: text('Marked aisle', '标记的通道'),
    emptyShelf: text('Empty shelf', '空架'),
    labeled: text('Labeled bin', '有标签的收纳盒'),
    unlabeled: text('Unlabeled bin', '无标签的收纳盒'),
    onRoute: text('On the test route', '位于测试路线'),
    target: text('Test destination', '测试目的地'),
    speechFailed: text('Audio could not play. Check the read-aloud voice settings and try again.', '音频未能播放。请检查朗读声音设置后再试。'),
    navVoice: text('Read-aloud settings', '朗读设置'),
    navTheme: text('Toggle dark mode', '切换深色模式'),
    footer: text('Everyday Labor · Organizing and Storing', '日常生活劳动 · 整理与收纳')
  };
  const card = (start, group, seated, title, scenario) => ({ start, group, seated, title, scenario });
  const cardPools = [
    [
      card('door', 'markers', true, text('Find the markers', '找到彩笔'),
        text('A student who reaches from a seated position comes in through the door to pick up markers.', '一名坐着取物的学生从入口进来拿彩笔。')),
      card('work', 'markers', true, text('Get more markers', '再取一些彩笔'),
        text('A student working while seated starts at the work area and needs a set of markers.', '一名坐着做活动的学生从操作区出发，要取一盒彩笔。'))
    ],
    [
      card('work', 'paper', true, text('Pick up a stack of paper', '取一叠纸'),
        text('A student at the work area needs paper from a shelf they can reach while seated.', '一名学生从操作区出发，需要坐着从架子上取纸。')),
      card('door', 'paper', true, text('Find paper for a group', '为小组取纸'),
        text('A student starts at the door and needs paper on a shelf they can reach while seated.', '一名学生从入口出发，需要从坐着就能拿到的架子上取纸。'))
    ],
    [
      card('work', 'puzzles', false, text('Return a puzzle', '归还拼图'),
        text('A student leaves the work area and looks for the spot where the puzzle belongs.', '一名学生从操作区出发，寻找拼图的固定存放位置。')),
      card('door', 'puzzles', false, text('Put away the puzzles', '把拼图放回原处'),
        text('A student enters with a stack of puzzle boxes and wants to put them back in the right bin.', '一名学生从入口进来，想把几盒拼图放回对应的收纳盒。'))
    ],
    [
      card('work', null, false, text('Reach the exit', '走到出口'),
        text('A student at the work area follows an open route to the exit.', '一名学生从操作区出发，沿畅通的路线走向出口。')),
      card('door', null, false, text('Cross the room', '穿过教室'),
        text('A visitor enters at the door and checks whether they can get to the exit.', '一名访客从入口进来，看看能不能一路走到出口。'))
    ]
  ];
  const question = (q, correct, others, explain) => ({ q, options: [correct, ...others], answer: 0, explain });
  const questions = [
    question(text('Which storage location works best for markers used every day by people who reach from a seated position?', '对于每天都用、而且需要坐着拿取的彩笔，哪里最合适？'),
      text('A reachable low shelf near the work area', '操作区附近、坐着就能拿到的低架'),
      [text('The tallest shelf at the back', '最里面最高的架子'), text('On the floor in the aisle', '通道的地面上'), text('A different shelf each day', '每天换一个架子')],
      text('Frequent supplies belong near where they are used, at a height their users can reach. The aisle stays clear.', '常用物品应放在使用地点附近、使用者够得到的高度。通道要保持畅通。')),
    question(text('What should be measured before choosing a bin and placing a shelf?', '选择收纳盒、摆放架子之前，要测量什么？'),
      text('Bin and shelf dimensions and the clear space around the shelf', '盒子和架子的尺寸，以及架子周围可通行的空间'),
      [text('Only the height of the room', '只量房间的高度'), text('Only the price of each bin', '只看每个盒子的价格'), text('Only the width of the shelf', '只量架子的宽度')],
      text('Width, depth and height help you tell whether the bin will fit. The surrounding space determines how people can approach the shelf and pass it.', '宽、深、高能帮助判断盒子是否放得下。周围的空地决定人们能否靠近架子和顺利通行。')),
    question(text('A shelf blocks the only clear path to the exit. What is the first design change to make?', '一个架子挡住了通往出口的唯一路线。最先应该改哪里？'),
      text('Clear the route to the exit', '腾出通往出口的通道'),
      [text('Put a larger label on the shelf', '给架子贴更大的标签'), text('Draw arrows that end at the shelf', '画箭头，让箭头指到架子前'), text('Add a second shelf beside it', '紧挨着再加一个架子')],
      text('People need a clear way through to the exit. A sign can guide people along an open route, but it cannot remove a physical obstacle.', '人们需要一条畅通的路线通往出口。标志可以指路，却不能消除挡路的障碍物。')),
    question(text('Which label makes it easiest for a visitor to return a puzzle?', '哪种标签最方便访客归还拼图？'),
      text('“Puzzles” with a recognizable picture at the return spot', '在归还位置标上「拼图」，再配一个容易认出的图案'),
      [text('A plain colored dot with no key', '没有说明的彩色圆点'), text('“Things” on every bin', '每个盒子都写「物品」'), text('A list of the people who used it', '写上使用过拼图的人名')],
      text('Use plain words at a stable return spot. A picture can help visitors recognize it quickly.', '在固定归还位置写清物品名称。配上图案可以帮助访客更快认出来。')),
    question(text('Which routine will help an organized space stay usable?', '哪种安排能让收纳好的空间一直方便使用？'),
      text('Everyone returns items after use, and people take turns checking labels, supplies and aisles.', '大家用完就归位，再轮流检查标签、用品和通道。'),
      [text('Leave items out until the shelf is empty.', '把物品留在外面，等架子空了再收。'), text('Move the labeled bins to new places every week.', '每周都移动贴了标签的盒子。'), text('Put all returned items in the nearest empty bin.', '把归还的物品都放进最近的空盒。')],
      text('Put items back after use so people can find them next time. A regular check catches missing supplies, worn labels and obstructions.', '用完及时归位，下次才找得到。定期检查有助于发现用品短缺、标签磨损或通道受阻。')),
    question(text('Which before-and-after test gives the fairest comparison?', '哪种前后对比最公平？'),
      text('Have the same person find the same item from the same starting point.', '让同一个人从同一起点寻找同一件物品。'),
      [text('Before: find paper. After: find a puzzle.', '改造前找纸，改造后找拼图。'), text('Time one design and guess the other.', '给一种布局计时，估算另一种。'), text('After the change, ask only whether it looks tidy.', '改造后只问看起来整不整齐。')],
      text('Keep the person, item and start the same so you can compare the layouts. Check whether the task was completed as well as how long it took.', '让使用者、物品和起点保持一致，才方便比较布局。除了用时，也要记录任务是否完成。')),
    question(text('A tall bookcase wobbles when touched. What should a student do?', '一个高书架一碰就晃。学生应该怎么做？'),
      text('Leave it alone and tell the person responsible for the space.', '先不要动，告诉场所负责人。'),
      [text('Climb up to check the top.', '爬上去检查架顶。'), text('Try to move it alone.', '试着一个人搬动它。'), text('Keep using it and put the heaviest books on top.', '照常使用，把最重的书放在顶部。')],
      text('An adult should handle unstable furniture and follow the maker’s instructions for securing it. Heavy items belong low.', '不稳的家具应由成年人按产品说明处理和固定。重物应放在较低的位置。')),
    question(text('One design saves a few seconds for people who can reach a high shelf. A seated user cannot reach the markers. What should change?', '一个方案能给够得到高架的人省几秒，但坐着的人拿不到彩笔。应该怎样调整？'),
      text('Move the markers to a reachable place and test again with the seated user.', '把彩笔移到坐着也能拿到的地方，再请这位使用者试一次。'),
      [text('Average only the times for people who found the markers.', '只把拿到彩笔的人用时求平均。'), text('Move the markers higher to save floor space.', '把彩笔放得更高，节省地面空间。'), text('Count the unsuccessful task as zero seconds.', '把未完成的任务记为零秒。')],
      text('A fast time for one person does not show whether the space works for others. Ask the people affected to try the revised layout.', '一个人用时短，不能说明其他人也能顺利使用。请遇到困难的使用者试用改进后的布局。'))
  ];
  return { copy, supplies, cardPools, questions };
})();
