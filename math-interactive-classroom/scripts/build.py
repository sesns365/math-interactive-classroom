#!/usr/bin/env python3
"""數學互動教室：把 lesson.js 和共用引擎合成單一 HTML（離線可用）。

用法：
  python build.py lesson.js -o 輸出.html                 # 基本（瀏覽器語音、無注音）
  python build.py lesson.js -o 輸出.html --zhuyin        # 加「注音」開關（內嵌字嗨注音標楷，只抽用到的字）
  python build.py lesson.js -o 輸出.html --audio         # 講解預錄 edge-tts 曉臻語音
  python build.py lesson.js -o 輸出.html --online        # 不內嵌引擎，改連 GitHub Pages（檔案最小）

選項可以一起用。--zhuyin 第一次會下載字型（約 17 MB，之後用快取）；--audio 需要 pip install edge-tts 與網路。
"""
import argparse, base64, hashlib, json, os, re, shutil, ssl, subprocess, sys, tempfile, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
ASSETS = os.path.join(ROOT, "assets")
DATA = os.path.join(ROOT, "data")
ONLINE_BASE = "https://sesns365.github.io/math-interactive-classroom/engine/"
FONTS = {
    "zihi": ("字嗨注音標楷", "bpmfzihikaistd/BpmfZihiKaiStd-Regular.ttf"),
    "huninn": ("粉圓注音", "bpmfhuninn/BpmfHuninn-Regular.ttf"),
    "iansui": ("芫荽注音", "bpmfiansui/BpmfIansui-Regular.ttf"),
}
FONT_URL = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
VOICES = {"曉臻": "zh-TW-HsiaoChenNeural", "曉雨": "zh-TW-HsiaoYuNeural", "雲哲": "zh-TW-YunJheNeural"}


def say(*a):
    print(*a)
    sys.stdout.flush()


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def ssl_ctx():
    ca = os.environ.get("SSL_CERT_FILE") or os.environ.get("REQUESTS_CA_BUNDLE")
    if ca and os.path.exists(ca):
        return ssl.create_default_context(cafile=ca)
    try:
        import certifi
        return ssl.create_default_context(cafile=certifi.where())
    except Exception:
        return ssl.create_default_context()


# ───────── 注音字型 ─────────
def font_file(key, given=None):
    if given:
        return given
    name, rel = FONTS[key]
    d = os.environ.get("ZHUYIN_FONT_DIR") or os.path.join(os.path.expanduser("~"), ".cache", "zhuyin-font-embed")
    os.makedirs(d, exist_ok=True)
    p = os.path.join(d, os.path.basename(rel))
    if not os.path.exists(p) or os.path.getsize(p) < 100000:
        say(f"第一次使用「{name}」，下載字型中（約 5～17 MB）…")
        with urllib.request.urlopen(FONT_URL + rel, timeout=300, context=ssl_ctx()) as r, open(p + ".part", "wb") as f:
            shutil.copyfileobj(r, f)
        os.replace(p + ".part", p)
    return p


def cjk_chars(text):
    return sorted({c for c in text if "\u3400" <= c <= "\u9fff"})


