/* מרווח בקול – lab, design B "מחברת": music staff everywhere + chord quality quiz + practice journal */
"use strict";

/* ---------- staff in the practice view and in the quiz ---------- */
new MutationObserver(() => {
  const ex = session?.list[session.idx]; if (!ex) return;
  $("pStaff").innerHTML = staffSVG([{m:ex.root, cls:"root"}, {m:ex.target, cls:"target"}], {label:"המרווח בתווים"});
}).observe($("iname"), {childList:true});
new MutationObserver(() => {
  const v = $("qVerdict"), ex = QZ.ex;
  if (!ex || !(v.classList.contains("ok") || v.classList.contains("no"))){ $("qStaff").innerHTML = ""; return; }
  $("qStaff").innerHTML = staffSVG([{m:ex.root, cls:"root"}, {m:ex.root + ex.dir * ex.s, cls:"target"}], {label:"התשובה בתווים"});
}).observe($("qVerdict"), {attributes:true, attributeFilter:["class"]});

/* ---------- chord quality quiz ---------- */
const CH_TYPES = [
  {id:"maj",  name:"מז'ור",       n:[0,4,7],    hint:"שמח, יציב"},
  {id:"min",  name:"מינור",       n:[0,3,7],    hint:"עצוב, רך"},
  {id:"dim",  name:"מוקטן",       n:[0,3,6],    hint:"מתוח, לא נח"},
  {id:"aug",  name:"מוגדל",       n:[0,4,8],    hint:"מרחף, חלומי"},
  {id:"dom7", name:"ספט דומיננטי", n:[0,4,7,10], hint:"רוצה להמשיך הלאה"},
  {id:"maj7", name:"מז'ור 7",     n:[0,4,7,11], hint:"רך, ג'אזי"},
  {id:"min7", name:"מינור 7",     n:[0,3,7,10], hint:"רך ועצוב"},
  {id:"sus4", name:"סאס 4",       n:[0,5,7],    hint:"פתוח, בלי טרצה"}];
