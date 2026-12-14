/* =====================================================================
   THE NEW PATH (trial) – chapters are gates; from each gate a path of numbered stations.
   Stations are numbered continuously along the whole path. A station opens when the one before it is done.
   Built on the classic phonics lesson: meet a sound → hear it → write it → find it in words → build a word → boss.
   Uses the main page's helpers: show, $, esc, shuffle, speak, playLetterSound, playFeedback, setupPad,
   setNav, player, saveProgress, parentMode, world, PASS.
   ===================================================================== */
const PATH = [
  { id: 1, name: 'a ו-b', letters: ['a', 'b'], steps: [
    { type: 'meet',  L: 'a', nm: 'מכירים את a' },
    { type: 'meet',  L: 'b', nm: 'מכירים את b' },
    { type: 'hear',  pool: ['a', 'b'], nm: 'שומעים ובוחרים' },
    { type: 'trace', letters: ['a', 'b'], nm: 'כותבים' },
    { type: 'first', pool: ['a', 'b'], nm: 'באיזה צליל מתחיל?' },
    { type: 'build', words: ['ab'], nm: 'בונים מילה' },
    { type: 'boss',  pool: ['a', 'b'], nm: 'הבוס של הפרק' }
  ] },
  { id: 2, name: 'e ו-g', letters: ['e', 'g'], steps: [], soon: true }
];
const STEP_IC = { meet: '👋', hear: '👂', trace: '✍️', first: '🖼️', build: '🧱', boss: '🐉' };
/* every station with its running number */
const ALL_STEPS = []; PATH.forEach(ch => ch.steps.forEach(st => { st.no = ALL_STEPS.length + 1; st.ch = ch.id; ALL_STEPS.push(st); }));

/* words that start with the plain short sound of the letter (recorded), with a picture */
const FIRST_WORDS = {
  a: [['apple', '🍎'], ['ant', '🐜'], ['axe', '🪓'], ['alligator', '🐊']],
  b: [['ball', '⚽'], ['banana', '🍌'], ['bear', '🐻'], ['bus', '🚌']]
};

function pathDone(){ const pl = player(); pl.path = pl.path || { done: {} }; return pl.path.done; }
function stepOpen(no){ return parentMode || no === 1 || !!pathDone()[no - 1]; }
function markStep(no){
  if (parentMode) return;
  pathDone()[no] = true; player().t = Date.now(); saveProgress();
}

/* ---------- the path screen: gate, then the stations hanging from it ---------- */
function renderPath(){
  const done = pathDone(), isNinja = world().id === 'ninjago';
  $('title').textContent = '🧪 המסלול החדש (ניסיון)';
  let html = '';
  PATH.forEach(ch => {
    const n = ch.steps.length, d = ch.steps.filter(s => done[s.no]).length;
    const open = ch.steps.length ? stepOpen(ch.steps[0].no) : false;
    html += `<div class="gate ${open ? '' : 'shut'}">
      <div class="beam">${isNinja ? '⛩️' : '🚪'} פרק ${ch.id}: ${ch.letters.map(l => `<bdi class="gl">${l}</bdi>`).join(' ו-')}</div>
      <div class="pillars"><span></span><div class="gsub">${ch.soon ? 'בקרוב' : open ? `${d} / ${n} תחנות` : '🔒 נפתח אחרי הבוס של הפרק הקודם'}</div><span></span></div>
    </div>`;
    if (ch.steps.length) html += `<div class="trail2">` + ch.steps.map((st, k) => {
      const o = stepOpen(st.no), isDone = !!done[st.no], here = o && !isDone;
      return `<button type="button" class="stop ${isDone ? 'done' : here ? 'here' : 'locked'} ${k % 2 ? 'r' : 'l'}" data-step="${st.no}" ${o ? '' : 'disabled'}>
        <span class="dot">${isDone ? '✓' : st.no}</span><span class="lbl">${STEP_IC[st.type]} ${st.nm}</span></button>`;
    }).join('') + `</div>`;
  });
  $('stage').innerHTML = html + `<div class="note">המסלול הישן נשאר כמו שהוא – זה מסלול ניסיון לבדיקה.</div>`;
  $('stage').querySelectorAll('[data-step]').forEach(b => b.onclick = () => show({ name: 'game', game: 'lesson', i: +b.dataset.step }));
}

