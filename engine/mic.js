/* 數學互動教室 共用引擎（math-interactive-classroom）
   用法：載入本檔後呼叫 MIC.lesson({...})，詳見 references/lesson-guide.md
   MIT License */
(function(){
'use strict';
const MIC=window.MIC=window.MIC||{};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CN='零一二三四五六七八九十';
function cnum(n){if(n<=10)return CN[n];if(n<20)return'十'+(n%10?CN[n%10]:'');return CN[Math.floor(n/10)]+'十'+(n%10?CN[n%10]:'');}
const CIRC='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';

/* ---------- 線條圖示 ---------- */
const IC={
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/>',
 pencil:'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/>',
 speaker:'<path d="M5 9h4l5-4v14l-5-4H5z"/><path d="M17 9a4 4 0 0 1 0 6"/><path d="M19.5 6.5a8 8 0 0 1 0 11"/>',
 check:'<path d="M5 12l5 5 9-10"/>',
 bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 next:'<path d="M5 12h14M13 6l6 6-6 6"/>',prev:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
 redo:'<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v4h4"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 print:'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
 doc:'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h8"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 hand:'<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7 6 6 0 0 1-5-3l-2.5-4.5a1.5 1.5 0 0 1 2.5-1.5L8 15"/>',
 fold:'<path d="M11 6l-6 6 6 6M19 6l-6 6 6 6"/>',
 pin:'<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
 down:'<path d="M12 4v12M6 11l6 6 6-6M4 21h16"/>'
};
const icon=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;
MIC.icon=icon;

/* ---------- 亂數（可設種子，讓預設例子固定，方便預錄語音） ---------- */
let _r=Math.random;
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const R=MIC.R={
  int:(a,b)=>a+Math.floor(_r()*(b-a+1)),
  pick:a=>a[Math.floor(_r()*a.length)],
  chance:p=>_r()<p,
  shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(_r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;},
  seed(n){_r=mulberry(n);},free(){_r=Math.random;}
};

/* ---------- 文字標記 ---------- */
function sayFrac(n,d,w){return (w?`${w}又`:'')+`${d}分之${n}`;}
const F=MIC.F={
  frac(n,d,w,cls){const ww=(w||w===0)&&w!==''&&w!==0;return `<span class="mf${cls?' '+cls:''}" data-say="${sayFrac(n,d,ww?w:0)}">${ww?`<span class="mw">${w}</span>`:''}<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span></span>`;},
  /* 學習單用空格：A=true 時顯示答案（紅字） */
  b(v,A,wide){return `<span class="bx${wide?' w':''}${A?' f':''}" data-say="多少">${A?esc(v):'&nbsp;'}</span>`;},
  line(v,A){return `<span class="ln${A?' f':''}" data-say="多少">${A?esc(v):'&nbsp;'}</span>`;},
  bfrac(n,d,w,A){/* 分數空格；w===undefined 不出整數格；傳入 null 代表該格已知要顯示原值？用物件 {v,given} */
    const cell=x=>x&&typeof x==='object'?(x.given?`<span>${x.v}</span>`:F.b(x.v,A)):F.b(x,A);
    const hasW=w!==undefined;
    return `<span class="mf" data-say="多少">${hasW?cell(w):''}<span class="fr"><span class="fn">${cell(n)}</span><span class="fd">${cell(d)}</span></span></span>`;},
  circ:i=>CIRC[i]||`(${i+1})`,cnum
};

/* ---------- 儲存 ---------- */
let NS='mic';
const Store={get(k,d){try{const v=localStorage.getItem(NS+':'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},
  set(k,v){try{localStorage.setItem(NS+':'+k,JSON.stringify(v));}catch(e){}},
  del(k){try{localStorage.removeItem(NS+':'+k);}catch(e){}}};

/* ---------- 設定 ---------- */
const S={sound:true,rate:1,voice:'',zy:false,big:false,seq:false,need:3};

/* ---------- 語音 ---------- */
let L=null; // 目前課程
let voice=null,speakId=0,curAudio=null,curBtn=null;
function voices(){try{return speechSynthesis.getVoices();}catch(e){return[];}}
function zhVoices(){return voices().filter(v=>/^zh|cmn/i.test(v.lang)||/Chinese|中文|國語|台灣|臺灣/i.test(v.name));}
function pickVoice(){
  const vs=zhVoices();if(!vs.length){voice=null;return;}
  if(S.voice){const m=vs.find(v=>v.name===S.voice);if(m){voice=m;return;}}
  const pref=[/HsiaoChen|曉臻/i,/HsiaoYu|曉雨/i,/Yating|雅婷/i,/Hanhan|涵涵/i,/Meijia|美佳/i,/Zhiwei|志偉/i];
  const tw=vs.filter(v=>/TW/i.test(v.lang));
  for(const p of pref){const m=vs.find(v=>p.test(v.name));if(m){voice=m;return;}}
  voice=tw[0]||vs[0];
}
if('speechSynthesis' in window){pickVoice();try{speechSynthesis.onvoiceschanged=()=>{pickVoice();fillVoiceSel();};}catch(e){}}
function toSpeech(html){
  const d=document.createElement('div');d.innerHTML=html;
  d.querySelectorAll('[data-nosay],svg,style,script').forEach(e=>e.remove());
  d.querySelectorAll('[data-say]').forEach(e=>e.replaceWith(document.createTextNode(e.getAttribute('data-say'))));
  d.querySelectorAll('br,div,p,li').forEach(e=>e.after(document.createTextNode('。')));
  let s=d.textContent.replace(/[︀-️]|\uDB40[\uDD00-\uDDEF]/g,'');
  s=s.replace(/（\s*）|\(\s*\)|□/g,'多少').replace(/→/g,'，').replace(/×/g,'乘').replace(/÷/g,'除以').replace(/＋|\+/g,'加').replace(/－/g,'減').replace(/＝|=/g,'等於');
  const pr=(L&&L.pron)||{};for(const k in pr)s=s.split(k).join(pr[k]);
  return s.replace(/\s+/g,' ').replace(/(。\s*)+/g,'。').trim();
}
MIC.toSpeech=toSpeech;
function stopSpeak(){speakId++;try{speechSynthesis.cancel();}catch(e){}if(curAudio){curAudio.pause();curAudio=null;}if(curBtn){curBtn.classList.remove('playing');curBtn=null;}}
function speak(html,btn,onEnd){
  stopSpeak();const id=speakId,text=toSpeech(html);
  const done=()=>{if(id!==speakId)return;if(btn)btn.classList.remove('playing');curBtn=null;onEnd&&onEnd();};
  if(btn){btn.classList.add('playing');curBtn=btn;}
  const A=window.MIC_AUDIO||{};
  if(A[text]){curAudio=new Audio(A[text]);curAudio.playbackRate=S.rate;curAudio.onended=done;curAudio.onerror=done;curAudio.play().catch(done);return;}
  try{const u=new SpeechSynthesisUtterance(text);u.lang='zh-TW';if(voice)u.voice=voice;u.rate=.92*S.rate;u.onend=done;u.onerror=done;speechSynthesis.speak(u);}catch(e){done();}
}
MIC.speak=speak;

/* ---------- 音效 ---------- */
let actx=null;
function chime(ok){if(!S.sound)return;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();const t=actx.currentTime;
  (ok?[523,659,784]:[330,262]).forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.type=ok?'triangle':'sine';o.frequency.value=f;o.connect(g);g.connect(actx.destination);
  const s=t+i*(ok?.09:.16);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.18,s+.02);g.gain.exponentialRampToValueAtTime(.001,s+.35);o.start(s);o.stop(s+.4);});}catch(e){}}