const chBy = id => CH_TYPES.find(c => c.id === id);
S.chPlay ??= "both"; S.chRoot ??= "var";
renderSettings();
const CH = Object.assign({level:2, hist:[], stats:{}}, load("mrv-chords", {}));
const chSave = () => save("mrv-chords", CH);
const chOpen = () => CH_TYPES.slice(0, CH.level).map(c => c.id);
const CHS = {resolve:null, next:null, ex:null};
function chRender(){
  const open = chOpen(), h = CH.hist.slice(-10);
  $("chLevel").textContent = `שלב ${CH.level - 1} · ${open.length} סוגי אקורדים`;
  $("chProg").innerHTML = h.map(x => `<i class="${x ? "ok" : "no"}"></i>`).join("") + "<i></i>".repeat(10 - h.length);
  $("chGoal").textContent = CH.level < CH_TYPES.length ? `${h.filter(Boolean).length} נכונות מתוך ${h.length} האחרונות. ב-8 מתוך 10 נפתח: ${CH_TYPES[CH.level].name}.` : "כל סוגי האקורדים פתוחים.";
  const box = $("chAns"); box.innerHTML = "";
  open.forEach((id, i) => {
    const c = chBy(id), b = document.createElement("button");
    b.innerHTML = `${c.name}<small>${c.hint}</small>`; b.dataset.id = id; if (i === CH.level - 1 && CH.level > 2) b.className = "new";
    b.disabled = !CHS.resolve; b.onclick = () => CHS.resolve?.({id});
    box.appendChild(b);
  });
}
function chPick(){
  const open = chOpen(), newest = CH.level > 2 ? open[open.length - 1] : null;
  const w = open.map(id => { const st = CH.stats[id]; let v = 1; if (id === newest) v += 1.5; if (st && st.a) v += 2 * (1 - st.c / st.a); if (CHS.ex && CHS.ex.id === id) v *= .5; return v; });
  let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
  while (r > w[i] && i < w.length - 1) r -= w[i++];
  const root = S.chRoot === "fixed" ? 60 : 53 + Math.floor(Math.random() * 12);
  return {id:open[i], root};
}
async function chPlayType(root, id, rid){
  const c = chBy(id), ms = c.n.map(x => root + x);
  let t = ctx.currentTime + 0.06;
  if (S.chPlay !== "block"){ ms.forEach((m, i) => tone(m, t + i * 0.38, 0.9, 0.22)); markSelf(t + ms.length * 0.38 + 0.6); t += ms.length * 0.38 + 0.35; }
  if (S.chPlay !== "arp") t = playChord(ms, t, 1.4) + 0.05;
  else t += 0.5;
  await until(t, rid);
}
function chStaff(root, id, cls){ $("chStaff").innerHTML = staffSVG(chBy(id).n.map(x => ({m:root + x, cls})), {label:"האקורד בתווים", names:false}); }
$("chStart").onclick = async () => {
  ensureCtx();
  $("chStart").hidden = true; $("chCtl").hidden = false;
  await labRun("chords", () => { CHS.resolve = null; CHS.next = null; $("chStart").hidden = false; $("chCtl").hidden = true; $("chAfter").hidden = true; chRender(); }, async rid => {
    let fresh = true, ex = null;
    for (;;){
      if (fresh){ ex = chPick(); CHS.ex = ex; $("chVerdict").innerHTML = ""; $("chVerdict").className = "verdict"; $("chStaff").innerHTML = ""; }
      chRender(); $("chStatus").textContent = "הקשב";
      await chPlayType(ex.root, ex.id, rid);
      $("chStatus").textContent = "איזה אקורד זה?";
      const a = await new Promise(res => { CHS.resolve = v => { CHS.resolve = null; res(v); }; chRender(); });
      chRender();
      if (a.replay){ fresh = false; continue; }
      fresh = true;
      const ok = a.id === ex.id, st = CH.stats[ex.id] = CH.stats[ex.id] || {a:0, c:0};
      st.a++; if (ok) st.c++;
      CH.hist.push(ok); if (CH.hist.length > 10) CH.hist = CH.hist.slice(-10);
      logResult("chord", ok, {id:ex.id});
      $("chAns").querySelectorAll("button").forEach(b => { if (b.dataset.id === ex.id) b.classList.add("ok"); else if (b.dataset.id === a.id) b.classList.add("no"); });
      chStaff(ex.root, ex.id, ok ? "target" : "root");
      if (ok){
        $("chVerdict").className = "verdict ok"; $("chVerdict").innerHTML = `נכון! ${chBy(ex.id).name}`;
        chimeOk(); await sleep(450, rid); await say(["q-right"], "נכון", rid); await sleep(700, rid);
      } else {
        $("chVerdict").className = "verdict no"; $("chVerdict").innerHTML = `זה היה ${chBy(ex.id).name}<small>ענית ${chBy(a.id).name}</small>`;
        chimeNo(); await sleep(400, rid);
        $("chStatus").textContent = `הנכון: ${chBy(ex.id).name}`; await chPlayType(ex.root, ex.id, rid); await sleep(300, rid);
        $("chStatus").textContent = `מה שענית: ${chBy(a.id).name}`; await chPlayType(ex.root, a.id, rid);
        $("chStatus").textContent = "";
        CHS.cmp = {ex, chose:a.id};
        $("chCtl").hidden = true; $("chAfter").hidden = false;
        await new Promise(res => { CHS.next = () => { CHS.next = null; res(); }; }); guard(rid);
        $("chAfter").hidden = true; $("chCtl").hidden = false;
      }
      if (levelRule(CH, CH_TYPES.length)){
        const nw = CH_TYPES[CH.level - 1];
        chRender(); $("chVerdict").className = "verdict ok"; $("chVerdict").innerHTML = `נפתח אקורד חדש: ${nw.name}<small>${nw.hint}</small>`;
        $("chStatus").textContent = `כך נשמע ${nw.name}`; await sleep(600, rid);
        await chPlayType(S.chRoot === "fixed" ? 60 : 57, nw.id, rid); await sleep(500, rid);
      }
      chSave();
    }
  });
  chSave();
};
$("chStop").onclick = () => LAB.stop?.();
$("chReplay").onclick = () => CHS.resolve?.({replay:true});
$("chNext").onclick = () => CHS.next?.();
$("chCompare").onclick = async () => {
  const c = CHS.cmp; if (!c) return; const rid = runId;
  try { $("chStatus").textContent = `הנכון: ${chBy(c.ex.id).name}`; await chPlayType(c.ex.root, c.ex.id, rid); await sleep(300, rid);
        $("chStatus").textContent = `מה שענית: ${chBy(c.chose).name}`; await chPlayType(c.ex.root, c.chose, rid); $("chStatus").textContent = ""; } catch {}
};
let chArm = 0;
$("chReset").onclick = () => {
  if (Date.now() - chArm > 4000){ chArm = Date.now(); $("chReset").textContent = "בטוח? הקש שוב"; setTimeout(() => $("chReset").textContent = "התחל את ההתקדמות מחדש", 4000); return; }
  LAB.stop?.(); CH.level = 2; CH.hist = []; CH.stats = {}; chSave(); chRender(); $("chReset").textContent = "אופס";
};
chRender();

