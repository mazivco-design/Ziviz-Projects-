/* מרווח בקול – lab, design C "ארקייד": semitone ladder, echo game, points, levels and badges */
"use strict";

/* ---------- the ladder: every rung is a half step from the first note ---------- */
const lv = $("ladder"), lx = lv.getContext("2d");
let ladderPos = null;
function drawLadder(){
  const dpr = window.devicePixelRatio || 1, W = lv.clientWidth, H = lv.clientHeight;
  if (!W || !H) return;
  if (lv.width !== W * dpr || lv.height !== H * dpr){ lv.width = W * dpr; lv.height = H * dpr; }
  lx.setTransform(dpr, 0, 0, dpr, 0, 0); lx.clearRect(0, 0, W, H);
  const ex = curEx; if (!ex) return;
  const I = ex.expected / 100, L = listener, tol = +S.tol;
  let ref = ex.root * 100;
  if (S.mode === "both" && L && L.segs.length) ref = L.segs[0];
  const lo = Math.min(0, I) - 2, hi = Math.max(0, I) + 2;
  const pad = 14, y = v => H - pad - (v - lo) / (hi - lo) * (H - 2 * pad);
  const railL = W * 0.30, railR = W * 0.70;
  const fg = css("--fg"), line = css("--line"), acc = css("--accent"), good = css("--good"), muted = css("--muted"), alt = css("--alt");
  lx.lineCap = "round";
  lx.strokeStyle = line; lx.lineWidth = 8;
  lx.beginPath(); lx.moveTo(railL, y(lo)); lx.lineTo(railL, y(hi)); lx.moveTo(railR, y(lo)); lx.lineTo(railR, y(hi)); lx.stroke();
  lx.font = `700 13px ${css("--f-body")}`; lx.textBaseline = "middle";
  for (let k = Math.ceil(lo); k <= Math.floor(hi); k++){
    const isT = k === I, isR = k === 0;
    lx.strokeStyle = isT ? good : isR ? alt : line; lx.lineWidth = isT || isR ? 7 : 4;
    lx.beginPath(); lx.moveTo(railL, y(k)); lx.lineTo(railR, y(k)); lx.stroke();
    if (isT){ lx.fillStyle = good; lx.globalAlpha = .18; lx.fillRect(railL, y(k + tol / 100), railR - railL, y(k - tol / 100) - y(k + tol / 100)); lx.globalAlpha = 1; }
    lx.fillStyle = isT ? good : isR ? alt : muted; lx.textAlign = "left";
    const a = Math.abs(k), nm = k === 0 ? "בסיס" : a <= 12 ? byS(a).name : "";
    if (isT || isR || W > 360) lx.fillText(nm, railR + 10, y(k));
    lx.textAlign = "right"; lx.fillText((k > 0 ? "+" : "") + k, railL - 10, y(k));
  }
  const heard = L && live.c != null && performance.now() >= selfUntil ? fold(live.c - ref, I * 50) / 100 : null;
  if (heard != null) ladderPos = ladderPos == null ? heard : ladderPos + (heard - ladderPos) * 0.35;
  else if (!L) ladderPos = null;
  if (ladderPos != null){
    const v = Math.max(lo, Math.min(hi, ladderPos)), inZone = Math.abs(ladderPos - I) * 100 <= tol;
    const X = W / 2, Y = y(v);
    lx.fillStyle = inZone ? good : acc;
    lx.beginPath(); lx.arc(X, Y, 15, 0, 7); lx.fill();
    lx.fillStyle = "#fff"; lx.beginPath(); lx.arc(X - 5, Y - 3, 3.2, 0, 7); lx.arc(X + 5, Y - 3, 3.2, 0, 7); lx.fill();
    lx.fillStyle = fg; lx.beginPath(); lx.arc(X - 5, Y - 3, 1.6, 0, 7); lx.arc(X + 5, Y - 3, 1.6, 0, 7); lx.fill();
    lx.strokeStyle = fg; lx.lineWidth = 2; lx.beginPath(); lx.arc(X, Y + 2, 6, .2, Math.PI - .2); lx.stroke();
  }
}
(function ll(){ if (tab === "practice" && !$("running").hidden) drawLadder(); requestAnimationFrame(ll); })();

/* ---------- points, levels, badges ---------- */
const GAME = Object.assign({xp:0, best:0, combo:0, badges:{}}, load("mrv-game", {}));
const gSave = () => save("mrv-game", GAME);
const lvlOf = xp => Math.floor(Math.sqrt(xp / 40)) + 1;
const xpFor = l => 40 * (l - 1) * (l - 1);
const BADGES = [
  {id:"first",  ico:"🎵", name:"צליל ראשון",       test:() => totals().ok >= 1},
  {id:"ten",    ico:"🔟", name:"עשר הצלחות",        test:() => totals().ok >= 10},
  {id:"combo5", ico:"🔥", name:"חמש ברצף",          test:() => GAME.best >= 5},
  {id:"combo15",ico:"☄️", name:"חמש-עשרה ברצף",     test:() => GAME.best >= 15},
  {id:"days3",  ico:"📅", name:"שלושה ימים ברצף",    test:() => streak() >= 3},
  {id:"days7",  ico:"🏆", name:"שבוע שלם",          test:() => streak() >= 7},
  {id:"quiz5",  ico:"👂", name:"חמישה מרווחים בזיהוי", test:() => Q.level >= 5},
  {id:"echo3",  ico:"🦜", name:"הד בשלב 3",          test:() => ECHO.level >= 3},
  {id:"hundred",ico:"💯", name:"מאה תרגילים",        test:() => totals().n >= 100}];