def zhuyin_block(text, key, given=None):
    from fontTools.ttLib import TTFont
    from fontTools import subset
    chars = cjk_chars(text)
    cps = {ord(c) for c in chars} | set(range(0x3100, 0x3130)) | {0x02CA, 0x02C7, 0x02CB, 0x02D9}
    opt = subset.Options()
    opt.layout_features = ["*"]
    opt.flavor = "woff2"
    opt.notdef_outline = True
    f = TTFont(font_file(key, given))
    s = subset.Subsetter(opt)
    s.populate(unicodes=cps)
    s.subset(f)
    f.flavor = "woff2"
    import io
    b = io.BytesIO()
    f.save(b)
    b64 = base64.b64encode(b.getvalue()).decode()
    # 破音字規則（只取用到的字）
    db = json.loads(read(os.path.join(DATA, "poyin_db.json")))
    ex = json.loads(read(os.path.join(DATA, "extra_phrases.json")))
    off = {c: set(v) for c, v in ex.get("_停用bpmfvs規則", {}).items()}
    rules = {}
    for c in chars:
        rs = []
        for j, pats in (ex.get(c) or {}).items():
            for p in pats:
                rs.append([int(j), p, 1])
        for j, v in enumerate((db.get(c) or {}).get("v", [])):
            for p in v.split("/"):
                if p and p not in off.get(c, ()):
                    rs.append([j, p, 0])
        if rs:
            rules[c] = rs
    css = ("<style>@font-face{font-family:'MIC Zhuyin';font-display:block;"
           f"src:url(data:font/woff2;base64,{b64}) format('woff2');"
           "unicode-range:U+3100-312F,U+02C7,U+02CA-02CB,U+02D9,U+3400-9FFF,U+FE00-FE0F,U+E0100-E01EF;}</style>")
    js = f"<script>window.MIC_ZY={{r:{json.dumps(rules, ensure_ascii=False, separators=(',', ':'))}}};</script>"
    say(f"注音：{FONTS[key][0]}，抽出 {len(chars)} 個字（{len(b64) * 3 // 4 // 1024} KB），破音字規則 {len(rules)} 字")
    return css, js


# ───────── 語音 ─────────
def find_browser():
    for p in [os.environ.get("CHROME_PATH"),
              r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Google\Chrome\Application\chrome.exe",
              r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
              "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
              "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
              "/opt/pw-browsers/chromium", shutil.which("google-chrome"), shutil.which("chromium"),
              shutil.which("chromium-browser"), shutil.which("msedge")]:
        if p and os.path.exists(p):
            return p
    # Playwright 的 chromium
    import glob
    for g in glob.glob(os.path.join(os.path.expanduser("~"), ".cache", "ms-playwright", "chromium-*", "chrome-*", "chrome*")) + \
             glob.glob("/opt/pw-browsers/chromium-*/chrome-linux/chrome"):
        if os.path.isfile(g):
            return g
    return None


def run_page(html, tag):
    """用無頭瀏覽器打開頁面（網址加 #tag），讀回頁面寫出的 JSON。"""
    br = find_browser()
    if not br:
        raise RuntimeError("找不到 Chrome／Edge")
    with tempfile.TemporaryDirectory() as td:
        p = os.path.join(td, "c.html")
        with open(p, "w", encoding="utf-8") as f:
            f.write(html)
        url = "file:///" + p.replace("\\", "/").lstrip("/") + "#" + tag
        r = subprocess.run([br, "--headless=new", "--no-sandbox", "--disable-gpu", "--virtual-time-budget=10000",
                            "--user-data-dir=" + os.path.join(td, "u"), "--dump-dom", url], capture_output=True, timeout=180)
        dom = r.stdout.decode("utf-8", "replace")
    m = re.search(r'<script type="application/json" id="' + tag + r'">(.*?)</script>', dom, re.S)
    if not m:
        raise RuntimeError("頁面沒有回傳結果（可能有程式錯誤）")
    import html as H
    t = m.group(1)
    return json.loads(H.unescape(t) if "&quot;" in t else t)


def collect_speech(html):
    return run_page(html, "mic-collect")


def self_test(html):
    r = run_page(html, "mic-selftest")
    if r.get("ok"):
        say(f"自我檢查通過：隨機出了 {r['questions']} 題都正常" + (f"（{r['noAnswer']} 題沒有附標準答案，未驗證）" if r.get("noAnswer") else ""))
    else:
        say("自我檢查發現問題：")
        for e in r.get("errors", []):
            say("  -", e)
    return r.get("ok")