/* ---------- a station ---------- */
function playLessonStep(no){
  const st = ALL_STEPS[no - 1]; if (!st) return show({ name: 'lpath' });
  $('title').textContent = `תחנה ${no} · ${STEP_IC[st.type]} ${st.nm}`;
  const finish = (msg) => {
    markStep(no); playFeedback(true); setNav(null, null); $('score').textContent = '';
    const next = ALL_STEPS[no], nextOk = next && next.ch === st.ch;
    $('stage').innerHTML = `<div class="end"><div class="big">⭐</div>${msg}<br><br>
      ${nextOk ? `<button class="btn primary" type="button" id="goNext">לתחנה ${no + 1} ⬅</button>` : ''}
      <button class="btn ${nextOk ? '' : 'primary'}" type="button" id="goPath">🗺️ למסלול</button></div>`;
    if (nextOk) $('goNext').onclick = () => show({ name: 'game', game: 'lesson', i: no + 1 });
    $('goPath').onclick = () => show({ name: 'lpath' });
  };
  ({ meet: stepMeet, hear: stepHear, trace: stepTrace, first: stepFirst, build: stepBuild, boss: stepBoss })[st.type](st, finish);
}

/* meet a sound: the letter big, its sound, a picture word that starts with it; say it out loud */
function stepMeet(st, finish){
  const L = st.L, [w, e] = FIRST_WORDS[L][0];
  $('stage').innerHTML = `
    <div class="meet">
      <div class="bigletter" dir="ltr">${L.toUpperCase()}${L}</div>
      <button type="button" class="say say-word big-say" data-say-letter="${L}">🔊 <span>הצליל של ${L}</span></button>
      <div class="meetword"><span class="mpic">${e}</span><button type="button" class="say say-word" data-say-text="${w}" dir="ltr">🔊 ${w}</button></div>
      <p class="question">שומעים את הצליל – ואומרים אותו בקול. ${w} מתחיל בצליל הזה!</p>
    </div>
    <button class="btn green next show" id="next" type="button">אמרתי את הצליל ✓</button>`;
  setTimeout(() => playLetterSound(L, () => setTimeout(() => speak(w), 300)), 300);
  $('next').onclick = () => finish(`עכשיו אתה מכיר את <b dir="ltr">${L}</b>!`);
}

/* a short quiz of n questions; ask(q, done(ok)) renders one; first-try answers count */
function runQuiz(items, ask, finish, doneMsg, pass){
  let i = 0, score = 0, firstTry = true; const scored = new Set();
  const next = () => {
    if (i >= items.length) {
      const pct = Math.round(100 * score / items.length);
      if (pass && pct < PASS) { setNav(null, null); $('score').textContent = '';
        $('stage').innerHTML = `<div class="end"><div class="big">💪</div>${score} מתוך ${items.length} בניסיון ראשון – צריך יותר כדי לעבור את הבוס.<br><br>
          <button class="btn primary" type="button" id="again">🔁 עוד פעם</button> <button class="btn" type="button" id="goPath">🗺️ למסלול</button></div>`;
        $('again').onclick = () => show({ name: 'game', game: 'lesson', i: screen.i }); $('goPath').onclick = () => show({ name: 'lpath' }); return; }
      return finish(doneMsg(score, items.length));
    }
    firstTry = true; $('score').textContent = `${i + 1} / ${items.length}  ·  ⭐ ${score}`;
    const my = i;
    ask(items[i], ok => {
      if (!ok) { firstTry = false; scored.add(my); return; }
      if (firstTry && !scored.has(my)) score++; scored.add(my);
      $('score').textContent = `${my + 1} / ${items.length}  ·  ⭐ ${score}`;
      setTimeout(() => playFeedback(true), 700);
      setTimeout(() => { if (screen.game === 'lesson' && i === my) { i++; next(); } }, 1700);
    });
    setNav(i > 0 ? () => { i--; next(); } : null, () => { i++; next(); });
  };
  next();
}
/* big letter buttons; returns nothing, calls back with right/wrong */
function letterChoices(pool, right, cb){
  return `<div class="choices" style="grid-template-columns:repeat(${pool.length}, minmax(0, 200px)); justify-content:center">${pool.map(l => `<div class="opt"><button class="choice" type="button" data-ans="${l}">${l}</button></div>`).join('')}</div>`;
}
function bindChoices(right, cb, after){
  $('stage').querySelectorAll('.choice').forEach(b => b.onclick = () => {
    if (b.dataset.ans === right) { b.classList.add('right'); $('stage').querySelectorAll('.choice').forEach(x => x.disabled = true); if (after) after(); cb(true); }
    else { b.classList.add('wrong'); playLetterSound(b.dataset.ans); cb(false); }
  });
}

