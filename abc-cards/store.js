/* ABCStore — where the cards live on the device.
   Small data (name, time, deleted, has-picture) in localStorage under 'ninjago_abc_v4';
   the pictures themselves (data URLs) in IndexedDB, database 'ninjago_abc', store 'images', key = card key.
   The old single key 'ninjago_abc_v3' (everything incl. pictures, ~MBs) is migrated once: pictures are written
   to IndexedDB, read back and counted, and only then is the old key removed. If IndexedDB is unavailable
   (very old / locked-down browsers) everything stays in localStorage exactly as before.
   The cloud format (one item per card with name+img+t) is unchanged, so older devices keep working. */
window.ABCStore = (() => {
  const OLD = 'ninjago_abc_v3', META = 'ninjago_abc_v4', DB = 'ninjago_abc', ST = 'images';
  const hasIDB = typeof indexedDB !== 'undefined' && indexedDB !== null;
  let dbp = null;
  function db(){
    if (!dbp) dbp = new Promise((ok, bad) => {
      let r; try { r = indexedDB.open(DB, 1); } catch(e) { return bad(e); }
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(ST)) r.result.createObjectStore(ST); };
      r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error); r.onblocked = () => bad(new Error('blocked'));
    });
    return dbp;
  }
  const req = r => new Promise((ok, bad) => { r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error); });
  async function idbAll(){
    const d = await db(), tx = d.transaction(ST, 'readonly'), s = tx.objectStore(ST);
    const [keys, vals] = await Promise.all([req(s.getAllKeys()), req(s.getAll())]);
    const out = {}; keys.forEach((k, i) => { out[k] = vals[i]; }); return out;
  }
  async function idbWrite(put, del){
    const d = await db();
    await new Promise((ok, bad) => {
      const tx = d.transaction(ST, 'readwrite'), s = tx.objectStore(ST);
      Object.keys(put).forEach(k => s.put(put[k], k)); (del || []).forEach(k => s.delete(k));
      tx.oncomplete = ok; tx.onerror = () => bad(tx.error); tx.onabort = () => bad(tx.error || new Error('abort'));
    });
  }
  function readJSON(key){ try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch(e) { return null; } }
  function writeMeta(cards){
    const m = {};
    Object.keys(cards).forEach(k => { const c = cards[k] || {}; m[k] = c.del ? { del: true, t: c.t || 0 } : { name: c.name || '', t: c.t || 0, img: !!c.img }; });
    localStorage.setItem(META, JSON.stringify(m));
  }
  /* write pictures of the given keys (all keys when omitted), verify them, then write the small data */
  async function saveKeys(cards, keys){
    if (!hasIDB) { localStorage.setItem(OLD, JSON.stringify(cards)); return; }
    const ks = keys || Object.keys(cards), put = {}, del = [];
    ks.forEach(k => { const c = cards[k]; if (c && !c.del && c.img) put[k] = c.img; else del.push(k); });
    await idbWrite(put, del);
    if (Object.keys(put).length) {
      const back = await idbAll();
      const missing = Object.keys(put).filter(k => !back[k] || back[k].length !== put[k].length);
      if (missing.length) throw new Error('pictures not saved: ' + missing.join(', '));
    }
    writeMeta(cards);
  }
  async function migrate(old){
    const cards = old || {};
    await saveKeys(cards);                 // writes + verifies every picture
    const meta = readJSON(META) || {};
    const want = Object.keys(cards).filter(k => cards[k] && !cards[k].del && cards[k].img);
    const back = await idbAll();
    if (!want.every(k => back[k]) || Object.keys(cards).some(k => !(k in meta))) throw new Error('migration check failed');
    localStorage.removeItem(OLD);          // only now
    return cards;
  }
  /* the cards as the pages know them: { key: {name, img, t} | {del, t} } */
  async function load(){
    const old = readJSON(OLD);
    if (!hasIDB) return old || {};
    if (old && typeof old === 'object') {
      try { return await migrate(old); }
      catch(e) { console.warn('ABCStore: migration failed, keeping old storage', e); return old; }
    }
    const meta = readJSON(META) || {};
    let imgs = {}; try { imgs = await idbAll(); } catch(e) { console.warn('ABCStore: cannot read pictures', e); }
    const cards = {};
    Object.keys(meta).forEach(k => { const m = meta[k]; cards[k] = m.del ? { del: true, t: m.t || 0 } : { name: m.name || '', img: imgs[k] || '', t: m.t || 0 }; });
    return cards;
  }
  return { load, save: saveKeys, hasIDB, keys: { OLD, META, DB, ST } };
})();
