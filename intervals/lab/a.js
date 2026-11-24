/* מרווח בקול – lab, design A "במה": round pitch dial + cadence exercise */
"use strict";

/* ---------- the dial: how far you are from the target, live ---------- */
const dv = $("dial"), dx = dv.getContext("2d");
function drawDial(){
  const dpr = window.devicePixelRatio || 1, W = dv.clientWidth, H = dv.clientHeight;
  if (!W || !H) return;
  if (dv.width !== W * dpr || dv.height !== H * dpr){ dv.width = W * dpr; dv.height = H * dpr; }
  dx.setTransform(dpr, 0, 0, dpr, 0, 0); dx.clearRect(0, 0, W, H);
  const ex = curEx; if (!ex) return;
  const I = ex.expected, L = listener, tol = +S.tol;
  let ref = ex.root * 100;
  if (S.mode === "both" && L && L.segs.length) ref = L.segs[0];
  const rel = L && live.c != null && performance.now() >= selfUntil ? fold(live.c - ref, I / 2) : null;
  const R = Math.min(W / 2 - 16, H - 40), cx0 = W / 2, cy0 = H - 22;
  const ang = c => -Math.PI / 2 + Math.max(-100, Math.min(100, c)) / 100 * (Math.PI / 3);   // ±100 cents = ±60°
  const good = css("--good"), acc = css("--accent"), line = css("--line"), fg = css("--fg"), muted = css("--muted");
  dx.lineCap = "round";
  dx.lineWidth = 16; dx.strokeStyle = line; dx.beginPath(); dx.arc(cx0, cy0, R, ang(-100), ang(100)); dx.stroke();
  dx.strokeStyle = good; dx.globalAlpha = .9; dx.beginPath(); dx.arc(cx0, cy0, R, ang(-tol), ang(tol)); dx.stroke(); dx.globalAlpha = 1;
  dx.lineWidth = 2; dx.strokeStyle = muted;
  for (const c of [-100, -50, 0, 50, 100]){
    const a = ang(c); dx.beginPath(); dx.moveTo(cx0 + Math.cos(a) * (R - 18), cy0 + Math.sin(a) * (R - 18)); dx.lineTo(cx0 + Math.cos(a) * (R - 28), cy0 + Math.sin(a) * (R - 28)); dx.stroke();
  }
  dx.font = `600 13px ${css("--f-body")}`; dx.fillStyle = muted; dx.textAlign = "center";
  dx.fillText("נמוך", cx0 + Math.cos(ang(-100)) * (R + 2) - 6, cy0 + 16);
  dx.fillText("גבוה", cx0 + Math.cos(ang(100)) * (R + 2) + 6, cy0 + 16);
  let main = L ? "שיר עכשיו" : "—", sub = "", col = muted;
  if (rel != null){
    const d = rel - I, inZone = Math.abs(d) <= tol;
    col = inZone ? good : Math.abs(d) <= 100 ? acc : fg;
    const a = ang(d);
    dx.shadowColor = col; dx.shadowBlur = 18;
    dx.strokeStyle = col; dx.lineWidth = 5; dx.beginPath(); dx.moveTo(cx0 + Math.cos(a) * (R - 44), cy0 + Math.sin(a) * (R - 44)); dx.lineTo(cx0 + Math.cos(a) * (R - 8), cy0 + Math.sin(a) * (R - 8)); dx.stroke();
    dx.fillStyle = col; dx.beginPath(); dx.arc(cx0 + Math.cos(a) * R, cy0 + Math.sin(a) * R, 11, 0, 7); dx.fill();
    dx.shadowBlur = 0;
    main = inZone ? "בול" : Math.abs(d) > 100 ? ivlLabel(rel).replace(/ למעלה| למטה/, "") : d > 0 ? "קצת גבוה" : "קצת נמוך";
    sub = (d > 0 ? "+" : "") + Math.round(d) + "¢";
  }
  dx.fillStyle = col; dx.textAlign = "center";
  dx.font = `${Math.round(R * 0.34)}px ${css("--f-display")}`; dx.fillText(main, cx0, cy0 - R * 0.28);
  dx.fillStyle = muted; dx.font = `500 ${Math.round(R * 0.13)}px ${css("--f-mono")}`; dx.fillText(sub, cx0, cy0 - R * 0.06);
}
(function dl(){ if (tab === "practice" && !$("running").hidden) drawDial(); requestAnimationFrame(dl); })();