/* ---------- 注音（執行時依詞語選破音字讀音） ---------- */
function zyApply(root){
  const Z=window.MIC_ZY;if(!Z||!S.zy)return;
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;if(!p||p.closest('script,style,textarea,input,[data-zyskip]'))return NodeFilter.FILTER_REJECT;return /[㐀-鿿]/.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
  const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
  nodes.forEach(n=>{const v=zyText(n.nodeValue,Z);if(v!==n.nodeValue)n.nodeValue=v;});
}
function zyText(s,Z){
  const raw=[...s.replace(/[︀-️]|\uDB40[\uDD00-\uDDEF]/g,'')];
  let changed=false;const vs=new Array(raw.length).fill(null);
  for(let i=0;i<raw.length;i++){
    const c=raw[i],rules=Z.r[c];if(!rules||vs[i]!==null)continue;
    let best=null;
    for(const [j,p0,ex] of rules){const strong=p0[0]==='!',p=strong?p0.slice(1):p0,pos=p.indexOf('*'),st=i-pos;
      if(st<0||st+p.length>raw.length)continue;let ok=true;
      for(let k=0;k<p.length;k++){const pc=p[k]==='*'?c:p[k];if(raw[st+k]!==pc){ok=false;break;}}
      if(!ok)continue;const sc=[p.length+(strong?10:0),ex,-pos];
      if(!best||sc[0]>best.sc[0]||(sc[0]===best.sc[0]&&(sc[1]>best.sc[1]||(sc[1]===best.sc[1]&&sc[2]>best.sc[2]))))best={sc,j,p,st};}
    if(best){for(let k=0;k<best.p.length;k++)if(best.p[k]==='*'&&vs[best.st+k]===null){vs[best.st+k]=best.j;}changed=true;}
  }
  if(!changed)return s;
  return raw.map((c,i)=>vs[i]!==null&&vs[i]>0?c+String.fromCodePoint(0xE01E1+vs[i]):c).join('');
}
MIC.zyText=s=>window.MIC_ZY?zyText(s,window.MIC_ZY):s;
let zyObs=null;
function setZy(on){
  S.zy=!!on&&!!window.MIC_ZY;document.body.classList.toggle('zy',S.zy);
  const b=$('#zyBtn');if(b)b.classList.toggle('on',S.zy);
  if(S.zy){zyApply(document.body);if(!zyObs){zyObs=new MutationObserver(ms=>{if(!S.zy)return;zyObs.disconnect();ms.forEach(m=>{m.addedNodes.forEach(n=>{if(n.nodeType===1)zyApply(n);else if(n.nodeType===3&&n.parentElement)zyApply(n.parentElement);});if(m.type==='characterData'&&m.target.parentElement)zyApply(m.target.parentElement);});zyObs.observe(document.body,{childList:true,subtree:true,characterData:true});});}zyObs.observe(document.body,{childList:true,subtree:true,characterData:true});}
  else if(zyObs)zyObs.disconnect();
}

