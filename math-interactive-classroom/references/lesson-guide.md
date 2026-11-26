# lesson.js 寫法

lesson.js 只有一件事：呼叫 `MIC.lesson({...})`。引擎提供三個工具：

```js
const {F,FIG,R}=MIC, fr=F.frac;
```

## 1. 整體設定

```js
MIC.lesson({
  title:'假分數與帶分數 互動教室',   // 頁面標題（也會用在學習單預設標題）
  id:'fraction-improper-mixed',      // 英文代號，用來分開不同教室的學習紀錄
  pron:{'數一數':'暑一暑'},          // 語音代念（只影響聲音，畫面顯示原字）
  praise:['答對了！','很棒！'],       // 可省略
  fillOrder:['d','w','n'],           // 分數作答框的填寫順序（預設 分母→整數→分子）；fillLock:false 可關閉「前一格填好才開下一格」
  review:{title:'暖身：…',items:[{name:'真分數',text:'分子比分母小。',ex:fr(2,5)}]},  // 暖身站（可省略）
  units:[ ...每一課... ],
  worksheet:{title:'… 學習單',options:[{id:'i2m',label:'數字轉換包含假分數換帶分數',def:true}]}
  // worksheet:false 可以不要學習單工坊
});
```

## 2. 每一站

```js
{
  nav:['單位分數','幾個幾分之一'],    // 學習地圖上的大字、小字
  title:'單位分數：幾個幾分之一合起來',
  goal:'能說出幾個單位分數合起來是多少',
  desc:'一兩句說明這課在做什麼。',
  tags:{den:'分母錯（沒看平分份數）', ...},  // 錯誤標籤 → 教師後台顯示的中文
  learn:{...}, practice:{...}, worksheet:{...}
}
```

### learn（看一看）
```js
learn:{
  options:[['cup','杯子'],['box','盒子']],   // 例子種類，可省略
  make:opt=>({d:R.pick([3,4,5]),w:R.int(1,3)}),   // 產生一個例子的數字（一定用 R）
  steps:(ex,opt)=>[                          // 4～6 步
    {text:`把 1 條平分成 <b class="hd">${ex.d}</b> 格…`, draw:fig=>FIG.parts(fig,{d:ex.d,count:1,N:1,label:'each'})},
    ...
  ]
}
```
- 第一次打開（和切換例子種類時）會用固定種子產生例子，所以預設例子每次都一樣，可以預錄語音；按「換一個例子」才真正隨機。
- 文字可用：`<b class="hd">`（藍，分母）、`<b class="hn">`（紅，分子）、`<b class="hw">`（綠，整數）、`<b class="tm">帶分數</b>`、`<b class="ti">假分數</b>`、`<div class="sum">…</div>`（大字結論）。

### practice（練一練）
```js
practice:{
  options:[['all','全部'],['mixed','用帶分數'],['imp','用假分數']],
  gen(opt){ ...; return {
    prompt:'一共有多少杯？用 <b class="tm">帶分數</b> 表示。',
    draw:(fig,tools,ansArea)=>{...},       // 可省略；tools 是圖下方的工具列
    ans:{type:'mixed',unit:'杯'},          // 'frac' | 'mixed' | 'num' | 'choice'；frac 可給 d:固定分母；choice 給 choices:[...]
    answer:{w:2,n:1,d:4},                  // 標準答案（自我檢查用，一定要給）
    check:v=>v.w===2&&v.n===1&&v.d===4?{ok:true}:{msg:'整數不對。裝滿的有幾杯？',tag:'whole'},
    hint:'① 看平分成幾格 → 分母 …',
    solution:`${fr(1,4,2)} 杯`,
    tip:'（選填）出題時就顯示的小叮嚀',
    after:'（選填）答對後補充的一句話',
    say:'（選填）念題目時額外念的文字'
  };}
}
```
- `check(v)` 收到的 v：frac → `{n,d}`；mixed → `{w,n,d}`；num → `{x}`；choice → `{c}`（選項索引）。
- **自訂互動題**（塗色、點數線、拖曳）：不給 `ans`，改給 `getVals:()=>({...})`（還沒操作就回傳 null）、`emptyMsg`，以及對應的 `answer`。
- 迷思回饋：先判斷最常見的錯（分母錯、只數最後一個、把整體當 1 份、數刻度線……），每個回傳不同的 `msg` 和 `tag`。最後一個 else 才是一般提示。
- 過關：連續一次答對 S.need 題（預設 3，老師可調）。

