/* =================================================================
   SAMPARK LODGE — BOOKING MANAGER V2
   Vanilla JS. Modules: Config · Icons · Store · Dates · Sync ·
   UI · Auth · Router · Calendar · Bookings · Vendors · Dashboard ·
   Analytics · Search · Backup · Boot.
   localStorage is the source of truth; Google Apps Script is the
   shared cache (offline-first, silent sync).
   ================================================================= */

/* ================= CONFIG ================= */
// Copied verbatim from calendar.html (legacy backend endpoint).
const API_URL = "https://script.google.com/macros/s/AKfycbzts3-BHw_-Vhm0S5j3P5s6ZtioILUQxp0kN_AFqe7yiAyPWFN69KTgESIMfOJYzPtU6w/exec";

// The three secret access numbers — order-insensitive. Single edit point.
const SECRET_NUMBERS = [9, 8, 3];

const LS_KEY = "sampark_v2";
const SESSION_KEY = "sampark_unlocked";

const MONTHS = ["January","February","March","April","May","June",
  "July","August","September","October","November","December"];
const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const SLOTS = [
  { key: "Morning",  bn: "সকাল" },
  { key: "Day",      bn: "দিন" },
  { key: "Night",    bn: "রাত্রি" },
  { key: "Full Day", bn: "সম্পূর্ণ দিন" },
];
const slotIndex = k => Math.max(0, SLOTS.findIndex(s => s.key === k));

const FUNCTION_TYPES = ["Wedding","Birthday","Reception","Corporate","Others"];

const VENDOR_CATEGORIES = [
  { key: "decorator",   label: "Decorator",         icon: "decorator" },
  { key: "electrician", label: "Electrician",       icon: "electrician" },
  { key: "tableChair",  label: "Table & Chair",     icon: "tableChair" },
  { key: "soundSystem", label: "Sound System",      icon: "soundSystem" },
  { key: "chairCover",  label: "Chair Cover / Cloth",icon: "chairCover" },
  { key: "others",      label: "Others",            icon: "others" },
];
const SINGLE_CATS = ["decorator","electrician","tableChair","soundSystem","chairCover"];
const catLabel = k => (VENDOR_CATEGORIES.find(c => c.key === k) || {}).label || k;

