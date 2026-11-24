/* מרווח בקול – lab: shared helpers for the design variants (loaded after the main script) */
"use strict";

/* ---------- running one exercise at a time ---------- */
const LAB = {stop:null, tab:null};
function labStopOthers(){
  if (session) endSession(false);
  if (typeof QZ !== "undefined" && QZ.on) quizStop("");
  if (LAB.stop) LAB.stop();
}
// run a lab exercise; onStop restores its screen. Returns when it ends.
async function labRun(tabName, onStop, body){
  labStopOthers();
  const id = ++runId;
  LAB.tab = tabName;
  LAB.stop = () => { LAB.stop = null; runId++; listener = null; stopSpeech(); try { wakeLock?.release(); } catch {} onStop(); };
  lockScreen();
  try { await body(id); }
  catch (e){ if (e !== ABORT){ console.error(e); showErr(e); } }
  if (LAB.stop && id === runId) LAB.stop();
}
document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => {
  if (LAB.stop && LAB.tab !== b.dataset.tab) LAB.stop();
}));

/* ---------- singing: capture N sung notes (absolute cents, midi*100) ---------- */
function singN(need, id, timeout = 7000){
  listener = makeListener(need, null, 0);
  const start = performance.now();
  return new Promise((res, rej) => {
    const iv = setInterval(() => {
      if (id !== runId){ clearInterval(iv); listener = null; rej(ABORT); return; }
      const L = listener;
      if (!L){ clearInterval(iv); res(null); return; }
      if (L.done){ clearInterval(iv); listener = null; res(L.done); return; }
      if (performance.now() - start > timeout){
        clearInterval(iv); listener = null;
        const segs = [...L.segs];
        if (L.cur.length && L.cur[L.cur.length - 1].t - L.cur[0].t > 300) segs.push(segValue(L.cur));
        res(segs.length >= need ? segs.slice(0, need) : null);
      }
    }, 60);
  });
}
const foldErr = (sungAbs, targetMidi) => fold(sungAbs - targetMidi * 100, 0);   // octave doesn't matter

/* ---------- chords (piano tone, quieter per voice) ---------- */
function playChord(ms, t, dur = 1.0, vol){
  const v = vol ?? Math.min(0.16, 0.42 / ms.length);
  let e = t; ms.forEach(m => { e = Math.max(e, tone(m, t, dur, v)); });
  markSelf(e);
  const delay = Math.max(0, (t - ctx.currentTime) * 1000);
  ms.forEach(m => { kbP.light(m, delay, dur * 800); kbX.light(m, delay, dur * 800); });
  return e;
}
async function needSing(ms){
  if (S.sound !== "sing") return;
  await Promise.all(ms.map(m => singBuf[m] ? null : loadBuf(`../sing/${m}.mp3`).then(b => { if (b) singBuf[m] = b; })));
}

