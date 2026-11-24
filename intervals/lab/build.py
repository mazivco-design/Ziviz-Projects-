#!/usr/bin/env python3
"""Builds the three lab design variants (a.html, b.html, c.html) from ../index.html.
Each variant = the live app's engine + its own look (extra <style>) + its own new exercises (x.js).
Run from anywhere:  python3 intervals/lab/build.py"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = open(os.path.join(HERE, "..", "index.html"), encoding="utf-8").read()

def rep(s, a, b, n=1):
    assert s.count(a) == n, (a[:70], s.count(a))
    return s.replace(a, b)

# the recordings list for "save everything for offline use"
ex = os.path.join(HERE, "extras.js")
voices = sorted(f[:-4] for f in os.listdir(os.path.join(HERE, "..", "voice")) if f.endswith(".mp3"))
js = open(ex, encoding="utf-8").read()
js = re.sub(r"const VOICE_FILES = .*?;\n", "const VOICE_FILES = " + json.dumps(voices, ensure_ascii=False) + ";\n", js, count=1)
js = js.replace("__VOICE_LIST__", json.dumps(voices, ensure_ascii=False))
open(ex, "w", encoding="utf-8").write(js)

FONTS = {
    "a": "family=Karantina:wght@400;700&family=Heebo:wght@400;500;700;800&family=IBM+Plex+Mono:wght@500",
    "b": "family=Frank+Ruhl+Libre:wght@500;700;900&family=Noto+Sans+Hebrew:wght@400;600;700&family=Noto+Music&family=IBM+Plex+Mono:wght@500",
    "c": "family=Rubik:wght@500;700;800;900&family=Varela+Round&family=IBM+Plex+Mono:wght@500",
}
NAMES = {"a": "במה", "b": "מחברת", "c": "ארקייד"}
THEME = {"a": "#0B0E14", "b": "#F3EDE1", "c": "#FFF4DB"}

def common(s, v):
    s = rep(s, "<title>מרווח בקול</title>", f"<title>מרווח בקול · {NAMES[v]}</title>\n"
            f'<link rel="manifest" href="{v}.webmanifest">\n<link rel="apple-touch-icon" href="icon-{v}.png">\n'
            f'<meta name="theme-color" content="{THEME[v]}">\n<meta name="apple-mobile-web-app-title" content="מרווח · {NAMES[v]}">\n'
            '<meta name="apple-mobile-web-app-status-bar-style" content="' + ("black-translucent" if v == "a" else "default") + '">')
    s = re.sub(r'family=Secular\+One[^"]*display=swap', FONTS[v] + "&display=swap", s, count=1)
    s = re.sub(r'<small class="ver">[^<]*</small>', f'<small class="ver">מעבדה · {NAMES[v]}</small> <a class="lablink" href="./">כל הגרסאות</a>', s, count=1)
    s = s.replace("`voice/", "`../voice/").replace("`sing/", "`../sing/")
    css = open(os.path.join(HERE, f"{v}.css"), encoding="utf-8").read()
    s = rep(s, "</style>\n</head>", "</style>\n<style>\n/* ---- lab design " + v.upper() + " ---- */\n" + css + "</style>\n</head>")
    s = rep(s, "</body>", f'<script src="extras.js"></script>\n<script src="{v}.js"></script>\n</body>')
    return s

TAB = lambda k, t: f'<button role="tab" data-tab="{k}" aria-selected="false">{t}</button>'
QUIZ_TAB = '    <button role="tab" data-tab="quiz" aria-selected="false">זיהוי</button>'
SET_TAB = '    <button role="tab" data-tab="settings" aria-selected="false">הגדרות</button>'
LEARN = "  <!-- LEARN -->"
CHART = '<canvas id="chart"></canvas>'

# ---------------- A: stage ----------------
a = common(SRC, "a")
a = rep(a, QUIZ_TAB, QUIZ_TAB + "\n    " + TAB("cadence", "קדנס"))
a = rep(a, CHART, '<canvas id="dial"></canvas>' + CHART)
a = rep(a, LEARN, '''  <!-- CADENCE -->
  <section id="tab-cadence" hidden>
    <div class="card stand cad">
      <div class="topline"><span id="cadLevel"></span><div class="progress" id="cadProg"></div></div>
      <div class="cad-key" id="cadKey">קדנס ודרגה</div>
      <div class="cad-deg" id="cadDeg">5<small>דומיננטה</small></div>
      <div class="status" id="cadStatus"></div>
      <div class="verdict" id="cadVerdict"></div>
      <div class="cad-steps" id="cadSteps"></div>
      <p class="note" id="cadGoal" style="text-align:center"></p>
      <button class="btn big" id="cadStart">התחל</button>
      <div class="row" id="cadCtl" hidden>
        <button class="btn ghost" id="cadReplay">השמע שוב</button>
        <button class="btn ghost" id="cadStop">עצור</button>
      </div>
    </div>
    <div class="card set">
      <p class="note" style="margin:0">ארבעה אקורדים קובעים סולם (טוניקה, סובדומיננטה, דומיננטה, טוניקה). אחר כך נאמר מספר של דרגה, ואתה שר אותה. האפליקציה בודקת אם שרת את הצליל הנכון בסולם, בכל אוקטבה. מתחילים בדרגות 1 ו-5, ובכל 8 הצלחות מתוך 10 נפתחת דרגה חדשה. הכול רץ לבד, בלי לגעת: מתאים לנסיעה.</p>
      <div><h4>סוג הסולם</h4><div class="seg" data-key="cadMode">
        <button data-v="major">מז'ור</button><button data-v="minor">מינור</button><button data-v="mix">מתחלף</button></div></div>
      <div><h4>רמז אחרי הקדנס</h4><div class="seg" data-key="cadHint">
        <button data-v="off">בלי רמז</button><button data-v="on">לנגן את הטוניקה</button></div></div>
      <button class="btn ghost" id="cadReset">התחל מחדש משלב 1</button>
    </div>
  </section>

''' + LEARN)

# ---------------- B: notebook ----------------
b = common(SRC, "b")
b = rep(b, QUIZ_TAB, QUIZ_TAB + "\n    " + TAB("chords", "אקורדים"))
b = rep(b, SET_TAB, "    " + TAB("journal", "יומן") + "\n" + SET_TAB)
b = rep(b, '<div class="iname" id="iname"></div>', '<div class="iname" id="iname"></div>\n          <div class="staffbox" id="pStaff"></div>')
b = rep(b, '<div class="verdict" id="qVerdict"></div>', '<div class="verdict" id="qVerdict"></div>\n      <div class="staffbox" id="qStaff"></div>')
b = rep(b, LEARN, '''  <!-- CHORDS -->
  <section id="tab-chords" hidden>
    <div class="card stand">
      <div class="topline"><span id="chLevel"></span><div class="progress" id="chProg"></div></div>
      <p class="muted" style="margin:0" id="chGoal"></p>
      <div class="iname">איזה אקורד?</div>
      <div class="status" id="chStatus"></div>
      <div class="verdict" id="chVerdict"></div>
      <div class="staffbox" id="chStaff"></div>
      <div class="qans" id="chAns"></div>
      <button class="btn big" id="chStart">התחל</button>
      <div class="row" id="chCtl" hidden>
        <button class="btn ghost" id="chReplay">השמע שוב</button>
        <button class="btn ghost" id="chStop">עצור</button>
      </div>
      <div class="row" id="chAfter" hidden>
        <button class="btn ghost" id="chCompare">השווה שוב</button>
        <button class="btn" id="chNext">הבא</button>
      </div>
    </div>
    <div class="card set">
      <p class="note" style="margin:0">שומעים אקורד ועונים איזה סוג הוא. מתחילים במז'ור מול מינור. כל 8 הצלחות מתוך 10 פותחות סוג חדש: מוקטן, מוגדל, ואחר כך אקורדי ספט. ליד כל תשובה כתובה תחושה שעוזרת לזהות.</p>
      <div><h4>איך לנגן</h4><div class="seg" data-key="chPlay">
        <button data-v="both">פרוש ואז ביחד</button><button data-v="arp">רק פרוש</button><button data-v="block">רק ביחד</button></div></div>
      <div><h4>צליל הבסיס</h4><div class="seg" data-key="chRoot">
        <button data-v="fixed">תמיד דו</button><button data-v="var">משתנה</button></div></div>
      <button class="btn ghost" id="chReset">התחל את ההתקדמות מחדש</button>
    </div>
  </section>

  <!-- JOURNAL -->
  <section id="tab-journal" hidden>
    <div class="jr-stats" id="jrStats"></div>
    <div class="card"><h4 class="jr-h">ארבעה-עשר הימים האחרונים</h4><div class="bars" id="jrBars"></div>
      <p class="note">ירוק: הצלחות. אדום: טעויות. כל סוגי התרגילים נספרים.</p></div>
    <div class="jr-grid">
      <div class="card"><h4 class="jr-h">דיוק לפי מרווח</h4><div class="heat-wrap"><table class="heat" id="jrHeat"></table></div></div>
      <div class="card"><h4 class="jr-h">כדאי לתרגל עכשיו</h4><ol class="jr-weak" id="jrWeak"></ol>
        <h4 class="jr-h" style="margin-top:18px">אקורדים</h4><div class="jr-chords" id="jrChords"></div></div>
    </div>
  </section>

''' + LEARN)

# ---------------- C: arcade ----------------
c = common(SRC, "c")
c = rep(c, QUIZ_TAB, QUIZ_TAB + "\n    " + TAB("echo", "הד"))
c = rep(c, SET_TAB, "    " + TAB("awards", "פרסים") + "\n" + SET_TAB)
c = rep(c, CHART, '<canvas id="ladder"></canvas>' + CHART)
c = rep(c, "  </header>", '''    <div class="xp" title="רמה ונקודות">
      <span class="xp-lvl" id="xpLvl">1</span>
      <span class="xp-bar"><i id="xpFill"></i></span>
      <span class="xp-txt" id="xpTxt"></span>
      <span class="xp-streak" id="xpStreak"></span>
      <span class="xp-pop" id="xpPop"></span>
    </div>
  </header>''')
c = rep(c, LEARN, '''  <!-- ECHO -->
  <section id="tab-echo" hidden>
    <div class="card stand echo">
      <div class="topline"><span id="echoLevel"></span><div class="progress" id="echoProg"></div></div>
      <div class="iname">שיר אחריי</div>
      <div class="echo-dots" id="echoDots"></div>
      <div class="status" id="echoStatus"></div>
      <div class="verdict" id="echoVerdict"></div>
      <button class="btn big" id="echoStart">התחל</button>
      <div class="row" id="echoCtl" hidden>
        <button class="btn ghost" id="echoReplay">השמע שוב</button>
        <button class="btn ghost" id="echoStop">עצור</button>
      </div>
    </div>
    <div class="card set">
      <p class="note" style="margin:0">הזמר שר מנגינה קצרה, ואתה שר אותה בחזרה. אפשר לשיר בכל אוקטבה. הבדיקה היא על הצעדים בין הצלילים, כמו שבאמת זוכרים מנגינה. משאירים הפסקה קטנה בין צליל לצליל. מתחילים בשני צלילים, ובכל 8 הצלחות מתוך 10 המנגינה מתארכת וקופצת יותר.</p>
    </div>
  </section>

  <!-- AWARDS -->
  <section id="tab-awards" hidden>
    <div class="card aw-top" id="awTop"></div>
    <div class="aw-grid" id="awGrid"></div>
    <p class="note">כל תרגיל נותן נקודות: הצלחה 10, ועוד בונוס על הצלחות ברצף. גם ניסיון שלא הצליח נותן 2.</p>
  </section>

''' + LEARN)
c += ""

for v, s in (("a", a), ("b", b), ("c", c)):
    open(os.path.join(HERE, f"{v}.html"), "w", encoding="utf-8").write(s)
    open(os.path.join(HERE, f"{v}.webmanifest"), "w", encoding="utf-8").write(json.dumps({
        "name": f"מרווח בקול · {NAMES[v]}", "short_name": f"מרווח {NAMES[v]}", "lang": "he", "dir": "rtl",
        "start_url": f"{v}.html", "scope": "./", "display": "standalone",
        "background_color": THEME[v], "theme_color": THEME[v],
        "icons": [{"src": f"icon-{v}.png", "sizes": "512x512", "type": "image/png", "purpose": "any"}]}, ensure_ascii=False, indent=1))
print("built a.html b.html c.html")