def tts_all(texts, voice):
    import asyncio
    import edge_tts
    try:
        import edge_tts.communicate as c
        c._SSL_CTX = ssl_ctx()
    except Exception:
        pass
    out = {}
    cache = os.path.join(os.path.expanduser("~"), ".cache", "math-interactive-classroom", "tts")
    os.makedirs(cache, exist_ok=True)

    async def one(t):
        h = hashlib.sha1((voice + "|" + t).encode()).hexdigest()
        fp = os.path.join(cache, h + ".mp3")
        if not os.path.exists(fp):
            for k in range(3):
                try:
                    await edge_tts.Communicate(t, voice).save(fp + ".part")
                    os.replace(fp + ".part", fp)
                    break
                except Exception as e:
                    if k == 2:
                        say("  語音失敗：", t[:20], e)
                        return
        with open(fp, "rb") as f:
            out[t] = "data:audio/mpeg;base64," + base64.b64encode(f.read()).decode()

    async def run():
        sem = asyncio.Semaphore(4)

        async def g(t):
            async with sem:
                await one(t)
        await asyncio.gather(*(g(t) for t in texts))
    asyncio.run(run())
    return out


# ───────── 組合 ─────────
def assemble(lesson, online=False, zy=None, audio=None):
    tpl = read(os.path.join(ASSETS, "template.html"))
    m = re.search(r"title\s*:\s*['\"`]([^'\"`]+)", lesson)
    if m:
        tpl = tpl.replace("<title>數學互動教室</title>", f"<title>{m.group(1)}</title>")
    if online:
        css = f'<link rel="stylesheet" href="{ONLINE_BASE}mic.css">'
        eng = f'<script src="{ONLINE_BASE}mic.js"></script>'
    else:
        css = "<style>\n" + read(os.path.join(ASSETS, "mic.css")) + "\n</style>"
        eng = "<script>\n" + read(os.path.join(ASSETS, "mic.js")) + "\n</script>"
    data = ""
    if zy:
        css += "\n" + zy[0]
        data += zy[1]
    if audio:
        data += "<script>window.MIC_AUDIO=" + json.dumps(audio, ensure_ascii=False) + ";</script>"
    les = "<script>\n" + lesson.replace("</script", "<\\/script") + "\n</script>"
    return (tpl.replace("<!--MIC:CSS-->", css).replace("<!--MIC:DATA-->", data)
               .replace("<!--MIC:ENGINE-->", eng).replace("<!--MIC:LESSON-->", les))


def main():
    ap = argparse.ArgumentParser(description="數學互動教室：組合單一 HTML")
    ap.add_argument("lesson", help="lesson.js（MIC.lesson({...}) 的檔案）")
    ap.add_argument("-o", "--out", help="輸出 HTML 路徑")
    ap.add_argument("--zhuyin", nargs="?", const="zihi", choices=list(FONTS), help="加入注音開關（預設字嗨注音標楷）")
    ap.add_argument("--font-file", help="自備注音字型檔")
    ap.add_argument("--audio", nargs="?", const="曉臻", help="預錄講解語音：曉臻（預設）／曉雨／雲哲")
    ap.add_argument("--online", action="store_true", help="引擎改連 GitHub Pages，不內嵌")
    ap.add_argument("--no-test", action="store_true", help="不跑自我檢查")
    a = ap.parse_args()
    lesson = read(a.lesson)
    out = a.out or os.path.splitext(a.lesson)[0] + ".html"
    zy = None
    if a.zhuyin:
        try:
            zy = zhuyin_block(lesson + read(os.path.join(ASSETS, "mic.js")), a.zhuyin, a.font_file)
        except Exception as e:
            say("注音字型處理失敗，先做沒有注音的版本：", e)
    audio = None
    if a.audio:
        try:
            texts = collect_speech(assemble(lesson, False, None, None))
            say(f"預錄語音：{len(texts)} 段，使用 {a.audio}")
            audio = tts_all(texts, VOICES.get(a.audio, a.audio))
            say(f"  完成 {len(audio)} 段")
        except Exception as e:
            say("預錄語音失敗，改用瀏覽器語音：", e)
    ok = True
    if not a.no_test:
        try:
            ok = self_test(assemble(lesson, False, None, None))
        except Exception as e:
            say("（略過自我檢查：", e, "）")
    html = assemble(lesson, a.online, zy, audio)
    with open(out, "w", encoding="utf-8") as f:
        f.write(html)
    say(f"完成：{out}（{len(html.encode()) // 1024} KB）")
    if not ok:
        sys.exit(2)


if __name__ == "__main__":
    main()