/* ---------- SVG 圖形工具 ---------- */
const SVGNS='http://www.w3.org/2000/svg';
function svg(w,h,cls){const s=document.createElementNS(SVGNS,'svg');s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.setAttribute('width',w);s.setAttribute('height',h);if(cls)s.setAttribute('class',cls);return s;}
function el(tag,attrs,parent){const e=document.createElementNS(SVGNS,tag);for(const k in attrs||{})if(attrs[k]!=null)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
function txt(parent,x,y,s,cls){const t=el('text',{x,y,class:cls||'lbl'},parent);t.textContent=s;return t;}
function arc(cx,cy,r,a0,a1){const p=a=>[cx+r*Math.sin(a),cy-r*Math.cos(a)];const [x0,y0]=p(a0),[x1,y1]=p(a1);return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${a1-a0>Math.PI?1:0} 1 ${x1},${y1} Z`;}
const PAL=['#9cc6e8','#f7b9a8','#b9dca0','#f6d37a','#c9b6e4','#8fd3c7'];

/* 共用：一組「整體」，每個整體平分成 d 份，總共塗色 N 份
   kind: bar | circle | cup | box | rect
   opt: {count, d, N, color, outline:[整體索引], label:'none'|'each'|'cum'|'first', w(寬), interactive:'count'|'shade'} */
function parts(fig,o){
  const k=o.kind||'bar',d=o.d,cnt=o.count||Math.max(1,Math.ceil((o.N||0)/d)),N=o.N||0,color=o.color||PAL[0];
  let W,H,cell;
  if(k==='circle'){cell=o.size||96;W=cnt*(cell+18)+10;H=cell+20;}
  else if(k==='cup'){cell=o.size||62;W=cnt*(cell+24)+10;H=(o.h||130)+20;}
  else if(k==='box'){cell=o.size||40;const cols=boxCols(d);W=cnt*(cols*cell+20)+10;H=Math.ceil(d/cols)*cell+20;}
  else if(k==='rect'){cell=o.size||30;W=cnt*(d*cell+18)+10;H=cell*2+20;}
  else{const bw=o.w||Math.min(440,Math.max(200,d*34));cell=bw/d;W=bw+40;H=cnt*46+10;}
  const s=svg(W,H,o.interactive==='shade'?'shade':'');s.style.setProperty('--pc',color);
  const pcs=[];let idx=0;
  for(let i=0;i<cnt;i++){
    const g=el('g',{},s);
    for(let j=0;j<d;j++){
      const on=idx<N;let e,cx,cy;
      if(k==='circle'){const ox=10+i*(cell+18)+cell/2,oy=10+cell/2,r=cell/2;
        e=el('path',{d:d===1?`M${ox-r},${oy} a${r},${r} 0 1,0 ${2*r},0 a${r},${r} 0 1,0 ${-2*r},0`:arc(ox,oy,r,j*2*Math.PI/d,(j+1)*2*Math.PI/d)},g);
        const a=(j+.5)*2*Math.PI/d;cx=ox+r*.62*Math.sin(a);cy=oy-r*.62*Math.cos(a);}
      else if(k==='cup'){const hh=o.h||130,ox=10+i*(cell+24),seg=hh/d,y=10+hh-(j+1)*seg;
        e=el('rect',{x:ox,y,width:cell,height:seg},g);cx=ox+cell/2;cy=y+seg/2;}
      else if(k==='box'){const cols=boxCols(d),ox=10+i*(cols*cell+20),r=Math.floor(j/cols),c=j%cols;
        e=el('rect',{x:ox+c*cell,y:10+r*cell,width:cell,height:cell,rx:3},g);cx=ox+c*cell+cell/2;cy=10+r*cell+cell/2;}
      else if(k==='rect'){const ox=10+i*(d*cell+18);e=el('rect',{x:ox+j*cell,y:10,width:cell,height:cell*2},g);cx=ox+j*cell+cell/2;cy=10+cell;}
      else{const y=8+i*46;e=el('rect',{x:20+j*cell,y,width:cell,height:34},g);cx=20+j*cell+cell/2;cy=y+17;}
      e.setAttribute('class','pc '+(on?'on':'off'));if(k==='cup'){e.style.stroke=on?'#5a4f44':'#c8bfb2';e.style.strokeDasharray=on?'':'3 3';}
      e.dataset.i=idx;pcs.push({e,cx,cy,on,whole:i,j});idx++;
    }
    if(k==='cup'){const hh=o.h||130,ox=10+i*(cell+24);el('path',{d:`M${ox},10 L${ox},${10+hh} L${ox+cell},${10+hh} L${ox+cell},10`,fill:'none',stroke:'#3d342c','stroke-width':2.5},g);
      for(let j=1;j<d;j++)el('line',{x1:ox,x2:ox+8,y1:10+hh-j*hh/d,y2:10+hh-j*hh/d,stroke:'#3d342c','stroke-width':2},g);}
    if(k==='box'){const cols=boxCols(d),ox=10+i*(cols*cell+20);el('rect',{x:ox-3,y:7,width:cols*cell+6,height:Math.ceil(d/cols)*cell+6,rx:6,fill:'none',stroke:'#3d342c','stroke-width':2.5},g);}
    if((o.outline||[]).includes(i)){const b=g.getBBox?null:null;outlineWhole(s,k,o,i,cell,d);}
  }
  const lab=o.label||'none';
  if(lab==='each'||lab==='first')pcs.forEach(p=>{if(lab==='first'&&p.whole!==0)return;txt(s,p.cx,p.cy,p.j+1);});
  if(lab==='cum')pcs.forEach((p,i)=>{if(p.on)txt(s,p.cx,p.cy,i+1);});
  fig.appendChild(s);
  const api={svg:s,pieces:pcs};
  if(o.interactive==='count'){let c=0;api.count=()=>c;api.reset=()=>{c=0;pcs.forEach(p=>{p.e.classList.remove('cnt');if(p.t){p.t.remove();p.t=null;}});o.onCount&&o.onCount(0);};
    pcs.filter(p=>p.on).forEach(p=>{p.e.classList.add('click');p.e.addEventListener('click',()=>{if(p.t)return;c++;p.e.classList.add('cnt');p.t=txt(s,p.cx,p.cy,c);o.onCount&&o.onCount(c);});});}
  if(o.interactive==='shade'){api.count=()=>pcs.filter(p=>p.e.classList.contains('on')).length;
    api.state=()=>pcs.map(p=>p.e.classList.contains('on'));
    pcs.forEach(p=>p.e.addEventListener('click',()=>{const on=!p.e.classList.contains('on');p.e.classList.toggle('on',on);p.e.classList.toggle('off',!on);if(k==='cup'){p.e.style.stroke=on?'#5a4f44':'#c8bfb2';p.e.style.strokeDasharray=on?'':'3 3';}o.onShade&&o.onShade(api.count());}));}
  return api;
}
function boxCols(d){if(d<=3)return d;if(d===4)return 2;if(d%3===0&&d<=12)return 3;if(d%2===0)return d/2>4?4:d/2;return Math.min(d,4);}
function outlineWhole(s,k,o,i,cell,d){
  let x,y,w,h;
  if(k==='circle'){x=10+i*(cell+18)-4;y=6;w=cell+8;h=cell+8;el('circle',{cx:x+w/2,cy:y+h/2,r:w/2+2,class:'outl'},s);return;}
  if(k==='cup'){x=10+i*(cell+24)-6;y=4;w=cell+12;h=(o.h||130)+12;}
  else if(k==='box'){const cols=boxCols(d);x=10+i*(cols*cell+20)-8;y=2;w=cols*cell+16;h=Math.ceil(d/cols)*cell+16;}
  else if(k==='rect'){x=10+i*(d*cell+18)-5;y=5;w=d*cell+10;h=cell*2+10;}
  else{const bw=o.w||Math.min(440,Math.max(200,d*34));x=15;y=3+i*46;w=bw+10;h=44;}
  el('rect',{x,y,width:w,height:h,rx:8,class:'outl'},s);
}

/* 數線：start 起點整數、len 幾個 1、d 每個 1 分幾小格
   opt: {arrows:[p...] (以小格計，從 0 算), hl:{from,to}, fracLabels, blanks:[{p,label}], click:'count'|'place', onPick} */
function numberLine(fig,o){
  const st=o.start||0,len=o.len||3,d=o.d||4,unit=o.unitW||Math.max(110,Math.min(170,520/len)),W=unit*len+60,H=o.fracLabels?118:96;
  const s=svg(W,H),x0=30,y=46,X=p=>x0+(p-st*d)*unit/d;
  el('line',{x1:x0-10,x2:W-12,y1:y,y2:y,stroke:'#2b2724','stroke-width':2.2},s);
  el('path',{d:`M${W-12},${y} l-9,-5 v10z`,fill:'#2b2724'},s);
  if(o.hl){el('rect',{x:X(o.hl.from),y:y-7,width:X(o.hl.to)-X(o.hl.from),height:14,fill:o.hl.color||'#f6c56a',opacity:.8,rx:3},s);}
  for(let p=st*d;p<=(st+len)*d;p++){const big=p%d===0;el('line',{x1:X(p),x2:X(p),y1:y-(big?13:7),y2:y+(big?13:7),class:'nl-tick'},s);
    if(big)txt(s,X(p),y+32,String(p/d),'nl-txt');
    else if(o.fracLabels){const g=el('g',{},s);txt(g,X(p),y+30,String(p),'lbl');el('line',{x1:X(p)-7,x2:X(p)+7,y1:y+39,y2:y+39,stroke:'#2b2724'},g);txt(g,X(p),y+48,String(d),'lbl');}
    if(o.fracLabels&&big&&p>0){txt(s,X(p),y+52,`(${p}/${d})`,'lbl');}
  }
  (o.arrows||[]).forEach(p=>{el('path',{d:`M${X(p)},${y-34} L${X(p)},${y-12}`,stroke:'#d9534f','stroke-width':3},s);el('path',{d:`M${X(p)},${y-9} l-6,-9 h12z`,fill:'#d9534f'},s);});
  (o.blanks||[]).forEach(b=>{el('path',{d:`M${X(b.p)},${y-34} L${X(b.p)},${y-12}`,stroke:'#2f80c0','stroke-width':2.5},s);el('path',{d:`M${X(b.p)},${y-9} l-6,-9 h12z`,fill:'#2f80c0'},s);txt(s,X(b.p),y-40,b.label,'nl-txt');});
  fig.appendChild(s);
  const api={svg:s,X};
  if(o.click==='count'){const marks=el('g',{},s);
    for(let p=st*d;p<(st+len)*d;p++){const r=el('rect',{x:X(p),y:y-16,width:unit/d,height:32,class:'nl-seg'},s);
      r.addEventListener('click',()=>{marks.innerHTML='';const from=o.countFrom!=null?o.countFrom*d:st*d;const a=Math.min(from,p+1),b=Math.max(from,p+1);
        el('rect',{x:X(a),y:y-6,width:X(b)-X(a),height:12,fill:'#9cc6e8',opacity:.85,rx:3},marks);for(let q=a;q<b;q++)txt(marks,X(q)+unit/d/2,y-22,String(q-a+1),'lbl');o.onPick&&o.onPick(b-a);});}
    s.insertBefore(marks,s.firstChild.nextSibling);}
  if(o.click==='place'){let mk=null;api.value=()=>api._v;
    for(let p=st*d;p<=(st+len)*d;p++){const c=el('rect',{x:X(p)-unit/d/2,y:y-30,width:unit/d,height:60,class:'nl-seg'},s);
      c.addEventListener('click',()=>{if(mk)mk.remove();mk=el('g',{},s);el('path',{d:`M${X(p)},${y-34} L${X(p)},${y-12}`,stroke:'#2f80c0','stroke-width':3},mk);el('path',{d:`M${X(p)},${y-9} l-6,-9 h12z`,fill:'#2f80c0'},mk);api._v=p;o.onPick&&o.onPick(p);});}}
  return api;
}
/* 點陣列：rows×cols，可圈選 */
function dots(fig,o){const r=o.rows,c=o.cols,g=o.gap||30,s=svg(c*g+20,r*g+20);for(let i=0;i<r;i++)for(let j=0;j<c;j++)el('circle',{cx:10+g/2+j*g,cy:10+g/2+i*g,r:g*.32,fill:(o.color&&o.color(i,j))||'#f39801'},s);fig.appendChild(s);return{svg:s};}
/* 給學習單用：把圖形畫成 HTML 字串 */
function html(fn){const d=document.createElement('div');d.style.cssText='position:absolute;left:-9999px;top:0';document.body.appendChild(d);fn(d);const s=d.innerHTML;d.remove();return s;}
MIC.FIG={svg,el,txt,arc,parts,numberLine,dots,PAL,html};

/* ---------- 作答框 ---------- */
/* ans: {type:'frac'|'mixed'|'num'|'choice', d:固定分母(可省), choices:[...], unit:'杯'} */
function ansBox(a){
  if(a.type==='num')return `<span class="ab"><input class="one" data-k="x" inputmode="numeric" maxlength="5" aria-label="答案">${a.unit?`<span>${a.unit}</span>`:''}</span>`;
  if(a.type==='choice')return `<span class="ab ch">${a.choices.map((c,i)=>`<button class="choice" data-c="${i}">${c}</button>`).join('')}</span>`;
  const w=a.type==='mixed'?'<input data-k="w" inputmode="numeric" maxlength="3" aria-label="整數">':'';
  const dd=a.d!=null?`<span class="dfix" data-v="${a.d}">${a.d}</span>`:'<input data-k="d" inputmode="numeric" maxlength="3" aria-label="分母">';
  return `<span class="ab">${w}<span class="fr"><span class="fn"><input data-k="n" inputmode="numeric" maxlength="3" aria-label="分子"></span><span class="fd">${dd}</span></span>${a.unit?`<span>${a.unit}</span>`:''}</span>`;
}
function readBox(box){
  const v={};let empty=false;
  $$('input[data-k]',box).forEach(i=>{if(i.value===''){empty=true;}v[i.dataset.k]=parseInt(i.value,10);});
  const fx=$('.dfix',box);if(fx)v.d=+fx.dataset.v;
  const ch=$('.choice.on',box);if($('.ch',box)){if(!ch)empty=true;else v.c=+ch.dataset.c;}
  return empty?null:v;
}

/* ---------- 紀錄 ---------- */
let REC={},who='';
function urec(u){REC[who]=REC[who]||{units:{}};const r=REC[who].units;r[u]=r[u]||{done:0,first:0,streak:0,pass:false,tags:{}};return r[u];}
function rget(u){return (REC[who]&&REC[who].units[u])||{done:0,first:0,streak:0,pass:false,tags:{}};}
function saveRec(){if(REC[who])REC[who].t=Date.now();Store.set('rec',REC);}

/* ---------- 主程式 ---------- */
MIC.lesson=function(cfg){
  L=cfg;NS='mic:'+(cfg.id||cfg.title);
  Object.assign(S,Store.get('set',{}));REC=Store.get('rec',{});who=Store.get('who','')||'';
  if(cfg.lock)S.seq=true;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>build(cfg));else build(cfg);
};
function saveSet(){Store.set('set',{sound:S.sound,rate:S.rate,voice:S.voice,zy:S.zy,big:S.big,seq:S.seq,need:S.need});}

let UNITS=[],curTab=1,NW=0,NT=0;
const href=i=>i===0?'#s0':i===NW?'#ws':i===NT?'#tc':'#s'+i;
function build(cfg){
  document.title=cfg.title;
  const root=document.getElementById('mic-app')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'mic-app'}));
  const COLORS=cfg.colors||['#6ea548','#f39801','#2f80c0','#d9534f','#8a5cc2','#16a085','#c27c0e','#5c8d3c'];
  NW=cfg.worksheet!==false?cfg.units.length+1:-1;NT=cfg.units.length+2;
  root.innerHTML=`<div class="shell">
  <aside class="side"><button class="fold" id="foldBtn" type="button" aria-expanded="true" aria-label="收合學習地圖" title="收合學習地圖">${icon('fold')}</button><div class="brand"><span class="kicker">數學互動教室</span><h1>${cfg.title.replace(/\s*互動教室$/,'')}</h1></div>
    <label class="who">${icon('user')}<input id="who" placeholder="輸入我的名字" aria-label="我的名字" value="${esc(who)}"></label>
    <nav class="map" id="nav" aria-label="學習地圖"></nav>
    <div class="tools">${window.MIC_ZY?`<button class="tbtn" id="zyBtn" aria-pressed="false" title="注音">ㄅ<span class="tl"> 注音</span></button>`:''}<button class="tbtn" id="setBtn" title="設定">${icon('gear')}<span class="tl">設定</span></button></div></aside>
  <div class="panel" id="panel" hidden><h3>設定</h3>
    <label><input type="checkbox" id="sSound"> 答對答錯音效</label>
    <label><input type="checkbox" id="sBig"> 大字模式</label>
    <label>語速 <select id="sRate"><option value="0.8">慢</option><option value="1">正常</option><option value="1.15">快</option></select></label>
    <label>聲音 <select id="sVoice"></select></label>
    <p class="note">用 Microsoft Edge 開啟，可以選到「曉臻」自然語音。</p></div>
  <main id="main"><div id="units"></div><div class="foot">${cfg.footer||'題目每次隨機產生，可以一直練習。'}</div></main></div>`;
  const nav=$('#nav');
  const item=(i,no,t,s,c,cls)=>nav.insertAdjacentHTML('beforeend',`<a href="${href(i)}" data-u="${i}" title="${t}" class="${cls||''}" style="--uc:${c}"><span class="no">${no}</span><span class="tx"><b>${t}</b><small>${s||''}</small></span></a>`);
  if(cfg.review){item(0,icon('pin'),'暖身',cfg.review.title?cfg.review.title.replace(/^(先複習|暖身)[:：]?/,''):'先複習','#6b6259','warm');setupWarm(cfg.review);}
  cfg.units.forEach((u,i)=>{u._i=i+1;u._c=u.color||COLORS[i%COLORS.length];item(i+1,String(i+1),u.nav[0],u.nav[1],u._c,'st');setupUnit(u);});
  nav.insertAdjacentHTML('beforeend','<hr>');
  if(NW>0){item(NW,icon('print'),'學習單工坊','出題、PDF、Word','#2b2724','extra');setupWorksheet(cfg,NW);}
  item(NT,icon('chart'),'教師後台','學習紀錄、設定','#2b2724','extra');setupTeacher(cfg,NT);
  const setFold=f=>{document.body.classList.toggle('folded',f);const b=$('#foldBtn');b.setAttribute('aria-expanded',String(!f));const t=f?'展開學習地圖':'收合學習地圖';b.setAttribute('aria-label',t);b.title=t;};
  setFold(!!Store.get('fold',false));$('#foldBtn').onclick=()=>{const f=!document.body.classList.contains('folded');setFold(f);Store.set('fold',f);};
  const P=$('#panel');$('#setBtn').onclick=()=>{P.hidden=!P.hidden;};
  document.addEventListener('click',e=>{if(!P.hidden&&!e.target.closest('#panel,#setBtn'))P.hidden=true;});
  $('#sSound').checked=S.sound;$('#sSound').onchange=e=>{S.sound=e.target.checked;saveSet();};
  $('#sBig').checked=S.big;document.body.classList.toggle('big',S.big);$('#sBig').onchange=e=>{S.big=e.target.checked;document.body.classList.toggle('big',S.big);saveSet();};
  $('#sRate').value=String(S.rate);$('#sRate').onchange=e=>{S.rate=+e.target.value;saveSet();};
  fillVoiceSel();$('#sVoice').onchange=e=>{S.voice=e.target.value;pickVoice();saveSet();speak('你好，我們一起來學數學。');};
  $('#who').onchange=e=>{who=e.target.value.trim();Store.set('who',who);refreshNav();UNITS.forEach(u=>u._refresh&&u._refresh());};
  if(window.MIC_ZY){$('#zyBtn').onclick=()=>{setZy(!S.zy);$('#zyBtn').setAttribute('aria-pressed',S.zy);saveSet();};if(S.zy)setZy(true);}
  window.addEventListener('hashchange',route);route();refreshNav();
  if(location.hash==='#mic-selftest'){const t=document.createElement('script');t.type='application/json';t.id='mic-selftest';t.textContent=JSON.stringify(selfTest());document.body.appendChild(t);}
  if(location.hash==='#mic-collect'){const t=document.createElement('script');t.type='application/json';t.id='mic-collect';t.textContent=JSON.stringify(MIC.collectSpeech());document.body.appendChild(t);}
  document.addEventListener('click',e=>{const b=e.target.closest('.spk');if(b)b.classList.remove('pulse');const rb=e.target.closest('.rvspk');if(rb)speak(rvSay(cfg.review.items[+rb.dataset.k]),rb);});
}
function fillVoiceSel(){const sel=$('#sVoice');if(!sel)return;const vs=zhVoices();
  sel.innerHTML=(vs.length?'':'<option value="">（這台裝置沒有中文語音）</option>')+vs.map(v=>`<option value="${esc(v.name)}">${esc(v.name.replace(/Microsoft |Online \(Natural\) - |Google /g,''))}</option>`).join('');
  if(voice)sel.value=voice.name;}
function setupWarm(r){const sec=document.createElement('section');sec.className='unit';sec.id='u0';sec.hidden=true;
  sec.innerHTML=`<header class="sthead"><span class="stno">暖身</span><h2>${r.title||'先複習'}</h2><p class="desc">開始闖關前，先把這幾個名詞想一想。點喇叭可以聽。</p></header>
  <div class="warm">${r.items.map((it,k)=>`<div class="wcard"><div class="wh"><b>${it.name}</b><button class="spk sm rvspk" data-k="${k}" aria-label="念給我聽">${icon('speaker')}</button></div><p>${it.text}</p>${it.ex?`<p class="ex">例如 ${it.ex}</p>`:''}</div>`).join('')}</div>
  <p class="go"><a class="btn green" href="#s1">開始第 1 站${icon('next')}</a></p>`;
  $('#units').appendChild(sec);}
function rvSay(it){return `${it.name}。${it.text}${it.ex?'。例如：'+it.ex:''}`;}
function unlocked(i){if(!S.seq||i<=1||i>L.units.length)return true;const r=REC[who]&&REC[who].units[i-1];return !!(r&&r.pass);}
function refreshNav(){$$('#nav a').forEach(a=>{const i=+a.dataset.u;a.classList.toggle('on',i===curTab);
  if(i<1||i>L.units.length)return;const r=REC[who]&&REC[who].units[i];
  a.classList.toggle('done',!!(r&&r.pass));a.classList.toggle('lock',!unlocked(i));
  a.querySelector('.no').innerHTML=r&&r.pass?icon('check'):!unlocked(i)?icon('lock'):String(i);});}
function route(){
  const h=location.hash;let i;const m=/^#s(\d+)/.exec(h);
  if(m)i=+m[1];else if(h==='#ws'&&NW>0)i=NW;else if(h==='#tc')i=NT;else i=L.review?0:1;
  if(i===0&&!L.review)i=1;if(i>L.units.length&&i!==NW&&i!==NT)i=1;
  if(!unlocked(i)){i=1;for(let k=1;k<=L.units.length;k++)if(unlocked(k))i=k;}
  curTab=i;stopSpeak();$$('.unit').forEach(s=>s.hidden=s.id!=='u'+i);refreshNav();
  const a=$(`#nav a[data-u="${i}"]`);if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest',inline:'nearest'});
  const sec=$('#u'+i);if(sec&&sec._show)sec._show();window.scrollTo(0,0);
}

function setupUnit(u){
  const i=u._i,sec=document.createElement('section');sec.className='unit';sec.id='u'+i;sec.hidden=true;sec.style.setProperty('--uc',u._c);
  const lo=u.learn.options,po=u.practice.options;
  sec.innerHTML=`
   <header class="sthead"><span class="stno">第 ${i} 站</span><h2>${u.title}</h2>${u.goal?`<p class="goal"><mark>目標</mark>${u.goal}</p>`:''}<p class="desc">${u.desc||''}</p></header>
   <div class="stages" role="tablist"><button class="stage on" data-m="learn"><span class="sn">1</span>看一看<small>老師講解</small></button><span class="arr">${icon('next')}</span><button class="stage" data-m="practice"><span class="sn">2</span>練一練<small>自己作答</small></button><span class="arr">${icon('next')}</span><span class="stage goal-st"><span class="sn">${icon('star')}</span>過關<small class="gs"></small></span></div>
   <div class="learn">
     <div class="lrow">
       <div class="board"><div class="btop">${lo?lo.map((o,k)=>`<button class="opt${k?'':' on'}" data-v="${o[0]}">${o[1]}</button>`).join(''):''}<button class="newex">${icon('dice')}換個例子</button></div><div class="lfig figwrap"></div></div>
       <div class="talk"><div class="bubble"><span class="who2">老師說</span><div class="stext"></div><button class="spk" title="念給我聽" aria-label="念給我聽">${icon('speaker')}</button></div>
         <div class="track"><span class="stepno"></span><span class="bar"><i></i></span></div>
         <div class="ctrl"><button class="btn ghost prev">${icon('prev')}上一步</button><button class="btn next">下一步${icon('next')}</button></div></div>
     </div>
   </div>
   <div class="practice" hidden>
     <div class="ptop"><div class="opts">${po?'<span class="lab">題型</span>'+po.map((o,k)=>`<button class="opt${k?'':' on'}" data-v="${o[0]}">${o[1]}</button>`).join(''):''}</div><div class="score"></div></div>
     <div class="qcard"><div class="qhead"><span class="qno"></span><span class="qtext"></span><button class="spk sm" title="念題目" aria-label="念題目">${icon('speaker')}</button></div>
       <div class="qfig figwrap"></div><div class="qtools"></div>
       <div class="qwork"><div class="zone"><span class="zl">作答區</span><div class="qans"></div></div>
         <div class="fb" aria-live="polite"></div></div>
       <div class="qbtns"><button class="btn green check">${icon('check')}檢查答案</button><button class="btn ghost hint">${icon('bulb')}給我提示</button><button class="btn ghost show" hidden>${icon('eye')}看看算法</button><button class="btn orange nextq">換下一題${icon('next')}</button></div></div>
     <div class="pass" hidden>${icon('star')}<span class="pt"></span><button class="btn green gonext">前往下一站${icon('next')}</button></div>
   </div>`;
  $('#units').appendChild(sec);UNITS.push(u);
  const q$=s=>$(s,sec);
  /* --- 看一看 --- */
  const LC=q$('.learn');let steps=[],si=0,lopt=lo?lo[0][0]:null,first=true;
  function makeEx(seeded){if(seeded)R.seed(i*1000+(lo?lo.findIndex(o=>o[0]===lopt):0)+7);u._ex=u.learn.make(lopt);R.free();steps=u.learn.steps(u._ex,lopt);si=0;show();}
  function show(){stopSpeak();const s=steps[si],fig=$('.lfig',LC);fig.innerHTML='';s.draw&&s.draw(fig);
    $('.stext',LC).innerHTML=s.text;$('.stepno',LC).textContent=`${si+1} / ${steps.length}`;
    $('.bar i',LC).style.width=((si+1)/steps.length*100)+'%';
    $('.prev',LC).disabled=si===0;$('.next',LC).innerHTML=si===steps.length-1?`從頭再看${icon('redo')}`:`下一步${icon('next')}`;$('.next',LC).classList.remove('glow');
    const b=$('.spk',LC);b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse');}
  $('.prev',LC).onclick=()=>{if(si>0){si--;show();}};
  $('.next',LC).onclick=()=>{si=si<steps.length-1?si+1:0;show();};
  $('.spk',LC).onclick=e=>speak(steps[si].text,e.currentTarget,()=>$('.next',LC).classList.add('glow'));
  $('.newex',LC).onclick=()=>makeEx(false);
  $$('.btop .opt',LC).forEach(b=>b.onclick=()=>{$$('.btop .opt',LC).forEach(x=>x.classList.toggle('on',x===b));lopt=b.dataset.v;makeEx(true);});
  u._speechTexts=()=>{const out=[];(lo||[[null]]).forEach(o=>{lopt=o[0];R.seed(i*1000+(lo?lo.findIndex(x=>x[0]===lopt):0)+7);const ex=u.learn.make(lopt);R.free();u.learn.steps(ex,lopt).forEach(s=>out.push(s.text));});lopt=lo?lo[0][0]:null;return out;};
  /* --- 練一練 --- */
  const P=q$('.practice');let q=null,tries=0,done=false,qn=0,popt=po?po[0][0]:null,started=false;
  const fb=$('.fb',P),showBtn=$('.show',P);
  function score(){const r=rget(i);const need=S.need,k=Math.min(r.streak,need);
    $('.score',P).innerHTML=`<span class="en">過關能量</span><span class="meter" title="連續一次答對 ${need} 題就過關">${Array.from({length:need},(_,j)=>`<i class="${j<k||r.pass?'on':''}"></i>`).join('')}</span><span class="cnt">已做 ${r.done} 題・一次對 ${r.first} 題</span>`;
    $('.gs',sec).textContent=r.pass?'已完成':`連對 ${need} 題`;$('.goal-st',sec).classList.toggle('done',!!r.pass);
    const pb=$('.pass',P);pb.hidden=!r.pass;if(r.pass){$('.pt',pb).textContent=`第 ${i} 站過關！`;$('.gonext',pb).hidden=i>=L.units.length;}}
  u._refresh=score;
  $('.gonext',P).onclick=()=>{location.hash='#s'+(i+1);};
  function newQ(){
    q=u.practice.gen(popt);tries=0;done=false;qn++;
    $('.qno',P).textContent=`Q${qn}`;$('.qtext',P).innerHTML=q.prompt;
    const fig=$('.qfig',P),tools=$('.qtools',P);fig.innerHTML='';tools.innerHTML='';fig.hidden=!q.draw;
    const qa=$('.qans',P);qa.className='qans';
    qa.innerHTML=(q.pre||'')+(q.ans?ansBox(q.ans):'')+(q.post||'');
    if(q.draw)q.draw(fig,tools,qa);
    $('.zone',P).hidden=!qa.innerHTML.trim();
    $$('.choice',qa).forEach(b=>b.onclick=()=>{$$('.choice',qa).forEach(x=>x.classList.toggle('on',x===b));});
    const order=(q.ans&&(q.ans.order||L.fillOrder)||['d','w','n']).map(k=>$(`input[data-k="${k}"]`,qa)).filter(Boolean);
    $$('input[data-k]',qa).forEach(x=>{if(!order.includes(x))order.push(x);});
    const upd=()=>{if(L.fillLock===false){order.forEach(x=>{x.disabled=false;x.classList.toggle('next',false);});const e=order.find(x=>x.value==='');if(e)e.classList.add('next');return;}
      let open=true,mark=false;order.forEach(x=>{x.disabled=!open;const g=open&&!mark&&x.value==='';x.classList.toggle('next',g);if(g)mark=true;if(x.value==='')open=false;});};
    order.forEach((x,k)=>{x.addEventListener('input',()=>{x.value=x.value.replace(/\D/g,'');upd();});
      x.addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();const nx=order.slice(k+1).find(y=>y.value==='');if(x.value!==''&&nx)nx.focus();else check();});});
    upd();say2(q.tip?['info',`${icon('hand')} 小叮嚀`,q.tip]:null);showBtn.hidden=true;score();
    const b=$('.qhead .spk',P);b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse');
    if(order[0]&&window.matchMedia('(pointer:fine)').matches)order[0].focus();
  }
  function say2(x){if(!x){fb.className='fb';fb.innerHTML='<span class="idle">寫好答案後，按「檢查答案」。</span>';return;}fb.className='fb '+x[0];fb.innerHTML=`<span class="ttl">${x[1]}</span><div>${x[2]||''}</div>`;}
  function finish(firstTry){if(done)return;done=true;const r=urec(i);r.done++;if(firstTry){r.first++;r.streak++;}else r.streak=0;
    if(r.streak>=S.need&&!r.pass){r.pass=true;chime(true);}saveRec();score();refreshNav();}
  function check(){
    const qa=$('.qans',P);const v=q.getVals?q.getVals():readBox(qa);
    if(v==null){say2(['info','還沒寫完',q.emptyMsg||'每一格都填好，再按「檢查答案」。']);return;}
    if(done&&tries>0&&q._ok)return;
    tries++;const res=q.check(v)||{};
    if(res.ok){q._ok=true;chime(true);finish(tries===1);q.reveal&&q.reveal();qa.classList.add('ok');
      say2(['good',`${R.pick(L.praise||['答對了！','很棒！','完全正確！','你做到了！'])}<span class="stars">${'★'.repeat(tries===1?3:tries===2?2:1)}</span>`,q.after||'']);}
    else{chime(false);if(res.tag){const r=urec(i);r.tags[res.tag]=(r.tags[res.tag]||0)+1;saveRec();}
      if(tries===1){const r=urec(i);r.streak=0;saveRec();score();}
      say2(['bad','再想一想',res.msg||'答案不對，再試一次。']);if(tries>=2)showBtn.hidden=false;}
  }
  $('.check',P).onclick=check;$('.nextq',P).onclick=()=>{if(!done&&tries>0)finish(false);newQ();};
  $('.hint',P).onclick=()=>say2(['info',`${icon('bulb')} 提示`,q.hint||'回到「看一看」再看一次步驟。']);
  showBtn.onclick=()=>{finish(false);q.reveal&&q.reveal();say2(['info',`${icon('eye')} 算法`,q.solution||'']);};
  $('.qhead .spk',P).onclick=e=>speak($('.qtext',P).innerHTML+(q.say?'。'+q.say:''),e.currentTarget);
  $$('.opts .opt',P).forEach(b=>b.onclick=()=>{$$('.opts .opt',P).forEach(x=>x.classList.toggle('on',x===b));popt=b.dataset.v;newQ();});
  $$('.stage[data-m]',sec).forEach(b=>b.onclick=()=>{$$('.stage[data-m]',sec).forEach(x=>x.classList.toggle('on',x===b));stopSpeak();
    LC.hidden=b.dataset.m!=='learn';P.hidden=b.dataset.m!=='practice';if(!P.hidden&&!started){started=true;newQ();}});
  sec._show=()=>{if(first){first=false;makeEx(true);}score();};
}

