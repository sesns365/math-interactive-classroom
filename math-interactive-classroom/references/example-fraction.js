/* 範例：假分數與帶分數（國小四年級）六站
   示範 lesson 資料的寫法；build.py 會把它和共用引擎合成單一 HTML。 */
const {F,FIG,R}=MIC, fr=F.frac;
const C={rib:'#f7b9a8',piz:'#f6c56a',cho:'#c9966b',bar:'#9cc6e8'};
const TAGS={den:'分母錯（沒看平分成幾份）',num:'分子數錯',whole:'整數錯',numBig:'帶分數的分子比分母大',
  onlyLast:'只數最後一個',wholeAsOne:'把 1 個整體當成 1 份',calc:'換算計算錯',kind:'真分數、假分數分不清',
  line:'數線數成刻度線',place:'數線標錯位置',cmp:'比較大小判斷錯'};
const piece={rib:['條','段'],piz:['個','片'],cho:['片','塊']};
const nm={rib:'緞帶',piz:'披薩',cho:'巧克力'};
function draw(kind,w,r,d,o){const k={rib:'bar',piz:'circle',cho:'box'}[kind];
  return fig=>FIG.parts(fig,Object.assign({kind:k,d,count:w+(r?1:0),N:w*d+r,color:C[kind]},kind==='cho'?{size:30}:{},o||{}));}
function counter(kind,w,r,d){return (fig,tools)=>{const p=piece[kind][1];
  tools.innerHTML=`<span>點有顏色的${p}，幫你一個一個數</span><b class="c">0</b><span>${p}</span><button class="rs">重數</button>`;
  const api=draw(kind,w,r,d,{interactive:'count',onCount:c=>tools.querySelector('.c').textContent=c})(fig);
  tools.querySelector('.rs').onclick=()=>api.reset();};}
/* 看圖題的迷思判斷 */
function judge(v,{mixed,w,r,d,kind}){
  const N=w*d+r,[u,p]=piece[kind];
  const den=()=>(v.d&&v.n*d===(mixed?r:N)*v.d)?`數值一樣大，不過這題請照圖的切法，分母寫 <b>${d}</b>。`:`分母要看「1 ${u}${nm[kind]}平分成幾${p}」。`;
  if(mixed){
    if(v.w===w&&v.n===r&&v.d===d)return{ok:true};
    if(v.d!==d)return{msg:den(),tag:'den'};
    if(v.w!==w)return{msg:`完整的${nm[kind]}有幾${u}？那就是整數。`,tag:'whole'};
    if(v.n>=d)return{msg:`帶分數後面的分數要比 1 小，分子不能大於或等於分母。`,tag:'numBig'};
    return{msg:`看不完整的那${u}，有幾${p}？`,tag:'num'};
  }
  if(v.n===N&&v.d===d)return{ok:true};
  if(v.d!==d)return{msg:den(),tag:'den'};
  if(r&&v.n===r)return{msg:`你只算了不完整的那${u}，完整的${nm[kind]}也要算。`,tag:'onlyLast'};
  if(v.n===w+r||v.n===w)return{msg:`完整的 1 ${u}不是 1 ${p}，是 ${d} ${p}喔。`,tag:'wholeAsOne'};
  return{msg:`每${u}有 ${d} ${p}，先算完整的有幾${p}，再加上剩下的。可以用「點一點」幫忙數。`,tag:'num'};
}

