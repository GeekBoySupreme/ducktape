/* Drop-in migration widget.
   Include this file on any page: <script src="ducktape-migrate.js"></script>
   It adds a button to the page's #topbar (before Settings); Alt+Shift+M also
   toggles the panel. The panel holds source/target fields and migrates between IndexedDB and localStorage on "Done" (+toast+reload). */
(() => {
"use strict";
if (document.getElementById("dtm-panel")) return;

const css = `
#dtm-panel{position:fixed;top:98px;right:14px;z-index:9999;display:none;background:#121317;color:#eceef2;
  border:1px solid #2c303a;border-radius:6px;box-shadow:0 12px 40px rgba(0,0,0,.6);font:13px/1.45 -apple-system,BlinkMacSystemFont,'Inter',sans-serif}
#dtm-panel.show{display:block}
#dtm-panel .h{padding:11px 14px;font-weight:600;border-bottom:1px solid #23262e}
#dtm-panel .b{padding:12px 14px;display:flex;flex-direction:column;gap:10px}
#dtm-panel label{display:flex;flex-direction:column;gap:5px;font-size:11.5px;color:#adb4c2}
#dtm-panel .storage-row{display:grid;grid-template-columns:112px 1fr;gap:6px}
#dtm-panel input,#dtm-panel select{height:30px;padding:0 9px;border-radius:3px;border:1px solid #2c303a;background:#16181d;color:#eceef2;font-size:12.5px;outline:none}
#dtm-panel input:focus{border-color:#4e74f8}
#dtm-panel .f{display:flex;align-items:center;gap:6px;padding:11px 14px;border-top:1px solid #23262e}
#dtm-panel .f .msg{flex:1;font-size:11px;color:#adb4c2;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#dtm-panel .btn{height:26px;padding:0 11px;border:none;border-radius:3px;font-size:11.5px;font-weight:500;cursor:pointer;color:#eceef2;background:#23262e}
#dtm-panel .btn:hover{background:#2c303a}
#dtm-panel .btn.primary{background:#4e74f8;color:#fff}
#dtm-panel .btn.primary:hover{background:#3f5ecc}
#dtm-panel .btn:disabled{opacity:.55;cursor:not-allowed}
#dtm-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:10000;display:none;gap:8px;align-items:center;
  padding:9px 15px;border-radius:3px;background:#23262e;color:#eceef2;font:12.5px -apple-system,BlinkMacSystemFont,sans-serif;
  border:1px solid #2c303a;box-shadow:0 12px 40px rgba(0,0,0,.6)}
`;
const style = document.createElement("style");
style.textContent = css;
document.head.appendChild(style);

const ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>`;

const topbar = document.getElementById("topbar");
let btn = null;
if (topbar) {
  btn = document.createElement("button");
  btn.id = "dtm-btn"; btn.className = "tbtn icon"; btn.title = "Migrate legacy data"; btn.innerHTML = ICON;
  const settings = document.getElementById("btn-settings");
  settings && settings.parentNode === topbar ? topbar.insertBefore(btn, settings) : topbar.appendChild(btn);
}

const panel = document.createElement("div");
panel.id = "dtm-panel";
panel.innerHTML = `
  <div class="h">Migrate legacy data</div>
  <div class="b">
    <label>Source<div class="storage-row"><select id="dtm-src-kind"><option value="idb">IndexedDB</option><option value="ls">localStorage</option></select><input id="dtm-src" value="patchwork" spellcheck="false"></div></label>
    <label>Destination<div class="storage-row"><select id="dtm-dst-kind"><option value="idb">IndexedDB</option><option value="ls">localStorage</option></select><input id="dtm-dst" value="ducktape" spellcheck="false"></div></label>
  </div>
  <div class="f"><span class="msg" id="dtm-msg">Copies matching stores and prefixed keys.</span>
    <button class="btn" id="dtm-cancel">Cancel</button><button class="btn primary" id="dtm-done">Done</button></div>`;
document.body.appendChild(panel);

const $ = s => panel.querySelector(s);
const msg = $("#dtm-msg"), doneBtn = $("#dtm-done");

function toast(text) {
  let t = document.createElement("div"); t.id = "dtm-toast"; t.textContent = text;
  document.body.appendChild(t); t.style.display = "flex";
  setTimeout(() => { t.style.display = "none"; t.remove(); }, 2600);
}

function togglePanel() {
  const show = !panel.classList.contains("show");
  if (show && btn) {
    const r = btn.getBoundingClientRect(), pw = 280;
    panel.style.left = Math.max(6, Math.min(innerWidth - pw - 6, r.right - pw)) + "px";
    panel.style.top = (r.bottom + 10) + "px";
    panel.style.right = "auto";
  }
  panel.classList.toggle("show", show);
}

if (btn) btn.addEventListener("click", togglePanel);
document.addEventListener("keydown", e => {
  if (e.altKey && e.shiftKey && e.code === "KeyM") { e.preventDefault(); togglePanel(); }
});
$("#dtm-cancel").addEventListener("click", () => panel.classList.remove("show"));

const openSrc = name => new Promise((ok, no) => {
  const r = indexedDB.open(name); let missing = false;
  r.onupgradeneeded = () => { missing = true; r.transaction.abort(); };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(new Error(missing ? `No IndexedDB named "${name}"` : "Open failed"));
});
const openDst = name => new Promise((ok, no) => { const r = indexedDB.open(name); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const allRows = (db, store) => new Promise((ok, no) => { const r = db.transaction(store).objectStore(store).getAll(); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const allEntries = (db, store) => new Promise((ok, no) => {
  const tx = db.transaction(store), st = tx.objectStore(store), rows = st.getAll(), keys = st.getAllKeys();
  tx.oncomplete = () => ok(rows.result.map((value, i) => ({ key: keys.result[i], value })));
  tx.onerror = () => no(tx.error);
});
const putRows = (db, store, rows) => new Promise((ok, no) => { const tx = db.transaction(store, "readwrite"), st = tx.objectStore(store); rows.forEach(row => st.put(row)); tx.oncomplete = ok; tx.onerror = () => no(tx.error); });
const parseValue = value => { try { return JSON.parse(value); } catch (_) { return value; } };
const stringifyValue = value => typeof value === "string" ? value : JSON.stringify(value);

async function migrateIDB(src, dst) {
  const s = await openSrc(src); const d = await openDst(dst); let n = 0;
  for (const store of s.objectStoreNames) {
    if (!d.objectStoreNames.contains(store)) continue;
    const rows = await allRows(s, store);
    await putRows(d, store, rows); n += rows.length;
  }
  const aw = localStorage.getItem(src + "_active_world");
  if (aw) localStorage.setItem(dst + "_active_world", aw);
  s.close(); d.close(); return n;
}
function migrateLS(src, dst) {
  const entries = [];
  for (let i = 0; i < localStorage.length; i++) entries.push([localStorage.key(i), localStorage.getItem(localStorage.key(i))]);
  let n = 0;
  for (const [k, value] of entries) {
    if (!k.startsWith(src + "_")) continue;
    localStorage.setItem(dst + k.slice(src.length), value); n++;
  }
  return n;
}

async function migrateIDBToLS(src, dst) {
  const db = await openSrc(src); let n = 0;
  for (const store of db.objectStoreNames) {
    const entries = await allEntries(db, store);
    for (const { key, value } of entries) {
      let suffix;
      if (store === "kv" && value && Object.prototype.hasOwnProperty.call(value, "k")) suffix = value.k;
      else suffix = `${store.replace(/s$/, "")}_${encodeURIComponent(String(key))}`;
      const storedValue = store === "kv" && value && Object.prototype.hasOwnProperty.call(value, "v") ? value.v : value;
      localStorage.setItem(`${dst}_${suffix}`, stringifyValue(storedValue)); n++;
    }
  }
  const activeWorld = localStorage.getItem(src + "_active_world");
  if (activeWorld) localStorage.setItem(dst + "_active_world", activeWorld);
  db.close(); return n;
}

async function migrateLSToIDB(src, dst) {
  const db = await openDst(dst);
  if (!db.objectStoreNames.length) { db.close(); throw new Error(`IndexedDB "${dst}" has no object stores`); }
  const entries = [];
  for (let i = 0; i < localStorage.length; i++) entries.push([localStorage.key(i), localStorage.getItem(localStorage.key(i))]);
  const rowsByStore = new Map(); let n = 0;
  const add = (store, row) => rowsByStore.set(store, [...(rowsByStore.get(store) || []), row]);
  for (const [key, rawValue] of entries) {
    if (!key.startsWith(src + "_")) continue;
    const suffix = key.slice(src.length + 1), value = parseValue(rawValue);
    if (suffix === "active_world") { localStorage.setItem(dst + "_active_world", rawValue); continue; }
    const record = suffix.match(/^(world|checkpoint)_(.+)$/);
    if (record && db.objectStoreNames.contains(record[1] + "s")) add(record[1] + "s", value);
    else if (db.objectStoreNames.contains("kv")) add("kv", { k: suffix, v: value });
    else {
      const store = [...db.objectStoreNames].find(name => suffix.startsWith(name.replace(/s$/, "") + "_"));
      if (store) add(store, value);
    }
  }
  for (const [store, rows] of rowsByStore) { await putRows(db, store, rows); n += rows.length; }
  db.close(); return n;
}

function migrate(srcKind, dstKind, src, dst) {
  if (srcKind === "idb" && dstKind === "idb") return migrateIDB(src, dst);
  if (srcKind === "ls" && dstKind === "ls") return migrateLS(src, dst);
  if (srcKind === "idb") return migrateIDBToLS(src, dst);
  return migrateLSToIDB(src, dst);
}

doneBtn.addEventListener("click", async () => {
  const srcKind = $("#dtm-src-kind").value, dstKind = $("#dtm-dst-kind").value;
  const src = $("#dtm-src").value.trim(), dst = $("#dtm-dst").value.trim();
  if (!src || !dst || (srcKind === dstKind && src === dst)) { msg.textContent = "Enter distinct source and destination locations."; return; }
  doneBtn.disabled = true; msg.textContent = "Migrating…";
  try {
    const n = await migrate(srcKind, dstKind, src, dst);
    msg.textContent = `Done — ${n} record${n === 1 ? "" : "s"} moved.`;
    toast(`Migration complete · ${n} record${n === 1 ? "" : "s"} moved`);
    setTimeout(() => location.reload(), 900);
  } catch (err) {
    msg.textContent = err.message || "Migration failed"; doneBtn.disabled = false;
  }
});
})();