/* ---------- 學習單 ---------- */
function setupWorksheet(cfg,n){
  const W=cfg.worksheet||{},sec=document.createElement('section');sec.className='unit';sec.id='u'+n;sec.hidden=true;
  const list=cfg.units.map((u,k)=>({u,k,w:u.worksheet})).filter(x=>x.w);
  sec.innerHTML=`<header class="sthead"><span class="stno">工坊</span><h2>學習單工坊</h2><p class="desc">勾選題型和題數，按「重新出題」換一份；滿意後列印、存成 PDF，或下載可以編輯的 Word 檔。</p></header>
   <div class="card"><div class="wsform">${list.map(x=>`<label class="wsrow"><input type="checkbox" data-k="${x.k}" checked><span class="l">${F.circ(x.k)} ${x.w.label||x.u.nav[0]}</span><select data-k="${x.k}">${(x.w.counts||[0,2,4,6]).map(c=>`<option${c===(x.w.def??4)?' selected':''}>${c}</option>`).join('')}</select>${x.w.unitWord||'題'}</label>`).join('')}</div>
   <div class="wsopts">${(W.options||[]).map(o=>`<label><input type="checkbox" data-o="${o.id}"${o.def!==false?' checked':''}> ${o.label}</label>`).join('')}
     <label><input type="checkbox" id="wsKey" checked> 附解答頁</label><label><input type="checkbox" id="wsName" checked> 姓名欄</label>
     <label>標題 <input type="text" id="wsTitle" value="${esc(W.title||cfg.title.replace(/互動教室/,'學習單'))}"></label></div>
   <div class="wsbtns"><button class="btn" id="wsNew">${icon('dice')}重新出題</button><button class="btn green" id="wsPrint">${icon('print')}列印／存成 PDF</button><button class="btn orange" id="wsDoc">${icon('doc')}下載 Word</button></div>
   <p class="wsnote">存成 PDF：在列印視窗的「目的地」選「另存為 PDF」，紙張 A4、邊界「無」。</p></div>
   <div class="wspages" id="wsPages"></div>`;
  $('#units').appendChild(sec);
  let data=null;
  const opts=()=>{const o={};$$('[data-o]',sec).forEach(c=>o[c.dataset.o]=c.checked);return o;};
  function gen(){const o=opts();data=[];list.forEach(x=>{if(!$(`input[data-k="${x.k}"]`,sec).checked)return;const c=+$(`select[data-k="${x.k}"]`,sec).value;if(!c)return;
      const items=[];for(let t=0;t<c;t++)items.push(x.w.gen(o,t,c));data.push({x,items:items.filter(Boolean)});});render();}
  function render(){
    const host=$('#wsPages',sec);host.innerHTML='';const title=$('#wsTitle',sec).value,nm=$('#wsName',sec).checked;
    const pages=[];paginate(host,pages,title,nm,false);if($('#wsKey',sec).checked)paginate(host,pages,title,false,true);
  }
  function paginate(host,pages,title,nm,A){
    let page=null,body=null,pno=0;
    const newPage=()=>{page=document.createElement('div');page.className='ws-page';pno++;host.appendChild(page);body=page;
      page.insertAdjacentHTML('beforeend',`<div class="pf">${A?'解答 ':''}第 ${pno} 頁</div>`);};
    const limit=()=>page.clientHeight-parseFloat(getComputedStyle(page).paddingBottom)-28;
    const add=html=>{const t=document.createElement('div');t.innerHTML=html;const e=t.firstElementChild;body.insertBefore(e,page.querySelector('.pf'));
      if(e.offsetTop+e.offsetHeight>limit()&&body.children.length>2){e.remove();newPage();body.insertBefore(e,page.querySelector('.pf'));}return e;};
    newPage();add(`<div class="ws-title"><h2>${esc(title)}</h2>${A?'<span class="key">解答</span>':nm?'<span class="nm">姓名：<span></span></span>':''}</div>`);
    data.forEach((s,k)=>{const w=s.x.w,cols=w.cols||2;
      const head=`<div class="ws-sec">${cnum(k+1)}、${w.head||w.label}</div>`;let first=true;
      for(let r=0;r<s.items.length;r+=cols){const row=s.items.slice(r,r+cols);
        const html=`<div class="ws-row" style="grid-template-columns:repeat(${cols},1fr)">${row.map((it,j)=>`<div class="ws-it"><span class="n">${F.circ(r+j)}</span><div class="c">${it(A)}</div></div>`).join('')}</div>`;
        if(first){const t=document.createElement('div');t.innerHTML=head+html;const wrap=`<div>${t.innerHTML}</div>`;add(wrap);first=false;}else add(html);}
    });
  }
  sec._show=()=>{if(!data)gen();};
  $('#wsNew',sec).onclick=gen;$$('input,select',sec).forEach(e=>{if(e.id!=='wsTitle')e.addEventListener('change',()=>{if(e.dataset.o||e.dataset.k)gen();else render();});});
  $('#wsTitle',sec).addEventListener('input',()=>$$('.ws-title h2',sec).forEach(h=>h.textContent=$('#wsTitle',sec).value));
  $('#wsPrint',sec).onclick=()=>{const pr=document.createElement('div');pr.className='print-root';$$('.ws-page',sec).forEach(p=>pr.appendChild(p.cloneNode(true)));document.body.appendChild(pr);document.body.classList.add('printing');
    const done=()=>{pr.remove();document.body.classList.remove('printing');window.removeEventListener('afterprint',done);};window.addEventListener('afterprint',done);setTimeout(()=>{window.print();setTimeout(done,1500);},50);};
  $('#wsDoc',sec).onclick=async e=>{const b=e.currentTarget;b.disabled=true;const old=b.innerHTML;b.innerHTML='製作中…';
    try{const blob=await toDocx($$('.ws-page',sec),$('#wsTitle',sec).value);const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=($('#wsTitle',sec).value||'學習單')+'.docx';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);}
    catch(err){alert('Word 檔製作失敗：'+err.message);}b.disabled=false;b.innerHTML=old;};
}