/* ---------- cadence: hear the key, then sing a scale degree ---------- */
S.cadMode ??= "major"; S.cadHint ??= "off";
renderSettings();
const CAD = Object.assign({level:1, hist:[], stats:{}}, load("mrv-cad", {}));
const CAD_LEVELS = [[1,5],[1,3,5],[1,3,5,8],[1,2,3,5,8],[1,2,3,4,5,8],[1,2,3,4,5,6,8],[1,2,3,4,5,6,7,8]];
const DEG_MAJ = {1:0,2:2,3:4,4:5,5:7,6:9,7:11,8:12}, DEG_MIN = {1:0,2:2,3:3,4:5,5:7,6:8,7:10,8:12};
const DEG_NAME = {1:"טוניקה",2:"סקונדה",3:"טרצה",4:"קוורטה",5:"דומיננטה",6:"סקסטה",7:"צליל מוביל",8:"טוניקה גבוהה"};
const cadSave = () => save("mrv-cad", CAD);
function cadRender(cur){
  const open = CAD_LEVELS[CAD.level - 1];
  $("cadLevel").textContent = `שלב ${CAD.level} מתוך ${CAD_LEVELS.length}`;
  const h = CAD.hist.slice(-10);
  $("cadProg").innerHTML = h.map(x => `<i class="${x ? "ok" : "no"}"></i>`).join("") + "<i></i>".repeat(10 - h.length);
  $("cadSteps").innerHTML = [1,2,3,4,5,6,7,8].map(d =>
    `<span class="step${open.includes(d) ? " open" : ""}${cur && cur.deg === d ? " cur" : ""}${cur && cur.sung === d && cur.sung !== cur.deg ? " sung" : ""}" data-d="${d}">${d}</span>`).join("");
  $("cadGoal").textContent = CAD.level < CAD_LEVELS.length
    ? `${h.filter(Boolean).length} נכונות מתוך ${h.length} האחרונות. ב-8 מתוך 10 עולים שלב.` : "כל הדרגות פתוחות.";
}
function cadKey(){
  const minor = S.cadMode === "minor" || (S.cadMode === "mix" && Math.random() < .5);
  const pc = Math.floor(Math.random() * 12);
  const [lo] = RANGES[S.range];
  return {pc, minor, chordT: 55 + (((pc - 55) % 12) + 12) % 12, singT: lo + (((pc - lo) % 12) + 12) % 12};
}
async function playCadence(k, id){
  const t = k.chordT, third = k.minor ? 3 : 4, sixth = k.minor ? 8 : 9;
  const prog = [
    [t - 12, t, t + third, t + 7],
    [t - 7, t, t + 5, t + sixth],
    [t - 5, t - 1, t + 5, t + 7],
    [t - 12, t, t + third, t + 7]];
  let tt = ctx.currentTime + 0.08;
  prog.forEach((ch, i) => { const dur = i === 3 ? 1.1 : 0.62; playChord(ch, tt, dur); tt += dur + 0.06; });
  await until(tt + 0.1, id);
}
function cadPick(){
  const open = CAD_LEVELS[CAD.level - 1], newest = CAD.level > 1 ? open.filter(d => !CAD_LEVELS[CAD.level - 2].includes(d)) : [];
  const w = open.map(d => { const st = CAD.stats[d]; let v = 1; if (newest.includes(d)) v += 1.5; if (st && st.a) v += 2 * (1 - st.c / st.a); return v; });
  let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
  while (r > w[i] && i < w.length - 1) r -= w[i++];
  return open[i];
}
function cadStatus(t, cls = ""){ $("cadStatus").textContent = t; $("cadStatus").className = "status " + cls; }
function cadVerdict(h, cls = ""){ $("cadVerdict").innerHTML = h; $("cadVerdict").className = "verdict " + cls; }
$("cadStart").onclick = async () => {
  try { ensureCtx(); await ensureMic(); } catch (e){ showErr(e); return; }
  $("cadStart").hidden = true; $("cadCtl").hidden = false;
  let key = null, n = 0, silent = 0, again = false, q = null;
  await labRun("cadence", () => { $("cadStart").hidden = false; $("cadCtl").hidden = true; cadStatus(""); cadRender(); }, async id => {
    LAB.replay = () => { again = true; listener = null; };
    for (;;){
      if (!again){
        if (n % 4 === 0) key = cadKey();
        n++;
        const deg = cadPick(), off = (key.minor ? DEG_MIN : DEG_MAJ)[deg];
        let target = key.singT + off; const [, hi] = RANGES[S.range]; if (target > hi) target -= 12;
        q = {deg, target, key}; LAB.cur = q;
        $("cadKey").textContent = `סולם ${noteName(key.pc)} ${key.minor ? "מינור" : "מז'ור"}`;
        $("cadDeg").innerHTML = `${deg}<small>${DEG_NAME[deg]}</small>`;
        cadVerdict(""); cadRender(q);
      }
      again = false;
      cadStatus("הקשב לקדנס");
      await playCadence(key, id);
      if (S.cadHint === "on"){ cadStatus("הטוניקה"); const e = playNote(key.singT, ctx.currentTime + 0.05, 0.8); await until(e + 0.1, id); }
      await say([`num-${q.deg}`], `דרגה ${q.deg}`, id);
      cadStatus(`שיר את דרגה ${q.deg}`, "listen");
      const v = await singN(1, id, 6500).catch(e => { if (again) return "again"; throw e; });
      if (v === "again" || again) continue;
      if (!v){
        cadVerdict("לא שמעתי אותך", "no"); await say(["nohear"], "לא שמעתי", id);
        if (++silent >= 2){ await say(["stopped"], "עצרתי", id); return; }
        again = true; continue;
      }
      silent = 0;
      const err = foldErr(v[0], q.target), ok = Math.abs(err) <= +S.tol;
      const relDeg = fold(v[0] - key.singT * 100, 600) / 100, sc = key.minor ? DEG_MIN : DEG_MAJ;
      const sungDeg = +Object.keys(sc).find(d => Math.abs(sc[d] % 12 - ((Math.round(relDeg) % 12) + 12) % 12) === 0) || null;
      const st = CAD.stats[q.deg] = CAD.stats[q.deg] || {a:0, c:0}; st.a++; if (ok) st.c++;
      CAD.hist.push(ok); if (CAD.hist.length > 10) CAD.hist = CAD.hist.slice(-10);
      logResult("cadence", ok, {deg:q.deg});
      cadRender(Object.assign({}, q, {sung: ok ? q.deg : (sungDeg === 8 ? 1 : sungDeg)}));
      const sign = err > 0 ? "+" : "";
      if (ok){
        cadVerdict(`${Math.abs(err) <= 15 ? "מדויק!" : "יפה!"}<small>דרגה ${q.deg} = ${noteName(q.target)} · ${sign}${Math.round(err)} סנט</small>`, "ok");
        cadStatus(""); chimeOk(); await sleep(400, id);
        await say([Math.abs(err) <= 15 ? "exact" : "nice"], "יפה", id);
      } else {
        const near = Math.abs(err) < 100;
        cadVerdict(`${near ? `קצת ${err > 0 ? "גבוה" : "נמוך"}` : sungDeg ? `שרת דרגה ${sungDeg}` : "לא בסולם"}<small>דרגה ${q.deg} היא ${noteName(q.target)}</small>`, "no");
        chimeNo(); await sleep(350, id);
        if (near) await say([err > 0 ? "high" : "low"], err > 0 ? "גבוה" : "נמוך", id);
        cadStatus("ככה זה נשמע: טוניקה, ואז הדרגה");
        const t0 = ctx.currentTime + 0.1; playNote(key.singT, t0, 0.7); const e = playNote(q.target, t0 + 0.8, 1.0);
        await until(e + 0.3, id);
      }
      if (levelRule(CAD, CAD_LEVELS.length)){
        cadRender(); const nw = CAD_LEVELS[CAD.level - 1].filter(d => !CAD_LEVELS[CAD.level - 2].includes(d));
        cadVerdict(`עלית שלב! נוספה דרגה ${nw.join(", ")}`, "ok"); chimeOk(); await sleep(500, id); chimeOk();
        await sleep(1200, id);
      }
      cadSave();
      await sleep(700, id);
    }
  });
  cadSave();
};
$("cadStop").onclick = () => LAB.stop?.();
$("cadReplay").onclick = () => LAB.replay?.();
let cadArm = 0;
$("cadReset").onclick = () => {
  if (Date.now() - cadArm > 4000){ cadArm = Date.now(); $("cadReset").textContent = "בטוח? הקש שוב"; setTimeout(() => $("cadReset").textContent = "התחל מחדש משלב 1", 4000); return; }
  LAB.stop?.(); CAD.level = 1; CAD.hist = []; CAD.stats = {}; cadSave(); cadRender(); $("cadReset").textContent = "אופס";
};
cadRender();