function totals(){ return Object.values(LOG).reduce((a, e) => ({n:a.n + e.n, ok:a.ok + e.ok}), {n:0, ok:0}); }
function renderXP(){
  const l = lvlOf(GAME.xp), a = xpFor(l), b = xpFor(l + 1);
  $("xpLvl").textContent = l;
  $("xpFill").style.width = Math.round(100 * (GAME.xp - a) / (b - a)) + "%";
  $("xpTxt").textContent = `${GAME.xp} נק׳`;
  $("xpStreak").textContent = `🔥 ${streak()}`;
  $("xpStreak").title = "ימים ברצף";
}
function toast(html){
  const t = document.createElement("div"); t.className = "toast"; t.innerHTML = html;
  document.body.appendChild(t); setTimeout(() => t.classList.add("in"), 20);
  setTimeout(() => { t.classList.remove("in"); setTimeout(() => t.remove(), 400); }, 2600);
}
window.addEventListener("mrv:result", e => {
  const ok = e.detail.ok, before = lvlOf(GAME.xp);
  GAME.combo = ok ? GAME.combo + 1 : 0; GAME.best = Math.max(GAME.best, GAME.combo);
  const gain = ok ? 10 + Math.min(10, GAME.combo - 1) * 2 : 2;
  GAME.xp += gain;
  const pop = $("xpPop"); pop.textContent = `+${gain}${GAME.combo >= 3 ? ` · רצף ${GAME.combo}` : ""}`; pop.classList.remove("go"); void pop.offsetWidth; pop.classList.add("go");
  if (lvlOf(GAME.xp) > before) toast(`<b>עלית לרמה ${lvlOf(GAME.xp)}!</b>`);
  for (const bd of BADGES) if (!GAME.badges[bd.id] && bd.test()){ GAME.badges[bd.id] = dayKey(); toast(`<span class="t-ico">${bd.ico}</span> <b>פרס חדש:</b> ${bd.name}`); }
  gSave(); renderXP(); if (tab === "awards") renderAwards();
});
function renderAwards(){
  const l = lvlOf(GAME.xp), t = totals();
  $("awTop").innerHTML = [[l, "רמה"], [GAME.xp, "נקודות"], [`🔥 ${streak()}`, "ימים ברצף"], [GAME.best, "שיא רצף הצלחות"], [t.n, "תרגילים בסך הכול"]]
    .map(([v, k]) => `<div class="aw-stat"><b>${v}</b><span>${k}</span></div>`).join("");
  $("awGrid").innerHTML = BADGES.map(b => `<div class="badge${GAME.badges[b.id] ? " got" : ""}"><span class="b-ico">${b.ico}</span><b>${b.name}</b><small>${GAME.badges[b.id] ? "הושג" : "עוד לא"}</small></div>`).join("");
}
document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => { if (b.dataset.tab === "awards") renderAwards(); }));
renderXP();

/* ---------- echo: the app sings a short tune, you sing it back ---------- */
const ECHO = Object.assign({level:1, hist:[]}, load("mrv-echo", {}));
const ECHO_LV = [
  {n:2, steps:[1, 2],          name:"שני צלילים, צעד קטן"},
  {n:3, steps:[1, 2],          name:"שלושה צלילים בצעדים"},
  {n:3, steps:[1, 2, 3, 4],    name:"שלושה צלילים עם קפיצות"},
  {n:4, steps:[1, 2, 3, 4],    name:"ארבעה צלילים"},
  {n:4, steps:[2, 3, 4, 5, 7], name:"ארבעה צלילים, קפיצות גדולות"},
  {n:5, steps:[1, 2, 3, 4, 5, 7, 12], name:"חמישה צלילים, הכול הולך"}];
