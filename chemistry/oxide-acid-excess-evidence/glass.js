/* Each SVG is built once. The before/after views use the same portion counts. */
(() => {
  const $ = s => document.querySelector(s);
  const seq = (n, f) => Array.from({length:n}, (_,i) => f(i)).join('');
  const path = (d,fill,attr='') => '<path d="'+d+'" fill="'+fill+'" '+attr+'/>';
  const rim = (y,rx,ry) => '<ellipse cx="140" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="none" stroke="#cbfbff" stroke-opacity=".8" stroke-width="2"/>';
  function make(id, after, water){
    const metal = 'url(#'+id+'g)', glow = 'url(#'+id+'l)', beam = 'url(#'+id+'b)';
    const powder = seq(8, k => {
      const chips = seq(13, i => {
        const t = (i*5+k*3)%13;
        const x = (t-6)*3.6 + [0,31,-33,54,-53,18,-15,2][k];
        const y = -Math.round((6-Math.abs(t-6))*(1.3+Math.sin(7*i)*.9))-(k>4?8:0);
        return '<g transform="translate('+x+' '+y+') rotate('+(i*77+k*21)+') scale('+(1+i%3*.29)+')">'+
          path('M-4 -1L-2 -4L3 -3L5 1L1 4L-3 3Z','#070c17','stroke="#313847" stroke-width=".7"')+
          path('M-4 -1L-2 -4L3 -3L0 -1Z','#434d5e')+'</g>';
      });
      return '<g class="pile">'+chips+'</g>';
    });
    const defs = '<defs><linearGradient id="'+id+'g">'+
      ['#e2ffff99','#92e7ff15','#ffffff44','#e3ffff02','#e3ffff15','#c1fdff6b','#97dfff21','#ffffff9f'].map((c,i)=>'<stop offset="'+[0,.045,.11,.28,.7,.87,.96,1][i]+'" stop-color="'+c+'"/>').join('')+
      '</linearGradient><linearGradient id="'+id+'l" x2="0" y2="1"><stop stop-color="var(--top)"/><stop offset=".48" stop-color="var(--middle)"/><stop offset="1" stop-color="var(--deep)"/></linearGradient>'+
      '<radialGradient id="'+id+'b"><stop stop-color="#69faff" stop-opacity=".62"/><stop offset="1" stop-color="#4bb6fa" stop-opacity="0"/></radialGradient></defs>';
    const filter = path('M38 35L132 116V144L148 137V116L242 35Z',metal,'stroke="#bceefc" stroke-width="2"')+
      path('M48 34L140 108L232 34Z','#ccdfef')+path('M48 34L140 108L99 38Z','#829fb6')+
      '<ellipse cx="140" cy="34" rx="93" ry="19" fill="#f6f2df"/><ellipse cx="140" cy="35" rx="81" ry="14" fill="#cdd9d9"/>'+
      '<g transform="translate(140 39) scale(.81 .69)">'+powder+'</g>'+rim(34,103,22)+
      path('M140 147 Q124 169 140 170 Q156 169 140 147','var(--top)','stroke="#d7faff"');
    const vessel =
      '<ellipse cx="140" cy="296" rx="137" ry="23" fill="'+beam+'"/>'+
      path('M37 66L37 262C37 303 243 303 243 262V66Q138 38 37 66',metal,'stroke="#caf6ff" stroke-opacity=".63" stroke-width="2.5"')+
      path('M43 127V261C43 291 237 291 237 261V127Z',glow)+
      '<ellipse cx="140" cy="259" rx="97" ry="18" fill="var(--floor)"/>'+
      '<ellipse cx="140" cy="127" rx="97" ry="15" fill="var(--top)" stroke="#dcffff" stroke-width="1.4"/>'+
      '<ellipse cx="140" cy="127" rx="88" ry="11" fill="none" stroke="#ffffff77"/>'+
      (!water?'<g class="plume">'+
        path('M74 130Q108 149 128 188T202 224Q145 229 118 190T74 130','#0646b758')+
        path('M219 129C178 157 84 159 117 211S180 214 157 200C185 213 160 266 115 222S154 147 219 129','#65f6ff99')+
        path('M45 152C86 250 180 134 224 203C181 152 99 264 45 152','#c7fbff80')+'</g>':'')+
      '<g class="swirl">'+
      path('M45 130C86 194 228 140 197 215C222 143 80 214 45 130','#dfffff8f')+
      path('M236 150C208 211 58 153 83 245C29 147 208 209 236 150','#efffff54')+
      path('M45 211C53 261 206 188 203 240C197 207 59 274 45 211','#e2ffff7a')+
      path('M53 135C100 162 205 137 187 121C229 146 93 163 53 135','#ffffff87')+'</g>'+
      (after?'':'<g transform="translate(140 263)">'+powder+'</g>')+
      path('M37 69L37 259Q39 296 140 293Q241 296 243 259V69Q140 98 37 69Z',metal)+
      path('M36 68Q29 46 140 46Q267 48 243 68Q146 96 36 68Z','none','stroke="#dffeff" stroke-width="3"')+
      path('M47 74V254M232 74V244M60 84V117M60 136V202M88 282Q137 292 204 280','none','stroke="white" stroke-opacity=".66" stroke-width="3.2" stroke-linecap="round"')+
      seq(7, i=>path('M195 '+(105+20*i)+'h'+(i%2?13:23),'none','stroke="#edffffc9" stroke-width="2.5"'));
    const fan = '<g class="fan">'+seq(19,i=>{
      const x=140+(i%2?1:-1)*i*3.6;
      return '<g transform="translate('+x+' '+(95-(i*7)%62)+')"><path class="fleck" style="--wait:'+(i%5*36)+'ms;--dx:'+((140-x)*.84)+'px" d="M-4 1L-2 -4L4 -3L5 2L0 5Z" fill="#040912" stroke="#91a2af" stroke-width=".9"/></g>';
    })+'</g>';
    return '<svg class="'+(water?'blank':'test')+'" viewBox="0 0 280 320">'+defs+
      (after?filter+'<g transform="translate(0 148) scale(1 .54)">'+vessel+'</g>':vessel+fan)+'</svg>';
  }
  for(const key of ['raw','filtered']){
    $('#'+key).innerHTML = make(key+'w',key==='filtered',true)+make(key+'a',key==='filtered',false);
  }
  const colors = [
    ['#e6f2f5','#c6dce2','#9ebcc8','#accbd6'],
    ['#b4f3ff','#89d9fa','#479ddf','#63b9df'],
    ['#82eeff','#42bfff','#196fc4','#339ddd'],
    ['#60e2ff','#119ff4','#114bb4','#167cd6'],
    ['#40dfff','#097ce9','#05369f','#0a63cc']
  ];
  window.drawGlass = (n, salt, percent, animate) => {
    document.querySelectorAll('#stage svg').forEach(svg=>{
      const blank=svg.classList.contains('blank');
      const count=blank?n:n-salt;
      if(!blank)svg.classList.toggle('blue',salt>0);
      ['top','middle','deep','floor'].forEach((k,i)=>svg.style.setProperty('--'+k,colors[blank?0:salt][i]));
      svg.querySelectorAll('.pile').forEach((g,i)=>g.style.display=i<count?'':'none');
    });
    if(animate && n && percent<100){
      const raw=$('#raw');
      raw.classList.remove('pour');
      void raw.offsetWidth;
      raw.classList.add('pour');
    }
  };
})();