/* hear a sound → pick its letter */
function stepHear(st, finish){
  const items = shuffle([...st.pool, ...st.pool, ...st.pool]);
  runQuiz(items, (L, cb) => {
    $('stage').innerHTML = `<p class="question">איזו אות עושה את הצליל הזה?</p>
      <button type="button" class="say say-word big-say" data-say-letter="${L}">🔊 <span>להקשיב</span></button>
      ${letterChoices(shuffle(st.pool))}<div class="feedback" id="feedback"></div>`;
    setTimeout(() => playLetterSound(L), 300);
    bindChoices(L, cb);
  }, finish, (s, n) => `${s} מתוך ${n} בניסיון ראשון`);
}

/* picture → which sound does it start with */
function stepFirst(st, finish){
  const items = shuffle(st.pool.flatMap(L => FIRST_WORDS[L].slice(0, 3).map(([w, e]) => ({ L, w, e }))));
  runQuiz(items, (q, cb) => {
    $('stage').innerHTML = `<div class="picture"><span class="emoji">${q.e}</span></div>
      <button type="button" class="say say-word" data-say-text="${q.w}">🔊 <span>מה המילה?</span></button>
      <p class="question">באיזה צליל המילה מתחילה?</p>
      ${letterChoices(shuffle(st.pool))}<div class="feedback" id="feedback"></div>`;
    setTimeout(() => speak(q.w), 300);
    bindChoices(q.L, cb, () => { $('feedback').innerHTML = `<span class="word" dir="ltr"><b>${q.L}</b>${q.w.slice(1)}</span> ✓`; speak(q.w); });
  }, finish, (s, n) => `${s} מתוך ${n} בניסיון ראשון`);
}

/* write each letter with the plane (the same pad as the writing station) */
function stepTrace(st, finish){
  let k = 0;
  const draw = () => {
    if (k >= st.letters.length) return finish('כתבת את כל האותיות ✓');
    const L = st.letters[k], shown = L.toUpperCase() + L;
    $('score').textContent = `${k + 1} / ${st.letters.length}`;
    $('stage').innerHTML = `<p class="question">טסים עם המטוס על <b dir="ltr">${shown}</b></p>
      <div class="rtools"><button type="button" class="say say-word" data-say-letter="${L}">🔊 הצליל</button><button type="button" class="say say-word" id="demoPad">👆 הדגמה</button><button type="button" class="say say-word" id="clearPad">🧽 מהתחלה</button></div>
      <div class="padwrap"><canvas id="pad"></canvas></div><div class="feedback" id="feedback"></div>`;
    const done = () => { playLetterSound(L); setTimeout(() => { if (screen.game === 'lesson') { k++; draw(); } }, 1400); };
    let pad = setupPad(shown, done, false);
    $('clearPad').onclick = () => { pad = setupPad(shown, done, false); };
    $('demoPad').onclick = () => pad.demo();
    setNav(k > 0 ? () => { k--; draw(); } : null, () => { k++; draw(); });
  };
  draw();
}

/* dictation: hear a word, build it from letter tiles in order */
function stepBuild(st, finish){
  runQuiz(st.words, (w, cb) => {
    const letters = w.split(''); let at = 0;
    $('stage').innerHTML = `<p class="question">שומעים – ובונים את המילה מהאותיות</p>
      <button type="button" class="say say-word big-say" data-say-text="${w}">🔊 <span>להקשיב</span></button>
      <div class="slots" dir="ltr">${letters.map((_, k) => `<span class="slot" id="slot${k}"></span>`).join('')}</div>
      <div class="tiles" dir="ltr">${shuffle(letters.slice()).map(l => `<button type="button" class="tile" data-t="${l}">${l}</button>`).join('')}</div>
      <div class="feedback" id="feedback"></div>`;
    setTimeout(() => speak(w), 300);
    $('stage').querySelectorAll('.tile').forEach(t => t.onclick = () => {
      if (t.dataset.t !== letters[at]) { t.classList.add('wrong'); setTimeout(() => t.classList.remove('wrong'), 500); playLetterSound(t.dataset.t); return cb(false); }
      $('slot' + at).textContent = t.dataset.t; $('slot' + at).classList.add('full'); t.disabled = true; t.classList.add('used'); playLetterSound(t.dataset.t); at++;
      if (at === letters.length) { $('feedback').innerHTML = `<span class="word" dir="ltr">${w}</span> ✓`; setTimeout(() => speak(w), 600); cb(true); }
    });
  }, finish, () => 'בנית את המילה ✓');
}

