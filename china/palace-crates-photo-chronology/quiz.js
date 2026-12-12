(() => {
  'use strict';
  const { $, L, UI }=Lab;
  const bilingual=([en,zh])=>({en,zh});
  function question(prompt,key,other,third,reason){
    return {q:bilingual(prompt),options:[key,other,third].map(bilingual),answer:0,explain:bilingual(reason)};
  }
  const bank=[
    question(['Why did the Palace Museum begin moving selected collections south in 1933?','1933 年，故宫博物院为什么开始把部分文物南迁？'],
      ['To protect them as fighting drew closer','战事逼近，为了保护文物'],
      ['To use the new Chaotian Palace storerooms immediately','为了马上启用朝天宫的新库房'],
      ['To photograph the collections at Donghua Gate','为了在东华门给藏品拍照'],
      ['War threatened northern China. Staff packed objects, books and documents to move them to safety.','当时华北局势危急。工作人员把器物、图书和档案装箱，转移到较安全的地方。']),
    question(['What does “batch 2” tell us?','“第二批”说明了什么？'],
      ['This group was the second to leave.','这是第二组出发的箱件。'],
      ['This was the second city on the route.','这是路线上的第二座城市。'],
      ['Two crates were on each cart.','每辆车上装了两只箱子。'],
      ['A batch is a group sent together. Five batches left Beiping between February and May 1933.','一批指一起运出的一组箱件。1933 年 2 月至 5 月，共有五批从北平出发。']),
    question(['A caption mentions workers moving crates at Donghua Gate. Which print goes with it?','图注写着在东华门搬运木箱。对应的是哪张照片？'],
      ['Stacks beside a tree-lined path, batch 2','树旁小路边的箱堆，第二批'],
      ['Rows below a stone railing, batch 1','石栏杆下成排的箱子，第一批'],
      ['Loaded carts beside a wall, batch 3','高墙边装好箱子的排子车，第三批'],
      ['The trees and stacks help us find the print. The caption gives us the gate’s name and batch.','树和箱堆能帮我们找到这张照片。图注提供了门名和批次。']),
    question(['Which detail can you check in the cart photo with the caption covered?','遮住装车照片的图注，还能直接看出什么？'],
      ['Wheels are visible below the crates.','箱子下方有车轮。'],
      ['The crates belong to the third batch.','箱子属于第三批。'],
      ['The crates reached Shanghai in 1933.','箱子在 1933 年运到上海。'],
      ['The wheels are in the frame. We need words to identify the batch and trace the journey.','车轮就在画面里。要确定批次和行程，还得查文字资料。']),
    question(['What happened at Pukou on the museum’s 1933 route?','据故宫的路线说明，1933 年在浦口怎样转运？'],
      ['Workers unloaded trains and loaded boats.','从火车上卸下箱子，再装船。'],
      ['Workers unloaded boats and loaded trains.','从船上卸下箱子，再装火车。'],
      ['The crates went into the Chaotian Palace storerooms.','木箱存进了朝天宫库房。'],
      ['Pukou had a railway station and a wharf. The written itinerary connects the railway to the boat journey.','浦口有车站和码头。文字记录把这段铁路行程和后面的水路连了起来。']),
    question(['Which source supports the claim that boats carried crates to Shanghai?','哪条史料能说明箱件装船运往上海？'],
      ['The museum’s written itinerary','故宫的迁运路线说明'],
      ['The first photograph of the square','第一张广场照片'],
      ['The loading caption for batch 3','第三批的装车图注'],
      ['The itinerary names Shanghai after Pukou. The three photos show scenes in Beiping.','迁运说明记载了从浦口到上海的水路。这三张照片都拍于北平。']),
    question(['A writer follows one crate through all three prints. What evidence is missing?','有人把三张照片串成一只木箱的故事。还缺什么证据？'],
      ['A matching crate number confirmed by records','能用清册核对的同一箱号'],
      ['A count of the trees by the path','小路旁树木的数量'],
      ['The name of the city where the journey began','出发城市的名字'],
      ['Similar wooden boxes can hold different things. The captions also point to three separate batches.','外形相似的木箱可能装着不同的东西。图注还说明照片分属三个批次。']),
    question(['Which date belongs on a label for the move from Shanghai to storage in Nanjing?','给文物从上海转存南京写展签，应该标哪一年？'],
      ['1936','1936 年'],['1933','1933 年'],['2024','2024 年'],
      ['The crates reached Shanghai in 1933. In 1936, the storerooms at Chaotian Palace in Nanjing were ready. Staff then moved the collections there.','1933 年，文物运到上海。1936 年，南京朝天宫的新库房建成。工作人员才把文物从上海转存过去。'])
  ];
  const host=$('#quiz');
  Lab.quiz(host,bank,{count:bank.length,pool:bank});
  const prompt=$('.qtext',host),response=$('.feedback',host),why=$('.explain',host),next=$('.qnext',host);
  prompt.tabIndex=why.tabIndex=-1;
  response.setAttribute('role','status');
  host.addEventListener('click',e=>{
    if(e.target.closest('.opt')) why.focus();
    if(e.target.closest('.qnext')) prompt.focus();
  });
  function register(){
    // The shared quiz hides this button between rounds but leaves its old label in place.
    if(next.style.display==='none' && next.textContent) next.textContent='';
    // Reading a ruby annotation as part of the answer would break the clip match.
    for (const el of [response,next,...host.querySelectorAll('.qtext [data-noread]')]) {
      const copy=el.cloneNode(true);
      copy.querySelectorAll('rt,rp').forEach(node=>node.remove());
      const text=copy.textContent;
      el.dataset.readPara=JSON.stringify(text?[text]:[]);
      el.lang=Lab.lang;
    }
    // Keep the question separate from its changing counter. The final score stands alone.
    const score=prompt.querySelector('span[data-noread]');
    if(score) {
      prompt.dataset.readPara=score.dataset.readPara;
      prompt.lang=Lab.lang;
    } else {
      delete prompt.dataset.readPara;
      prompt.removeAttribute('lang');
    }
  }
  new MutationObserver(register).observe(host,{childList:true,subtree:true});
  register();
  const fixed=()=>[UI.right,UI.again,UI.nextQ].map(o=>[L(o),Lab.lang]);
  Lab.readAll(fixed);
  if(window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(()=>{
    const texts=bank.flatMap(({q,options,answer,explain},i)=>[
      L(q),...options.map(L),L(explain),L(UI.wrong)+L(options[answer]),
      L(UI.q).replace('{n}',i+1).replace('{t}',bank.length)
    ]);
    for(let n=0;n<=bank.length;n++) texts.push(L(UI.done).replace('{s}',n).replace('{t}',bank.length));
    return [...new Set(texts)].map(s=>[s,Lab.lang]);
  });
})();
