# 數學互動教室（math-interactive-classroom）

> **給 AI 助理**：使用者貼上本網址並要求「安裝 skill」或「啟用」時，請先讀取
> https://raw.githubusercontent.com/sesns365/math-interactive-classroom/main/AI-INSTALL.md
> 並依其中步驟在本次對話啟用本 skill。

輸入一個國小數學單元主題，就產生一整套**闖關式互動教室**：左側學習地圖有「暖身」和 4～6 站，每站分「看一看、練一練、過關」三階段；另有**學習單工坊**（列印 PDF、下載 Word）和**教師後台**看學習紀錄。整份是單一 HTML 檔，離線也能用，電腦、平板、手機都能開。

**線上試用**：https://sesns365.github.io/math-interactive-classroom/ （範例單元：假分數與帶分數，六站：剪緞帶、湊披薩、拆巧克力、算式換一換、數線、比大小）

| 看一看 | 練一練 | 學習單工坊 |
|---|---|---|
| ![看一看](docs/learn.png) | ![練一練](docs/practice.png) | ![學習單工坊](docs/worksheet.png) |

## 每一站有什麼

- **看一看**：左邊是圖，右邊是「老師說」對話框，一步一步講，圖跟著變；可以換例子；每一步都能按喇叭聽。
- **練一練**：題目隨機產生，可以篩選題型；分數作答框會提示先填哪一格。
  - 答錯時依**常見迷思**給回饋（例如「只數了最後一杯」「1 杯不是 1 格」「數線要數小格不是數刻度線」），不只說「錯了」。
  - 先給提示，錯 2 次才能看解答；一次答對 3 顆星。
  - 有「動手做」題：自己塗色做出分數、點一點數格子、在數線上標位置。
  - 連續一次答對 3 題，過關能量集滿就**過關**，學習地圖上打勾。
- **學習單工坊**：勾選題型與題數、重新出題、附解答頁；按「列印／存成 PDF」得到清楚的向量 PDF，或下載可以編輯的 **Word**（分數是 Word 方程式）。
- **教師後台**：每位學生每課做了幾題、一次答對率、是否過關、最常犯的錯誤類型；可下載 CSV；可設定「依序解鎖」和過關標準。紀錄只存在該台裝置的瀏覽器，不會上傳。

## 給學生的支持

- **注音開關**：內嵌注音字體，破音字依詞語自動選讀音（例如「數一數」）。
- **語音**：可預錄微軟曉臻語音；沒預錄的部分用瀏覽器朗讀，自動優先選曉臻（用 Microsoft Edge 開啟）。可調語速。
- 大字模式、音效開關、手機版面。

## 三個平台怎麼用

| 平台 | 做法 | 產出 |
|---|---|---|
| Claude Code（自己的電腦） | 把 `math-interactive-classroom` 資料夾放到 `~/.claude/skills/` | 單一 HTML，可加注音、預錄語音，並自動檢查每種題型 |
| Claude 網頁版 | 下載本 repo 的 zip，把 `math-interactive-classroom` 資料夾壓成 zip，到 設定 → 功能 → 技能 上傳 | 單一 HTML（注音、預錄語音需要網路，網頁版通常會略過） |
| ChatGPT／Gemini | 建立 GPT 或 Gem，把 [`gpt-gemini/instructions.md`](gpt-gemini/instructions.md) 全文貼到指示 | 一個 HTML，連線使用本 repo 的線上引擎（開啟時要能上網） |

也可以在任何 AI 對話貼上本頁網址並說「安裝 skill」，就能在該次對話直接使用。

## 用法

```
數學互動教室：四年級 假分數與帶分數
數學互動教室：三年級 公分和公尺，學生識字弱，要注音
數學互動教室：五年級 因數與倍數，要預錄語音
```

## Claude Code 指令

```bash
pip install fonttools brotli edge-tts   # 注音與語音才需要
python math-interactive-classroom/scripts/build.py lesson.js -o 互動教室.html --zhuyin --audio
```

- `--zhuyin`：注音開關（預設字嗨注音標楷；`--zhuyin huninn` 粉圓、`--zhuyin iansui` 芫荽）。第一次會下載字型。
- `--audio`：預錄講解語音（曉臻；`--audio 曉雨`、`--audio 雲哲`）。
- `--online`：不內嵌引擎，改連線上引擎（檔案最小）。
- build 時會用 Chrome／Edge 自動跑**自我檢查**：每種題型隨機出 30 題，確認標準答案都判對。

## 檔案

```
math-interactive-classroom/   ← skill 本體
  SKILL.md                    流程
  assets/mic.js、mic.css       共用引擎
  assets/template.html
  references/lesson-guide.md  課程資料寫法
  references/example-fraction.js  範例：假分數與帶分數
  scripts/build.py            組合、注音、語音、自我檢查
  data/                       破音字詞庫
engine/                       線上引擎（GitHub Pages）
gpt-gemini/instructions.md    ChatGPT／Gemini 指令
index.html                    線上試用（範例單元）
```

## 授權與致謝

- MIT License，由特工365 整理。
- 最初的發想來自一份網路上分享的分數互動網頁；本 skill 的介面、流程、程式與範例內容全部是重新設計、重新撰寫的。
- 破音字詞庫來自 [bpmfvs](https://github.com/buttaiwan/bpmfvs)（Apache 2.0）；注音字型為 SIL OFL。