/* ---------- Word（.docx）匯出：不需網路 ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0;}
function zip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  files.forEach(f=>{const name=enc.encode(f.name),data=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(data);
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);
    parts.push(new Uint8Array(h.buffer),name,data);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,off,true);
    cen.push(new Uint8Array(c.buffer),name);off+=30+name.length+data.length;});
  const cs=cen.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});}
function svgPng(s){return new Promise((res,rej)=>{const r=s.getBoundingClientRect(),w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));
  const c=s.cloneNode(true);c.setAttribute('xmlns',SVGNS);c.setAttribute('width',w);c.setAttribute('height',h);
  // 內嵌樣式
  const st=document.createElementNS(SVGNS,'style');st.textContent=`.pc{stroke:#5a4f44;stroke-width:1.5}.pc.off{fill:#fff}.pc.on{fill:${getComputedStyle(s).getPropertyValue('--pc')||'#9cc6e8'}}.outl{fill:none;stroke:#e98a0c;stroke-width:3;stroke-dasharray:7 5}.lbl{font:700 13px sans-serif;fill:#2b2724;text-anchor:middle;dominant-baseline:central}.nl-tick{stroke:#2b2724;stroke-width:1.4}.nl-txt{font:700 15px sans-serif;fill:#2b2724;text-anchor:middle}.nl-seg{fill:none}`;c.insertBefore(st,c.firstChild);
  const img=new Image(),url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(c));
  img.onload=()=>{const cv=document.createElement('canvas');cv.width=w*2;cv.height=h*2;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(img,0,0,cv.width,cv.height);
    cv.toBlob(b=>b.arrayBuffer().then(a=>res({data:new Uint8Array(a),w,h})),'image/png');};img.onerror=()=>rej(new Error('圖形轉換失敗'));img.src=url;});}
const xe=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/[︀-️]|\uDB40[\uDD00-\uDDEF]/g,'');
async function toDocx(pages,title){
  const imgs=[];const FONT='<w:rFonts w:ascii="Microsoft JhengHei" w:hAnsi="Microsoft JhengHei" w:eastAsia="微軟正黑體"/>';
  const run=(t,o={})=>t?`<w:r><w:rPr>${FONT}${o.b?'<w:b/>':''}${o.color?`<w:color w:val="${o.color}"/>`:''}${o.box?'<w:bdr w:val="single" w:sz="8" w:space="0" w:color="333333"/>':''}${o.u?'<w:u w:val="single"/>':''}<w:sz w:val="${o.sz||26}"/></w:rPr><w:t xml:space="preserve">${xe(t)}</w:t></w:r>`:'';
  const mr=(t,o={})=>`<m:r><w:rPr>${FONT}${o.color?`<w:color w:val="${o.color}"/>`:''}<w:sz w:val="26"/></w:rPr><m:t xml:space="preserve">${xe(t)}</m:t></m:r>`;
  const mcell=e=>{const bx=e.querySelector('.bx');if(bx){const f=bx.classList.contains('f'),v=bx.textContent.trim();return `<m:borderBox><m:e>${mr(f?v:'  ',{color:f?'C0392B':null})}</m:e></m:borderBox>`;}return mr(e.textContent.trim());};
  const math=e=>{const w=e.querySelector(':scope>.mw,:scope>.bx'),fn=e.querySelector('.fn'),fd=e.querySelector('.fd');let o='<m:oMath>';
    if(w)o+=w.classList.contains('bx')?mcell({querySelector:()=>w}):mr(w.textContent.trim());o+=`<m:f><m:num>${mcell(fn)}</m:num><m:den>${mcell(fd)}</m:den></m:f></m:oMath>`;return o;};
  let rid=10;
  async function inline(node,out){
    for(const c of node.childNodes){
      if(c.nodeType===3){const t=c.nodeValue.replace(/\s+/g,' ');if(t.trim()||t===' ')out.push(run(t));continue;}
      if(c.nodeType!==1)continue;
      if(c.matches('.mf')){out.push(math(c));continue;}
      if(c.matches('svg')){const p=await svgPng(c);imgs.push(p);const id='rId'+(rid++),n=imgs.length;p.id=id;p.n=n;
        let cx=p.w*9525,cy=p.h*9525;const max=6.3*914400*(c.closest('.ws-row')&&c.closest('.ws-row').children.length>1?.48:1);if(cx>max){cy=cy*max/cx;cx=max;}
        out.push(`<w:r><w:drawing><wp:inline><wp:extent cx="${Math.round(cx)}" cy="${Math.round(cy)}"/><wp:docPr id="${n}" name="pic${n}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="pic${n}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${Math.round(cx)}" cy="${Math.round(cy)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`);continue;}
      if(c.matches('.bx')){const f=c.classList.contains('f');out.push(run(f?` ${c.textContent.trim()} `:'　　',{box:true,b:true,color:f?'C0392B':null}));continue;}
      if(c.matches('.ln')){const f=c.classList.contains('f');out.push(run(f?` ${c.textContent.trim()} `:'　　　',{u:true,b:true,color:f?'C0392B':null}));continue;}
      if(c.matches('br')){out.push('<w:r><w:br/></w:r>');continue;}
      if(c.matches('b,strong')){out.push(run(c.textContent,{b:true}));continue;}
      if(c.matches('div,p')&&out.length){out.push('<w:r><w:br/></w:r>');}
      await inline(c,out);
    }
  }
  const P=(inner,o={})=>`<w:p><w:pPr>${o.shd?'<w:shd w:val="clear" w:color="auto" w:fill="F1ECE3"/>':''}${o.br?'<w:pageBreakBefore/>':''}<w:spacing w:before="${o.before||60}" w:after="60"/>${o.center?'<w:jc w:val="center"/>':''}</w:pPr>${inner}</w:p>`;
  let body='';let firstPage=true;
  for(const pg of pages){
    for(const blk of pg.querySelectorAll(':scope>div:not(.pf)')){
      const items=blk.matches('.ws-title')?[blk]:[...blk.querySelectorAll('.ws-title,.ws-sec,.ws-row')].length?[...blk.querySelectorAll(':scope>.ws-sec,:scope>.ws-row')]:[blk];
      for(const it of (blk.matches('.ws-row,.ws-sec,.ws-title')?[blk]:items)){
        if(it.matches('.ws-title')){const isKey=!!it.querySelector('.key');body+=P(run(it.querySelector('h2').textContent,{b:true,sz:36})+(isKey?run('　解答',{b:true,color:'C0392B',sz:30}):it.querySelector('.nm')?run('　　姓名：＿＿＿＿＿＿',{sz:26}):''),{br:isKey&&!firstPage});firstPage=false;continue;}
        if(it.matches('.ws-sec')){body+=P(run(it.textContent,{b:true,sz:28}),{shd:true,before:160});continue;}
        if(it.matches('.ws-row')){const cells=[...it.children];const cw=Math.floor(10466/cells.length);let row='';
          for(const c of cells){const out=[];out.push(run(c.querySelector('.n').textContent+' ',{b:true}));await inline(c.querySelector('.c'),out);row+=`<w:tc><w:tcPr><w:tcW w:w="${cw}" w:type="dxa"/></w:tcPr>${P(out.join(''))}</w:tc>`;}
          body+=`<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders><w:top w:val="single" w:sz="4" w:color="D9D2C6"/><w:bottom w:val="single" w:sz="4" w:color="D9D2C6"/><w:insideV w:val="single" w:sz="4" w:color="D9D2C6"/><w:left w:val="single" w:sz="4" w:color="D9D2C6"/><w:right w:val="single" w:sz="4" w:color="D9D2C6"/></w:tblBorders><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${cells.map(()=>`<w:gridCol w:w="${cw}"/>`).join('')}</w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>${row}</w:tr></w:tbl>`+P('',{before:0});}
      }
    }
  }
  const NSD='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
  const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NSD}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="850" w:right="850" w:bottom="850" w:left="850" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const rels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${imgs.map(p=>`<Relationship Id="${p.id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image${p.n}.png"/>`).join('')}</Relationships>`;
  const files=[
    {name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'},
    {name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'},
    {name:'word/document.xml',data:doc},{name:'word/_rels/document.xml.rels',data:rels},
    ...imgs.map(p=>({name:`word/media/image${p.n}.png`,data:p.data}))];
  return zip(files);
}
MIC.toDocx=toDocx;

/* ---------- 老師專區 ---------- */
function setupTeacher(cfg,n){
  const sec=document.createElement('section');sec.className='unit';sec.id='u'+n;sec.hidden=true;$('#units').appendChild(sec);
  const tagName=(u,t)=>(u.tags&&u.tags[t])||t;
  function draw(){
    const names=Object.keys(REC).filter(k=>Object.values(REC[k].units||{}).some(r=>r.done)).sort();
    sec.innerHTML=`<header class="sthead"><span class="stno">後台</span><h2>教師後台</h2><p class="desc">學習紀錄存在這台裝置的瀏覽器裡，不會上傳。學生開始前，請先輸入名字。</p></header>
     <div class="card"><h3 style="margin:.2em 0">學習設定</h3><div class="setgrid">
       <label><input type="checkbox" id="tSeq"${S.seq?' checked':''}> 依序解鎖（前一課過關才能進下一課）</label>
       <label>過關標準：連續一次答對 <select id="tNeed">${[2,3,4,5].map(k=>`<option${k===S.need?' selected':''}>${k}</option>`).join('')}</select> 題</label></div></div>
     <div class="card" style="margin-top:12px;overflow-x:auto"><h3 style="margin:.2em 0">學習紀錄</h3>
     ${names.length?`<table class="tbl"><tr><th>學生</th>${cfg.units.map((u,k)=>`<th>第 ${k+1} 站<br>${u.nav[0]}</th>`).join('')}</tr>
       ${names.map(nm=>`<tr><td class="l"><b>${esc(nm||'（未填名字）')}</b></td>${cfg.units.map((u,k)=>{const r=REC[nm].units[k+1];if(!r||!r.done)return '<td>—</td>';
         const tg=Object.entries(r.tags||{}).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([t,c])=>`<span class="tag">${esc(tagName(u,t))} ×${c}</span>`).join('');
         return `<td>${r.pass?'<b style="color:var(--green)">過關</b><br>':''}做 ${r.done} 題<br>一次對 ${Math.round(r.first/r.done*100)}%${tg?'<br>'+tg:''}</td>`;}).join('')}</tr>`).join('')}</table>`:'<p>還沒有紀錄。</p>'}
     <div class="wsbtns" style="margin-top:10px"><button class="btn" id="tCsv">${icon('down')}下載紀錄（CSV）</button><button class="btn ghost" id="tClr">清除全部紀錄</button></div></div>`;
    $('#tSeq',sec).onchange=e=>{S.seq=e.target.checked;saveSet();refreshNav();};
    $('#tNeed',sec).onchange=e=>{S.need=+e.target.value;saveSet();UNITS.forEach(u=>u._refresh&&u._refresh());};
    $('#tClr',sec).onclick=()=>{if(confirm('確定清除這台裝置上的全部學習紀錄？')){REC={};saveRec();Store.set('rec',{});draw();refreshNav();}};
    $('#tCsv',sec).onclick=()=>{const rows=[['學生','單元','做完題數','一次答對','一次答對率','過關','常見錯誤']];
      names.forEach(nm=>cfg.units.forEach((u,k)=>{const r=REC[nm].units[k+1];if(!r||!r.done)return;rows.push([nm||'（未填名字）',u.nav[0],r.done,r.first,Math.round(r.first/r.done*100)+'%',r.pass?'是':'否',Object.entries(r.tags||{}).map(([t,c])=>tagName(u,t)+'×'+c).join('；')]);}));
      const csv='﻿'+rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\r\n');
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=cfg.title+'_學習紀錄.csv';a.click();};
  }
  sec._show=draw;
}