/* ---------- journal ---------- */
function renderJournal(){
  const days = []; const d = new Date();
  for (let i = 0; i < 14; i++){ days.unshift({k:dayKey(d), label:d.toLocaleDateString("he-IL", {weekday:"narrow"}), date:d.getDate()}); d.setDate(d.getDate() - 1); }
  const max = Math.max(5, ...days.map(x => LOG[x.k]?.n || 0));
  const today = LOG[dayKey()] || {n:0, ok:0};
  const week = days.slice(-7).reduce((a, x) => a + (LOG[x.k]?.n || 0), 0);
  const all = Object.values(LOG).reduce((a, e) => ({n:a.n + e.n, ok:a.ok + e.ok}), {n:0, ok:0});
  $("jrStats").innerHTML = [
    [streak(), "ימים ברצף"], [today.n, "תרגילים היום"], [week, "השבוע"], [all.n ? Math.round(100 * all.ok / all.n) + "%" : "—", "הצלחה כוללת"]]
    .map(([v, l]) => `<div class="card jr-stat"><b>${v}</b><span>${l}</span></div>`).join("");
  $("jrBars").innerHTML = days.map(x => {
    const e = LOG[x.k], n = e?.n || 0, ok = e?.ok || 0;
    return `<div class="bar" title="${x.k}: ${ok} מתוך ${n}"><div class="bar-col"><i class="b-no" style="height:${100 * (n - ok) / max}%"></i><i class="b-ok" style="height:${100 * ok / max}%"></i></div><span>${x.date}</span></div>`;
  }).join("");
  const cell = st => {
    if (!st || !st.a) return `<td class="h-none">—</td>`;
    const p = st.c / st.a, tone = p >= .8 ? "h4" : p >= .6 ? "h3" : p >= .4 ? "h2" : "h1";
    return `<td class="${tone}">${Math.round(100 * p)}%<small>${st.a}</small></td>`;
  };
  $("jrHeat").innerHTML = `<thead><tr><th>מרווח</th><th>שירה ↑</th><th>שירה ↓</th><th>זיהוי</th></tr></thead><tbody>` +
    IVL.map(i => `<tr><th>${i.name}</th>${cell(STATS[i.s + "u"])}${cell(STATS[i.s + "d"])}${cell(Q.stats[i.s])}</tr>`).join("") + "</tbody>";
  $("jrChords").innerHTML = CH_TYPES.map(c => { const st = CH.stats[c.id]; return `<span class="chip-st">${c.name}: ${st && st.a ? Math.round(100 * st.c / st.a) + "% (" + st.a + ")" : "—"}</span>`; }).join("");
  // the weakest spots: where to put the next ten minutes
  const weak = [];
  IVL.forEach(i => { [["u", "שירה עולה"], ["d", "שירה יורדת"]].forEach(([k, l]) => { const st = STATS[i.s + k]; if (st && st.a >= 3) weak.push({p:st.c / st.a, t:`${i.name} · ${l}`}); }); const q = Q.stats[i.s]; if (q && q.a >= 3) weak.push({p:q.c / q.a, t:`${i.name} · זיהוי`}); });
  weak.sort((a, b) => a.p - b.p);
  $("jrWeak").innerHTML = weak.length ? weak.slice(0, 3).map(w => `<li>${w.t} <span class="muted">(${Math.round(100 * w.p)}%)</span></li>`).join("") : `<li class="muted">צריך עוד כמה תרגילים כדי לדעת.</li>`;
}
document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => { if (b.dataset.tab === "journal") renderJournal(); }));
window.addEventListener("mrv:result", () => { if (tab === "journal") renderJournal(); });