### worksheet（學習單題型）
```js
worksheet:{
  label:'單位分數（幾個幾分之一）',   // 學習單設定頁的名稱
  head:'單位分數：數一數，填填看。',   // 學習單上的大題標題（自動加一、二、三）
  counts:[0,2,4,6], def:4, unitWord:'題', cols:2,
  gen(opts,t,total){                   // t 是第幾題（從 0 起），可用來輪流換題型
    const d=R.pick([3,4,5]),N=R.int(2,6);
    return A=>`<div>${N} 個 ${fr(1,d)} 合起來是 ${F.bfrac(N,d,undefined,A)}</div>`;  // A=true 是解答版
  }
}
```
- 空格：`F.b(值,A)`（方格）、`F.line(值,A)`（底線）、`F.bfrac(分子,分母,整數,A)`（分數格；整數給 `undefined` 就不出整數格；已知的格子寫成 `{v:8,given:true}`）。
- 圖：`FIG.html(fig=>FIG.parts(fig,{...}))` 把圖形變成字串放進題目。
- 用 `<div>` 分行（不要用 `<br>`），Word 匯出才會正確換行。

## 3. 圖形工具 FIG

| 函式 | 用途 | 主要參數 |
|---|---|---|
| `FIG.parts(fig,o)` | 一組整體，各平分 d 份，塗 N 份 | `kind:'bar'/'circle'/'cup'/'box'/'rect'`、`d`、`N`、`count`（幾個整體）、`color`、`outline:[索引]`（虛線框）、`label:'each'/'first'/'cum'`、`interactive:'count'/'shade'`、`onCount`、`onShade`；回傳 `{count(),reset(),state()}` |
| `FIG.numberLine(fig,o)` | 數線 | `start`、`len`（幾個 1）、`d`（每個 1 分幾小格）、`arrows:[小格位置]`、`hl:{from,to}`、`fracLabels`、`blanks:[{p,label}]`、`click:'count'/'place'`、`onPick`；place 模式回傳 `{value()}` |
| `FIG.dots(fig,o)` | 點陣列（乘法、除法） | `rows`、`cols`、`color(i,j)` |
| `FIG.svg(w,h)`、`FIG.el(tag,attrs,parent)`、`FIG.txt(parent,x,y,s)` | 自己畫 SVG | 其他單元（時間、長度、角度、面積、錢幣…）用這些自己畫 |

自己畫圖的規則：線條 `#5a4f44`、塗色用 `FIG.PAL` 的顏色、字用 `class="lbl"`；可點的元素加 `class="pc click"`；不要放表情符號。

## 4. 亂數 R
`R.int(a,b)`、`R.pick(陣列)`、`R.shuffle(陣列)`、`R.chance(機率)`。題目要避開太難或沒意義的數（例如帶分數的分子不能是 0、答案不要超過 3 位數）。

## 5. 設計檢核
- 每課講解：第 1 步說「看什麼」，中間每步一個動作，最後一步給結論（`sum`）和算法口訣。
- 每種練習至少 3 種迷思回饋＋tag；提示是步驟，不是答案；解答要有算式。
- 至少一個「動手做」題型。
- 學習單：每課一種大題，題型和練習一致；附解答。
- 文字對象是國小學生：句子短、用「平分」「一共」「合起來」等課本用語；數學名詞第一次出現時加粗。
