(() => {
  const { $, $$, l, o, esc, register, options } = Safety;
  const vault = $('.vault');
  const slider = $('#vaultDigits');
  const pause = $('#vaultPause');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  let inView = false;
  const slotElements = Array.from({ length:Number(slider.max) }, () => document.createElement('i'));
  $('#vaultSlots').append(...slotElements);

  function updateVault() {
    const n = Number(slider.value);
    $('#vaultLength').textContent = n;
    const combinations = (10n ** BigInt(n)).toLocaleString('en-US');
    $('#vaultNumber').textContent = combinations;
    $('#vaultPower sup').textContent = n;
    slotElements.forEach((slot, i) => slot.classList.toggle('on', i < n));
    slider.setAttribute('aria-valuetext', l(o(`${n} digits, ${combinations} combinations`, `${n} 位数字，${combinations} 种组合`)));
  }

  function updateMotion() {
    vault.dataset.motion = inView && !paused && !reduced.matches ? 'on' : 'off';
    pause.disabled = reduced.matches;
    pause.textContent = l(reduced.matches ? o('Reduced motion', '已减少动态效果')
      : paused ? o('Resume motion', '继续动画') : o('Pause motion', '暂停动画'));
    pause.setAttribute('aria-pressed', String(paused || reduced.matches));
  }

  const monitor = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateMotion();
  });
  monitor.observe(vault);
  slider.oninput = updateVault;
  pause.onclick = () => { paused = !paused; updateMotion(); };
  reduced.addEventListener('change', updateMotion);
  Lab.onLang(() => { updateVault(); updateMotion(); });

  const complaints = [
    [o('Phishing / spoofing', '网络钓鱼／仿冒'), 298878],
    [o('Personal data breach', '个人数据泄露'), 55851],
    [o('Non-payment / non-delivery', '未付款／未发货'), 50523],
    [o('Extortion', '勒索'), 48223]
  ];
  const total = 880418;
  const chartControl = $('#chSlider');
  function renderChart() {
    const index = Number(chartControl.value);
    $('#chart').innerHTML = complaints.map(([label, value], i) =>
      `<div class="chart-row${i === index ? ' current' : ''}"><span>${esc(l(label))}</span><b>${value.toLocaleString('en-US')}</b>
        <div class="bar" aria-hidden="true"><i style="width:${value / 300000 * 100}%"></i></div></div>`).join('');
    const [label, value] = complaints[index];
    $('#chName').textContent = l(label);
    $('#chN').textContent = value.toLocaleString('en-US');
    $('#chPct').textContent = `${(value / total * 100).toFixed(1)}%`;
    const count = value.toLocaleString('en-US');
    chartControl.setAttribute('aria-valuetext', `${l(label)} · ${count} · ${$('#chPct').textContent}`);
  }
  chartControl.oninput = renderChart;
  options(chartControl, o('Complaint category', '投诉类型'));
  Lab.onLang(renderChart);
  register(complaints.map(([label, count]) => o(`${label.en}: ${count.toLocaleString('en-US')}`, `${label.zh}：${count.toLocaleString('en-US')}`)));

  const postButton = $('#removePost');
  const originalPost = $('#footprintFlow p');
  const sent = o('① You send to a friend', '① 你发给好友');
  const removed = o('① You remove the original', '① 你删除原帖');
  const saved = o('Two copies now exist outside the original post.', '原帖之外已经有两份副本。');
  const remain = o('The screenshot and the forwarded copy are still there.', '截图和转发的副本仍然存在。');
  let removedOriginal = false;

  function renderPost() {
    $('#footprintFlow').classList.toggle('removed', removedOriginal);
    originalPost.textContent = l(removedOriginal ? removed : sent);
    postButton.setAttribute('aria-pressed', String(removedOriginal));
    $('span', postButton).textContent = l(removedOriginal ? o('Restore original', '恢复原帖') : o('Remove original', '删除原帖'));
    $('#postOutcome').textContent = l(removedOriginal ? remain : saved);
  }
  postButton.onclick = () => { removedOriginal = !removedOriginal; renderPost(); };
  Lab.onLang(renderPost);
  register([sent, removed, saved, remain]);

  const activities = [
    { id:'sleep', name:o('Sleep', '睡眠'), min:6, max:12, start:9, color:'#4d63b8' },
    { id:'school', name:o('School and travel', '上学和路程'), min:6, max:9, start:7.5, color:'#836641' },
    { id:'homework', name:o('Homework and reading', '作业和阅读'), min:0, max:4, start:1.5, color:'#357b62' },
    { id:'active', name:o('Active play and sports', '运动'), min:0, max:4, start:1, color:'#be681e' },
    { id:'screens', name:o('Screen fun', '屏幕娱乐'), min:0, max:10, start:3, color:'#a94d69' }
  ];
  $('#planSliders').innerHTML = activities.map(activity => `<label class="ctl" for="plan-${activity.id}">
    <span><span class="plan-name"></span> · <output for="plan-${activity.id}"></output></span>
    <input type="range" id="plan-${activity.id}" min="${activity.min}" max="${activity.max}" step="0.5" value="${activity.start}"></label>`).join('');
  const segments = [...activities.map(activity => activity.color), '#747e91'].map(color => {
    const segment = document.createElement('i');
    segment.style.backgroundColor = color;
    $('#dayBar').append(segment);
    return segment;
  });
  const planControls = $$('#planSliders input');
  const hours = value => o(`${value} h`, `${value} 小时`);

  function timeLeft(rest) {
    return rest < 0 ? o(`${-rest} h over the 24-hour day.`, `超出一天 ${-rest} 小时。`)
      : o(`${rest} h left for meals, family, friends, and chores.`, `还剩 ${rest} 小时，用于吃饭、陪伴亲友和做家务。`);
  }
  function activityTime(value) {
    return o(`Movement: ${value * 60} minutes.`, `运动：${value * 60} 分钟。`);
  }
  function sleepTime(value) {
    return o(`Sleep: ${value} h. Compare both age ranges below.`, `睡眠：${value} 小时。和下方两个年龄段的建议比一比。`);
  }
  function renderPlan() {
    const values = planControls.map((control, i) => {
      const value = Number(control.value);
      $('.plan-name', control.parentElement).textContent = l(activities[i].name);
      $('output', control.parentElement).textContent = l(hours(value));
      control.setAttribute('aria-valuetext', l(hours(value)));
      return value;
    });
    const rest = 24 - values.reduce((sum, value) => sum + value, 0);
    [...values, Math.max(0, rest)].forEach((value, i) => { segments[i].style.flexGrow = value; });
    $('#planChecks').innerHTML = [timeLeft(rest), sleepTime(values[0]), activityTime(values[3])]
      .map(copy => `<li>${esc(l(copy))}</li>`).join('');
  }

  planControls.forEach(control => { control.oninput = renderPlan; });
  Lab.onLang(renderPlan);
  register([
    ...activities.flatMap(activity => Array.from({ length:(activity.max - activity.min) * 2 + 1 }, (_, i) => {
      const duration = hours(activity.min + i / 2);
      return o(`${activity.name.en} ${duration.en}`, `${activity.name.zh} ${duration.zh}`);
    })),
    ...Array.from({ length:54 }, (_, i) => timeLeft(i / 2 - 15)),
    ...Array.from({ length:13 }, (_, i) => sleepTime(6 + i / 2)),
    ...Array.from({ length:9 }, (_, i) => activityTime(i / 2))
  ]);

})();