/* the boss: a mixed check of everything in the chapter; above PASS opens the next chapter */
function stepBoss(st, finish){
  const items = shuffle([...st.pool.flatMap(L => [{ k: 'hear', L }, { k: 'hear', L }]),
    ...st.pool.flatMap(L => FIRST_WORDS[L].slice(1, 3).map(([w, e]) => ({ k: 'first', L, w, e })))]);
  runQuiz(items, (q, cb) => {
    $('stage').innerHTML = `<div class="boss">🐉</div>` + (q.k === 'hear'
      ? `<p class="question">איזו אות עושה את הצליל הזה?</p><button type="button" class="say say-word big-say" data-say-letter="${q.L}">🔊 <span>להקשיב</span></button>`
      : `<div class="picture small"><span class="emoji">${q.e}</span></div><button type="button" class="say say-word" data-say-text="${q.w}">🔊 <span>מה המילה?</span></button><p class="question">באיזה צליל המילה מתחילה?</p>`)
      + letterChoices(shuffle(st.pool)) + `<div class="feedback" id="feedback"></div>`;
    setTimeout(() => q.k === 'hear' ? playLetterSound(q.L) : speak(q.w), 300);
    bindChoices(q.L, cb);
  }, finish, (s, n) => `ניצחת את הבוס! ${s} מתוך ${n} 🐉✨`, true);
}

/* styles for the path */
document.head.insertAdjacentHTML('beforeend', `<style>
  .gate { margin:18px auto 0; max-width:420px; text-align:center; }
  .gate .beam { background:var(--primary); color:#fff; font-size:20px; font-weight:800; padding:10px 14px; border-radius:12px 12px 4px 4px; box-shadow:0 4px 0 var(--primary-dark); }
    .gate .beam .gl { font-family:'Courier New',monospace; font-size:24px; unicode-bidi:isolate; direction:ltr; }
  .gate .pillars { display:flex; justify-content:space-between; align-items:center; height:56px; }
  .gate .pillars > span { width:16px; height:100%; background:var(--primary-dark); border-radius:0 0 4px 4px; }
  .gate .gsub { font-size:15px; color:#555; }
  .gate.shut { opacity:.55; filter:grayscale(.6); }
  .trail2 { position:relative; max-width:420px; margin:0 auto; padding:4px 0 10px; display:flex; flex-direction:column; gap:10px; }
  .trail2::before { content:''; position:absolute; top:0; bottom:0; left:50%; border-left:4px dashed #ccc; transform:translateX(-50%); }
  .stop { position:relative; z-index:1; display:flex; align-items:center; gap:10px; width:72%; background:#fff; border:3px solid #ddd; border-radius:999px; padding:6px 14px 6px 6px; font:inherit; cursor:pointer; text-align:start; }
  .stop.l { align-self:flex-start; } .stop.r { align-self:flex-end; }
  .stop .dot { flex:none; width:46px; height:46px; border-radius:50%; display:grid; place-items:center; font-size:20px; font-weight:900; background:#eee; color:#555; }
  .stop .lbl { font-size:17px; font-weight:700; }
  .stop.done { border-color:var(--ok); } .stop.done .dot { background:var(--ok); color:#fff; }
  .stop.here { border-color:var(--accent); box-shadow:0 0 0 5px var(--accent-bg); } .stop.here .dot { background:var(--accent); color:#fff; animation:pulse 1.4s ease-in-out infinite; }
  .stop.locked { cursor:default; } .stop.locked .dot, .stop.locked .lbl { opacity:.45; }
  @keyframes pulse { 50% { transform:scale(1.12); } }
  .meet { text-align:center; } .bigletter { font-family:'Courier New',monospace; font-weight:900; font-size:clamp(90px,22vw,170px); color:var(--accent-text); line-height:1; margin:6px 0 10px; }
  .meetword { display:flex; flex-direction:column; align-items:center; gap:8px; margin:14px 0 4px; } .meetword .say { margin:0; } .meetword .mpic { font-size:64px; line-height:1; }
  .slots, .tiles { display:flex; justify-content:center; gap:12px; margin:16px 0; }
  .slot { width:72px; height:84px; border:3px dashed var(--accent); border-radius:14px; display:grid; place-items:center; font:900 48px 'Courier New',monospace; color:var(--accent-text); }
  .slot.full { border-style:solid; background:var(--accent-bg); }
  .tile { width:72px; height:84px; border-radius:14px; border:3px solid var(--primary); background:#fff; font:900 48px 'Courier New',monospace; color:var(--primary); cursor:pointer; }
  .tile.used { opacity:.25; } .tile.wrong { animation:shake .4s; border-color:#c62828; }
  @keyframes shake { 25% { transform:translateX(-6px); } 75% { transform:translateX(6px); } }
  .boss { font-size:56px; text-align:center; line-height:1; }
  .newpath { display:block; margin:6px auto 14px; max-width:520px; background:var(--accent-bg); border:3px solid var(--accent); border-radius:16px; padding:12px 16px; font:inherit; font-size:18px; font-weight:800; color:var(--accent-text); cursor:pointer; width:100%; }
</style>`);