/* ---------- daily log + result events (all exercises) ---------- */
const LOG = load("mrv-log", {});
function dayKey(d = new Date()){ return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function logResult(kind, ok, extra = {}){
  const e = LOG[dayKey()] = LOG[dayKey()] || {n:0, ok:0, k:{}};
  e.n++; if (ok) e.ok++; e.k[kind] = (e.k[kind] || 0) + 1;
  save("mrv-log", LOG);
  window.dispatchEvent(new CustomEvent("mrv:result", {detail:Object.assign({kind, ok}, extra)}));
}
function streak(){
  let n = 0; const d = new Date();
  if (!LOG[dayKey(d)]) d.setDate(d.getDate() - 1);          // today not done yet: count up to yesterday
  while (LOG[dayKey(d)]){ n++; d.setDate(d.getDate() - 1); }
  return n;
}
// sung exercises from the practice tab
{ const orig = record; record = function(ex, ok){ orig(ex, ok); logResult("sing", ok, {s:ex.s, dir:ex.dir}); }; }
// the identification quiz: watch its verdict
{ let seen = Object.values(Q.stats).reduce((a, s) => a + s.a, 0);
  new MutationObserver(() => {
    const tot = Object.values(Q.stats).reduce((a, s) => a + s.a, 0);
    if (tot > seen){ seen = tot; logResult("quiz", !!Q.hist[Q.hist.length - 1], {s:QZ.ex?.s}); }
  }).observe($("qVerdict"), {childList:true, attributes:true, characterData:true, subtree:true}); }

/* ---------- music staff (SVG) ---------- */
const STEP = [[0,""],[0,"♯"],[1,""],[1,"♯"],[2,""],[3,""],[3,"♯"],[4,""],[4,"♯"],[5,""],[5,"♯"],[6,""]];
function staffSVG(notes, opt = {}){
  // notes: [{m, cls}] drawn left to right (music is read left to right even in RTL)
  const avg = notes.reduce((a, n) => a + n.m, 0) / notes.length;
  const treble = opt.clef ? opt.clef === "treble" : avg >= 59;
  const base = treble ? 30 : 18;             // diatonic number of the bottom line (E4 / G2)
  const sp = 10, W = opt.w || 240, top = 34, bottom = top + 4 * sp;
  const dn = m => { const [st] = STEP[((m % 12) + 12) % 12]; return (Math.floor(m / 12) - 1) * 7 + st; };
  const yOf = d => bottom - (d - base) * sp / 2;
  let s = `<svg class="staff" viewBox="0 0 ${W} 120" role="img" aria-label="${opt.label || "תווים"}" direction="ltr">`;
  for (let i = 0; i < 5; i++) s += `<line x1="6" x2="${W - 6}" y1="${top + i * sp}" y2="${top + i * sp}" class="st-l"/>`;
  s += `<text x="10" y="${treble ? bottom + 2 : top + 21}" class="st-clef" font-size="${treble ? 54 : 34}">${treble ? "𝄞" : "𝄢"}</text>`;
  const x0 = 70, gap = notes.length > 1 ? (W - x0 - 30) / (notes.length - 1 || 1) : 0;
  notes.forEach((n, i) => {
    const x = notes.length === 1 ? (x0 + W - 30) / 2 : x0 + i * Math.min(gap, 70), d = dn(n.m), y = yOf(d), acc = STEP[((n.m % 12) + 12) % 12][1];
    for (let L = base - 2; L >= d; L -= 2) s += `<line x1="${x - 13}" x2="${x + 13}" y1="${yOf(L)}" y2="${yOf(L)}" class="st-l"/>`;
    for (let L = base + 10; L <= d; L += 2) s += `<line x1="${x - 13}" x2="${x + 13}" y1="${yOf(L)}" y2="${yOf(L)}" class="st-l"/>`;
    if (acc) s += `<text x="${x - 20}" y="${y + 5}" class="st-acc ${n.cls || ""}">${acc}</text>`;
    s += `<ellipse cx="${x}" cy="${y}" rx="7" ry="5.2" transform="rotate(-20 ${x} ${y})" class="st-n ${n.cls || ""}"/>`;
    if (opt.names !== false) s += `<text x="${x}" y="114" text-anchor="middle" class="st-name ${n.cls || ""}">${noteName(n.m)}</text>`;
  });
  return s + "</svg>";
}

/* ---------- offline + install (PWA) ---------- */
const VOICE_FILES = ["again", "done", "exact", "high", "ivl-1-down", "ivl-1-up", "ivl-10-down", "ivl-10-up", "ivl-11-down", "ivl-11-up", "ivl-12-down", "ivl-12-up", "ivl-2-down", "ivl-2-up", "ivl-3-down", "ivl-3-up", "ivl-4-down", "ivl-4-up", "ivl-5-down", "ivl-5-up", "ivl-6-down", "ivl-6-up", "ivl-7-down", "ivl-7-up", "ivl-8-down", "ivl-8-up", "ivl-9-down", "ivl-9-up", "low", "name-1", "name-10", "name-11", "name-12", "name-2", "name-3", "name-4", "name-5", "name-6", "name-7", "name-8", "name-9", "nice", "nohear", "note-do", "note-do-sharp", "note-fa", "note-fa-sharp", "note-la", "note-la-sharp", "note-mi", "note-re", "note-re-sharp", "note-si", "note-sol", "note-sol-sharp", "num-0", "num-1", "num-10", "num-11", "num-12", "num-13", "num-14", "num-15", "num-16", "num-17", "num-18", "num-19", "num-2", "num-20", "num-3", "num-4", "num-5", "num-6", "num-7", "num-8", "num-9", "of-10", "of-20", "of-5", "q-again", "q-chose", "q-new", "q-right", "q-what", "q-wrong", "stopped", "sung-0", "sung-1-down", "sung-1-up", "sung-10-down", "sung-10-up", "sung-11-down", "sung-11-up", "sung-12-down", "sung-12-up", "sung-2-down", "sung-2-up", "sung-3-down", "sung-3-up", "sung-4-down", "sung-4-up", "sung-5-down", "sung-5-up", "sung-6-down", "sung-6-up", "sung-7-down", "sung-7-up", "sung-8-down", "sung-8-up", "sung-9-down", "sung-9-up"];
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
async function downloadOffline(btn, out){
  if (!("caches" in window)){ out.textContent = "הדפדפן לא תומך בשמירה."; return; }
  const urls = [...VOICE_FILES.map(k => `../voice/${k}.mp3`)];
  for (let m = 36; m <= 81; m++) urls.push(`../sing/${m}.mp3`);
  btn.disabled = true;
  const c = await caches.open("mrv-media-v1"); let n = 0, bad = 0;
  for (let i = 0; i < urls.length; i += 8){
    await Promise.all(urls.slice(i, i + 8).map(async u => {
      try { if (!(await c.match(u))){ const r = await fetch(u); if (r.ok) await c.put(u, r); else bad++; } } catch { bad++; }
      n++;
    }));
    out.textContent = `שומר הקלטות… ${Math.round(100 * n / urls.length)}%`;
  }
  btn.disabled = false;
  out.textContent = bad ? `נשמרו ${urls.length - bad} קבצים, ${bad} נכשלו. נסה שוב עם אינטרנט.` : "כל ההקלטות שמורות במכשיר. האפליקציה תעבוד גם בלי אינטרנט.";
  try { localStorage.setItem("mrv-offline", "1"); } catch {}
}
function offlineCard(){
  const d = document.createElement("div");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  d.className = "card set offline-card";
  d.innerHTML = `<div><h4>שימוש בלי אינטרנט והתקנה כאפליקציה</h4>
    <p class="note" style="margin:0 0 10px">שומר במכשיר את כל ההקלטות (קריינות וזמר), כדי שהאימון יעבוד גם בנסיעה בלי קליטה.</p>
    <button class="btn ghost" id="offBtn">שמור הכול במכשיר</button> <span class="note" id="offOut">${(() => { try { return localStorage.getItem("mrv-offline") ? "ההקלטות כבר נשמרו פעם אחת." : ""; } catch { return ""; } })()}</span>
    <p class="note">${standalone ? "האפליקציה מותקנת במסך הבית." : "להתקנה באייפון: כפתור השיתוף בספארי ← \"הוסף למסך הבית\". היא תיפתח במסך מלא, בלי שורת הכתובת."}</p></div>`;
  $("tab-settings").appendChild(d);
  d.querySelector("#offBtn").onclick = e => downloadOffline(e.target, d.querySelector("#offOut"));
}
offlineCard();

/* ---------- iOS: the audio engine can stop after a phone call or switching apps ---------- */
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && ctx && ctx.state !== "running") ctx.resume().catch(() => {}); });

/* ---------- small helpers ---------- */
function segBind(root){
  root.querySelectorAll(".seg[data-key]").forEach(seg => seg.querySelectorAll("button").forEach(b => {
    b.setAttribute("aria-pressed", S[seg.dataset.key] === b.dataset.v);
  }));
}
const pick = a => a[Math.floor(Math.random() * a.length)];
function levelRule(st, total){       // 8 of the last 10 → next level
  const h = st.hist.slice(-10);
  if (st.level < total && h.length >= 10 && h.filter(Boolean).length >= 8){ st.level++; st.hist = []; return true; }
  return false;
}