/* ================= ICONS (one coherent stroke set) ================= */
const _svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC = {
  calendar: _svg('<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>'),
  grid:     _svg('<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>'),
  folder:   _svg('<path d="M3 7a2 2 0 0 1 2-2h3.5l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  more:     _svg('<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>'),
  plus:     _svg('<path d="M12 5.5v13M5.5 12h13"/>'),
  search:   _svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
  chart:    _svg('<path d="M4 20V11M10 20V4M16 20v-7M4 20.5h16.5"/>'),
  download: _svg('<path d="M12 3.5v11m0 0 4-4m-4 4-4-4M5 20.5h14"/>'),
  upload:   _svg('<path d="M12 20.5V9.5m0 0 4 4m-4-4-4 4M5 3.5h14"/>'),
  refresh:  _svg('<path d="M20.5 12a8.5 8.5 0 1 1-2.4-6M20.5 4.5V9h-4.5"/>'),
  chevron:  _svg('<path d="m9 5.5 6.5 6.5L9 18.5"/>'),
  chevronL: _svg('<path d="m15 5.5-6.5 6.5L15 18.5"/>'),
  x:        _svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  phone:    _svg('<path d="M5 4.5h3.5l1.8 4.5-2.4 1.6a11.5 11.5 0 0 0 5 5l1.6-2.4 4.5 1.8V19a2 2 0 0 1-2 2A15.5 15.5 0 0 1 3 6.5a2 2 0 0 1 2-2z"/>'),
  user:     _svg('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>'),
  users:    _svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20.5a6.5 6.5 0 0 1 13 0"/><path d="M16 5a3.5 3.5 0 0 1 0 6M21.5 20.5a6.5 6.5 0 0 0-4-6"/>'),
  clock:    _svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.2l3.2 2"/>'),
  trash:    _svg('<path d="M4 6.5h16M9.5 6.5V4h5v2.5M6.5 6.5l1 13.5h9l1-13.5"/>'),
  edit:     _svg('<path d="M4 20h4L19.5 8.5l-4-4L4 16z"/><path d="M14 6l4 4"/>'),
  check:    _svg('<path d="M5 13l4.5 4.5L19.5 7"/>'),
  pin:      _svg('<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  home:     _svg('<path d="M4 11.5 12 4l8 7.5M6 10v10h12V10"/>'),
  cash:     _svg('<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.5"/>'),
  // vendor category glyphs
  decorator:  _svg('<path d="M12 3l1.7 5L19 9.5l-5.3 1.5L12 16l-1.7-5L5 9.5 10.3 8z"/>'),
  electrician:_svg('<path d="M13 2 5 13h5l-1 9 9-12h-5z" fill="currentColor" stroke="none"/>'),
  tableChair: _svg('<path d="M3.5 10h17M5 10l1 10M18 10l1 10M8 10V6.5h8V10"/>'),
  soundSystem:_svg('<path d="M11 5 6.5 9H3.5v6H6.5L11 19z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  chairCover: _svg('<path d="M6.5 4h11v7.5a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4zM9 15.5V20M15 15.5V20"/>'),
  others:     _svg('<circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none"/>'),
};

/* ================= STORE ================= */
let DB = null;

function blankDB() {
  return { version: 2, bookings: {}, vendors: {},
    meta: { lastSync: null, secretNumbers: SECRET_NUMBERS.slice() } };
}
function loadDB() {
  try { DB = JSON.parse(localStorage.getItem(LS_KEY)) || blankDB(); }
  catch { DB = blankDB(); }
  if (!DB.bookings) DB.bookings = {};
  if (!DB.vendors) DB.vendors = {};
  if (!DB.meta) DB.meta = { lastSync: null, secretNumbers: SECRET_NUMBERS.slice() };
}
function persist() { try { localStorage.setItem(LS_KEY, JSON.stringify(DB)); } catch {} }
function genId(p) { return p + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

// Normalize a booking object so reads are always safe.
function normBooking(b) {
  b.customer = b.customer || { name: "", phone: "", altPhone: "", address: "" };
  b.finance = b.finance || { total: 0, advance: 0 };
  b.vendors = b.vendors || {};
  SINGLE_CATS.forEach(c => { if (!(c in b.vendors)) b.vendors[c] = null; });
  if (!Array.isArray(b.vendors.others)) b.vendors.others = [];
  if (!b.functionType) b.functionType = "Others";
  if (!b.slot) b.slot = "Full Day";
  return b;
}
const allBookings = () => Object.values(DB.bookings).map(normBooking);
const allVendors  = () => Object.values(DB.vendors);
const bookingsOn  = d => allBookings().filter(b => b.date === d)
  .sort((a, b) => slotIndex(a.slot) - slotIndex(b.slot));
const vendorsIn   = cat => allVendors().filter(v => v.category === cat)
  .sort((a, b) => a.name.localeCompare(b.name));
const vendorById  = id => (id ? DB.vendors[id] : null);
const dueOf       = b => Math.max(0, (Number(b.finance.total) || 0) - (Number(b.finance.advance) || 0));

/* ================= DATES ================= */
function pad(n) { return String(n).padStart(2, "0"); }
function ymd(y, m, d) { return `${y}-${pad(m + 1)}-${pad(d)}`; }
function todayStr() { const t = new Date(); return ymd(t.getFullYear(), t.getMonth(), t.getDate()); }
function parseYMD(s) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
function bookingStatus(dateStr) {
  const t = todayStr();
  if (dateStr === t) return "today";
  return dateStr > t ? "upcoming" : "completed";
}
function niceDate(dateStr) {
  return parseYMD(dateStr).toLocaleDateString("en-GB",
    { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}
function money(n) { return "₹" + (Number(n) || 0).toLocaleString("en-IN"); }

// --- Bengali Panjika (copied verbatim from calendar.html:getBengaliDate) ---
function getBengaliDate(jsDate) {
  const y = jsDate.getFullYear(), m = jsDate.getMonth(), d = jsDate.getDate();
  const starts = [
    new Date(y-1,11,16), new Date(y,0,15), new Date(y,1,14), new Date(y,2,15),
    new Date(y,3,14), new Date(y,4,15), new Date(y,5,15), new Date(y,6,16),
    new Date(y,7,16), new Date(y,8,16), new Date(y,9,16), new Date(y,10,15),
    new Date(y,11,16) // Poush of THIS year y (wraps back to month index 0) — closes the Nov15-Dec31 gap
  ];
  const monthNames = ["পৌষ","মাঘ","ফাল্গুন","চৈত্র","বৈশাখ","জ্যৈষ্ঠ","আষাঢ়","শ্রাবণ","ভাদ্র","আশ্বিন","কার্তিক","অগ্রহায়ণ"];

  let bnMonthIndex = 0, bnDay = 1;
  for(let i=12; i>=0; i--) {
    if(jsDate >= starts[i]) {
      bnMonthIndex = i % 12;
      const diffTime = Math.abs(jsDate - starts[i]);
      bnDay = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      break;
    }
  }
  if(jsDate < starts[0]) { bnMonthIndex = 0; bnDay = d + 16; }

  const toBnNum = n => n.toString().replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
  return `${toBnNum(bnDay)} ${monthNames[bnMonthIndex]}`;
}

/* ================= UI HELPERS ================= */
const $ = s => document.querySelector(s);
function h(html) { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[c])); }

let toastTimer;
function toast(msg, kind = "", undo) {
  const t = $("#toast");
  const ic = kind === "ok" ? IC.check : kind === "err" ? IC.x : "";
  t.className = "toast " + kind;
  t.innerHTML = `${ic ? `<span class="t-ic">${ic}</span>` : ""}<span>${esc(msg)}</span>`;
  if (undo) {
    const b = h(`<button class="t-undo">Undo</button>`);
    b.onclick = () => { clearTimeout(toastTimer); hideToast(); undo(); };
    t.appendChild(b);
  }
  requestAnimationFrame(() => t.classList.add("in"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, undo ? 5200 : 2600);
}
function hideToast() { $("#toast").classList.remove("in"); }

/* ---- Bottom-sheet stack (supports nesting: form → picker → quick-create) ---- */
const sheetStack = [];
function openSheet({ title, subtitle, body, actions, onClose }) {
  const root = $("#sheet-root");
  const scrim = h(`<div class="scrim"></div>`);
  const sheet = h(`<div class="sheet" role="dialog" aria-modal="true"></div>`);
  sheet.appendChild(h(`<div class="sheet-handle"></div>`));

  const head = h(`<div class="sheet-head">
      <div class="sheet-title">${esc(title)}${subtitle ? `<small>${esc(subtitle)}</small>` : ""}</div>
    </div>`);
  const x = h(`<button class="sheet-x" aria-label="Close">${IC.x}</button>`);
  head.appendChild(x);
  sheet.appendChild(head);

  const bodyWrap = h(`<div class="sheet-body"></div>`);
  if (typeof body === "string") bodyWrap.innerHTML = body;
  else if (body) bodyWrap.appendChild(body);
  bodyWrap.querySelectorAll("form").forEach(f => f.addEventListener("submit", e => e.preventDefault()));
  sheet.appendChild(bodyWrap);

  if (actions && actions.length) {
    const act = h(`<div class="sheet-actions"></div>`);
    actions.forEach(a => {
      const btn = h(`<button class="btn ${a.cls || "btn-ghost"}">${a.icon ? a.icon : ""}${esc(a.label)}</button>`);
      btn.onclick = a.onClick;
      if (a.flexNone) btn.style.flex = "none";
      act.appendChild(btn);
    });
    sheet.appendChild(act);
  }

  root.appendChild(scrim); root.appendChild(sheet);
  const entry = { scrim, sheet, onClose };
  sheetStack.push(entry);
  scrim.addEventListener("click", () => closeSheet());
  x.addEventListener("click", () => closeSheet());
  requestAnimationFrame(() => { scrim.classList.add("in"); sheet.classList.add("in"); });
  document.body.style.overflow = "hidden";
  return { close: () => closeSheet(entry), body: bodyWrap, sheet };
}
function closeSheet(entry) {
  if (!sheetStack.length) return;
  const e = entry || sheetStack[sheetStack.length - 1];
  const i = sheetStack.indexOf(e);
  if (i === -1) return;
  sheetStack.splice(i, 1);
  e.scrim.classList.remove("in"); e.sheet.classList.remove("in");
  setTimeout(() => { e.scrim.remove(); e.sheet.remove(); }, 340);
  if (e.onClose) e.onClose();
  if (!sheetStack.length) document.body.style.overflow = "";
}
document.addEventListener("keydown", e => { if (e.key === "Escape" && sheetStack.length) closeSheet(); });

/* ================= SYNC ================= */
let syncing = false;
function setSyncState(state, text) {
  const chip = $("#sync-chip"), dot = $("#sync-dot"), txt = $("#sync-text");
  if (chip) chip.dataset.state = state;
  if (txt) txt.textContent = text;
}
function syncSubtitle() {
  const el = $("#more-synctext");
  if (!el) return;
  el.textContent = DB.meta.lastSync
    ? "Last synced " + new Date(DB.meta.lastSync).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : "Not synced yet";
}

// Serialize all V2 bookings for a date, POST to backend (empty note = delete).
async function pushDate(dateStr) {
  const arr = bookingsOn(dateStr);
  const note = arr.length ? JSON.stringify(arr) : "";
  const fd = new URLSearchParams();
  fd.append("date", dateStr); fd.append("note", note);
  try { await fetch(API_URL, { method: "POST", mode: "no-cors", body: fd }); }
  catch (e) { setSyncState("offline", "Offline"); }
}

// Merge remote rows into local. Handles V2-JSON notes and legacy "Slot - text".
function mergeRemote(rows) {
  let changed = false;
  rows.forEach(item => {
    const date = item.date, raw = (item.note || "").trim();
    if (!raw) return;
    let parsed = null;
    try { const p = JSON.parse(raw); if (Array.isArray(p)) parsed = p; else if (p && p.id) parsed = [p]; } catch {}
    if (parsed) {
      parsed.forEach(rb => {
        if (!rb || !rb.id) return;
        normBooking(rb);
        const local = DB.bookings[rb.id];
        if (!local || (rb.updatedAt || "") > (local.updatedAt || "")) { DB.bookings[rb.id] = rb; changed = true; }
      });
    } else {
      // Legacy "Slot - details" — deterministic id keeps re-imports idempotent.
      const id = "legacy_" + date;
      if (!DB.bookings[id]) {
        let slot = "Full Day", details = raw;
        const sep = " - ", ix = raw.indexOf(sep);
        if (ix > -1 && SLOTS.some(s => s.key === raw.slice(0, ix))) {
          slot = raw.slice(0, ix); details = raw.slice(ix + sep.length);
        }
        DB.bookings[id] = normBooking({
          id, date, slot,
          customer: { name: "", phone: "", altPhone: "", address: "" },
          functionType: "Others", guestCount: "",
          finance: { total: 0, advance: 0 },
          vendors: { decorator: null, electrician: null, tableChair: null, soundSystem: null, chairCover: null, others: [] },
          notes: details, createdAt: new Date().toISOString(), updatedAt: "1970-01-01T00:00:00.000Z", legacy: true,
        });
        changed = true;
      }
    }
  });
  return changed;
}

async function syncNow(silent) {
  if (syncing) return;
  syncing = true;
  setSyncState("syncing", "Syncing…");
  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    const changed = mergeRemote(Array.isArray(data) ? data : []);
    DB.meta.lastSync = new Date().toISOString();
    persist();
    if (changed) rerender();
    setSyncState("ok", "Synced");
    syncSubtitle();
    if (!silent) toast("Synced with cloud", "ok");
  } catch (e) {
    setSyncState("offline", "Offline");
    if (!silent) toast("Offline — changes saved locally", "err");
  } finally { syncing = false; }
}

// Save a booking: local first (source of truth), then optimistic push.
function saveBooking(b, prevDate) {
  b.updatedAt = new Date().toISOString();
  if (!b.createdAt) b.createdAt = b.updatedAt;
  DB.bookings[b.id] = b;
  persist();
  pushDate(b.date);
  if (prevDate && prevDate !== b.date) pushDate(prevDate);
}
function deleteBooking(id) {
  const b = DB.bookings[id]; if (!b) return;
  const date = b.date;
  delete DB.bookings[id];
  persist();
  pushDate(date);
}

/* ================= AUTH ================= */
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function buildAuthGrid() {
  const grid = $("#auth-grid");
  grid.classList.remove("shake", "ok");
  grid.innerHTML = "";
  const picked = new Set();
  const nums = shuffle(Array.from({ length: 16 }, (_, i) => i + 1));
  nums.forEach(n => {
    const cell = h(`<button class="auth-cell" type="button" aria-label="${n}">${n}</button>`);
    cell.onclick = () => {
      if (cell.classList.contains("sel")) return;
      cell.classList.add("sel"); picked.add(n);
      if (picked.size === 3) evaluate();
    };
    grid.appendChild(cell);
  });
  function evaluate() {
    const secret = new Set(DB.meta.secretNumbers || SECRET_NUMBERS);
    const ok = secret.size === picked.size && [...picked].every(n => secret.has(n));
    if (ok) {
      grid.classList.add("ok");
      setTimeout(unlock, 360);
    } else {
      grid.classList.add("shake");
      setTimeout(buildAuthGrid, 420);
    }
  }
}
function unlock() {
  try { sessionStorage.setItem(SESSION_KEY, "1"); } catch {}
  $("#auth").hidden = true;
  $("#app").hidden = false;
  bootApp();
}

/* ================= ROUTER ================= */
const PRIMARY = ["calendar", "dashboard", "info", "more"];
let currentTab = "calendar";
let returnTab = "more";

function navigate(view, isSub) {
  document.querySelectorAll(".view").forEach(v => { v.hidden = v.id !== "view-" + view; });
  if (!isSub && PRIMARY.includes(view)) {
    currentTab = view;
    document.querySelectorAll(".tab").forEach(t => t.classList.toggle("is-active", t.dataset.view === view));
  }
  // FAB only on calendar & dashboard
  $("#fab").hidden = !(view === "calendar" || view === "dashboard");
  window.scrollTo({ top: 0 });
  if (view === "calendar") renderCalendar();
  if (view === "dashboard") renderDashboard();
  if (view === "info") renderInfo();
  if (view === "more") syncSubtitle();
  if (view === "analytics") renderAnalytics();
  if (view === "search") { const i = $("#search-input"); setTimeout(() => i.focus(), 260); renderSearch(); }
}
function openSub(view) { returnTab = currentTab; navigate(view, true); }

function rerender() {
  if (!$("#app") || $("#app").hidden) return;
  renderCalendar();
  if (!$("#view-dashboard").hidden) renderDashboard();
  if (!$("#view-info").hidden) renderInfo();
  if (!$("#view-analytics").hidden) renderAnalytics();
  if (!$("#view-search").hidden) renderSearch();
}

/* ================= CALENDAR ================= */
let calY, calM;

// Full-cell fill for a day: single type = solid color; multiple distinct
// types = equal-width hard-stop gradient split (diagonal, kept simple).
function dayFill(types) {
  // CSS custom property names are case-sensitive: --ft-wedding, not --ft-Wedding.
  if (types.length === 1) return `var(--ft-${types[0].toLowerCase()})`;
  const n = types.length;
  const stops = types.map((t, i) =>
    `var(--ft-${t.toLowerCase()}) ${(i / n * 100).toFixed(2)}% ${((i + 1) / n * 100).toFixed(2)}%`);
  return `linear-gradient(135deg, ${stops.join(", ")})`;
}

function renderCalendar() {
  const grid = $("#cal-grid");
  if (!grid) return;
  $("#cal-title").textContent = MONTHS[calM];
  $("#cal-month-label").textContent = MONTHS[calM];
  $("#cal-year-label").textContent = calY;

  const first = new Date(calY, calM, 1).getDay();
  const days = new Date(calY, calM + 1, 0).getDate();
  const today = todayStr();
  let html = "";
  for (let i = 0; i < first; i++) html += `<div class="day empty"></div>`;
  for (let d = 1; d <= days; d++) {
    const ds = ymd(calY, calM, d);
    const list = bookingsOn(ds);
    const bn = getBengaliDate(new Date(calY, calM, d));
    const cls = ["day"];
    let fillAttr = "";
    let count = "";
    if (list.length) {
      cls.push("booked", "filled");
      const types = [...new Set(list.map(b => b.functionType))];
      fillAttr = ` style="background:${dayFill(types)}"`;
      if (list.length > 1) count = `<span class="day-count">${list.length}</span>`;
    }
    if (ds === today) cls.push("today");
    html += `<button class="${cls.join(" ")}" data-date="${ds}"${fillAttr}>
      <span class="day-num">${d}</span>
      <span class="day-bn">${bn}</span>${count}</button>`;
  }
  grid.innerHTML = html;
  renderLegend();
}
function renderLegend() {
  const el = $("#cal-legend");
  el.innerHTML = FUNCTION_TYPES.map(f =>
    `<span class="legend-item"><span class="legend-swatch ft-${f}"></span>${f}</span>`).join("");
}
function changeMonth(dir) {
  calM += dir;
  if (calM < 0) { calM = 11; calY--; }
  if (calM > 11) { calM = 0; calY++; }
  const g = $("#cal-grid");
  g.style.setProperty("--dir", dir > 0 ? "24px" : "-24px");
  g.classList.remove("swipe-out"); void g.offsetWidth; g.classList.add("swipe-out");
  renderCalendar();
}
function openYearPicker() {
  const body = h(`<div class="stack"></div>`);
  const now = new Date().getFullYear();
  for (let y = now + 3; y >= now - 6; y--) {
    const btn = h(`<button class="row-btn"><span class="row-txt"><strong>${y}</strong></span>${y === calY ? `<span class="row-chev fg-Reception">${IC.check}</span>` : ""}</button>`);
    btn.onclick = () => { calY = y; renderCalendar(); handle.close(); };
    body.appendChild(btn);
  }
  const handle = openSheet({ title: "Jump to year", body });
}

/* ================= BOOKINGS ================= */
// Day sheet — list bookings on a date (+ add).
function openDaySheet(dateStr) {
  const list = bookingsOn(dateStr);
  const body = h(`<div class="stack"></div>`);
  const addBooking = () => { handle.close(); openBookingForm(null, dateStr); };
  let actions;
  if (!list.length) {
    // Empty day → adding is the one job; big primary action dominates.
    body.appendChild(h(`<div class="empty"><div class="empty-emoji">✦</div>
      <div class="empty-title">No bookings yet</div>
      <div class="empty-note">This date is free.</div></div>`));
    actions = [{ label: "Add booking", cls: "btn-primary", icon: IC.plus, onClick: addBooking }];
  } else {
    // Day has bookings → details first; adding becomes a quiet secondary action.
    list.forEach(b => body.appendChild(bookingCard(b, () => { handle.close(); openDetail(b.id); })));
    const add = h(`<button type="button" class="day-add-secondary">${IC.plus}Add another booking</button>`);
    add.onclick = addBooking;
    body.appendChild(add);
    actions = [];
  }
  const handle = openSheet({
    title: niceDate(dateStr),
    subtitle: getBengaliDate(parseYMD(dateStr)),
    body,
    actions,
  });
}

function bookingCard(b, onClick) {
  const due = dueOf(b);
  const nameCls = b.customer.name ? "" : "empty-name";
  const card = h(`<button class="bcard">
    <span class="bcard-rail ft-${b.functionType}"></span>
    <span class="bcard-main">
      <span class="bcard-name ${nameCls}">${esc(b.customer.name || "Unnamed booking")}${b.legacy ? '<span class="legacy-badge">V1</span>' : ''}</span>
      <span class="bcard-sub"><span class="bcard-ft fg-${b.functionType}">${b.functionType}</span>· ${esc(b.slot)}${b.customer.phone ? " · " + esc(b.customer.phone) : ""}</span>
    </span>
    <span class="bcard-end">
      ${b.finance.total ? `<span class="bcard-amt">${money(b.finance.total)}</span>` : ""}
      ${due > 0 ? `<span class="pill due">${money(due)} due</span>` : (b.finance.total ? `<span class="pill paid">Paid</span>` : "")}
    </span></button>`);
  card.onclick = onClick;
  return card;
}

// Detail view (read-only, everything on one screen).
function openDetail(id) {
  const b = normBooking(DB.bookings[id]); if (!b) return;
  const due = dueOf(b);
  const body = h(`<div></div>`);
  body.innerHTML = `
    <div class="detail-hero">
      <div class="detail-ftline fg-${b.functionType}"><span class="legend-swatch ft-${b.functionType}"></span>${b.functionType}${b.legacy ? '<span class="legacy-badge">Imported from V1</span>' : ''}</div>
      <div class="detail-name ${b.customer.name ? "" : "empty-name"}">${esc(b.customer.name || "Unnamed booking")}</div>
      <div class="detail-meta">
        <span>${IC.calendar}${niceDate(b.date)}</span>
        <span>${IC.clock}${esc(b.slot)}</span>
        ${b.guestCount ? `<span>${IC.users}${esc(b.guestCount)} guests</span>` : ""}
      </div>
    </div>
    <div class="money-row">
      <div class="money"><div class="money-val">${money(b.finance.total)}</div><div class="money-lbl">Total</div></div>
      <div class="money paid"><div class="money-val">${money(b.finance.advance)}</div><div class="money-lbl">Advance</div></div>
      <div class="money due"><div class="money-val">${money(due)}</div><div class="money-lbl">Due</div></div>
    </div>`;

  // Contact
  if (b.customer.phone || b.customer.altPhone || b.customer.address) {
    body.appendChild(h(`<div class="detail-sec-title">Customer</div>`));
    if (b.customer.phone) body.appendChild(contactRow("Phone", b.customer.phone, "tel:" + b.customer.phone));
    if (b.customer.altPhone) body.appendChild(contactRow("Alternate", b.customer.altPhone, "tel:" + b.customer.altPhone));
    if (b.customer.address) body.appendChild(h(`<div class="detail-notes" style="margin-bottom:8px">${esc(b.customer.address)}</div>`));
  }

  // Vendors
  const vends = [];
  SINGLE_CATS.forEach(c => { const v = vendorById(b.vendors[c]); if (v) vends.push([c, v]); });
  (b.vendors.others || []).forEach(id => { const v = vendorById(id); if (v) vends.push(["others", v]); });
  if (vends.length) {
    body.appendChild(h(`<div class="detail-sec-title">Assigned vendors</div>`));
    vends.forEach(([c, v]) => {
      const row = h(`<div class="detail-vendor">
        <span class="row-ic">${IC[VENDOR_CATEGORIES.find(x => x.key === c).icon]}</span>
        <span><span class="detail-vendor-cat">${catLabel(c)}</span><span class="detail-vendor-name">${esc(v.name)}</span></span>
        ${v.phone ? `<a class="detail-call" href="tel:${esc(v.phone)}" aria-label="Call ${esc(v.name)}">${IC.phone}</a>` : ""}
      </div>`);
      body.appendChild(row);
    });
  }

  if (b.notes) {
    body.appendChild(h(`<div class="detail-sec-title">Notes</div>`));
    body.appendChild(h(`<div class="detail-notes">${esc(b.notes)}</div>`));
  }

  const handle = openSheet({
    title: "Booking details",
    subtitle: getBengaliDate(parseYMD(b.date)),
    body,
    actions: [
      { label: "", cls: "btn-danger", icon: IC.trash, flexNone: true, onClick: () => { handle.close(); confirmDelete(b); } },
      { label: "Edit", cls: "btn-primary", icon: IC.edit, onClick: () => { handle.close(); openBookingForm(b.id, b.date); } },
    ],
  });
}
function contactRow(label, value, href) {
  return h(`<div class="detail-vendor">
    <span class="row-ic">${IC.phone}</span>
    <span><span class="detail-vendor-cat">${esc(label)}</span><span class="detail-vendor-name">${esc(value)}</span></span>
    <a class="detail-call" href="${esc(href)}" aria-label="Call">${IC.phone}</a>
  </div>`);
}

function confirmDelete(b) {
  // Optimistic delete + undo (per interaction-design: undo > confirm).
  const snapshot = JSON.parse(JSON.stringify(b));
  deleteBooking(b.id);
  rerender();
  toast("Booking cancelled", "", () => { DB.bookings[snapshot.id] = snapshot; persist(); pushDate(snapshot.date); rerender(); });
}

// Booking create/edit form.
function openBookingForm(id, presetDate) {
  const editing = !!id;
  const b = editing ? JSON.parse(JSON.stringify(normBooking(DB.bookings[id])))
                    : normBooking({ id: genId("b"), date: presetDate || todayStr(), slot: "Morning",
                        customer: { name: "", phone: "", altPhone: "", address: "" },
                        functionType: "Wedding", guestCount: "", finance: { total: "", advance: "" },
                        vendors: { decorator: null, electrician: null, tableChair: null, soundSystem: null, chairCover: null, others: [] },
                        notes: "" });
  const prevDate = b.date;
  const vsel = b.vendors;

  const body = h(`<form id="bform" autocomplete="off"></form>`);
  body.innerHTML = `
    <div class="field">
      <label class="field-label" for="f-date">Date</label>
      <input class="input" type="date" id="f-date" value="${b.date}">
      <div class="field-hint" id="f-bndate"></div>
    </div>
    <div class="field">
      <span class="field-label">Time slot</span>
      <div class="seg" id="f-slot">${SLOTS.map(s => `<button type="button" class="seg-item ${s.key === b.slot ? "on" : ""}" data-v="${s.key}">${s.key}<small>${s.bn}</small></button>`).join("")}</div>
    </div>
    <div class="field">
      <span class="field-label">Function type</span>
      <div class="seg seg-ft" id="f-ft">${FUNCTION_TYPES.map(f => `<button type="button" class="seg-item ft-${f} ${f === b.functionType ? "on" : ""}" data-v="${f}">${f}</button>`).join("")}</div>
    </div>

    <div class="field"><label class="field-label" for="f-name">Customer name</label>
      <input class="input" id="f-name" placeholder="e.g. Anup Das" value="${esc(b.customer.name)}"></div>
    <div class="field-row">
      <div class="field"><label class="field-label" for="f-phone">Phone</label>
        <input class="input" id="f-phone" type="tel" inputmode="tel" placeholder="Phone" value="${esc(b.customer.phone)}"></div>
      <div class="field"><label class="field-label" for="f-alt">Alternate</label>
        <input class="input" id="f-alt" type="tel" inputmode="tel" placeholder="Optional" value="${esc(b.customer.altPhone)}"></div>
    </div>
    <div class="field"><label class="field-label" for="f-addr">Address</label>
      <input class="input" id="f-addr" placeholder="Village / town" value="${esc(b.customer.address)}"></div>

    <div class="field-row">
      <div class="field"><label class="field-label" for="f-total">Total amount</label>
        <input class="input" id="f-total" type="number" inputmode="numeric" min="0" placeholder="0" value="${b.finance.total}"></div>
      <div class="field"><label class="field-label" for="f-adv">Advance paid</label>
        <input class="input" id="f-adv" type="number" inputmode="numeric" min="0" placeholder="0" value="${b.finance.advance}"></div>
    </div>
    <div class="field"><label class="field-label">Due amount</label>
      <input class="input readonly" id="f-due" readonly value="₹0"></div>
    <div class="field"><label class="field-label" for="f-guests">Guest count</label>
      <input class="input" id="f-guests" type="number" inputmode="numeric" min="0" placeholder="Approx." value="${esc(b.guestCount)}"></div>

    <span class="field-label" style="margin-top:8px">Vendors</span>
    <div id="f-vendors" class="stack" style="margin-bottom:16px"></div>

    <div class="field"><label class="field-label" for="f-notes">Notes</label>
      <textarea class="textarea" id="f-notes" placeholder="Menu, special requests, colour theme…">${esc(b.notes)}</textarea></div>`;

  // slot & function-type segmented pickers
  body.querySelector("#f-slot").addEventListener("click", e => {
    const t = e.target.closest(".seg-item"); if (!t) return;
    body.querySelectorAll("#f-slot .seg-item").forEach(x => x.classList.remove("on")); t.classList.add("on");
  });
  body.querySelector("#f-ft").addEventListener("click", e => {
    const t = e.target.closest(".seg-item"); if (!t) return;
    body.querySelectorAll("#f-ft .seg-item").forEach(x => x.classList.remove("on")); t.classList.add("on");
  });

  const bnDate = () => { body.querySelector("#f-bndate").textContent = getBengaliDate(parseYMD(body.querySelector("#f-date").value || todayStr())); };
  body.querySelector("#f-date").addEventListener("change", bnDate); bnDate();

  const recalcDue = () => {
    const due = Math.max(0, (Number(body.querySelector("#f-total").value) || 0) - (Number(body.querySelector("#f-adv").value) || 0));
    body.querySelector("#f-due").value = money(due);
  };
  body.querySelector("#f-total").addEventListener("input", recalcDue);
  body.querySelector("#f-adv").addEventListener("input", recalcDue);
  recalcDue();

  renderVendorControls(body.querySelector("#f-vendors"), vsel);

  const handle = openSheet({
    title: editing ? "Edit booking" : "New booking",
    subtitle: getBengaliDate(parseYMD(b.date)),
    body,
    actions: [{ label: editing ? "Save changes" : "Save booking", cls: "btn-primary", icon: IC.check, onClick: submit }],
  });

  function submit() {
    b.date = body.querySelector("#f-date").value || todayStr();
    b.slot = body.querySelector("#f-slot .seg-item.on").dataset.v;
    b.functionType = body.querySelector("#f-ft .seg-item.on").dataset.v;
    b.customer = {
      name: body.querySelector("#f-name").value.trim(),
      phone: body.querySelector("#f-phone").value.trim(),
      altPhone: body.querySelector("#f-alt").value.trim(),
      address: body.querySelector("#f-addr").value.trim(),
    };
    b.finance = {
      total: Number(body.querySelector("#f-total").value) || 0,
      advance: Number(body.querySelector("#f-adv").value) || 0,
    };
    b.guestCount = body.querySelector("#f-guests").value.trim();
    b.notes = body.querySelector("#f-notes").value.trim();
    b.vendors = vsel;
    // A booking needs at least a name or notes to be meaningful.
    if (!b.customer.name && !b.notes && !b.finance.total) { toast("Add a customer name or a note", "err"); return; }
    saveBooking(b, prevDate);
    handle.close();
    rerender();
    toast(editing ? "Booking updated" : "Booking saved", "ok");
  }
}

// Vendor assignment controls inside the booking form.
// Layout per field: label → [ Search or select vendor ▼ ] [+] → preview card(s).
function renderVendorControls(container, vsel) {
  container.innerHTML = "";
  const rerenderControls = () => renderVendorControls(container, vsel);
  SINGLE_CATS.forEach(cat => {
    const v = vendorById(vsel[cat]);
    const row = h(`<div>
      <label class="field-label" style="text-transform:none;letter-spacing:0;font-size:.875rem;color:var(--ink-2)">${catLabel(cat)}</label>
      <div class="vpick">
        <button type="button" class="vpick-btn">${v ? `<span>${esc(v.name)}</span>` : `<span class="ph">Search or select vendor</span>`}<span class="vpick-caret">${IC.chevron}</span></button>
        <button type="button" class="vpick-add" aria-label="Add new ${esc(catLabel(cat).toLowerCase())}">${IC.plus}</button>
      </div></div>`);
    row.querySelector(".vpick-btn").onclick = () => openVendorPicker(cat, false, vsel, rerenderControls);
    row.querySelector(".vpick-add").onclick = () => openQuickVendor(cat, id => { vsel[cat] = id; rerenderControls(); });
    if (v) row.appendChild(vendorPreview(v, () => { vsel[cat] = null; rerenderControls(); }));
    container.appendChild(row);
  });
  // Others — multi
  const others = h(`<div>
    <label class="field-label" style="text-transform:none;letter-spacing:0;font-size:.875rem;color:var(--ink-2)">Others (multiple)</label>
    <div class="vpick">
      <button type="button" class="vpick-btn"><span class="ph">Search or select vendor</span><span class="vpick-caret">${IC.chevron}</span></button>
      <button type="button" class="vpick-add" aria-label="Add new vendor">${IC.plus}</button>
    </div></div>`);
  (vsel.others || []).forEach(id => {
    const v = vendorById(id); if (!v) return;
    others.appendChild(vendorPreview(v, () => { vsel.others = vsel.others.filter(x => x !== id); rerenderControls(); }));
  });
  others.querySelector(".vpick-btn").onclick = () => openVendorPicker("others", true, vsel, rerenderControls);
  others.querySelector(".vpick-add").onclick = () => openQuickVendor("others", id => { if (!vsel.others.includes(id)) vsel.others.push(id); rerenderControls(); });
  container.appendChild(others);
}

// Compact preview card for a selected vendor: name, phone, three ratings.
function vendorPreview(v, onRemove) {
  const r = v.ratings || {};
  const rt = k => (r[k] || r[k] === 0) ? r[k] : "–";
  const el = h(`<div class="vprev">
    <div class="vprev-top">
      <span class="vprev-name">${esc(v.name)}</span>
      <button type="button" class="vprev-x" aria-label="Remove ${esc(v.name)}">${IC.x}</button>
    </div>
    ${v.phone ? `<div class="vprev-phone">${esc(v.phone)}</div>` : ""}
    <div class="vprev-rt">
      <span>Cost <b>${rt("cost")}/10</b></span>
      <span>Quality <b>${rt("quality")}/10</b></span>
      <span>Access <b>${rt("accessibility")}/10</b></span>
    </div></div>`);
  el.querySelector(".vprev-x").onclick = onRemove;
  return el;
}

// Searchable vendor picker sheet.
function openVendorPicker(cat, multi, vsel, onChange) {
  const body = h(`<div>
    <div class="pick-search field" style="margin-bottom:12px">
      <input class="input" type="search" placeholder="Search ${esc(catLabel(cat)).toLowerCase()}…" autocomplete="off">
    </div>
    <div class="pick-list"></div></div>`);
  const listEl = body.querySelector(".pick-list");
  const input = body.querySelector("input");

  // Quick-add fallback: only when the vendor isn't found. Saves to master
  // data, refreshes this list, auto-selects — never leaves the booking flow.
  const quickAdd = () => openQuickVendor(cat, id => {
    if (multi) { vsel.others = vsel.others || []; if (!vsel.others.includes(id)) vsel.others.push(id); onChange(); draw(input.value.trim().toLowerCase()); }
    else { vsel[cat] = id; onChange(); handle.close(); }
  });

  function draw(q = "") {
    const items = vendorsIn(cat).filter(v => v.active !== false)
      .filter(v => !q || v.name.toLowerCase().includes(q) || (v.phone || "").includes(q));
    listEl.innerHTML = "";
    if (!items.length) listEl.appendChild(h(`<div class="empty"><div class="empty-note">${q ? "No match for “" + esc(q) + "”." : `No active ${esc(catLabel(cat).toLowerCase())} yet.`}</div></div>`));
    items.forEach(v => {
      const on = multi ? (vsel.others || []).includes(v.id) : vsel[cat] === v.id;
      const it = h(`<button type="button" class="pick-item ${on ? "sel" : ""}">
        <span class="pick-item-main"><span class="pick-item-name">${esc(v.name)}</span><span class="pick-item-sub">${esc(v.phone || "No phone")}</span></span>
        <span class="pick-item-rt">₹${v.ratings ? v.ratings.cost : "–"} · ★${v.ratings ? v.ratings.quality : "–"}</span></button>`);
      it.onclick = () => {
        if (multi) {
          vsel.others = vsel.others || [];
          if (vsel.others.includes(v.id)) vsel.others = vsel.others.filter(x => x !== v.id);
          else vsel.others.push(v.id);
          onChange(); draw(input.value.trim().toLowerCase());
        } else {
          vsel[cat] = (vsel[cat] === v.id) ? null : v.id;
          onChange(); handle.close();
        }
      };
      listEl.appendChild(it);
    });
    const addRow = h(`<button type="button" class="pick-new">${IC.plus}Add new vendor</button>`);
    addRow.onclick = quickAdd;
    listEl.appendChild(addRow);
  }
  input.addEventListener("input", () => draw(input.value.trim().toLowerCase()));
  draw();

  const handle = openSheet({
    title: catLabel(cat),
    subtitle: multi ? "Tap to add or remove" : "Tap to assign",
    body,
    actions: multi ? [{ label: "Done", cls: "btn-primary", onClick: () => handle.close() }] : [],
  });
}

/* ================= VENDORS (INFO) ================= */
function saveVendor(v) {
  v.updatedAt = new Date().toISOString();
  if (!v.createdAt) v.createdAt = v.updatedAt;
  DB.vendors[v.id] = v; persist();
}

function renderInfo() {
  const el = $("#info-list"); if (!el) return;
  el.innerHTML = "";
  VENDOR_CATEGORIES.forEach(c => {
    const items = vendorsIn(c.key);
    const cat = h(`<div class="vcat" data-cat="${c.key}">
      <button type="button" class="vcat-head">
        <span class="vcat-ic">${IC[c.icon]}</span>
        <span class="vcat-grow"><span class="vcat-title">${c.label}</span><br><span class="vcat-count">${items.length} vendor${items.length === 1 ? "" : "s"}</span></span>
        <span class="vcat-caret">${IC.chevron}</span>
      </button>
      <div class="vcat-body"></div></div>`);
    const bodyEl = cat.querySelector(".vcat-body");
    items.forEach(v => bodyEl.appendChild(vendorRow(v)));
    const add = h(`<button type="button" class="vcat-add">${IC.plus} Add ${c.label.toLowerCase()}</button>`);
    add.onclick = () => openVendorForm(null, c.key);
    bodyEl.appendChild(add);
    cat.querySelector(".vcat-head").onclick = () => cat.classList.toggle("open");
    el.appendChild(cat);
  });
}
function vendorRow(v) {
  const r = v.ratings || { cost: "–", quality: "–", accessibility: "–" };
  const bar = (val, cls) => `<span class="rbar ${cls}"><span style="width:${(Number(val) || 0) * 10}%"></span></span>`;
  const row = h(`<button type="button" class="vrow ${v.active === false ? "inactive" : ""}">
    <span class="vrow-name">${esc(v.name)}${v.active === false ? '<span class="tag-off">Inactive</span>' : ""}</span>
    <span class="vrow-phone">${esc(v.phone || "")}</span>
    <span class="vrow-ratings">
      <span class="rating">Cost ${bar(r.cost, "")}<b>${r.cost}</b></span>
      <span class="rating">Quality ${bar(r.quality, "q")}<b>${r.quality}</b></span>
      <span class="rating">Access ${bar(r.accessibility, "a")}<b>${r.accessibility}</b></span>
    </span></button>`);
  row.onclick = () => openVendorForm(v.id);
  return row;
}

// Full vendor create/edit.
function openVendorForm(id, presetCat) {
  const editing = !!id;
  const v = editing ? JSON.parse(JSON.stringify(DB.vendors[id]))
    : { id: genId("v"), category: presetCat || "decorator", name: "", phone: "", address: "", notes: "",
        active: true, ratings: { cost: 5, quality: 5, accessibility: 5 } };

  const body = h(`<form autocomplete="off"></form>`);
  body.innerHTML = `
    <div class="field"><label class="field-label" for="v-name">Name</label>
      <input class="input" id="v-name" placeholder="Vendor / shop name" value="${esc(v.name)}"></div>
    <div class="field"><label class="field-label" for="v-cat">Category</label>
      <select class="select" id="v-cat">${VENDOR_CATEGORIES.map(c => `<option value="${c.key}" ${c.key === v.category ? "selected" : ""}>${c.label}</option>`).join("")}</select></div>
    <div class="field"><label class="field-label" for="v-phone">Phone</label>
      <input class="input" id="v-phone" type="tel" inputmode="tel" placeholder="Phone" value="${esc(v.phone)}"></div>
    <div class="field"><label class="field-label" for="v-addr">Address</label>
      <input class="input" id="v-addr" placeholder="Location" value="${esc(v.address)}"></div>
    ${ratingField("Cost", "cost", v.ratings.cost, "1 cheapest · 10 priciest")}
    ${ratingField("Work quality", "quality", v.ratings.quality, "1 poor · 10 excellent")}
    ${ratingField("Accessibility", "accessibility", v.ratings.accessibility, "1 hard to reach · 10 always available")}
    <div class="field"><label class="field-label" for="v-notes">Notes</label>
      <textarea class="textarea" id="v-notes" placeholder="Anything worth remembering">${esc(v.notes)}</textarea></div>
    <div class="field seg" id="v-active">
      <button type="button" class="seg-item ${v.active !== false ? "on" : ""}" data-v="1">${IC.check} Active</button>
      <button type="button" class="seg-item ${v.active === false ? "on" : ""}" data-v="0">Inactive</button>
    </div>`;

  body.querySelectorAll("input[type=range]").forEach(r => {
    const out = body.querySelector(`#val-${r.dataset.k}`);
    r.addEventListener("input", () => out.textContent = r.value);
  });
  body.querySelector("#v-active").addEventListener("click", e => {
    const t = e.target.closest(".seg-item"); if (!t) return;
    body.querySelectorAll("#v-active .seg-item").forEach(x => x.classList.remove("on")); t.classList.add("on");
  });

  const actions = [{ label: editing ? "Save" : "Add vendor", cls: "btn-primary", icon: IC.check, onClick: submit }];
  if (editing) actions.unshift({ label: "", cls: "btn-danger", icon: IC.trash, flexNone: true, onClick: () => { handle.close(); confirmDeleteVendor(v.id); } });

  const handle = openSheet({ title: editing ? "Edit vendor" : "New vendor", body, actions });

  function submit() {
    const name = body.querySelector("#v-name").value.trim();
    if (!name) { toast("Vendor name is required", "err"); return; }
    v.name = name;
    v.category = body.querySelector("#v-cat").value;
    v.phone = body.querySelector("#v-phone").value.trim();
    v.address = body.querySelector("#v-addr").value.trim();
    v.notes = body.querySelector("#v-notes").value.trim();
    v.active = body.querySelector("#v-active .seg-item.on").dataset.v === "1";
    v.ratings = {
      cost: Number(body.querySelector("#r-cost").value),
      quality: Number(body.querySelector("#r-quality").value),
      accessibility: Number(body.querySelector("#r-accessibility").value),
    };
    saveVendor(v); handle.close(); renderInfo();
    toast(editing ? "Vendor updated" : "Vendor added", "ok");
  }
}
function ratingField(label, key, val, hint) {
  return `<div class="slider-field"><label class="field-label" for="r-${key}">${label}</label><span class="slider-val" id="val-${key}">${val}</span>
    <div class="slider-wrap"><input type="range" id="r-${key}" data-k="${key}" min="1" max="10" step="1" value="${val}"><span class="slider-hint">${hint}</span></div></div>`;
}
function confirmDeleteVendor(id) {
  const snap = JSON.parse(JSON.stringify(DB.vendors[id]));
  delete DB.vendors[id]; persist(); renderInfo();
  toast("Vendor deleted", "", () => { DB.vendors[snap.id] = snap; persist(); renderInfo(); });
}

// Quick-create bottom sheet (lightweight — stays on booking flow).
function openQuickVendor(cat, onCreated) {
  const body = h(`<form autocomplete="off"></form>`);
  body.innerHTML = `
    <div class="field"><label class="field-label" for="q-name">Name</label>
      <input class="input" id="q-name" placeholder="Vendor name" autofocus></div>
    <div class="field"><label class="field-label" for="q-cat">Category</label>
      <select class="select" id="q-cat">${VENDOR_CATEGORIES.map(c => `<option value="${c.key}" ${c.key === cat ? "selected" : ""}>${c.label}</option>`).join("")}</select></div>
    <div class="field"><label class="field-label" for="q-phone">Phone</label>
      <input class="input" id="q-phone" type="tel" inputmode="tel" placeholder="Optional"></div>
    <p class="field-hint">Ratings default to 5 — refine later in Vendors.</p>`;
  const handle = openSheet({
    title: "Quick add vendor", subtitle: catLabel(cat), body,
    actions: [{ label: "Create & assign", cls: "btn-primary", icon: IC.check, onClick: () => {
      const name = body.querySelector("#q-name").value.trim();
      if (!name) { toast("Enter a name", "err"); return; }
      const v = { id: genId("v"), category: body.querySelector("#q-cat").value, name,
        phone: body.querySelector("#q-phone").value.trim(), address: "", notes: "",
        active: true, ratings: { cost: 5, quality: 5, accessibility: 5 } };
      saveVendor(v); handle.close();
      toast("Vendor added", "ok");
      onCreated(v.id);
    } }],
  });
  setTimeout(() => body.querySelector("#q-name").focus(), 300);
}

/* ================= DASHBOARD ================= */
function renderDashboard() {
  const t = todayStr();
  const all = allBookings();
  const today = all.filter(b => b.date === t);
  const upcoming = all.filter(b => b.date > t).sort((a, b) => a.date.localeCompare(b.date));
  const completed = all.filter(b => b.date < t).length;
  const [cy, cm] = t.split("-");
  const monthCount = all.filter(b => b.date.startsWith(`${cy}-${cm}`)).length;

  $("#dash-today-date").textContent = niceDate(t);
  $("#dash-stats").innerHTML = `
    <div class="stat accent"><div class="stat-val">${today.length}</div><div class="stat-lbl">Today</div></div>
    <div class="stat"><div class="stat-val">${upcoming.length}</div><div class="stat-lbl">Upcoming</div></div>
    <div class="stat"><div class="stat-val">${monthCount}</div><div class="stat-lbl">This month</div></div>
    <div class="stat"><div class="stat-val">${completed}</div><div class="stat-lbl">Completed</div></div>`;

  const todayList = $("#dash-today-list"); todayList.innerHTML = "";
  if (!today.length) todayList.appendChild(h(`<div class="empty"><div class="empty-emoji">☕</div><div class="empty-title">Nothing booked today</div><div class="empty-note">Enjoy the calm.</div></div>`));
  else today.sort((a, b) => slotIndex(a.slot) - slotIndex(b.slot)).forEach(b => todayList.appendChild(bookingCard(b, () => openDetail(b.id))));

  const upList = $("#dash-upcoming-list"); upList.innerHTML = "";
  if (!upcoming.length) upList.appendChild(h(`<div class="empty"><div class="empty-note">No upcoming bookings.</div></div>`));
  else upcoming.slice(0, 8).forEach(b => {
    const card = bookingCard(b, () => openDetail(b.id));
    const end = card.querySelector(".bcard-end");
    end.insertAdjacentHTML("afterbegin", `<span class="pill">${MONTHS_SHORT[Number(b.date.slice(5, 7)) - 1]} ${Number(b.date.slice(8))}</span>`);
    upList.appendChild(card);
  });
}

/* ================= ANALYTICS ================= */
let anYear;
function renderAnalytics() {
  $("#an-year-label").textContent = anYear;
  const all = allBookings().filter(b => b.date.startsWith(anYear + "-"));
  const t = todayStr();
  const monthly = Array(12).fill(0);
  const dist = {}; FUNCTION_TYPES.forEach(f => dist[f] = 0);
  let total = 0, advance = 0, upcoming = 0, completed = 0;
  all.forEach(b => {
    monthly[Number(b.date.slice(5, 7)) - 1]++;
    dist[b.functionType] = (dist[b.functionType] || 0) + 1;
    total += Number(b.finance.total) || 0;
    advance += Number(b.finance.advance) || 0;
    if (b.date > t) upcoming++; else if (b.date < t) completed++;
  });
  const due = Math.max(0, total - advance);
  const el = $("#an-content");

  if (!all.length) {
    el.innerHTML = `<div class="empty"><div class="empty-emoji">✦</div><div class="empty-title">No bookings in ${anYear}</div><div class="empty-note">Pick another year above.</div></div>`;
    return;
  }

  // Monthly bar chart (SVG)
  const peak = Math.max(...monthly, 1);
  const W = 320, H = 168, pad = 22, bw = (W - pad * 2) / 12, maxBar = H - 42;
  let bars = "";
  monthly.forEach((n, i) => {
    const bh = n ? Math.max(4, (n / peak) * maxBar) : 0;
    const x = pad + i * bw, y = H - 22 - bh;
    bars += `<rect class="bar ${n === peak && n ? "peak" : ""}" x="${x + bw * 0.18}" y="${y}" width="${bw * 0.64}" height="${bh}" rx="3"/>`;
    if (n) bars += `<text class="vlabel" x="${x + bw / 2}" y="${y - 4}" text-anchor="middle">${n}</text>`;
    bars += `<text class="mlabel" x="${x + bw / 2}" y="${H - 8}" text-anchor="middle">${MONTHS_SHORT[i][0]}</text>`;
  });

  const distMax = Math.max(...Object.values(dist), 1);
  const distRows = FUNCTION_TYPES.map(f =>
    `<div class="dist-row"><span class="dist-lbl fg-${f}">${f}</span>
      <span class="dist-track"><span class="dist-fill ft-${f}" style="width:${(dist[f] / distMax) * 100}%"></span></span>
      <span class="dist-n">${dist[f]}</span></div>`).join("");

  el.innerHTML = `
    <div class="an-card">
      <div class="an-card-title">Revenue · ${anYear}</div>
      <div class="rev-grid">
        <div class="rev total"><div class="rev-val">${money(total)}</div><div class="rev-lbl">Booked</div></div>
        <div class="rev paid"><div class="rev-val">${money(advance)}</div><div class="rev-lbl">Collected</div></div>
        <div class="rev due"><div class="rev-val">${money(due)}</div><div class="rev-lbl">Outstanding</div></div>
      </div>
    </div>
    <div class="an-2col">
      <div class="stat accent"><div class="stat-val">${all.length}</div><div class="stat-lbl">Total bookings</div></div>
      <div class="stat"><div class="stat-val">${upcoming}</div><div class="stat-lbl">Upcoming</div></div>
    </div>
    <div class="an-card">
      <div class="an-card-title">Bookings by month</div>
      <svg class="chart-months" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Monthly booking counts">
        <line class="axis" x1="${pad}" y1="${H - 22}" x2="${W - pad}" y2="${H - 22}"/>${bars}
      </svg>
    </div>
    <div class="an-card">
      <div class="an-card-title">Function types</div>
      <div class="dist">${distRows}</div>
    </div>`;
}

/* ================= SEARCH ================= */
function renderSearch() {
  const q = ($("#search-input").value || "").trim().toLowerCase();
  const box = $("#search-results");
  $("#search-clear").hidden = !q;
  if (!q) {
    box.innerHTML = `<div class="empty"><div class="empty-emoji">${""}</div><div class="empty-title">Search everything</div><div class="empty-note">Customer, phone, vendor, function, month or year.</div></div>`;
    return;
  }
  const hi = s => esc(s).replace(new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>");
  const monthMatch = MONTHS.findIndex(m => m.toLowerCase().startsWith(q)) + 1;

  const bookings = allBookings().filter(b => {
    const hay = [b.customer.name, b.customer.phone, b.customer.altPhone, b.functionType, b.notes,
      niceDate(b.date), b.date].join(" ").toLowerCase();
    let hit = hay.includes(q);
    if (!hit && monthMatch) hit = (Number(b.date.slice(5, 7)) === monthMatch);
    // vendor names attached to the booking
    if (!hit) {
      const ids = [...SINGLE_CATS.map(c => b.vendors[c]), ...(b.vendors.others || [])].filter(Boolean);
      hit = ids.some(id => (vendorById(id)?.name || "").toLowerCase().includes(q));
    }
    return hit;
  }).sort((a, b) => b.date.localeCompare(a.date));

  const vendors = allVendors().filter(v =>
    [v.name, v.phone, catLabel(v.category)].join(" ").toLowerCase().includes(q));

  let html = "";
  if (bookings.length) {
    html += `<div class="search-group-title">Bookings · ${bookings.length}</div>`;
  }
  box.innerHTML = html;
  bookings.slice(0, 40).forEach(b => {
    const card = bookingCard(b, () => openDetail(b.id));
    card.querySelector(".bcard-name").innerHTML = hi(b.customer.name || "Unnamed booking") + (b.legacy ? '<span class="legacy-badge">V1</span>' : "");
    const end = card.querySelector(".bcard-end");
    end.insertAdjacentHTML("afterbegin", `<span class="pill">${niceDate(b.date).replace(/^\w+, /, "")}</span>`);
    box.appendChild(card);
  });
  if (vendors.length) {
    box.appendChild(h(`<div class="search-group-title">Vendors · ${vendors.length}</div>`));
    vendors.slice(0, 30).forEach(v => {
      const row = h(`<button type="button" class="row-btn">
        <span class="row-ic">${IC[VENDOR_CATEGORIES.find(c => c.key === v.category).icon]}</span>
        <span class="row-txt"><strong>${hi(v.name)}</strong><small>${catLabel(v.category)}${v.phone ? " · " + esc(v.phone) : ""}</small></span>
        ${v.phone ? `<a class="detail-call" href="tel:${esc(v.phone)}" onclick="event.stopPropagation()">${IC.phone}</a>` : ""}</button>`);
      row.onclick = () => openVendorForm(v.id);
      box.appendChild(row);
    });
  }
  if (!bookings.length && !vendors.length) {
    box.innerHTML = `<div class="empty"><div class="empty-title">No matches</div><div class="empty-note">Nothing found for “${esc(q)}”.</div></div>`;
  }
}

/* ================= BACKUP ================= */
function exportBackup() {
  const blob = new Blob([JSON.stringify(DB, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `sampark-backup-${todayStr()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Backup downloaded", "ok");
}
function importBackup(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || typeof data !== "object" || !("bookings" in data)) throw new Error("bad");
      DB.bookings = data.bookings || {};
      DB.vendors = data.vendors || {};
      DB.meta = Object.assign({ lastSync: null, secretNumbers: SECRET_NUMBERS.slice() }, data.meta || {});
      persist(); rerender(); renderDashboard(); renderInfo();
      toast("Backup restored", "ok");
      // push every restored date to the cloud
      [...new Set(allBookings().map(b => b.date))].forEach(d => pushDate(d));
    } catch { toast("Invalid backup file", "err"); }
  };
  reader.readAsText(file);
}

/* ================= WIRING ================= */
function mountIcons() {
  document.querySelectorAll("[data-ic]").forEach(el => { el.innerHTML = IC[el.dataset.ic] || ""; });
  $("#cal-prev").innerHTML = IC.chevronL;
  $("#cal-next").innerHTML = IC.chevron;
  $("#an-prev").innerHTML = IC.chevronL;
  $("#an-next").innerHTML = IC.chevron;
  $("#an-back").innerHTML = IC.chevronL;
  $("#search-back").innerHTML = IC.chevronL;
  $("#search-clear").innerHTML = IC.x;
  $("#fab").innerHTML = IC.plus;
}

function wireEvents() {
  // Tabs
  document.querySelectorAll(".tab").forEach(t => t.onclick = () => navigate(t.dataset.view));
  // Calendar
  $("#cal-prev").onclick = () => changeMonth(-1);
  $("#cal-next").onclick = () => changeMonth(1);
  $("#cal-year-btn").onclick = openYearPicker;
  $("#sync-chip").onclick = () => syncNow(false);
  $("#fab").onclick = () => openBookingForm(null, currentTab === "calendar" ? ymd(calY, calM, Math.min(new Date().getDate(), new Date(calY, calM + 1, 0).getDate())) : todayStr());
  // Calendar grid delegation
  $("#cal-grid").addEventListener("click", e => {
    const cell = e.target.closest(".day[data-date]"); if (cell) openDaySheet(cell.dataset.date);
  });
  // Swipe months
  let sx = 0, sy = 0;
  const g = $("#cal-grid");
  g.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  g.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) changeMonth(dx < 0 ? 1 : -1);
  }, { passive: true });
  // Wheel / trackpad months — one gesture = one month step. A gesture (incl. long
  // trackpad inertia) keeps resetting the quiet-timer; only a real pause re-arms it,
  // so a single continuous scroll can never skip more than one month.
  let wheelBusy = false, wheelQuietTimer = null;
  g.addEventListener("wheel", e => {
    const mag = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(mag) < 10) return;
    e.preventDefault();
    clearTimeout(wheelQuietTimer);
    wheelQuietTimer = setTimeout(() => { wheelBusy = false; }, 220);
    if (wheelBusy) return;
    wheelBusy = true;
    changeMonth(mag > 0 ? 1 : -1);
  }, { passive: false });

  // More
  $("#more-search").onclick = () => openSub("search");
  $("#more-analytics").onclick = () => openSub("analytics");
  $("#more-export").onclick = exportBackup;
  $("#more-import").onclick = () => $("#import-file").click();
  $("#more-sync").onclick = () => syncNow(false);
  $("#more-logout").onclick = () => { try { sessionStorage.removeItem(SESSION_KEY); } catch {} location.reload(); };
  $("#import-file").addEventListener("change", e => { if (e.target.files[0]) importBackup(e.target.files[0]); e.target.value = ""; });

  // Analytics
  $("#an-back").onclick = () => navigate(returnTab);
  $("#an-prev").onclick = () => { anYear--; renderAnalytics(); };
  $("#an-next").onclick = () => { anYear++; renderAnalytics(); };

  // Search
  $("#search-back").onclick = () => navigate(returnTab);
  $("#search-input").addEventListener("input", renderSearch);
  $("#search-clear").onclick = () => { $("#search-input").value = ""; renderSearch(); $("#search-input").focus(); };
}

/* ================= BOOT ================= */
let booted = false;
function bootApp() {
  if (booted) return; booted = true;
  const now = new Date();
  calY = now.getFullYear(); calM = now.getMonth(); anYear = now.getFullYear();
  mountIcons();
  wireEvents();
  navigate("calendar");
  syncSubtitle();
  setSyncState(navigator.onLine ? "idle" : "offline", navigator.onLine ? "Sync" : "Offline");
  syncNow(true);           // silent first sync / legacy migration
  window.addEventListener("online", () => syncNow(true));
}

document.addEventListener("DOMContentLoaded", () => {
  loadDB();
  const unlocked = (() => { try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch { return false; } })();
  if (unlocked) {
    $("#auth").hidden = true;
    $("#app").hidden = false;
    bootApp();
  } else {
    buildAuthGrid();
  }
});