MIC.lesson({
  title:'假分數與帶分數 互動教室',
  id:'g4-improper-mixed',
  pron:{'數一數':'暑一暑','幫你一個一個數':'幫你一個一個暑','往右數':'往右暑','數到':'暑到','數小格':'暑小格','重數':'重暑','再數':'再暑'},
  review:{title:'暖身：分數的名字',items:[
    {name:'分母和分子',text:'分母寫在下面，表示平分成幾份；分子寫在上面，表示取了幾份。',ex:fr(3,4)},
    {name:'真分數',text:'分子比分母小，整個數比 1 小。',ex:fr(2,5)},
    {name:'假分數',text:'分子等於或大於分母，整個數等於 1 或比 1 大。',ex:`${fr(5,5)}、${fr(8,5)}`},
    {name:'帶分數',text:'整數和真分數寫在一起，讀作「幾又幾分之幾」。',ex:fr(3,5,1)}]},
  units:[
  /* 1 */
  {nav:['超過 1 的分數','緞帶剪一剪'],title:'超過 1 的分數：剪緞帶',goal:'知道幾個「幾分之一」可以超過 1，並認識假分數',
   desc:'1 條緞帶平分成幾段，剪下的段數比 1 條還多時，要怎麼用分數表示？',tags:TAGS,
   learn:{make:()=>{const d=R.pick([3,4,5,6]);return{d,N:R.int(d+1,2*d-1)};},
     steps:({d,N})=>[
      {text:`這是 1 條緞帶，平分成 <b class="hd">${d}</b> 段。每 1 段是這條緞帶的 ${fr(1,d)}。`,draw:draw('rib',1,0,d,{N:0,label:'each'})},
      {text:`像 ${fr(1,d)} 這樣，分子是 1 的分數叫做<b>單位分數</b>。`,draw:draw('rib',1,0,d,{N:1})},
      {text:`小美要用 <b class="hn">${N}</b> 段。1 條只有 ${d} 段，不夠，所以再拿一條。`,draw:draw('rib',1,N-d,d,{label:'cum'})},
      {text:`${N} 段就是 ${N} 個 ${fr(1,d)}，寫成 ${fr(N,d)}。`,draw:draw('rib',1,N-d,d,{label:'cum'})},
      {text:`${fr(N,d)} 的分子 ${N} 比分母 ${d} 大，這樣的分數叫做<b class="ti">假分數</b>。它比 1 條還多。`,draw:draw('rib',1,N-d,d,{outline:[0]})},
      {text:`<div class="sum">${N} 個 ${fr(1,d)} = ${fr(N,d)}</div>分母看平分成幾段，分子看一共有幾段。`,draw:draw('rib',1,N-d,d)}]},
   practice:{options:[['all','全部'],['read','看圖寫分數'],['make','塗出分數'],['kind','真的還是假的']],
     gen(o){const m=o==='all'?R.pick(['read','make','kind']):o,d=R.pick([2,3,4,5,6]);
       if(m==='kind'){const n=R.int(1,2*d),isImp=n>=d;return{prompt:`${fr(n,d)} 是真分數還是假分數？`,ans:{type:'choice',choices:['真分數','假分數']},answer:{c:isImp?1:0},
         check:v=>v.c===(isImp?1:0)?{ok:true}:{msg:isImp?`分子 ${n} 和分母 ${d} 比，${n===d?'一樣大':'分子比較大'}，所以是假分數。`:`分子 ${n} 比分母 ${d} 小，是真分數。`,tag:'kind'},
         hint:'比一比分子和分母：分子小 → 真分數；分子一樣大或比較大 → 假分數。',solution:isImp?'假分數':'真分數'};}
       const N=R.int(d+1,2*d);
       if(m==='make'){let api;return{prompt:`把緞帶塗出 ${fr(N,d)} 條。（點一下塗色，再點一下取消）`,
         draw:(f,t)=>{t.innerHTML='<span>已塗</span><b class="c">0</b><span>段</span>';api=FIG.parts(f,{kind:'bar',d,count:2,N:0,color:C.rib,interactive:'shade',onShade:c=>t.querySelector('.c').textContent=c});},
         getVals:()=>({x:api.count()}),answer:{x:N},emptyMsg:'先點緞帶塗色。',
         check:v=>v.x===N?{ok:true}:v.x===d?{msg:`你塗了 1 條。${fr(N,d)} 是 ${N} 段，比 1 條多。`,tag:'kind'}:{msg:v.x<N?`還不夠，${fr(N,d)} 要塗 ${N} 段。`:`太多了，只要 ${N} 段。`,tag:'num'},
         hint:`分子 ${N} 告訴你要塗幾段。`,solution:`塗滿 1 條（${d} 段），再塗 ${N-d} 段，一共 ${N} 段。`};}
       return{prompt:'塗色的緞帶一共是幾條？用分數表示。',draw:counter('rib',1,N-d,d),ans:{type:'frac',unit:'條'},answer:{n:N,d},
         check:v=>judge(v,{mixed:false,w:1,r:N-d,d,kind:'rib'}),hint:'分母：1 條分成幾段。分子：塗色的一共幾段。',solution:`${N} 個 ${fr(1,d)} = ${fr(N,d)} 條`};}},
   worksheet:{label:'超過 1 的分數（緞帶）',head:'看緞帶，寫出分數，再圈出它是真分數還是假分數。',counts:[0,2,4,6],def:4,
     gen(){const d=R.pick([3,4,5,6]),N=R.int(2,2*d-1),svg=FIG.html(draw('rib',Math.floor(N/d),N%d,d,{w:220}));
       return A=>`<div>${svg}</div><div>塗色部分是 ${F.bfrac(N,d,undefined,A)} 條，是（ ${A&&N<d?'<b class="ln f">真分數</b>':'真分數'} ／ ${A&&N>=d?'<b class="ln f">假分數</b>':'假分數'} ）</div>`;}}},
  /* 2 */
  {nav:['假分數變帶分數','披薩湊一湊'],title:'假分數變帶分數：湊成一整個披薩',goal:'能把假分數湊成整數，改寫成帶分數',
   desc:'一片一片的披薩，湊滿幾片就是一整個。湊完剩下的，就是帶分數後面的分數。',tags:TAGS,
   learn:{make:()=>{const d=R.pick([4,6,8]);return{d,w:R.int(1,2),r:R.int(1,d-1)};},
     steps:({d,w,r})=>{const N=w*d+r;return[
      {text:`桌上有 <b class="hn">${N}</b> 片披薩，每片是 ${fr(1,d)} 個，一共是 ${fr(N,d)} 個。`,draw:draw('piz',w,r,d,{label:'cum'})},
      {text:`每 <b class="hd">${d}</b> 片可以湊成 1 個完整的披薩。`,draw:draw('piz',w,r,d,{outline:[0]})},
      {text:`${N} 片裡面，湊滿了 <b class="hw">${w}</b> 個完整的披薩。`,draw:draw('piz',w,r,d,{outline:[...Array(w).keys()]})},
      {text:`還剩下 <b class="hn">${r}</b> 片，就是 ${fr(r,d)} 個。`,draw:draw('piz',w,r,d,{outline:[w]})},
      {text:`${w} 個和 ${fr(r,d)} 個合起來，寫成<b class="tm">帶分數</b> ${fr(r,d,w)}，讀作「${w}又${d}分之${r}」。`,draw:draw('piz',w,r,d)},
      {text:`<div class="sum">${fr(N,d)} = ${fr(r,d,w)}</div>用算的：${N} ÷ ${d} = ${w} 餘 ${r}，商是整數，餘數是分子。`,draw:draw('piz',w,r,d)}];}},
   practice:{options:[['all','全部'],['mixed','寫成帶分數'],['imp','寫成假分數']],
     gen(o){const mixed=(o==='all'?R.pick(['mixed','imp']):o)==='mixed',d=R.pick([3,4,6,8]),w=R.int(1,3),r=R.int(1,d-1),N=w*d+r;
       return{prompt:`一共有幾個披薩？寫成 <b class="${mixed?'tm':'ti'}">${mixed?'帶分數':'假分數'}</b>。`,draw:counter('piz',w,r,d),
         ans:{type:mixed?'mixed':'frac',unit:'個'},answer:mixed?{w,n:r,d}:{n:N,d},check:v=>judge(v,{mixed,w,r,d,kind:'piz'}),
         hint:mixed?'完整的披薩有幾個 → 整數；剩下幾片 → 分子；1 個切幾片 → 分母。':'把所有的片數加起來 → 分子；1 個切幾片 → 分母。',
         solution:mixed?`${fr(r,d,w)} 個`:`${w} × ${d} + ${r} = ${N}，是 ${fr(N,d)} 個`};}},
   worksheet:{label:'假分數變帶分數（披薩）',head:'看披薩，照題目寫成帶分數或假分數。',counts:[0,2,4,6],def:4,
     gen(o,t){const mixed=t%2===0,d=R.pick([4,6,8]),w=R.int(1,2),r=R.int(1,d-1),N=w*d+r,svg=FIG.html(draw('piz',w,r,d,{size:62}));
       return A=>`<div>寫成 <b>${mixed?'帶分數':'假分數'}</b></div><div>${svg}</div><div>一共 ${mixed?F.bfrac(r,d,w,A):F.bfrac(N,d,undefined,A)} 個</div>`;}}},
  /* 3 */
  {nav:['帶分數變假分數','巧克力拆一拆'],title:'帶分數變假分數：把巧克力拆成小塊',goal:'能把帶分數拆成小塊，改寫成假分數',
   desc:'完整的巧克力拆開，每片都是好幾小塊。全部小塊數一數，就是假分數的分子。',tags:TAGS,
   learn:{make:()=>{const d=R.pick([4,6]);return{d,w:R.int(1,3),r:R.int(1,d-1)};},
     steps:({d,w,r})=>{const N=w*d+r;return[
      {text:`有 ${fr(r,d,w)} 片巧克力。每片都分成 <b class="hd">${d}</b> 小塊，1 小塊是 ${fr(1,d)} 片。`,draw:draw('cho',w,r,d,{outline:[0],label:'first'})},
      {text:`1 片完整的巧克力 = ${d} 小塊 = ${fr(d,d)} 片。`,draw:draw('cho',1,0,d,{label:'each'})},
      {text:`${w} 片完整的巧克力：${w} × ${d} = <b class="hw">${w*d}</b> 小塊。`,draw:draw('cho',w,r,d,{outline:[...Array(w).keys()]})},
      {text:`再加上不完整那片的 ${r} 小塊：${w*d} + ${r} = <b class="hn">${N}</b> 小塊。`,draw:draw('cho',w,r,d,{label:'cum'})},
      {text:`<div class="sum">${fr(r,d,w)} = ${fr(N,d)}</div>口訣：整數 × 分母 + 分子 = 新的分子，分母不變。`,draw:draw('cho',w,r,d)}];}},
   practice:{options:[['all','全部'],['pic','看圖換'],['make','拆給你看']],
     gen(o){const m=o==='all'?R.pick(['pic','make']):o,d=R.pick([3,4,6]),w=R.int(1,2),r=R.int(1,d-1),N=w*d+r;
       if(m==='make'){let api;return{prompt:`塗出 ${fr(N,d)} 片巧克力，再看看它是幾又幾分之幾片。`,tip:'先把一片塗滿，再塗下一片。',
         draw:(f,t)=>{t.innerHTML='<span>已塗</span><b class="c">0</b><span>小塊</span>';api=FIG.parts(f,{kind:'box',d,count:w+1,N:0,size:30,color:C.cho,interactive:'shade',onShade:c=>t.querySelector('.c').textContent=c});},
         getVals:()=>({x:api.count(),st:api.state()}),answer:{x:N,st:Array.from({length:(w+1)*d},(_,i)=>i<N)},emptyMsg:'先點小塊塗色。',
         check:v=>{if(v.x!==N)return{msg:v.x<N?`還差 ${N-v.x} 小塊。`:`多了 ${v.x-N} 小塊。`,tag:'calc'};
           const full=Array.from({length:w+1},(_,i)=>v.st.slice(i*d,i*d+d).every(Boolean)).filter(Boolean).length;
           return full>=w?{ok:true,}:{msg:`小塊數對了。試試看把 ${w} 片塗滿，就看得出是 ${fr(r,d,w)} 片。`};},
         after:`${fr(N,d)} = ${fr(r,d,w)} 片`,hint:`${N} 小塊裡，每 ${d} 小塊湊成 1 片。`,solution:`塗滿 ${w} 片，再塗 ${r} 小塊。`};}
       return{prompt:`${fr(r,d,w)} 片 =（　）片，寫成假分數。`,draw:counter('cho',w,r,d),ans:{type:'frac',unit:'片'},answer:{n:N,d},
         check:v=>judge(v,{mixed:false,w,r,d,kind:'cho'}),hint:`1 片 = ${d} 小塊。`,solution:`${w} × ${d} + ${r} = ${N}，${fr(r,d,w)} = ${fr(N,d)}`};}},
   worksheet:{label:'帶分數變假分數（巧克力）',head:'看巧克力，把帶分數改寫成假分數。',counts:[0,2,4,6],def:4,
     gen(){const d=R.pick([4,6]),w=R.int(1,2),r=R.int(1,d-1),N=w*d+r,svg=FIG.html(draw('cho',w,r,d,{size:22}));
       return A=>`<div>${svg}</div><div>${fr(r,d,w)} = ${F.bfrac(N,d,undefined,A)}</div>`;}}},
  /* 4 */
  {nav:['算式換一換','不看圖也會'],title:'算式換一換：不看圖也會改寫',goal:'能用算式互換整數、帶分數和假分數',
   desc:'把前面看圖的方法變成算式。卡住的時候，可以按「畫圖幫我想」。',tags:TAGS,
   learn:{options:[['m2i','帶分數 → 假分數'],['i2m','假分數 → 帶分數'],['n2i','整數 → 假分數']],
     make:k=>{const d=R.pick([3,4,5,6,8]),w=R.int(2,4);return{k,d,w,r:k==='n2i'?0:R.int(1,d-1)};},
     steps:({k,d,w,r})=>{const N=w*d+r,g=o=>f=>FIG.parts(f,Object.assign({d,count:w+(r?1:0),N,w:Math.min(280,d*36),color:C.bar},o||{}));
      if(k==='n2i')return[
        {text:`${w} = ${fr('？',d)}。先想：1 = ${fr(d,d)}。`,draw:g({count:1,N:d,label:'each'})},
        {text:`${w} 是 ${w} 個 1，也就是 ${w} 個 ${fr(d,d)}。`,draw:g()},
        {text:`<div class="sum">${w} × ${d} = ${N}，${w} = ${fr(N,d)}</div>`,draw:g({label:'cum'})}];
      if(k==='i2m')return[
        {text:`${fr(N,d)} 是 ${N} 個 ${fr(1,d)}。每 ${d} 個湊成 1。`,draw:g({label:'cum'})},
        {text:`算算看能湊成幾個 1：${N} ÷ ${d} = <b class="hw">${w}</b> 餘 <b class="hn">${r}</b>。`,draw:g({outline:[...Array(w).keys()]})},
        {text:`<div class="sum">${fr(N,d)} = ${fr(r,d,w)}</div>商寫在整數，餘數寫在分子，分母不變。`,draw:g()}];
      return[
        {text:`${fr(r,d,w)} 是 ${w} 和 ${fr(r,d)} 合起來。`,draw:g()},
        {text:`${w} 換成 ${d} 分之幾：${w} × ${d} = <b class="hw">${w*d}</b>。`,draw:g({outline:[...Array(w).keys()]})},
        {text:`再加上分子 ${r}：${w*d} + ${r} = <b class="hn">${N}</b>。`,draw:g({label:'cum'})},
        {text:`<div class="sum">${fr(r,d,w)} = ${fr(N,d)}</div>整數 × 分母 + 分子 = 新的分子。`,draw:g()}];}},
   practice:{options:[['all','全部'],['m2i','帶分數 → 假分數'],['i2m','假分數 → 帶分數'],['n2i','整數 → 假分數']],
     gen(o){const k=o==='all'?R.pick(['m2i','i2m','n2i']):o,d=R.pick([2,3,4,5,6,7,8,9]),w=R.int(1,k==='n2i'?8:5),r=k==='n2i'?0:R.int(1,d-1),N=w*d+r;
       const help=(f,t)=>{f.hidden=true;t.innerHTML='<button class="hb">畫圖幫我想</button>';t.querySelector('.hb').onclick=e=>{e.target.classList.add('on');f.hidden=false;f.innerHTML='';FIG.parts(f,{d,count:w+(r?1:0),N,w:Math.min(260,d*34),label:'cum',color:C.bar});};};
       if(k==='n2i')return{prompt:`${w} = ？　（分母用 ${d}）`,draw:help,ans:{type:'frac',d},answer:{n:N,d},
         check:v=>v.n===N?{ok:true}:v.n===w?{msg:`1 = ${fr(d,d)}，所以 ${w} 不是 ${fr(w,d)}。`,tag:'wholeAsOne'}:{msg:`${w} 個 ${fr(d,d)}，分子是 ${w} × ${d}。`,tag:'calc'},hint:`1 = ${fr(d,d)}`,solution:`${w} × ${d} = ${N}，${w} = ${fr(N,d)}`};
       if(k==='m2i')return{prompt:`${fr(r,d,w)} = ？　寫成假分數`,draw:help,ans:{type:'frac'},answer:{n:N,d},
         check:v=>v.n===N&&v.d===d?{ok:true}:v.d!==d?{msg:'改寫時分母不變。',tag:'den'}:v.n===w*d?{msg:`別忘了加上分子 ${r}。`,tag:'calc'}:(v.n===w+r||v.n===w*r||v.n===w*d*r)?{msg:`順序是「整數 × 分母，再加分子」：${w} × ${d} + ${r}。`,tag:'calc'}:{msg:`再算一次 ${w} × ${d} + ${r}。`,tag:'calc'},
         hint:'整數 × 分母 + 分子',solution:`${w} × ${d} + ${r} = ${N}，答案 ${fr(N,d)}`};
       return{prompt:`${fr(N,d)} = ？　寫成帶分數`,draw:help,ans:{type:'mixed'},answer:{w,n:r,d},
         check:v=>v.w===w&&v.n===r&&v.d===d?{ok:true}:v.d!==d?{msg:'分母不變。',tag:'den'}:v.n>=d?{msg:`分子 ${v.n} 還可以再湊出 1 個 ${fr(d,d)}。`,tag:'numBig'}:{msg:`${N} ÷ ${d} = ？ 餘多少？`,tag:'calc'},
         hint:'分子 ÷ 分母：商 → 整數，餘數 → 分子',solution:`${N} ÷ ${d} = ${w} 餘 ${r}，答案 ${fr(r,d,w)}`};}},
   worksheet:{label:'算式換一換',head:'改寫成指定的形式。',counts:[0,4,6,8,10,12],def:8,cols:2,
     gen(o,t){const ks=o.i2m?['m2i','i2m','n2i','m2i']:['m2i','n2i','m2i'],k=ks[t%ks.length],d=R.pick([2,3,4,5,6,8,9]),w=R.int(1,k==='n2i'?8:5),r=k==='n2i'?0:R.int(1,d-1),N=w*d+r;
       if(k==='n2i')return A=>`${w} = ${F.bfrac(N,{v:d,given:true},undefined,A)}`;
       if(k==='m2i')return A=>`${fr(r,d,w)} = ${F.bfrac(N,d,undefined,A)}`;
       return A=>`${fr(N,d)} = ${F.bfrac(r,d,w,A)}`;}}},
  /* 5 */
  {nav:['數線上的分數','找位置'],title:'數線上的分數：找到它的位置',goal:'能在數線上讀出、標出假分數和帶分數',
   desc:'數線上 0 到 1 平分成幾小格，每小格就是幾分之一。從 0 一格一格往右數。',tags:TAGS,
   learn:{make:()=>{const len=R.pick([3,4]),d=R.pick([3,4,5]);let p;do{p=R.int(d+1,len*d-1);}while(p%d===0);return{len,d,p};},
     steps:({len,d,p})=>{const w=Math.floor(p/d),r=p%d,b={len,d,arrows:[p]};return[
      {text:`紅色箭頭指的是多少？先看 0 到 1：平分成 <b class="hd">${d}</b> 小格，1 小格是 ${fr(1,d)}。`,draw:f=>FIG.numberLine(f,{...b,hl:{from:0,to:d}})},
      {text:'要數的是兩條刻度線<b>中間的小格</b>，不是數刻度線。',draw:f=>FIG.numberLine(f,{...b,hl:{from:0,to:1}})},
      {text:`從 0 往右一小格一小格數到箭頭，一共 <b class="hn">${p}</b> 小格，是 ${fr(p,d)}。`,draw:f=>FIG.numberLine(f,{...b,hl:{from:0,to:p}})},
      {text:`箭頭在 <b class="hw">${w}</b> 和 ${w+1} 中間，從 ${w} 再往右 <b class="hn">${r}</b> 小格，是 ${fr(r,d,w)}。`,draw:f=>FIG.numberLine(f,{...b,hl:{from:w*d,to:p}})},
      {text:`<div class="sum">${fr(p,d)} = ${fr(r,d,w)}</div>同一個位置，兩種寫法都可以。`,draw:f=>FIG.numberLine(f,{...b,fracLabels:true})}];}},
   practice:{options:[['all','全部'],['imp','讀出假分數'],['mix','讀出帶分數'],['place','標出位置']],
     gen(o){const m=o==='all'?R.pick(['imp','mix','place']):o,len=R.pick([3,4]),d=R.pick([2,3,4,5,6]);let p;do{p=R.int(d+1,len*d-1);}while(p%d===0);const w=Math.floor(p/d),r=p%d;
       if(m==='place'){let api;const asMix=R.chance(.5);return{prompt:`在數線上點一下，標出 ${asMix?fr(r,d,w):fr(p,d)}。`,
         draw:(f,t)=>{t.innerHTML='<span>點刻度線放上藍色箭頭，可以重點</span>';api=FIG.numberLine(f,{len,d,click:'place'});},
         getVals:()=>api.value()==null?null:{x:api.value()},answer:{x:p},emptyMsg:'先在數線上點一下。',
         check:v=>v.x===p?{ok:true}:Math.abs(v.x-p)===1?{msg:'差一小格，再數一次。',tag:'line'}:{msg:`1 小格是 ${fr(1,d)}，從 0 要數 ${p} 小格。`,tag:'place'},
         hint:asMix?`先找到 ${w}，再往右 ${r} 小格。`:`從 0 往右數 ${p} 小格。`,solution:`${fr(p,d)} = ${fr(r,d,w)}`};}
       const mix=m==='mix';
       return{prompt:`紅色箭頭指的數是多少？寫成 <b class="${mix?'tm':'ti'}">${mix?'帶分數':'假分數'}</b>。`,
         draw:(f,t)=>{t.innerHTML='<span>點小格，會從 0 開始幫你數</span>';FIG.numberLine(f,{len,d,arrows:[p],click:'count'});},
         ans:{type:mix?'mixed':'frac'},answer:mix?{w,n:r,d}:{n:p,d},
         check:v=>{if(mix?(v.w===w&&v.n===r&&v.d===d):(v.n===p&&v.d===d))return{ok:true};
           if(v.d===d+1)return{msg:'你數的是刻度線。分母要數 0 到 1 中間有幾「小格」。',tag:'line'};
           if(v.d!==d)return{msg:'分母是 0 到 1 之間的小格數。',tag:'den'};
           if(mix&&v.w!==w)return{msg:'箭頭在哪兩個整數中間？左邊那個就是整數。',tag:'whole'};
           return{msg:mix?`從 ${w} 往右數到箭頭有幾小格？`:'從 0 數到箭頭，一共幾小格？',tag:'num'};},
         hint:'分母：0 到 1 有幾小格。分子：數到箭頭有幾小格。',solution:mix?fr(r,d,w):fr(p,d)};}},
   worksheet:{label:'數線上的分數',head:'看數線，把甲、乙、丙的位置寫成分數。',counts:[0,1,2,3],def:2,unitWord:'條',cols:1,
     gen(o,t){const d=R.pick([2,3,4,5,6]),len=4,mix=t%2===1,ps=[];while(ps.length<3){const p=R.int(d+1,len*d-1);if(p%d&&!ps.includes(p))ps.push(p);}ps.sort((a,b)=>a-b);
       const lab='甲乙丙',svg=FIG.html(f=>FIG.numberLine(f,{len,d,blanks:ps.map((p,i)=>({p,label:lab[i]})),unitW:140}));
       return A=>`<div>寫成 <b>${mix?'帶分數':'假分數'}</b></div><div>${svg}</div><div>${ps.map((p,i)=>`${lab[i]} ${mix?F.bfrac(p%d,d,Math.floor(p/d),A):F.bfrac(p,d,undefined,A)}`).join('　　')}</div>`;}}},
  /* 6 */
  {nav:['比一比大小','誰比較多'],title:'比一比：帶分數和假分數誰比較大',goal:'能把兩個分數換成同一種寫法再比較大小',
   desc:'一個是帶分數、一個是假分數時，先換成同一種寫法，再比。',tags:TAGS,
   learn:{make:()=>{const d=R.pick([3,4,5,6]),w=R.int(1,2),r=R.int(1,d-1),N=w*d+r,M=N+R.pick([-2,-1,1,2]);return{d,w,r,N,M};},
     steps:({d,w,r,N,M})=>{const s=N>M?'>':N<M?'<':'=';return[
      {text:`比比看：${fr(r,d,w)} 和 ${fr(M,d)}，哪一個比較大？`,draw:null},
      {text:`寫法不一樣不好比。先把 ${fr(r,d,w)} 換成假分數：${w} × ${d} + ${r} = ${N}，是 ${fr(N,d)}。`,draw:f=>FIG.parts(f,{d,count:w+1,N,w:Math.min(260,d*36),label:'cum',color:C.bar})},
      {text:`現在比 ${fr(N,d)} 和 ${fr(M,d)}：分母一樣，分子比較大的就比較大。`,draw:f=>{FIG.parts(f,{d,count:Math.ceil(Math.max(N,M)/d),N,w:Math.min(260,d*36),color:C.bar});FIG.parts(f,{d,count:Math.ceil(Math.max(N,M)/d),N:M,w:Math.min(260,d*36),color:C.rib});}},
      {text:`<div class="sum">${fr(r,d,w)} ${s} ${fr(M,d)}</div>因為 ${N} ${s} ${M}。`,draw:null}];}},
   practice:{options:[['all','全部'],['mi','帶分數和假分數'],['mm','兩個帶分數']],
     gen(o){const m=o==='all'?R.pick(['mi','mm']):o,d=R.pick([3,4,5,6,8]),w=R.int(1,3),r=R.int(1,d-1),N=w*d+r;
       let M=Math.max(d+1,N+R.pick([-3,-1,0,1,3]));if(M%d===0)M++;const w2=Math.floor(M/d),r2=M%d,s=N>M?0:N<M?1:2;
       const right=m==='mm'?fr(r2,d,w2):fr(M,d),flip=R.chance(.5);
       const L1=flip?right:fr(r,d,w),R1=flip?fr(r,d,w):right,ans=flip?[1,0,2][s]:s;
       return{prompt:`${L1}　○　${R1}　　○ 裡要填哪一個？`,ans:{type:'choice',choices:['＞','＜','＝']},answer:{c:ans},
         check:v=>v.c===ans?{ok:true}:v.c===2?{msg:'兩個數不一樣大喔。先都換成假分數再比分子。',tag:'cmp'}:{msg:'開口朝向比較大的數。先都換成假分數，再比分子。',tag:'cmp'},
         hint:`${fr(r,d,w)} = ${fr(N,d)}`,solution:`${fr(r,d,w)} = ${fr(N,d)}，${m==='mm'?`${fr(r2,d,w2)} = ${fr(M,d)}，`:''}所以 ${L1} ${['＞','＜','＝'][ans]} ${R1}`};}},
   worksheet:{label:'比一比大小',head:'在 ○ 裡填入 ＞、＜ 或 ＝。',counts:[0,4,6,8],def:6,cols:2,
     gen(){const d=R.pick([3,4,5,6]),w=R.int(1,3),r=R.int(1,d-1),N=w*d+r;let M=Math.max(d+1,N+R.pick([-2,-1,0,1,2]));const s=N>M?'＞':N<M?'＜':'＝';
       return A=>`${fr(r,d,w)} ${F.b(s,A)} ${fr(M,d)}`;}}}
  ],
  worksheet:{title:'假分數與帶分數 學習單',options:[{id:'i2m',label:'算式換一換包含「假分數 → 帶分數」',def:true}]}
});