/* 自我檢查：每種題型隨機出 30 題，確認不會出錯、標準答案判斷為正確 */
function selfTest(){
  const errs=[],tmp=document.createElement('div');tmp.style.cssText='position:absolute;left:-9999px';document.body.appendChild(tmp);let n=0,noAns=0;
  const per={},tryit=(lbl,fn)=>{try{fn();}catch(e){per[lbl]=(per[lbl]||0)+1;if(per[lbl]<=2)errs.push(lbl+'：'+e.message);}};
  L.units.forEach((u,k)=>{const nm=`第 ${k+1} 課「${u.nav[0]}」`;
    (u.learn.options||[[null]]).forEach(o=>{for(let t=0;t<10;t++)tryit(nm+' 講解 '+(o[0]||''),()=>{const ex=u.learn.make(o[0]);const st=u.learn.steps(ex,o[0]);if(!st.length)throw new Error('沒有步驟');st.forEach(s=>{if(!s.text)throw new Error('步驟沒有文字');tmp.innerHTML='';s.draw&&s.draw(tmp);});});});
    (u.practice.options||[[null]]).forEach(o=>{for(let t=0;t<30;t++)tryit(nm+' 練習 '+(o[0]||''),()=>{const q=u.practice.gen(o[0]);n++;if(!q.prompt)throw new Error('沒有題目文字');
      tmp.innerHTML='<div class="f"></div><div class="t"></div><div class="a"></div>';if(q.ans)tmp.querySelector('.a').innerHTML=ansBox(q.ans);q.draw&&q.draw(tmp.querySelector('.f'),tmp.querySelector('.t'),tmp.querySelector('.a'));
      if(!q.check)throw new Error('沒有 check');if(q.answer==null){noAns++;return;}const r=q.check(q.answer);if(!r||!r.ok)throw new Error(`標準答案被判錯：${q.prompt.replace(/<[^>]+>/g,'')} → ${JSON.stringify(q.answer)}`);});});
    if(u.worksheet){const o={};(L.worksheet&&L.worksheet.options||[]).forEach(x=>o[x.id]=true);for(let t=0;t<12;t++)tryit(nm+' 學習單',()=>{const it=u.worksheet.gen(o,t,12);if(it){it(false);it(true);}});}
  });
  tmp.remove();return{ok:!errs.length,questions:n,noAnswer:noAns,errors:[...new Set(errs)].slice(0,30)};
}
MIC.selfTest=selfTest;

/* 給 build.py 收集要預錄的語音 */
MIC.collectSpeech=function(){const out=[];if(L.review)L.review.items.forEach(it=>out.push(rvSay(it)));UNITS.forEach(u=>out.push(...u._speechTexts()));return [...new Set(out.map(toSpeech))].filter(Boolean);};
})();