const echoSave = () => save("mrv-echo", ECHO);
const MAJOR_SET = new Set([0, 2, 4, 5, 7, 9, 11]);
function echoMake(){
  const L = ECHO_LV[ECHO.level - 1], [lo, hi] = RANGES[S.range];
  const tonic = lo + 3 + Math.floor(Math.random() * 5);
  for (let tries = 0; tries < 200; tries++){
    const ms = [tonic + pick([0, 2, 4, 7])];
    while (ms.length < L.n){
      const st = pick(L.steps) * (Math.random() < .5 ? 1 : -1), m = ms[ms.length - 1] + st;
      if (m < lo || m > hi - 1 || !MAJOR_SET.has(((m - tonic) % 12 + 12) % 12)) continue;
      ms.push(m);
    }
    if (ms.every((m, i) => !i || m !== ms[i - 1])) return ms;
  }
  return [tonic, tonic + 2, tonic + 4].slice(0, L.n);
}
function echoDots(ms, res){
  $("echoDots").innerHTML = ms.map((m, i) => {
    const r = res?.[i];
    const cls = r == null ? "" : r.ok ? "ok" : "no";
    const arrow = r && !r.ok && r.d != null ? (r.d > 0 ? "↑" : "↓") : "";
    return `<span class="edot ${cls}" style="--h:${(m - Math.min(...ms)) * 6}px">${r ? (r.ok ? "✓" : arrow || "✗") : i + 1}</span>`;
  }).join("");
}
function echoRender(){
  const L = ECHO_LV[ECHO.level - 1], h = ECHO.hist.slice(-10);
  $("echoLevel").textContent = `שלב ${ECHO.level}: ${L.name}`;
  $("echoProg").innerHTML = h.map(x => `<i class="${x ? "ok" : "no"}"></i>`).join("") + "<i></i>".repeat(10 - h.length);
}
async function echoPlay(ms, id){
  await needSing(ms); guard(id);
  let t = ctx.currentTime + 0.08, e = t;
  ms.forEach((m, i) => { e = playNote(m, t, 0.55); t += 0.68; });
  await until(e + 0.2, id);
}
$("echoStart").onclick = async () => {
  try { ensureCtx(); await ensureMic(); } catch (e){ showErr(e); return; }
  $("echoStart").hidden = true; $("echoCtl").hidden = false;
  let silent = 0, again = false;
  await labRun("echo", () => { $("echoStart").hidden = false; $("echoCtl").hidden = true; $("echoStatus").textContent = ""; echoRender(); }, async id => {
    LAB.replay = () => { again = true; listener = null; };
    let ms = null;
    for (;;){
      if (!again){ ms = echoMake(); LAB.cur = ms; $("echoVerdict").innerHTML = ""; $("echoVerdict").className = "verdict"; echoDots(ms); echoRender(); }
      again = false;
      $("echoStatus").textContent = "הקשב…"; $("echoStatus").className = "status";
      await echoPlay(ms, id);
      $("echoStatus").textContent = `עכשיו אתה: ${ms.length} צלילים, עם הפסקה קטנה בין צליל לצליל`; $("echoStatus").className = "status listen";
      const v = await singN(ms.length, id, 2500 + ms.length * 1400);
      if (again) continue;
      if (!v){
        $("echoVerdict").className = "verdict no"; $("echoVerdict").innerHTML = "לא שמעתי את כל הצלילים";
        await say(["nohear"], "לא שמעתי", id);
        if (++silent >= 2){ await say(["stopped"], "עצרתי", id); return; }
        again = true; continue;
      }
      silent = 0;
      // the first note may be in any octave; the rest is measured from what you actually sang
      const tol = Math.max(+S.tol, 45), oct = Math.round((v[0] - ms[0] * 100) / 1200) * 1200;
      const res = ms.map((m, i) => { const d = v[i] - oct - m * 100; return {d, ok:Math.abs(i === 0 ? fold(d, 0) : d) <= tol}; });
      // judge the shape too: if the first note was off, compare the steps instead
      const steps = ms.slice(1).map((m, i) => { const want = (m - ms[i]) * 100, got = v[i + 1] - v[i]; return Math.abs(got - want) <= tol + 15; });
      const ok = steps.every(Boolean);
      echoDots(ms, res.map((r, i) => i === 0 ? r : {d:r.d, ok:steps[i - 1]}));
      ECHO.hist.push(ok); if (ECHO.hist.length > 10) ECHO.hist = ECHO.hist.slice(-10);
      logResult("echo", ok, {n:ms.length});
      if (ok){
        $("echoVerdict").className = "verdict ok"; $("echoVerdict").innerHTML = `מעולה! ${ms.length} מתוך ${ms.length}`;
        $("echoStatus").textContent = ""; chimeOk(); await sleep(400, id); await say(["nice"], "יפה", id);
      } else {
        const good = steps.filter(Boolean).length;
        $("echoVerdict").className = "verdict no"; $("echoVerdict").innerHTML = `${good} מתוך ${steps.length} צעדים נכונים<small>החץ מראה לאן היית צריך ללכת</small>`;
        chimeNo(); await sleep(400, id);
        $("echoStatus").textContent = "שוב המנגינה:"; await echoPlay(ms, id);
      }
      if (levelRule(ECHO, ECHO_LV.length)){ echoRender(); toast(`<b>הד: עלית לשלב ${ECHO.level}</b> · ${ECHO_LV[ECHO.level - 1].name}`); chimeOk(); }
      echoSave(); await sleep(900, id);
    }
  });
  echoSave();
};
$("echoStop").onclick = () => LAB.stop?.();
$("echoReplay").onclick = () => LAB.replay?.();
echoRender(); echoDots([60, 62, 64]);
