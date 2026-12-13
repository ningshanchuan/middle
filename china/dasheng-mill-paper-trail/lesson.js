(() => {
  'use strict';
  const {$, $$, L} = Lab;
  const words = [];
  function t(en, zh) {
    const value = {en, zh};
    words.push(value);
    return value;
  }
  const fixed = $$('header.hero [data-zh],main [data-zh]').map(el => [el,t(el.textContent.trim(),el.dataset.zh)]);
  $$('[data-nav]').forEach(el => t(el.dataset.nav,el.dataset.navZh));
  $$('[data-zh-placeholder]').forEach(el => t(el.placeholder,el.dataset.zhPlaceholder));
  const parts = text => Lab.paragraphClips(text,Lab.lang);
  function register(el,text) {
    el.dataset.readPara = JSON.stringify(parts(text));
    el.lang = Lab.lang === 'zh' ? 'zh-CN' : 'en';
  }
  function put(selector,pair) {
    const el = typeof selector === 'string' ? $(selector) : selector;
    const text = L(pair);
    if (el.lang === (Lab.lang==='zh'?'zh-CN':'en') && el.dataset.readPara === JSON.stringify(parts(text))) return;
    el.textContent = text;
    register(el,text);
  }
  const pressed = (el,on) => el.setAttribute('aria-pressed', String(on));
  const ui = {
    idle:t('Who keeps each half of the share form?','股票和存根各由谁保管？'),
    tip:t('Try joining the middle paper. An investor took one half home. The mill kept the other.','试着拼合中间那张纸。股东带走股票，纱厂留下一联。'),
    inspect:[t('Inspect share','细看股票'),t('Inspect pass','细看护照'),t('Inspect notice','细看照会'),t('Inspect minutes','细看会议记录')],
    focus:[t('Find stub','找存根'),t('Find name','找船主姓名'),t('Find date','找落款日期')],
    join:t('Pair the halves','拼合两半'), separate:t('Separate the halves','分开两半'),
    split:t('Compare the headings. Join the halves to see which is the certificate and which is the stub.','比较两边的标题。拼起来看看，哪边是股票，哪边是存根。'),
    joined:t('The archive lists numbers 2819–2820. These numbers identify forms. They tell us neither the number of investors nor the mill’s total funds.','档案题注列出编号 2819 至 2820。编号用来识别票据。凭编号算不出股东人数或股金总额。'),
    joinFirst:t('To open the 1907 meeting record, join the two halves of the share form and view the last step for both the pass and the notice.','拼合股票和存根，再查看护照和照会各自的最后一步，就能翻阅 1907 年的会议记录。'),
    coalFirst:t('View the last step for the coal pass, “Delivery.”','查看运煤护照的最后一步“到货”。'),
    yarnFirst:t('View the last step for the tax notice, “Sale.”','查看税厘照会的最后一步“售出”。'),
    open:t('The 1907 meeting record is ready to open.','可以翻阅 1907 年的会议记录了。'),
    done:t('★ Four records explored','★ 四组史料都看过了'),
    review:t('Return to the share form','回看股票和存根'),
    minutes:t('Open the 1907 minutes','翻开 1907 年会议记录'),
    coal:t('View coal shipment steps','查看运煤步骤'), yarn:t('View yarn shipment and sale steps','查看棉纱运销步骤'),
    tower:t('Dasheng mill’s brick clock tower and gate in Nantong.','南通大生纱厂的砖砌钟楼和大门。'),
    wider:t('Show the whole gate','看大门全景'),
    ledger:t('The sales ledger shows how much the buyer bought. It gives no dates for when the yarn was spun.','销货账记下了买主买走的数量。单看这页账，还不知道纱是哪天纺的。'),
    dates:t('Four striped bales came from earlier stock. That leaves 10 − 4 = 6 spun on Monday. The mill might have made more and kept some.','有条纹的 4 包是以前的存货。这批货里，星期一纺的有 10 − 4 = 6 包。当天还可能有纺好却没卖出的纱。'),
    hideDates:t('Show sales alone','只看销货账'),
    standards:t('Georgia 7.T.RA.2 · Chinese History, Grade 8, Volume 1','美国佐治亚州 7.T.RA.2 · 统编《中国历史》八年级上册'),
    more:t('More in Chinese history','继续读中国历史')
  };
  const records = [
    {
      file:'share', size:[500,392], focus:[2.8,88,0],
      headline:t('Paired · A record for each side','已拼合 · 双方都有凭据'),
      dispatch:t('Look at the right heading. Two extra characters mark the part the mill kept.','右边的标题多了“存根”二字。这一半留在纱厂。'),
      type:t('Raising money · Numbers 2819–2820','筹集股金 · 编号 2819 至 2820'),
      title:t('Who kept the share certificate and who kept the stub?','股票和存根各由谁保管？'),
      account:t('A share is a small part of a business. Its owner is a shareholder. A share certificate records ownership. The mill kept the other half, called a stub, to check its records.','股份是企业所有权的一份。持有股份的人叫股东。股票是持股凭证。纱厂留下的那一联叫存根，日后可以核对。'),
      alt:t('Two outlined panels with sloping corners. The certificate is on the left and the stub on the right.','左右两联，上角都有斜边。左边是股票，右边是存根。'),
      detail:t('Zoom to the stub','放大存根标题'),
      caption:t('Read each heading from right to left. The right one ends with two extra characters meaning “stub.” The gap in our display is simulated.','两边的标题都从右往左读。右边多了“存根”二字。中间的缝隙是演示时加的。'),
      close:t('At the left end of the right heading, the last two characters mean “stub.” They identify the mill’s copy.','看右联标题最左边，从右往左读是“存根”。这两个字点明了它的用途。')
    },
    {
      file:'pass',size:[794,1079],focus:[3.5,45,77],
      headline:t('Clipped on the left · Coal for fuel','已夹在左边 · 煤是燃料'),
      dispatch:t('In 1898, Jiangnan Customs gave Jin Changshun permission to carry coal. Look for his name.','1898 年，江南海关准许金长顺运煤。放大看看船主的名字。'),
      type:t('Fuel for the mill · 1898','为纱厂运煤 · 1898 年'),
      title:t('A passport for cargo','船主领到的“护照”'),
      account:t('Jiangnan Customs issued this pass to boat owner Jin Changshun. Here “passport” means permission to transport goods. The archive says the coal was for Dasheng.','江南海关把这张护照发给船主金长顺。这里的“护照”是运货通行凭证。据档案题注，这批煤要运给大生纱厂。'),
      alt:t('A tall customs pass with a red seal and the boat owner’s name in a vertical line.','竖长的护照上有红印，船主姓名竖写在纸上。'),
      detail:t('Find the boat owner','放大船主姓名'),
      caption:t('The large characters at the top mean “passport.” Look below and to the right of the red seal for a line of larger writing.','上方两个大字是“护照”。红印右下方有一列较大的字。'),
      close:t('Read down the larger column. The boat owner’s name, Jin Changshun, appears just above his role. This line names the boat owner. To check the delivery date, look for a receipt.','顺着较大的一列字往下读。“金长顺”后面紧跟“船主”。这行记的是船主姓名。到货日期要查收煤单。'),
      route:[
        [t('Issued','发证'),t('Recorded · A named boat owner','有记录 · 领证人'),
         t('Customs named Jin Changshun. The red seal appears on his pass.','江南海关发的护照上写着船主金长顺的名字，还能看到红印。')],
        [t('Allowed','准运'),t('Recorded · Permission to carry coal','有记录 · 准许运煤'),
         t('The archive caption connects the pass to coal for Dasheng. The mill had arranged for fuel.','档案题注说明，这张护照用于给大生纱厂运煤。纱厂已在安排燃料运输。')],
        [t('Delivery','到货'),t('Unconfirmed · Look for a coal receipt','尚待证实 · 找收煤凭证'),
         t('A pass can be issued before departure. Look for a mill receipt matching this boat, cargo and trip.','船出发前就能领到护照。要证实煤已送达，需找厂方收煤单，核对船只、货物和航次。')]
      ]
    },
    {
      file:'notice',size:[600,335],focus:[3.15,0,27],
      headline:t('Clipped on the right · Yarn for market','已夹在右边 · 棉纱运销'),
      dispatch:t('In 1899, Tongzhou officials wrote to the mill directors about taxes on yarn. Check a sales record to find out what was sold.','1899 年，通州官府就纱货税厘照会纱厂董事。要查成交情况，还得找销货记录。'),
      type:t('Yarn going out · 1899','纱货外运 · 1899 年'),
      title:t('A letter about taxes','一封谈税厘的公文'),
      account:t('A notice is a formal message. Tongzhou officials wrote to Dasheng’s directors about taxes on shipping and selling yarn. Tongzhou here refers to the Nantong area in Jiangsu.','照会是一种正式公文。通州官府给大生纱厂董事发了这份照会。文中谈到运销棉纱要缴纳的税厘，也就是税费。这里的通州在今江苏南通一带。'),
      alt:t('A wide notice with many vertical columns and shorter lines at the left.','横幅照会写满竖排文字，左边有几列短行。'),
      detail:t('Zoom to the date','放大落款日期'),
      caption:t('The columns are spaced farther apart on the left. Look for the date in the shorter lines.','左边的字排得比较稀，日期写在短行里。'),
      close:t('The short date line gives year 25 of the Guangxu reign. The archive dates the notice to 1899.','短行里写着“二十五年”。这是光绪二十五年，档案题注标为 1899 年。'),
      route:[
        [t('Notice','发文'),t('Recorded · A message to directors','有记录 · 收文对象'),
         t('The archive identifies Tongzhou officials as the senders and mill directors as the recipients.','据题注，通州官府发文，收文对象是纱厂董事。')],
        [t('Tax terms','税厘'),t('Recorded · Taxes on moving and selling yarn','有记录 · 运销纳税'),
         t('The notice discusses taxes on shipping and selling yarn. It gives no sales total for the mill.','照会谈的是棉纱外运销售要缴的税。厂里一共卖出多少纱，文中没有交代。')],
        [t('Sale','售出'),t('Unconfirmed · Look for a sales entry','尚待证实 · 找销货记录'),
         t('The notice gives no matching buyer’s receipt. Look for a sales ledger listing the buyer, date and quantity.','这里没有对应的买方收据。可以查销货账，核对买主、日期和成交数量。')]
      ]
    },
    {
      file:'minutes',size:[600,520],focus:[2,89,35],
      headline:t('1907 · The shareholders meet','1907 年 · 股东开会'),
      dispatch:t('Eight years separate the yarn notice and this meeting record.','这份会议记录比纱货照会晚了八年。'),
      type:t('Running the company · 1907','企业管理 · 1907 年'),
      title:t('The first shareholders’ meeting','第一次股东会议'),
      account:t('Minutes are a written record of a meeting. The archive identifies this page as part of Dasheng’s first shareholders’ meeting record. Investors had a way to discuss company affairs.','会议记录把会上讨论的事情写下来。据档案题注，这是大生纱厂第一次股东会议事录。股东通过开会商议企业事务。'),
      alt:t('A printed page of meeting minutes with close vertical lines and a ruled border.','会议事录内页有密排的竖行和边框。'),
      detail:t('Enlarge the columns','放大竖行'),
      caption:t('The page shows closely printed columns. The archive caption identifies the meeting and its year.','这页纸上的竖行排得很密。会议名称和年份来自档案题注。'),
      close:t('Look for repeated references to shares. To verify a particular investor’s payment, seek a matching account entry.','留意反复出现的“股”字。若想确认某位股东的缴款情况，还要查相应的账目。')
    }
  ];
  const base = 'dasheng-mill-paper-trail/';
  const initial = () => ({index:0,alignment:0,paired:false,pinned:[false,false,false,false],at:[0,0,0],traced:[false,false,false],zoom:false});
  let state = initial();
  const next = () => !state.paired ? 0 : !state.traced[1] ? 1 : !state.traced[2] ? 2 : 3;
  const paperNames=new Map($$('.paper').map(button=>[button,fixed.find(([el])=>el===button.lastElementChild)[1]]));
  // Keep the same controls and focus order when the two columns stack.
  const narrow=matchMedia('(max-width:780px)');
  function placePair(){
    if(narrow.matches) $('#caption').before($('#pairBox'));
    else $('#owners').append($('#pairBox'));
  }
  placePair();
  narrow.addEventListener('change',placePair);
  function drawSeam(){
    const value=state.alignment;
    $('#mat').style.setProperty('--gap',1-value/100);
    $('#align').value=value;
    $('#alignment').textContent=value+'%';
    $('#align').setAttribute('aria-valuetext',value+'%');
  }
  function render() {
    const {index:i, paired, pinned, zoom} = state;
    const rec = records[i], isRoute = !!rec.route, todo = next();
    const unlocked = todo === 3;
    $$('.paper').forEach(el => {
      const id=+el.dataset.pick;
      el.classList.toggle('clipped',pinned[id]);
      const active=id===i && pinned[id];
      el.setAttribute('aria-current',String(active));
      put(el.lastElementChild,pinned[id] ? ui.focus[id] : paperNames.get(el));
    });
    $('#glimpse').className=rec.file;
    put('#inspect',ui.inspect[i]);
    put('#headline',pinned[i] ? rec.headline : ui.idle);
    put('#dispatch',pinned[i] ? rec.dispatch : ui.tip);
    $$('.tabs button').forEach(el => {
      const id=+el.dataset.pick;
      el.disabled = id===3 && !unlocked;
      pressed(el,id===i);
      el.classList.toggle('seen',id===0 ? paired : id===3 ? pinned[3] && unlocked : state.traced[id]);
    });
    const scan=$('#scan'), mat=$('#mat'), leaf=$('#leaf');
    const file = base+rec.file+'.jpg';
    if(scan.getAttribute('src')!==file){
      scan.hidden=false;
      $('#fallback').hidden=true;
      scan.src=file;
    }
    scan.alt=L(rec.alt);
    mat.classList.toggle('split', i===0 && !paired && !zoom);
    drawSeam();
    $('#seam').hidden=i!==0 || zoom;
    $('#stub').hidden=i!==0 || zoom || scan.hidden;
    leaf.style.setProperty('--ratio',rec.size[0]/rec.size[1]);
    leaf.style.transformOrigin=rec.focus[1]+'% '+rec.focus[2]+'%';
    leaf.style.transform=zoom ? 'scale('+rec.focus[0]+')' : '';
    pressed($('#detail'),zoom);
    pressed($('#full'),!zoom);
    put('#detail',rec.detail);
    put('#caption',zoom ? rec.close : rec.caption);
    put('#recordType',rec.type);
    put('#recordTitle',rec.title);
    put('#account',rec.account);
    $('#pairBox').hidden=i!==0;
    $('#owners').hidden=i!==0;
    $('#routeBox').hidden=!isRoute;
    $('#later').hidden=i!==3;
    put('#pair',paired ? ui.separate : ui.join);
    put('#matchNote',paired ? ui.joined : ui.split);
    if (isRoute){
      const pos=state.at[i], [name,title,body]=rec.route[pos];
      const slider=$('#reach');
      slider.value=pos;
      slider.setAttribute('aria-valuetext',L(name));
      slider.style.setProperty('--reach',pos*50+'%');
      $$('.stops button').forEach((el,k) => {
        put(el,rec.route[k][0]);
        pressed(el,k===pos);
      });
      $('.finding').classList.toggle('missing',pos===2);
      put('#findingTitle',title);
      put('#findingText',body);
    }
    put('#progress',unlocked && pinned[3] ? ui.done : [ui.joinFirst,ui.coalFirst,ui.yarnFirst,ui.open][todo]);
    put('#nextRecord',i===3 ? ui.review : [ui.join,ui.coal,ui.yarn,ui.minutes][todo]);
    $('#nextRecord').hidden=i===todo && i!==3;
  }
  function align(value) {
    state.alignment=value;
    state.paired=state.pinned[0]=value===100;
  }
  function select(i,join=false) {
    if(i===3 && next()!==3) return;
    state.index=i;
    state.zoom=false;
    if(i===0){
      if(join) align(100);
    }else state.pinned[i]=true;
    render();
  }
  const focusDesk = (target=$('#desk h2')) => {
    target.focus({preventScroll:true});
    target.scrollIntoView({block:target.id==='detail'?'center':'start'});
  };
  $$('[data-pick]').forEach(el => el.onclick=()=>{
    const i=+el.dataset.pick;
    const paper=el.classList.contains('paper');
    if(paper && state.pinned[i]){
      select(i);
      if($('.loupe').hidden) return focusDesk();
      state.zoom=true;
      render();
      return focusDesk($('#detail'));
    }
    select(i,paper);
  });
  $('#inspect').onclick=()=>{select(state.index);focusDesk();};
  $('#nextRecord').onclick=()=>{select(state.index===3 ? 0 : next(),true);focusDesk();};
  $('#pair').onclick=()=>{
    align(state.paired ? 0 : 100);
    state.zoom=false;
    render();
  };
  // Native range input can arrive before pointerup. Cancel the whole gesture,
  // including any provisional progress, and ignore trailing input from that drag.
  function bindRange(slider,update){
    let drag, cancelled=false;
    const stop=()=>{
      drag=null;
      $('#mat').classList.remove('sliding');
    };
    function cancel(){
      if(!drag) return;
      state=drag.snapshot;
      cancelled=true;
      render();
      stop();
    }
    slider.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0) return;
      cancelled=false;
      drag={pointer:e.pointerId,snapshot:structuredClone(state)};
      $('#mat').classList.add('sliding');
    });
    slider.addEventListener('keydown',e=>{
      if(e.key==='Escape') cancel();
      else if(!drag) cancelled=false;
    });
    slider.oninput=()=>{
      const wasPaired=state.paired;
      if(!cancelled) update(+slider.value);
      if(slider.id==='align' && wasPaired===state.paired) drawSeam();
      else render();
    };
    window.addEventListener('pointerup',e=>{if(drag?.pointer===e.pointerId) stop();},true);
    window.addEventListener('pointercancel',e=>{if(drag?.pointer===e.pointerId) cancel();},true);
    window.addEventListener('blur',cancel);
    slider.addEventListener('blur',cancel);
  }
  bindRange($('#align'),align);
  function checkImage(img,fn){
    img.onerror=()=>fn(true);
    img.onload=()=>fn(false);
    if(img.complete) fn(!img.naturalWidth);
  }
  checkImage($('#scan'),failed=>{
    $('#scan').hidden=failed;
    $('#stub').hidden=failed || state.index!==0 || state.zoom;
    $('#leaf').hidden=failed;
    $('#fallback').hidden=!failed;
    $('.loupe').hidden=failed;
    if(failed){state.zoom=false;render();}
  });
  checkImage($('#today'),failed=>{
    $('#today').hidden=$('#tower').hidden=failed;
    $('#noPhoto').hidden=!failed;
  });
  function reach(pos){
    state.at[state.index]=pos;
    if(pos===2) state.traced[state.index]=true;
  }
  bindRange($('#reach'),reach);
  $$('.stops button').forEach(el=>el.onclick=()=>{reach(+el.dataset.at);render();});
  $('#detail').onclick=()=>{state.zoom=true;render();};
  $('#full').onclick=()=>{state.zoom=false;render();};
  const wide = fixed.find(([el])=>el.id==='tower')[1];
  let enlarged=false;
  function showPhoto(){
    $('#today').alt=L(ui.tower);
    $('#today').classList.toggle('enlarged',enlarged);
    pressed($('#tower'),enlarged);
    put('#tower',enlarged ? ui.wider : wide);
  }
  $('#tower').onclick=()=>{enlarged=!enlarged;showPhoto();};
  const stock=$('#stock'), bales=$('.bales');
  const revealDates=fixed.find(([el])=>el===stock)[1];
  for(let n=0;n<10;n++) bales.append(document.createElement('span'));
  let dated=false;
  function showStock(){
    bales.classList.toggle('dated',dated);
    pressed(stock,dated);
    put(stock,dated ? ui.hideDates : revealDates);
    put('#stockNote',dated ? ui.dates : ui.ledger);
  }
  stock.onclick=()=>{dated=!dated;showStock();};
  function reset(animate) {
    state=initial();
    enlarged=false;
    showPhoto();
    dated=false;
    showStock();
    const scene=$('#harbour');
    scene.classList.remove('running');
    render();
    if(animate){
      void scene.offsetWidth;
      scene.classList.add('running');
    }
  }
  $('#reset').onclick=()=>reset(false);
  $('#restart').onclick=()=>{reset(false);focusDesk();};
  $('#replay').onclick=()=>reset(true);
  Lab.ready(()=>{
    // Include the local topic in the breadcrumb during the catalog preview period.
    if(!Lab.topic && Lab.subject){
      const entry=Lab.subject.all?.find(item=>item.id===document.body.dataset.topic);
      if(entry){
        const crumb=document.createElement('span');
        crumb.className='t';
        const title=document.createElement('span');
        title.textContent=entry.en;
        title.dataset.zh=entry.zh;
        t(entry.en,entry.zh);
        crumb.append('/ ',title);
        $('.lab-nav .crumb')?.append(crumb);
      }
    }
    // Neighboring catalog slots can be unpublished. Keep navigation on live lessons.
    const footer=$('.lab-footer');
    const related=$$('.related a');
    $$('.pn a',footer).forEach((link,i)=>{
      link.href=related[i+1].getAttribute('href');
      const name=$('b',link);
      name.textContent=related[i+1].textContent;
      name.dataset.zh=related[i+1].dataset.zh;
      $('small',link).textContent=ui.more.en;
      $('small',link).dataset.zh=ui.more.zh;
    });
    const standard=$('p',footer);
    standard.textContent=ui.standards.en;
    standard.dataset.zh=ui.standards.zh;
  });
  Lab.onLang(()=>{
    $('.lab-nav .home').setAttribute('aria-label',L(Lab.UI.home));
    if(Lab.subject) $('.lab-nav .crumb a').setAttribute('aria-label',L(Lab.subject));
    if(!Lab.topic) document.title=($('.lab-nav .crumb .t span')?.textContent || $('h1').textContent)+' · '+L(Lab.UI.home);
    fixed.forEach(([el,value])=>register(el,L(value)));
    render();
    showPhoto();
    showStock();
  });
  // The shared pinyin switch removes ruby.lpy on refresh. Add readings for
  // uncommon names in this collection when the switch is active.
  const readings={'张謇':'zhāng jiǎn','金长顺':'jīn cháng shùn','税厘':'shuì lí','捻':'niǎn','照会':'zhào huì','股东':'gǔ dōng','存根':'cún gēn','唐闸':'táng zhá','光绪':'guāng xù'};
  const pattern=new RegExp(Object.keys(readings).join('|'),'g');
  function annotate(){
    if(Lab.lang!=='zh'||$('.lab-py')?.getAttribute('aria-pressed')!=='true') return;
    $$('header .lead,main p,main figcaption,main .explain,main .qtext').forEach(box=>{
      const seen=new Set($$('ruby',box).map(r=>r.firstChild.nodeValue));
      const walker=document.createTreeWalker(box,NodeFilter.SHOW_TEXT);
      const nodes=[];
      while(walker.nextNode()){
        const node=walker.currentNode;
        if(!node.parentElement.closest('ruby,rt,a,button,#progress')) nodes.push(node);
      }
      for(const node of nodes){
        let cursor=0;
        const frag=document.createDocumentFragment();
        for(const match of node.data.matchAll(pattern)){
          const name=match[0];
          if(seen.has(name)) continue;
          seen.add(name);
          const ruby=document.createElement('ruby'),rt=document.createElement('rt');
          ruby.className='lpy';
          rt.textContent=readings[name];
          ruby.append(name,rt);
          frag.append(node.data.slice(cursor,match.index),ruby);
          cursor=match.index+name.length;
        }
        if(cursor){frag.append(node.data.slice(cursor));node.replaceWith(frag);}
      }
    });
  }
  let queued=false;
  new MutationObserver(()=>{
    if(queued || Lab.lang!=='zh') return;
    queued=true;
    requestAnimationFrame(()=>{queued=false;annotate();});
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});
  Lab.readAll(()=>words.flatMap(value=>parts(L(value)).map(s=>[s,Lab.lang])));

  const q = (question,correct,other,third,why) => ({
    q:t(...question),options:[correct,other,third].map(pair=>t(...pair)),answer:0,explain:t(...why)
  });
  const quiz = [
    q(['An investor took a certificate home. What could the mill check later?','股东带走股票后，纱厂日后可以查什么？'],
      ['The retained stub','留下的存根'],['The coal pass','运煤护照'],['The yarn tax notice','纱货税厘照会'],
      ['The stub stayed at the mill. Staff could compare it with the investor’s certificate.','存根由厂方保存。工作人员可以把它和股东的股票核对。']),
    q(['The archive caption numbers these share forms 2819–2820. What do these numbers identify?','股票题注中的 2819 至 2820 指什么？'],
      ['The forms themselves','票据编号'],['The total number of shareholders','股东总人数'],['The amount raised in silver','募集的白银数额'],
      ['A serial number identifies a record. Investors might hold different numbers of shares.','编号用来识别票据。不同股东持有的股份数可能不同。']),
    q(['What did the 1898 pass allow Jin Changshun to do?','1898 年的护照准许金长顺做什么？'],
      ['Carry coal for Dasheng','为大生纱厂运煤'],['Collect taxes on yarn','征收纱货税厘'],['Vote for all investors','代表全体股东表决'],
      ['Jiangnan Customs issued this transport document to a boat owner.','江南海关给船主签发了这张运煤通行凭证。']),
    q(['Which new source would best confirm that this coal arrived?','哪份新材料最能证实这批煤已到厂？'],
      ['A signed mill receipt for the same shipment','厂方签收同一批煤的单据'],['A second copy of the pass','同一张护照的副本'],['A photo of the mill gate today','今天的厂门照片'],
      ['A matching receipt records delivery. Another copy of the pass repeats the permission.','相符的签收单记录了到货情况。护照副本还是只能说明获准运输。']),
    q(['Why does the 1899 notice belong on the outward side?','为什么把 1899 年的照会放在出厂一侧？'],
      ['It concerns taxes on shipping and selling yarn.','它涉及纱货运销纳税。'],['It records the arrival of cotton.','它记录棉花进厂。'],['It lists money raised through shares.','它列出所募股金。'],
      ['The directors received the message, but the goods it discusses were yarn going to market.','收文的是厂方董事。文件谈的是要外运销售的纱货。']),
    q(['What can we learn by comparing the coal pass and the archive overview?','把运煤护照与档案馆的介绍对读，可以知道什么？'],
      ['Fuel arrangements began before spinning started.','开车前已有运煤安排。'],['The mill spun yarn in 1898.','纱厂在 1898 年已经纺纱。'],['The boat arrived on opening day.','煤船在开车当天到厂。'],
      ['The pass dates to 1898. The overview places the start of spinning in 1899.','运煤护照签发于 1898 年。档案馆介绍说，纱厂于 1899 年开车。']),
    q(['How do the 1907 minutes fit the earlier records?','1907 年的会议记录与早期档案有什么联系？'],
      ['They show shareholders meeting after spinning began.','它记录了开车以后股东开会的情况。'],['They set the date of the coal delivery.','它确定了运煤到厂日期。'],['They date the first spinning to 1907.','它表明纱厂到 1907 年才开车。'],
      ['The first shareholders’ meeting came eight years after the 1899 start of operations.','1899 年开车，1907 年召开第一次股东会议。两者相隔八年。']),
    q(['A ledger shows yarn sold on Monday. Why is Monday’s output still uncertain?','账上写着星期一卖出了棉纱。为何仍算不出当天产量？'],
      ['Some yarn could have been spun earlier.','卖出的纱可能有以前的存货。'],['All the yarn must have been spun that morning.','这些纱一定是当天早上纺的。'],['Every sale equals one day of spinning.','每笔销量都等于一天的产量。'],
      ['Sales track what buyers purchase. Production logs track what the machines make. Compare both for the same period.','销货账记卖了多少，生产记录记纺了多少。要对照同一时段的两种记录。'])
  ];
  const host=$('#quiz');
  Lab.quiz(host,quiz,{count:quiz.length,pool:quiz});
  $('.feedback',host).setAttribute('role','status');
  const prompt=$('.qtext',host), explanation=$('.explain',host);
  prompt.tabIndex=explanation.tabIndex=-1;
  host.addEventListener('click',e=>{
    if(e.target.closest('.opt')) explanation.focus();
    if(e.target.closest('.qnext')) prompt.focus();
  });
  function quizRead(){
    const number=prompt.firstElementChild;
    const question=prompt.cloneNode(true);
    question.firstElementChild?.remove();
    prompt.dataset.readPara=JSON.stringify([Lab.mixText(number),Lab.mixText(question)].filter(Boolean));
    prompt.lang=Lab.lang;
    $$('.opt,.explain,.feedback,.qnext',host).forEach(el=>register(el,Lab.mixText(el)));
  }
  new MutationObserver(quizRead).observe(host,{childList:true,subtree:true});
  quizRead();
  if(window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(()=>{
    const {right,wrong,nextQ,again,q,done}=Lab.UI;
    const rows=[L(right),L(nextQ),L(again)];
    quiz.forEach(({q:question,options,answer,explain},index)=>{
      rows.push(L(question),...options.map(o=>L(o)),L(explain),L(wrong)+L(options[answer]),
        L(q).replace('{n}',index+1).replace('{t}',quiz.length));
    });
    for(let i=0;i<=quiz.length;i++) rows.push(L(done).replace('{s}',i).replace('{t}',quiz.length));
    return rows.flatMap(row=>parts(row).map(s=>[s,Lab.lang]));
  });
})();
