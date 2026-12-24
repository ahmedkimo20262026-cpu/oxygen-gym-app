/* =========================================================
   ظ†ط¸ط§ظ… ط¥ط¯ط§ط±ط© ط§ظ„ط¬ظٹظ…  -  Gym Management System
   ========================================================= */
'use strict';

const STORE_KEY = 'gym_db_v1';
const SESSION_KEY = 'gym_session_v1';

const MODULES = [
  { id:'dashboard',    label:'ظ„ظˆط­ط© ط§ظ„طھط­ظƒظ…',          ico:'ًں“ٹ', group:'ط¹ط§ظ…'   },
  { id:'notifications',label:'ط§ظ„ط¥ط´ط¹ط§ط±ط§طھ ظˆط§ظ„طھظ†ط¨ظٹظ‡ط§طھ', ico:'ًں“£', group:'ط¹ط§ظ…'   },
  { id:'members',      label:'ط§ظ„ط£ط¹ط¶ط§ط،',              ico:'ًں‘¥', group:'ط§ظ„ط¥ط¯ط§ط±ط©' },
  { id:'plans',        label:'ط§ظ„ط¨ط§ظ‚ط§طھ ظˆط§ظ„ط®ط·ط·',       ico:'ًں“¦', group:'ط§ظ„ط¥ط¯ط§ط±ط©' },
  { id:'subscriptions',label:'ط§ظ„ط§ط´طھط±ط§ظƒط§طھ',           ico:'ًںژ«', group:'ط§ظ„ط¥ط¯ط§ط±ط©' },
  { id:'attendance',   label:'ط§ظ„ط­ط¶ظˆط±',               ico:'âœ…', group:'ط§ظ„ط¥ط¯ط§ط±ط©' },
  { id:'gates',        label:'ط§ظ„ط¨ظˆط§ط¨ط© ظˆط§ظ„ظƒط§ظ…ظٹط±ط§طھ',   ico:'ًںڑ§', group:'ط§ظ„ط¥ط¯ط§ط±ط©' },
  { id:'coaches',      label:'ط§ظ„ظ…ط¯ط±ط¨ظˆظ† ظˆط§ظ„ط£ظ‚ط³ط§ظ…',    ico:'ًںڈ‹ï¸ڈ', group:'ط§ظ„ط¥ط¯ط§ط±ط©' },
  { id:'dues',         label:'ط§ظ„ظ…ط³طھط­ظ‚ط§طھ ظˆط§ظ„طھط­طµظٹظ„',   ico:'ًں’°', group:'ط§ظ„ظ…ط§ظ„ظٹ' },
  { id:'payments',     label:'ط§ظ„ظ…ط¯ظپظˆط¹ط§طھ',            ico:'ًں’³', group:'ط§ظ„ظ…ط§ظ„ظٹ' },
  { id:'expenses',     label:'ط§ظ„ظ…طµط±ظˆظپط§طھ',            ico:'ًں§¾', group:'ط§ظ„ظ…ط§ظ„ظٹ' },
  { id:'reports',      label:'ط§ظ„طھظ‚ط§ط±ظٹط±',             ico:'ًں“ˆ', group:'ط§ظ„ظ…ط§ظ„ظٹ' },
  { id:'users',        label:'ط§ظ„ظ…ط³طھط®ط¯ظ…ظˆظ† ظˆط§ظ„طµظ„ط§ط­ظٹط§طھ',ico:'ًں”گ', group:'ط§ظ„ظ†ط¸ط§ظ…' },
  { id:'audit',        label:'ط³ط¬ظ„ ط§ظ„طھط¯ظ‚ظٹظ‚',          ico:'ًں“‌', group:'ط§ظ„ظ†ط¸ط§ظ…' },
  { id:'settings',     label:'ط§ظ„ط¥ط¹ط¯ط§ط¯ط§طھ',            ico:'âڑ™ï¸ڈ', group:'ط§ظ„ظ†ط¸ط§ظ…' }
];

const PERMS = ['view','add','edit','delete'];
const PERM_LABEL = { view:'ط¹ط±ط¶', add:'ط¥ط¶ط§ظپط©', edit:'طھط¹ط¯ظٹظ„', delete:'ط­ط°ظپ' };

/* ظˆط­ط¯ط§طھ ط­ط³ط§ط¨ ط§ظ„ط¹ط¶ظˆ (ط¨ظˆط§ط¨ط© ط§ظ„ط¹ظ…ظٹظ„) */
const MEMBER_MODULES = [
  { id:'portal',        label:'ط­ط³ط§ط¨ظٹ',        ico:'ًںڈ ', group:'ط­ط³ط§ط¨ظٹ' },
  { id:'portalNotif',   label:'ط¥ط´ط¹ط§ط±ط§طھظٹ',     ico:'ًں””', group:'ط­ط³ط§ط¨ظٹ' },
  { id:'portalCard',    label:'ظƒط§ط±طھ ط§ظ„ط¹ط¶ظˆظٹط©', ico:'ًںژ«', group:'ط­ط³ط§ط¨ظٹ' },
  { id:'portalProfile', label:'ط¥ط¹ط¯ط§ط¯ط§طھظٹ',     ico:'âڑ™ï¸ڈ', group:'ط­ط³ط§ط¨ظٹ' }
];
const MEMBER_MODULE_IDS = MEMBER_MODULES.map(m => m.id);

const DEFAULT_ROLES = {
  admin: { label:'ظ…ط¯ظٹط± ط§ظ„ظ†ط¸ط§ظ…', locked:true, perms:null },
  manager: { label:'ظ…ط¯ظٹط± ط¹ط§ظ… / ظ…ط´ط±ظپ', locked:false, perms:{
    dashboard:'vaed', notifications:'vaed', members:'vaed', plans:'vaed', subscriptions:'vaed', dues:'vaed', payments:'vaed',
    attendance:'vae', gates:'vaed', expenses:'vaed', coaches:'vae', reports:'vaed',
    users:'v', audit:'v', settings:'vaed' }},
  cashier: { label:'ظƒط§ط´ظٹط± ط§ط³طھظ‚ط¨ط§ظ„', locked:false, perms:{
    dashboard:'v', notifications:'vae', members:'vae', plans:'v', subscriptions:'vae', dues:'vae', payments:'vae', attendance:'va',
    gates:'v', expenses:'va', coaches:'v', reports:'v', users:'', audit:'', settings:'' }},
  trainer: { label:'ظ…ط¯ط±ط¨', locked:false, perms:{
    dashboard:'v', notifications:'vae', members:'v', plans:'v', subscriptions:'v', dues:'v', payments:'', attendance:'vae',
    gates:'v', expenses:'', coaches:'v', reports:'', users:'', audit:'', settings:'' }},
  reception: { label:'ط§ط³طھظ‚ط¨ط§ظ„', locked:false, perms:{
    dashboard:'v', notifications:'vaed', members:'vaed', plans:'v', subscriptions:'vae', dues:'vae', payments:'va', attendance:'vae',
    gates:'va', expenses:'', coaches:'v', reports:'', users:'', audit:'', settings:'' }}
};

const DEFAULT_SETTINGS = { gymName:'ط§ط³ط¨ظ€ظ€ط§ظٹط± ط¬ظٹظ…', phone:'', address:'', currency:'ط¬.ظ…',
                sessionMonths:3, expirySoonDays:15, seasonYear:2026, passDays:90, passNotifyDays:5,
                gymLogo:'', whatsappTemplate:'ظ…ط±ط­ط¨ط§ظ‹ {name}طŒ ظ†ظˆط¯ طھط°ظƒظٹط±ظƒ ط¨ط£ظ† ط§ط´طھط±ط§ظƒظƒ ظپظٹ {gym} {status}. طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط،: {end}. ط§ظ„ظ…طھط¨ظ‚ظٹ: {due} {currency}.', receiptFooter:'ط´ظƒط±ط§ظ‹ ظ„ط²ظٹط§ط±طھظƒظ…' };

const DEFAULT_USERS = [
  { id:1, username:'admin',     pass:'admin123',     name:'ظ…ط¯ظٹط± ط§ظ„ظ†ط¸ط§ظ…', role:'admin',     active:true },
  { id:2, username:'manager',   pass:'manager123',   name:'ط§ظ„ظ…ط¯ظٹط± ط§ظ„ط¹ط§ظ…', role:'manager',   active:true },
  { id:3, username:'cashier',   pass:'cashier123',   name:'ط£ظ…ظٹظ† ط§ظ„طµظ†ط¯ظˆظ‚', role:'cashier',   active:true },
  { id:4, username:'trainer',   pass:'trainer123',   name:'ط§ظ„ظ…ط¯ط±ط¨',       role:'trainer',   active:true },
  { id:5, username:'reception', pass:'reception123', name:'ط§ظ„ط§ط³طھظ‚ط¨ط§ظ„',    role:'reception', active:true }
];

const MONTH_LABEL = { 1:'ظٹظ†ط§ظٹط±', 2:'ظپط¨ط±ط§ظٹط±', 3:'ظ…ط§ط±ط³', 4:'ط§ط¨ط±ظٹظ„', 5:'ظ…ط§ظٹظˆ', 6:'ظٹظˆظ†ظٹظˆ',
                      7:'ظٹظˆظ„ظٹظˆ', 8:'ط§ط؛ط³ط·ط³', 9:'ط³ط¨طھظ…ط¨ط±', 10:'ط£ظƒطھظˆط¨ط±', 11:'ظ†ظˆظپظ…ط¨ط±', 12:'ط¯ظٹط³ظ…ط¨ط±' };
const MONTH_EN = ['','January','February','March','April','May','June','July','August','September','October','November','December'];
function pad2(n){ n = Number(n)||0; return (n < 10 ? '0' : '') + n; }
/* ط²ظٹط§ط¯ط©/ط¥ظ†ظ‚ط§طµ ط£ظٹط§ظ… ظ…ظ† طھط§ط±ظٹط® ط¨طµظٹط؛ط© 'YYYY-MM-DD' */
function addDays(iso, n){
  const d = new Date(String(iso).slice(0, 10) + 'T00:00:00');
  d.setDate(d.getDate() + (Number(n) || 0));
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

/* ---------------------------------------------------------
   طھط­ظ…ظٹظ„ ط§ظ„ظ…ظƒطھط¨ط§طھ ط§ظ„ط«ظ‚ظٹظ„ط© ط¹ظ†ط¯ ط§ظ„ط­ط§ط¬ط© ظپظ‚ط· (ظ„طھط³ط±ظٹط¹ ظپطھط­ ط§ظ„طھط·ط¨ظٹظ‚)
--------------------------------------------------------- */
const _lazyLibs = {};
function lazyLib(url, isReady){
  if (typeof isReady === 'function' && isReady()) return Promise.resolve();
  if (_lazyLibs[url]) return _lazyLibs[url];
  _lazyLibs[url] = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = url; s.async = true;
    s.onload = () => { if (!isReady || isReady()) resolve(); else reject(new Error('lib not ready: ' + url)); };
    s.onerror = () => { _lazyLibs[url] = null; reject(new Error('lib load failed: ' + url)); };
    document.head.appendChild(s);
  });
  return _lazyLibs[url];
}
const ensureChart = () => lazyLib('https://cdn.jsdelivr.net/npm/chart.js', () => typeof window.Chart !== 'undefined');
const ensureXlsx  = () => lazyLib('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js', () => typeof window.XLSX !== 'undefined');
/* ط§ظ„ظپطھط±ط© = 'YYYY-MM' (ظ…ط¹ ط¨ظ‚ط§ط، month ط±ظ‚ظ…ظٹ ظ„طھظˆط§ظپظ‚ ط§ظ„ط¨ظٹط§ظ†ط§طھ ط§ظ„ظ‚ط¯ظٹظ…ط©) */
function periodOf(x){
  if (!x) return '';
  if (x.year && x.month) return Number(x.year) + '-' + pad2(x.month);
  if (x.date && String(x.date).length >= 7) return String(x.date).slice(0, 7);
  if (x.month) return String(x.month);
  return '';
}
function periodLabel(p){
  if (!p || p === 'all') return 'ظƒظ„ ط§ظ„ط´ظ‡ظˆط±';
  const s = String(p);
  if (s.indexOf('-') > 0){
    const parts = s.split('-');
    return (MONTH_LABEL[Number(parts[1])] || parts[1]) + ' ' + parts[0];
  }
  return MONTH_LABEL[Number(s)] || s;
}
function periodShort(p){
  const s = String(p || '');
  const mo = s.indexOf('-') > 0 ? Number(s.split('-')[1]) : Number(s);
  return MONTH_LABEL[mo] || s;
}
function periodBadge(x){ const p = periodOf(x); return p ? periodLabel(p) : 'â€”'; }
function dataPeriods(){
  if (_periodsCache) return _periodsCache;
  const set = new Set();
  DB.transactions.forEach(t => { const p = periodOf(t); if (p) set.add(p); });
  DB.expenses.forEach(e => { const p = periodOf(e); if (p) set.add(p); });
  _periodsCache = Array.from(set).sort();
  return _periodsCache;
}
const PAY_METHODS = [
  { key:'cash',     label:'ظƒط§ط´',          color:'#22c55e' },
  { key:'visa',     label:'ظپظٹط²ط§',         color:'#3b82f6' },
  { key:'instapay', label:'ط§ظ†ط³طھط§ ط¨ط§ظٹ',    color:'#a855f7' },
  { key:'vodafone', label:'ظپظˆط¯ط§ظپظˆظ† ظƒط§ط´',  color:'#f59e0b' }
];

/* ---------------------------------------------------------
   Helpers
--------------------------------------------------------- */
const $  = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
  ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const fmt = n => (n == null || isNaN(n)) ? '0' : Math.round(Number(n)).toLocaleString('en-US');
const money = n => fmt(n) + ' ' + (DB ? DB.settings.currency : 'ط¬.ظ…');
const pad = n => String(n).padStart(2,'0');
const isoDate = d => d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate());
const todayISO = () => isoDate(new Date());
const fmtDate = iso => iso ? String(iso).split('-').reverse().join('/') : 'â€”';
const daysBetween = (a, b) => Math.round((new Date(b+'T00:00:00') - new Date(a+'T00:00:00')) / 86400000);
const uid = () => Date.now() + Math.floor(Math.random()*100000);

function addMonths(iso, m){
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return null;
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + m);
  const last = new Date(d.getFullYear(), d.getMonth()+1, 0).getDate();
  d.setDate(Math.min(day, last));
  return isoDate(d);
}
function normName(s){ return String(s||'').trim().replace(/\s+/g,' '); }
function normPhone(s){ return String(s||'').replace(/[^\d]/g,''); }
/* ظ…ظ‚ط§ط±ظ†ط© ط§ظ„طھظ„ظٹظپظˆظ† ط¨ط؛ط¶ ط§ظ„ظ†ط¸ط± ط¹ظ† ط§ظ„طµظپط± ط§ظ„ط£ظˆظ„ (ط§ظ„ط´ظٹطھ ظٹط®ط²ظ† ط¨ط¯ظˆظ† طµظپط±) */
function canonPhone(s){ return normPhone(s).replace(/^0+/, ''); }

/* طھظˆط­ظٹط¯ آ«ط§ظ„ظ‚ط³ظ… / ط§ظ„ظ†ظˆط¹آ» â€” ظٹط¬ظ…ط¹ ط§ظ„ط£ط®ط·ط§ط، ط§ظ„ط¥ظ…ظ„ط§ط¦ظٹط© (FITTNESS â†” FITNESS) */
function normType(s){
  const v = String(s == null ? '' : s).trim().toUpperCase();
  if (!v) return '';
  if (v === 'FITTNESS' || v === 'FITNES') return 'FITNESS';
  if (v === 'BODY BUILDING') return 'BODYBUILDING';
  if (v === 'CONDTIONING') return 'CONDITIONING';
  return v;
}
const TYPE_BASE = ['BODYBUILDING','FITNESS','CONDITIONING'];
/* ظƒظ„ ط§ظ„ط£ظ‚ط³ط§ظ… â€” ط§ظ„ط£ظ‚ط³ط§ظ… ط§ظ„ط£ط³ط§ط³ظٹط© ط¯ط§ط¦ظ…ظ‹ط§ + ط£ظٹ ظ‚ط³ظ… ط¢ط®ط± ظ…ظˆط¬ظˆط¯ ظپظٹ ط§ظ„ط¨ظٹط§ظ†ط§طھ */
function allTypes(){
  if (_typesCache) return _typesCache;
  const seen = new Set();
  (DB && DB.transactions || []).forEach(t => { const v = normType(t.type); if (v) seen.add(v); });
  const rest = Array.from(seen).filter(v => TYPE_BASE.indexOf(v) < 0).sort();
  _typesCache = TYPE_BASE.concat(rest);
  return _typesCache;
}
/* ط§ظ„ط¥ظٹط±ط§ط¯ ظ„ظƒظ„ ظ‚ط³ظ… â€” ظٹط؛ط·ظٹ ظƒظ„ ط§ظ„ط§ط´طھط±ط§ظƒط§طھ ط­طھظ‰ ظٹط³ط§ظˆظٹ ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ظ…ط¨ظٹط¹ط§طھ ط¨ط§ظ„ط¸ط¨ط· */
function deptBreakdown(txs){
  const map = new Map();
  const noType = { name:'ط؛ظٹط± ظ…ط­ط¯ط¯', count:0, value:0, members:new Set() };
  txs.forEach(t => {
    const k = normType(t.type);
    if (!k){ noType.count++; noType.value += Number(t.amount)||0; noType.members.add(t.name + t.phone); return; }
    if (!map.has(k)) map.set(k, { name:k, count:0, value:0, members:new Set() });
    const d = map.get(k);
    d.count++; d.value += Number(t.amount)||0; d.members.add(t.name + t.phone);
  });
  const out = Array.from(map.keys()).sort((a,b) => {
    const ia = TYPE_BASE.indexOf(a), ib = TYPE_BASE.indexOf(b);
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return String(a).localeCompare(String(b));
  }).map(k => map.get(k));
  if (noType.count) out.push(noType);
  return out;
}

/* ---------------------------------------------------------
   ط¨ط­ط« ظ…ظˆط­ظ‘ط¯ آ«ظ…طھط·ط§ط¨ظ‚آ» â€” ظٹظڈظˆط­ظژظ‘ط¯ ط§ظ„ظ†طµ ط§ظ„ط¹ط±ط¨ظٹ ظˆط§ظ„ط¥ظ†ط¬ظ„ظٹط²ظٹ ظˆط§ظ„ط£ط±ظ‚ط§ظ…
   ط­طھظ‰ ظٹط¹ط·ظٹ ظ†ظپط³ ط§ظ„ظ†طھظٹط¬ط© ظ…ظ‡ظ…ط§ ط§ط®طھظ„ظپطھ ط§ظ„ظ‡ظ…ط²ط§طھ/ط§ظ„طھط§ط، ط§ظ„ظ…ط±ط¨ظˆط·ط©/ط§ظ„ط£ظ„ظپ
--------------------------------------------------------- */
function normText(s){
  return String(s == null ? '' : s)
    .replace(/[\u0660-\u0669]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x0660 + 48)) /* ظ -ظ© â†’ 0-9 */
    .replace(/[\u06F0-\u06F9]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x06F0 + 48)) /* غ°-غ¹ â†’ 0-9 */
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')   /* طھط´ظƒظٹظ„ + طھط·ظˆظٹظ„ */
    .replace(/[\u0623\u0625\u0622\u0671\u0627]/g, '\u0627') /* ط£ ط¥ ط¢ ظ± ط§ â†’ ط§ */
    .replace(/\u0649/g, '\u064A')                  /* ظ‰ â†’ ظٹ */
    .replace(/\u0629/g, '\u0647')                  /* ط© â†’ ظ‡ */
    .replace(/\u0624/g, '\u0648')                  /* ط¤ â†’ ظˆ */
    .replace(/\u0626/g, '\u064A')                  /* ط¦ â†’ ظٹ */
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}
/* ط­ظ‚ظ„ ظˆط§ط­ط¯ ظٹط·ط§ط¨ظ‚ ط§ظ„ظ†طµ (ط¹ط±ط¨ظٹ/ط¥ظ†ط¬ظ„ظٹط²ظٹ) ط£ظˆ ط§ظ„ط£ط±ظ‚ط§ظ… (طھظ„ظٹظپظˆظ†/ط±ظ‚ظ… ط¹ط¶ظˆظٹط©) */
function fieldHit(q, nq, cq, val){
  const p = val == null ? '' : String(val);
  if (nq && normText(p).indexOf(nq) >= 0) return true;
  if (cq.length >= 3){
    const cp = canonPhone(p);
    if (cp.length >= cq.length && cp.indexOf(cq) >= 0) return true;
  }
  return false;
}
/* q = ظ†طµ ط§ظ„ط¨ط­ط« طŒ parts = ط§ظ„ط­ظ‚ظˆظ„ ط§ظ„ظ…ط±ط§ط¯ ط§ظ„ط¨ط­ط« ظپظٹظ‡ط§ */
function matchQuery(q, parts){
  const nq = normText(q);
  if (!nq) return true;
  const cq = canonPhone(q);
  for (const raw of (parts || [])){ if (fieldHit(q, nq, cq, raw)) return true; }
  return false;
}
function queryParts(q){ return { nq: normText(q), cq: canonPhone(q) }; }
/* ظ…ط·ط§ط¨ظ‚ط© طھط§ظ…ط© (ظ„ظ„ظپطھط­ ط§ظ„ظ…ط¨ط§ط´ط± ظ…ظ† ط´ط±ظٹط· ط§ظ„ط¨ط­ط« / ط§ظ„ط¨ط§ط±ظƒظˆط¯) */
function matchExact(q, parts){
  const nq = normText(q);
  if (!nq) return false;
  const cq = canonPhone(q);
  for (const raw of (parts || [])){
    const p = raw == null ? '' : String(raw);
    if (normText(p) === nq) return true;
    if (cq.length >= 3 && canonPhone(p) === cq) return true;
  }
  return false;
}
/* طھط·ط§ط¨ظ‚ ظƒظˆط¯ ط§ظ„ط¹ط¶ظˆظٹط© (ظٹطھط¬ط§ظ‡ظ„ ظپط±ظ‚ ط­ط§ظ„ط© ط§ظ„ط£ط­ط±ظپ ظˆط§ظ„ط£طµظپط§ط± ط§ظ„ط¨ط§ط¯ط¦ط©) */
function sameCode(a, b){
  const x = normText(a), y = normText(b);
  if (!x || !y) return false;
  if (x === y) return true;
  if (/^\d+$/.test(x) && /^\d+$/.test(y)) return x.replace(/^0+/, '') === y.replace(/^0+/, '');
  return false;
}
/* طھط±طھظٹط¨ ظ†طھط§ط¦ط¬ ط§ظ„ط¨ط­ط« ط­ط³ط¨ ط§ظ„ط¯ظ‚ط©: ط§ظ„ظƒظˆط¯ ط§ظ„ظ…ط·ط§ط¨ظ‚ طھظ…ط§ظ…ظ‹ط§ ط£ظˆظ„ظ‹ط§ ط«ظ… ط§ظ„طھظ„ظٹظپظˆظ† ط«ظ… ط§ظ„ط§ط³ظ…... */
function memberSearchRank(q, m){
  const nq = normText(q);
  if (!nq) return 0;
  if (sameCode(q, m.memberNo)) return 0;
  const cq = canonPhone(q);
  const ph = m.phone ? canonPhone(m.phone) : '';
  if (cq.length >= 3 && ph && ph === cq) return 1;
  if (normText(m.name) === nq) return 2;
  const no = normText(m.memberNo);
  if (no && no.indexOf(nq) === 0) return 3;
  if (cq.length >= 3 && ph && ph.indexOf(cq) === 0) return 4;
  return 5;
}
function memberSearchFields(m){
  return [m.name, m.phone, m.memberNo, (m.types||[]).join(' '), (m.packages||[]).join(' ')];
}
function findMembers(q){
  if (!normText(q)) return [];
  return buildMembers().filter(m => matchQuery(q, memberSearchFields(m)) || sameCode(q, m.memberNo));
}

/* ---------------------------------------------------------
   Database
--------------------------------------------------------- */
let DB = null;
let USER = null;
let PAGE = 'dashboard';
const UI = { memberQuery:'', memberStatus:'all', memberType:'all',
             txMonth:'all', txQuery:'', exMonth:'all', payMonth:'all',
             reportMonth:'all', attQuery:'', duesQuery:'', duesFilter:'all' };

/* ---------------------------------------------------------
   ظƒط§ط´ط§طھ ط§ظ„ط£ط¯ط§ط، â€” طھظڈط¨ط·ظژظ„ طھظ„ظ‚ط§ط¦ظٹظ‹ط§ ظ…ط¹ ط£ظٹ طھط¹ط¯ظٹظ„ ظپظٹ ط§ظ„ط¨ظٹط§ظ†ط§طھ
--------------------------------------------------------- */
const ROW_PAGE = window.innerWidth < 768 ? 50 : 120;  /* ط¹ط¯ط¯ ط§ظ„طµظپظˆظپ ط§ظ„ظ…ط¹ط±ظˆط¶ط© ط£ظˆظ„ظ‹ط§ (طھظ‚ظ„ظٹظ„ ط§ظ„ط­ظ…ظ„ ط¹ظ„ظ‰ ط§ظ„ظ…ظˆط¨ط§ظٹظ„) â€” ط«ظ… +ROW_PAGE ظ…ط¹ آ«ط¹ط±ط¶ ط§ظ„ظ…ط²ظٹط¯آ» */
let _dataRev = 0;
let _memCache = null;           /* { rev, list, byKey, byPhone, byNo, byName } */
let _periodsCache = null;
let _typesCache = null;
let _txByMonth = null;
let _exByMonth = null;
function bumpDataRev(){
  _dataRev++; _memCache = null; _periodsCache = null; _typesCache = null;
  _txByMonth = null; _exByMonth = null;
}
function pageLimit(key){ if (!UI[key]) UI[key] = ROW_PAGE; return UI[key]; }

/* ط¥طµط¯ط§ط± ط§ظ„ط¨ظٹط§ظ†ط§طھ ط§ظ„ظ…ط¶ظ…ظ‘ظ†ط© â€” ظٹظڈط³طھط¨ط¯ظ„ transactions/expenses طھظ„ظ‚ط§ط¦ظٹظ‹ط§ ط¹ظ†ط¯ طھط؛ظٹظ‘ط±ظ‡ ظ…ط¹ ط§ظ„ط­ظپط§ط¸ ط¹ظ„ظ‰ ط¨ط§ظ‚ظٹ ط§ظ„ط¨ظٹط§ظ†ط§طھ */
const SEED_VERSION = 4;

function defaultDB(){
  const roles = JSON.parse(JSON.stringify(DEFAULT_ROLES));
  return {
    seedVersion: SEED_VERSION,
    settings: Object.assign({}, DEFAULT_SETTINGS),
    users: JSON.parse(JSON.stringify(DEFAULT_USERS)),
    roles: roles,
    accounts: [],
    members: [],
    plans: [],
    audit: [],
    cashCloses: [],
    notifications: [
      { id:1, title:'ظ…ط±ط­ط¨ظ‹ط§ ط¨ظƒ ظپظٹ ظ†ط¸ط§ظ… ط¥ط¯ط§ط±ط© ط§ظ„ط¬ظٹظ…', body:'ظ…ظ† ط´ط§ط´ط© ط§ظ„ط¥ط´ط¹ط§ط±ط§طھ ظٹظ…ظƒظ†ظƒ ط¥ط±ط³ط§ظ„ طھظ†ط¨ظٹظ‡ط§طھ ظ„ظ„ط£ط¹ط¶ط§ط، ط¹ط¨ط± ظˆط§طھط³ط§ط¨ ط£ظˆ ط§ظ„ط¥ظٹظ…ظٹظ„.', to:'all', at:new Date().toISOString(), seen:true },
      { id:2, title:'طھظ†ط¨ظٹظ‡ ظ‚ط±ط¨ ط§ظ†طھظ‡ط§ط، ط§ظ„ط§ط´طھط±ط§ظƒ', body:'ط³طھط¸ظ‡ط± ظ‡ظ†ط§ طھظ„ظ‚ط§ط¦ظٹظ‹ط§ ظƒظ„ ط§ظ„ط¥ط´ط¹ط§ط±ط§طھ ط§ظ„ط¬ط¯ظٹط¯ط© ط§ظ„ط®ط§طµط© ط¨ط§ظ„ط£ط¹ط¶ط§ط، (ط§ظ†طھظ‡ط§ط، ط§ظ„ط§ط´طھط±ط§ظƒطŒ طھط¬ط¯ظٹط¯ ط§ظ„ط­طµطµطŒ ط§ظ‚طھط±ط§ط¨ طµظ„ط§ط­ظٹط© ط§ظ„ظƒط§ط±طھ).', to:'all', at:new Date().toISOString(), seen:true }
    ],
    transactions: (window.SEED ? SEED.transactions : []).map(o => Object.assign({}, o)),
    expenses:     (window.SEED ? SEED.expenses     : []).map(o => Object.assign({}, o)),
    attendance: [],
    payments: [],
    quotas: {},
    seq: { tx:0, ex:0, att:0, pay:0, user:6, member:1, plan:1, audit:1, cashClose:1 }
  };
}

function migrateDB(db){
  db.settings = Object.assign({}, DEFAULT_SETTINGS, db.settings || {});
  if (!Array.isArray(db.accounts)) db.accounts = [];
  if (!Array.isArray(db.notifications)) db.notifications = [];
  if (!Array.isArray(db.members)) db.members = [];
  if (!Array.isArray(db.plans)) db.plans = [];
  if (!Array.isArray(db.audit)) db.audit = [];
  if (!Array.isArray(db.cashCloses)) db.cashCloses = [];
  if (!db.quotas || typeof db.quotas !== 'object') db.quotas = {};
  if (!db.seq) db.seq = { tx:0, ex:0, att:0, pay:0, user:6, member:1, plan:1, audit:1, cashClose:1 };
  ['member','plan','audit','cashClose'].forEach(k => { if (!db.seq[k]) db.seq[k] = 1; });
  /* طµظ„ط§ط­ظٹط§طھ ط§ظ„ط£ظ‚ط³ط§ظ… ط§ظ„ط¬ط¯ظٹط¯ط© (ط§ظ„ط¨ظˆط§ط¨ط©طŒ ط§ظ„ط¥ط´ط¹ط§ط±ط§طھ...) ظ„ظ„ط£ط¯ظˆط§ط± ط§ظ„ظ…ط­ظپظˆط¸ط© ظ‚ط¯ظٹظ…ظ‹ط§ */
  if (db.roles) Object.keys(db.roles).forEach(rid => {
    const r = db.roles[rid];
    const def = DEFAULT_ROLES[rid] && DEFAULT_ROLES[rid].perms;
    if (r && r.perms && def){
      Object.keys(def).forEach(mid => {
        if (r.perms[mid] === undefined) r.perms[mid] = def[mid];
      });
    }
  });
  return db;
}
function loadDB(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if (raw){
      const db = JSON.parse(raw);
      if (db && db.users && db.transactions){
        migrateDB(db);
        /* طھط­ط¯ظٹط« ط§ظ„ط¨ظٹط§ظ†ط§طھ ط§ظ„ظ…ط¶ظ…ظ‘ظ†ط© (ط­ط³ط§ط¨ط§طھ.xlsx) ظ…ط¹ ط§ظ„ط­ظپط§ط¸ ط¹ظ„ظ‰ ط§ظ„ط­ط³ط§ط¨ط§طھ ظˆط§ظ„ط¥ط´ط¹ط§ط±ط§طھ ظˆط§ظ„ط­طµطµ ظˆط§ظ„طµظ„ط§ط­ظٹط§طھ
           ط­ظ…ط§ظٹط©: ظ…ط§ ظ†ط³طھط¨ط¯ظ„ط´ ط¨ظٹط§ظ†ط§طھ ظ…ظˆط¬ظˆط¯ط© ط¨ط¨ط°ط±ط© ظپط§ط¶ظٹط© (ط§ظ„ظ†ط´ط± ط¨ط¯ظˆظ† ط¨ظٹط§ظ†ط§طھ) */
        if (Number(db.seedVersion) !== SEED_VERSION && window.SEED &&
            Array.isArray(SEED.transactions) && SEED.transactions.length > 0){
          db.transactions = (SEED.transactions || []).map(o => Object.assign({}, o));
          db.expenses     = (SEED.expenses     || []).map(o => Object.assign({}, o));
          if (db.seq){ db.seq.tx = 0; db.seq.ex = 0; }
          db.seedVersion = SEED_VERSION;
          window._seedReloaded = true;
          try{ localStorage.setItem(STORE_KEY, JSON.stringify(db)); }catch(e){}
        }
        bumpDataRev();
        return db;
      }
    }
  }catch(e){ console.warn('loadDB', e); }
  const db = defaultDB();
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(db)); }catch(e){}
  bumpDataRev();
  return db;
}
let _saveTimer = null;
function flushDB(){
  if (_saveTimer){ clearTimeout(_saveTimer); _saveTimer = null; }
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(DB)); }
  catch(e){ try{ toast('تعذر حفظ البيانات محليًا', 'err'); }catch(_){} }
}
function saveDB(opts){
  bumpDataRev();
  if (typeof cloudMarkDirty === 'function') cloudMarkDirty();
  if (opts && opts.immediate){ flushDB(); return; }
  if (_saveTimer) clearTimeout(_saveTimer);
  _saveTimer = setTimeout(() => { _saveTimer = null; flushDB(); }, 800);
}
window.addEventListener('beforeunload', flushDB);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushDB(); });
function db0(){ return DB; }
function resetDB(){
  DB = defaultDB(); saveDB();
}

function nextSeq(key){
  if (!DB.seq) DB.seq = {};
  if (!DB.seq[key]) DB.seq[key] = 1;
  return DB.seq[key]++;
}
function uidp(prefix){ return (prefix||'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,8); }

function logAudit(action, entity, entityId, details){
  try{
    if (!Array.isArray(DB.audit)) DB.audit = [];
    DB.audit.unshift({
      id: nextSeq('audit'),
      at: new Date().toISOString(),
      user: USER ? (USER.name || USER.username || 'system') : 'system',
      role: USER ? (USER.role || '') : '',
      action, entity, entityId: entityId == null ? '' : String(entityId),
      details: details || ''
    });
    if (DB.audit.length > 2000) DB.audit.length = 2000;
  }catch(e){ console.warn('audit', e); }
}

function waLink(phone, text){
  let p = String(phone||'').replace(/\D/g,'');
  if (!p) return '';
  if (p.startsWith('00')) p = p.slice(2);
  if (p.startsWith('0')) p = '20' + p.slice(1);
  if (!p.startsWith('20') && p.length === 10) p = '20' + p;
  return 'https://wa.me/' + p + (text ? ('?text=' + encodeURIComponent(text)) : '');
}

function memberProfile(key){
  if (!Array.isArray(DB.members)) DB.members = [];
  return DB.members.find(m => m && m.key === key) || null;
}
function ensureMemberProfile(key, seed){
  if (!Array.isArray(DB.members)) DB.members = [];
  let p = DB.members.find(m => m && m.key === key);
  if (!p){
    p = Object.assign({ key, name:'', phone:'', memberNo:'', nationalId:'', altPhone:'', emergencyContact:'', healthNotes:'', birthDate:'', cardId:'', photo:'', notes:'', statusManual:'', createdAt:new Date().toISOString(), updatedAt:new Date().toISOString() }, seed||{});
    DB.members.push(p);
  }
  return p;
}
function upsertMemberProfile(key, patch){
  const p = ensureMemberProfile(key, {});
  Object.assign(p, patch || {});
  p.updatedAt = new Date().toISOString();
  bumpDataRev();
  return p;
}
function planById(id){ return (DB.plans||[]).find(p => String(p.id) === String(id)) || null; }

function getMemberSessionBalance(key){
  const p = memberProfile(key);
  if (!p || p.sessionBalance === '' || p.sessionBalance === null || p.sessionBalance === undefined) return null;
  const n = Number(p.sessionBalance);
  return isFinite(n) ? n : null;
}
function setMemberSessionBalance(key, val){
  const p = ensureMemberProfile(key, {});
  p.sessionBalance = Math.max(0, Math.round(Number(val)||0));
  p.updatedAt = new Date().toISOString();
  return p.sessionBalance;
}
function addMemberSessions(key, n){
  const cur = getMemberSessionBalance(key);
  const base = cur === null ? 0 : cur;
  return setMemberSessionBalance(key, base + Math.max(0, Math.round(Number(n)||0)));
}
function consumeSessionForMember(member, source){
  if (!member || !member.key) return { ok:true, tracked:false };
  const p = memberProfile(member.key);
  const bal = getMemberSessionBalance(member.key);
  // auto-track: if profile has sessionBalance set OR transactions indicate sessions
  const hasSessionPlan = (member.packages||[]).some(x => /ses|session|ط­طµ|pt/i.test(String(x||''))) || (member.sessions > 0);
  if (bal === null && !hasSessionPlan) return { ok:true, tracked:false };
  const cur = bal === null ? 0 : bal;
  if (cur <= 0) return { ok:false, tracked:true, balance:0, reason:'ظ„ط§ ظٹظˆط¬ط¯ ط±طµظٹط¯ ط­طµطµ ظ…طھط¨ظ‚ظٹ' };
  setMemberSessionBalance(member.key, cur - 1);
  logAudit('session-use','member', member.key, (member.name||'') + ' -1 (' + (source||'attendance') + ') ط§ظ„ظ…طھط¨ظ‚ظٹ=' + (cur-1));
  return { ok:true, tracked:true, balance:cur-1 };
}

/* -- ê²Œى‌´يٹ¸_accessDecision -- ظٹط­ط¯ط¯ ظ‡ظ„ ظٹظڈط³ظ…ط­ ظ„ظ„ط¹ط¶ظˆ ط¨ط¯ط®ظˆظ„ ط§ظ„ط¨ظˆط§ط¨ط© */
function gateAccessDecision(member){
  if (!member) return { ok:false, reason:'ط¨ظٹط§ظ†ط§طھ membre ط؛ظٹط± ظƒط§ظ…ظ„ط©' };
  // 1. طھط­ظ‚ظ‚ ظ…ظ† ط­ط§ظ„ط© ط§ظ„ط§ط´طھط±ط§ظƒ
  const status = member.statusManual || member.status;
  if (status === 'expired') return { ok:false, reason:'ط§ظ†طھظ‡ظ‰ ط§ظ„ط§ط´طھط±ط§ظƒ' };
  if (status === 'soon') return { ok:false, reason:'ظ‚ط§ط±ط¨ ط¹ظ„ظ‰ ط§ظ„ط§ظ†طھظ‡ط§ط، â€” ظٹط¬ط¯ط¯ ط§ظ„ط§ط´طھط±ط§ظƒ' };
  // 2. ط§ظ„طھط­ظ‚ظ‚ ظ…ظ† ط±طµظٹط¯ ط§ظ„ط­طµطµ (ط¥ط°ط§ طھظ… طھطھط¨ط¹ظ‡)
  const bal = getMemberSessionBalance(member.key);
  if (bal !== null && bal <= 0) return { ok:false, reason:'ظ„ط§ ظٹظˆط¬ط¯ ط±طµظٹط¯ ط­طµطµ ظ…طھط¨ظ‚ظٹ' };
  // 3. ط§ظ„طھط­ظ‚ظ‚ ظ…ظ† طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط، ط§ظ„طھظ„ظ‚ط§ط¦ظٹ
  const endDate = member.endDate;
  if (endDate) {
    const d = daysBetween(todayISO(), endDate);
    if (d < 0) return { ok:false, reason:'ط§ظ†طھظ‡ظ‰ ط§ظ„ط§ط´طھط±ط§ظƒ ظپظٹ ' + fmtDate(endDate) };
    if (d <= Number(DB.settings.expirySoonDays || 15)) return { ok:false, reason:'ظ‚ط§ط±ط¨ ط¹ظ„ظ‰ ط§ظ„ط§ظ†طھظ‡ط§ط، â€” ظٹطھط¨ظ‚ظ‰ ' + (d+1) + ' ظٹظˆظ…' };
  }
  return { ok:true, reason:'' };
}


function downloadBlob(filename, blob){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function exportFullBackup(){
  const payload = { exportedAt: new Date().toISOString(), app:'gym-app', version:1, db: DB };
  downloadBlob('gym-backup-' + todayISO() + '.json', new Blob([JSON.stringify(payload, null, 2)], {type:'application/json'}));
  logAudit('export','backup','','طھطµط¯ظٹط± ظ†ط³ط®ط© ط§ط­طھظٹط§ط·ظٹط© ظƒط§ظ…ظ„ط©');
  saveDB();
  toast('طھظ… طھظ†ط²ظٹظ„ ط§ظ„ظ†ط³ط®ط© ط§ظ„ط§ط­طھظٹط§ط·ظٹط©');
}
function importFullBackup(file, mode){
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('طھط¹ط°ط± ظ‚ط±ط§ط،ط© ط§ظ„ظ…ظ„ظپ'));
    reader.onload = () => {
      try{
        const payload = JSON.parse(String(reader.result||''));
        const incoming = payload && payload.db ? payload.db : payload;
        if (!incoming || !Array.isArray(incoming.transactions)) throw new Error('ظ…ظ„ظپ ط§ظ„ظ†ط³ط®ط© ط§ظ„ط§ط­طھظٹط§ط·ظٹط© ط؛ظٹط± طµط§ظ„ط­');
        if (mode === 'replace'){
          DB = migrateDB(incoming);
          bumpDataRev(); saveDB();
          logAudit('import','backup','','ط§ط³طھط¹ط§ط¯ط© ظ†ط³ط®ط© ط§ط­طھظٹط§ط·ظٹط© (ط§ط³طھط¨ط¯ط§ظ„)');
          resolve({mode:'replace'});
        } else {
          DB = migrateDB(DB);
          const mergeArr = (key, idKey) => {
            const cur = Array.isArray(DB[key]) ? DB[key] : [];
            const inc = Array.isArray(incoming[key]) ? incoming[key] : [];
            const seen = new Set(cur.map(x => String(x && (x[idKey] || x.id || JSON.stringify(x)))));
            inc.forEach(x => { const k = String(x && (x[idKey] || x.id || JSON.stringify(x))); if (!seen.has(k)){ cur.push(x); seen.add(k); } });
            DB[key] = cur;
          };
          mergeArr('transactions','id');
          mergeArr('expenses','id');
          mergeArr('attendance','id');
          mergeArr('payments','id');
          mergeArr('members','key');
          mergeArr('plans','id');
          mergeArr('accounts','id');
          mergeArr('notifications','id');
          mergeArr('cashCloses','id');
          if (incoming.settings) DB.settings = Object.assign({}, incoming.settings, DB.settings);
          bumpDataRev(); saveDB();
          logAudit('import','backup','','ط§ط³طھط¹ط§ط¯ط© ظ†ط³ط®ط© ط§ط­طھظٹط§ط·ظٹط© (ط¯ظ…ط¬)');
          resolve({mode:'merge'});
        }
      }catch(e){ reject(e); }
    };
    reader.readAsText(file);
  });
}

function roleRec(roleId){ return DB.roles[roleId] || null; }
const ACTION_CODE = { view:'v', add:'a', edit:'e', delete:'d' };
function codeOf(action){ return ACTION_CODE[action] || action; }
function can(moduleId, action){
  if (!USER) return false;
  if (isMember()) return MEMBER_MODULE_IDS.indexOf(moduleId) >= 0;
  const r = roleRec(USER.role);
  if (!r) return false;
  if (r.locked) return true;
  const s = (r.perms && r.perms[moduleId]) || '';
  return s.indexOf(codeOf(action)) >= 0;
}
function permStr(moduleId){
  const r = roleRec(USER.role);
  if (!r) return '';
  if (r.locked) return 'vaed';
  return (r.perms && r.perms[moduleId]) || '';
}
function canAny(){ return modulesForUser().some(m => can(m.id,'view')); }

/* ---------------------------------------------------------
   Derived data : members
--------------------------------------------------------- */
function sessionMonths(){ return Number(DB.settings.sessionMonths) || 3; }

function txEnd(t){
  if (t.endDate) return t.endDate;
  if (t.sessions > 0 && t.date) return addMonths(t.date, sessionMonths());
  return null;
}
function statusOf(end, date){
  if (!end) return 'oneoff';
  const d = daysBetween(todayISO(), end);
  if (d < 0) return 'expired';
  if (d <= Number(DB.settings.expirySoonDays)) return 'soon';
  return 'active';
}
const STATUS_META = {
  active:{ label:'ظ†ط´ط·',      cls:'b-ok'   },
  soon:  { label:'ظ‚ط§ط±ط¨ ط§ظ„ط§ظ†طھظ‡ط§ط،', cls:'b-warn' },
  expired:{label:'ظ…ظ†طھظ‡ظٹ',    cls:'b-bad'  },
  oneoff:{ label:'ط§ط´طھط±ط§ظƒ ظ„ظ…ط±ط© ظˆط§ط­ط¯ط©', cls:'b-mut' }
};

function memberKey(t){
  return normName(t.name).toLowerCase() + '|' + normPhone(t.phone);
}

function buildMembers(){
  if (_memCache && _memCache.rev === _dataRev) return _memCache.list;
  const map = new Map();
  const ensure = (k, seed) => {
    let m = map.get(k);
    if (!m){
      m = {
        key:k, name:normName((seed&&seed.name)||''), phone:normPhone((seed&&seed.phone)||''), memberNo:'',
        total:0, paid:0, due:0, txCount:0, joinDate:null, lastDate:null,
        endDate:null, types:new Set(), packages:[], discount:new Set(),
        coaches:new Set(), months:new Set(), sessions:0,
        profileId:null, nationalId:'', altPhone:'', emergencyContact:'', healthNotes:'', birthDate:'', cardId:'', photo:'', notes:'', statusManual:''
      };
      map.set(k, m);
    }
    return m;
  };

  for (const t of (DB.transactions||[])){
    if (!t || !t.name) continue;
    const k = memberKey(t);
    let m = ensure(k, t);
    const amt = Number(t.amount) || 0;
    const paid = (Number(t.cash)||0) + (Number(t.visa)||0) + (Number(t.instapay)||0) + (Number(t.vodafone)||0);
    m.total += amt; m.paid += paid; m.due += Number(t.remaining)||0;
    m.txCount++;
    if (!m.memberNo && t.memberId) m.memberNo = String(t.memberId).trim();
    if (t.date){
      if (!m.joinDate || t.date < m.joinDate) m.joinDate = t.date;
      if (!m.lastDate  || t.date > m.lastDate)  m.lastDate  = t.date;
    }
    const e = txEnd(t);
    if (e && (!m.endDate || e > m.endDate)) m.endDate = e;
    if (t.type) m.types.add(normType(t.type));
    if (t.duration) m.packages.push(t.duration);
    if (t.discount) m.discount.add(t.discount);
    [t.doneCoach, t.withCoach, t.rotation].forEach(c => { if (c) m.coaches.add(c); });
    if (t.month || t.date) m.months.add(periodOf(t));
    m.sessions += Number(t.sessions)||0;
  }

  // merge independent profiles
  for (const p of (DB.members||[])){
    if (!p) continue;
    const k = p.key || memberKey(p);
    if (!k || k === '|') continue;
    const m = ensure(k, p);
    m.profileId = p.id || m.profileId || null;
    if (p.name) m.name = normName(p.name);
    if (p.phone) m.phone = normPhone(p.phone);
    if (p.memberNo) m.memberNo = String(p.memberNo).trim();
    if (p.nationalId) m.nationalId = p.nationalId;
    if (p.altPhone) m.altPhone = p.altPhone;
    if (p.emergencyContact) m.emergencyContact = p.emergencyContact;
    if (p.healthNotes) m.healthNotes = p.healthNotes;
    if (p.birthDate) m.birthDate = p.birthDate;
    if (p.cardId) m.cardId = p.cardId;
    if (p.photo) m.photo = p.photo;
    if (p.notes) m.notes = p.notes;
    if (p.statusManual) m.statusManual = p.statusManual;
  }

  const out = Array.from(map.values());
  out.forEach(m => {
    m.types = Array.from(m.types);
    m.packages = Array.from(new Set(m.packages));
    m.discount = Array.from(m.discount);
    m.coaches = Array.from(m.coaches);
    m.months = Array.from(m.months).sort();
    m.status = m.statusManual || statusOf(m.endDate, m.lastDate);
    m.due = Math.round(m.due);
    m.total = Math.round(m.total);
    m.paid = Math.round(m.paid);
  });
  out.sort((a,b) => (b.lastDate||'').localeCompare(a.lastDate||''));
  /* ظپظ‡ط§ط±ط³ ط¨ط­ط« ط³ط±ظٹط¹ط©: ط§ظ„ظ…ظپطھط§ط­ / ط§ظ„طھظ„ظٹظپظˆظ† / ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط© / ط§ظ„ط§ط³ظ… (ط§ظ„ط£ط­ط¯ط« ط£ظˆظ„ظ‹ط§ ط¹ظ†ط¯ ط§ظ„طھظƒط±ط§ط±) */
  const byKey = new Map(), byPhone = new Map(), byNo = new Map(), byName = new Map();
  out.forEach(m => {
    byKey.set(m.key, m);
    const ph = m.phone ? canonPhone(m.phone) : '';
    if (ph && !byPhone.has(ph)) byPhone.set(ph, m);
    const no = m.memberNo ? String(m.memberNo).trim().toUpperCase() : '';
    if (no && !byNo.has(no)) byNo.set(no, m);
    const nm = normName(m.name).toLowerCase();
    if (nm && !byName.has(nm)) byName.set(nm, m);
  });
  _memCache = { rev:_dataRev, list:out, byKey:byKey, byPhone:byPhone, byNo:byNo, byName:byName };
  return out;
}
function membersIndex(){
  buildMembers();
  return _memCache.byKey;
}

/* ---------------------------------------------------------
   Toast / Modal
--------------------------------------------------------- */
function toast(msg, type){
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' ' + type : '');
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = '.3s'; }, 2600);
  setTimeout(() => el.remove(), 3000);
}

let modalSubmit = null;
let modalCleanup = null;
function openModal(title, bodyHTML, footHTML, onSubmit){
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = bodyHTML;
  $('#modalFoot').innerHTML = footHTML || '';
  $('#modalWrap').classList.remove('hidden');
  modalSubmit = onSubmit || null;
  if (onSubmit){
    const f = $('#modalForm');
    if (f) f.addEventListener('submit', e => { e.preventDefault(); onSubmit(new FormData(f), f); });
  }
}
function closeModal(){
  $('#modalWrap').classList.add('hidden');
  $('#modalBody').innerHTML = '';
  $('#modalFoot').innerHTML = '';
  modalSubmit = null;
  if (modalCleanup){ try{ modalCleanup(); }catch(e){} modalCleanup = null; }
}

/* ---------------------------------------------------------
   Charts
--------------------------------------------------------- */
function barChart(items, color){
  const max = Math.max.apply(null, items.map(i => Number(i.value)||0).concat([1]));
  return '<div class="chart-bars">' + items.map(i => {
    const v = Number(i.value)||0;
    const h = Math.max(4, Math.round(v / max * 100));
    const c = color || i.color || 'linear-gradient(180deg,var(--acc),#ff5a00)';
    return '<div class="cb"><div class="cb-val">' + fmt(v) + '</div>' +
           '<div class="cb-track"><div class="cb-bar" style="height:' + h + '%;background:' + c + '"></div></div>' +
           '<div class="cb-lb">' + esc(i.label) + '</div></div>';
  }).join('') + '</div>';
}

function donut(segs, centerLabel, centerValue){
  const total = segs.reduce((a,b) => a + (Number(b.value)||0), 0);
  let acc = 0;
  const parts = segs.map(s => {
    const from = acc;
    const pct = total ? (Number(s.value)||0) / total * 100 : 0;
    acc += pct;
    return s.color + ' ' + from.toFixed(2) + '% ' + acc.toFixed(2) + '%';
  }).join(',');
  const legend = '<div class="legend">' + segs.map(s =>
    '<div class="lg"><span class="sw" style="background:' + s.color + '"></span>' +
    '<span>' + esc(s.label) + '</span><span class="lv">' + fmt(s.value) + '</span></div>').join('') +
    '</div>';
  return '<div class="donut-wrap"><div class="donut" style="background:conic-gradient(' + (parts || '#243149 0 100%') + ')">' +
         '<div class="donut-center"><div>' + esc(centerLabel||'') + '<b>' + fmt(centerValue||total) + '</b></div></div></div>' + legend + '</div>';
}

/* ---------------------------------------------------------
   Auth
--------------------------------------------------------- */
function renderDemoAccounts(){
  $('#demoList').innerHTML = DEFAULT_USERS.map(u =>
    '<div class="demo-row" data-u="' + u.username + '" data-p="' + u.pass + '">' +
      '<span>' + esc(u.name) + ' <b>آ· ' + esc(DEFAULT_ROLES[u.role].label) + '</b></span>' +
      '<span class="cred">' + u.username + ' / ' + u.pass + '</span>' +
    '</div>').join('') +
    '<div class="demo-row member-hint">' +
      '<span>ًں‘¤ ط­ط³ط§ط¨ ط¹ط¶ظˆ: <b>ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ† + ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط±</b> (طھظڈظ†ط´ط£ ظ…ظ† ط´ط§ط´ط© ط§ظ„ط£ط¹ط¶ط§ط،)</span>' +
      '<span class="cred">01xxxxxxxxx / 1234</span>' +
    '</div>';
}

/* --- ط­ط³ط§ط¨ط§طھ ط§ظ„ط£ط¹ط¶ط§ط، --- */
function memberAccounts(){ return DB.accounts || (DB.accounts = []); }
function findAccountByPhone(phone){
  const p = canonPhone(phone);
  if (!p) return null;
  return memberAccounts().find(a => canonPhone(a.phone) === p);
}
function createAccountFor(member, pass){
  const p = canonPhone(member.phone);
  if (!p) return { ok:false, msg:'ظ„ط§ ظٹظˆط¬ط¯ ط±ظ‚ظ… طھظ„ظٹظپظˆظ† ظ„ظ‡ط°ط§ ط§ظ„ط¹ط¶ظˆ' };
  let acc = findAccountByPhone(p);
  const pwd = String(pass || '1234');
  if (pwd.length < 4) return { ok:false, msg:'ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط± 4 ط£ط±ظ‚ط§ظ… ط¹ظ„ظ‰ ط§ظ„ط£ظ‚ظ„' };
  if (acc){
    acc.pass = pwd; acc.active = true;
    acc.memberId = member.memberId; acc.name = member.name;
  } else {
    acc = { id: uid(), phone:p, pass:pwd, name:member.name, memberId:member.memberId, active:true,
            createdAt:new Date().toISOString() };
    memberAccounts().push(acc);
  }
  saveDB();
  return { ok:true, acc:acc };
}
function deleteAccount(phone){
  DB.accounts = memberAccounts().filter(a => canonPhone(a.phone) !== canonPhone(phone));
  saveDB();
}

function doLogin(username, pass){
  const u = DB.users.find(x => x.username.toLowerCase() === String(username).trim().toLowerCase());
  if (u && u.pass === pass){
    if (!u.active){ $('#loginError').textContent = 'ظ‡ط°ط§ ط§ظ„ط­ط³ط§ط¨ ظ…ظˆظ‚ظˆظپطŒ ط±ط§ط¬ط¹ ظ…ط¯ظٹط± ط§ظ„ظ†ط¸ط§ظ…'; $('#loginError').classList.remove('hidden'); return false; }
    $('#loginError').textContent = 'ط§ط³ظ… ط§ظ„ظ…ط³طھط®ط¯ظ… ط£ظˆ ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط± ط؛ظٹط± طµط­ظٹط­ط©';
    $('#loginError').classList.add('hidden');
    USER = u;
    try{ localStorage.setItem(SESSION_KEY, u.username); }catch(e){}
    enterApp();
    return true;
  }
  // ظ…ط­ط§ظˆظ„ط© ط§ظ„ط¯ط®ظˆظ„ ظƒط¹ط¶ظˆ (ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ†)
  const acc = findAccountByPhone(username);
  if (acc && acc.pass === String(pass)){
    if (!acc.active){ $('#loginError').textContent = 'ط­ط³ط§ط¨ ظ‡ط°ط§ ط§ظ„ط¹ط¶ظˆ ظ…ظˆظ‚ظˆظپ'; $('#loginError').classList.remove('hidden'); return false; }
    $('#loginError').classList.add('hidden');
    USER = { kind:'member', username:normPhone(acc.phone), name:acc.name || 'ط¹ط¶ظˆ',
             phone:normPhone(acc.phone), memberId:acc.memberId || '', role:'member' };
    try{ localStorage.setItem(SESSION_KEY, 'member:' + normPhone(acc.phone)); }catch(e){}
    enterApp();
    return true;
  }
  $('#loginError').textContent = 'ط§ط³ظ… ط§ظ„ظ…ط³طھط®ط¯ظ… ط£ظˆ ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط± ط؛ظٹط± طµط­ظٹط­ط©';
  $('#loginError').classList.remove('hidden');
  return false;
}

function logout(){
  USER = null;
  try{ localStorage.removeItem(SESSION_KEY); }catch(e){}
  $('#appScreen').classList.add('hidden');
  $('#loginScreen').classList.remove('hidden');
  $('#password').value = '';
}

function isMember(){ return !!(USER && USER.kind === 'member'); }

function enterApp(){
  $('#loginScreen').classList.add('hidden');
  $('#appScreen').classList.remove('hidden');
  $('#gymName').textContent = DB.settings.gymName;
  $('#uName').textContent = USER.name;
  $('#uRole').textContent = isMember() ? 'ط¹ط¶ظˆ' : ((roleRec(USER.role)||{}).label || '');
  $('#uAvatar').textContent = (USER.name||'?').trim().charAt(0);
  if (!can(PAGE,'view')){
    const first = modulesForUser().find(m => can(m.id,'view'));
    PAGE = first ? first.id : 'dashboard';
  }
  renderNav();
  render();
  /* ط§ط³طھط·ظ„ط§ط¹ ط£ط­ط¯ط§ط« ط§ظ„ط¨ظˆط§ط¨ط© (ط­ط¶ظˆط± طھظ„ظ‚ط§ط¦ظٹ) â€” ظ„ظ„ظ…ط³طھط®ط¯ظ…ظٹظ† ط§ظ„ط¥ط¯ط§ط±ظٹظٹظ† ظپظ‚ط· */
  if (!isMember() && can('gates','view')){
    setTimeout(() => { try{ gateStartPolling(); }catch(e){} }, 4000);
  }
}

function modulesForUser(){
  if (isMember()) return MEMBER_MODULES;
  return MODULES;
}

function renderNav(){
  const groups = [];
  modulesForUser().forEach(m => {
    if (!can(m.id,'view')) return;
    let g = groups.find(x => x.name === m.group);
    if (!g){ g = { name:m.group, items:[] }; groups.push(g); }
    g.items.push(m);
  });
  let html = '';
  groups.forEach(g => {
    html += '<div class="nav-group">' + esc(g.name) + '</div>';
    g.items.forEach(m => {
      let badge = '';
      if (m.id === 'members'){
        const n = buildMembers().filter(x => x.status === 'soon').length;
        if (n) badge = '<span class="badge">' + n + '</span>';
      }
      if (m.id === 'portalNotif'){
        const n = memberNotifs().filter(x => x.unread).length;
        if (n) badge = '<span class="badge">' + n + '</span>';
      }
      html += '<div class="nav-item' + (PAGE === m.id ? ' active' : '') + '" data-page="' + m.id + '">' +
              '<span class="ico">' + m.ico + '</span><span>' + esc(m.label) + '</span>' + badge + '</div>';
    });
  });
  $('#nav').innerHTML = html;
}

function go(page){
  if (!can(page,'view')) { toast('ظ„ظٹط³ ظ„ط¯ظٹظƒ طµظ„ط§ط­ظٹط© ظ„ط¹ط±ط¶ ظ‡ط°ط§ ط§ظ„ظ‚ط³ظ…', 'err'); return; }
  PAGE = page;
  renderNav();
  render();
  $('#sidebar').classList.remove('open');
  window.scrollTo({ top:0 });
}

function render(){
  const mods = modulesForUser();
  const m = mods.find(x => x.id === PAGE);
  $('#pageTitle').textContent = m ? m.label : '';
  const view = $('#view');
  if (!can(PAGE,'view')){
    view.innerHTML = deniedHTML();
    return;
  }
  const fn = PAGES[PAGE];
  view.innerHTML = fn ? fn() : '';
  if (AFTER[PAGE]) AFTER[PAGE]();
  updateNotifDot();
}

function deniedHTML(){
  return '<div class="access-denied"><div class="ad-ico">ًں”’</div>' +
    '<h3>ظ„ظٹط³ ظ„ط¯ظٹظƒ طµظ„ط§ط­ظٹط© ط§ظ„ط¯ط®ظˆظ„ ظ„ظ‡ط°ط§ ط§ظ„ظ‚ط³ظ…</h3>' +
    '<p class="mut">طھظˆط§طµظ„ ظ…ط¹ ظ…ط¯ظٹط± ط§ظ„ظ†ط¸ط§ظ… ظ„ظ…ظ†ط­ظƒ ط§ظ„طµظ„ط§ط­ظٹط© ظ…ظ† ط´ط§ط´ط© آ«ط§ظ„ظ…ط³طھط®ط¯ظ…ظˆظ† ظˆط§ظ„طµظ„ط§ط­ظٹط§طھآ».</p></div>';
}

function updateNotifDot(){
  const dot = $('#notifDot');
  if (!dot) return;
  if (isMember()){
    const n = memberNotifs().filter(x => x.unread).length;
    dot.classList.toggle('on', n > 0);
    return;
  }
  const n = buildMembers().filter(m => m.status === 'soon').length;
  dot.classList.toggle('on', n > 0);
}

/* =========================================================
   Shared helpers for pages
========================================================= */
const PAGES = {};
const AFTER = {};

function sum(arr, f){ return arr.reduce((a, b) => a + (Number(f(b)) || 0), 0); }
function txPaid(t){ return (Number(t.cash)||0) + (Number(t.visa)||0) + (Number(t.instapay)||0) + (Number(t.vodafone)||0); }
function monthTx(m){
  const key = (!m || m === 'all') ? '*' : String(m);
  if (!_txByMonth) _txByMonth = Object.create(null);
  if (!_txByMonth[key]) _txByMonth[key] = DB.transactions.filter(t => key === '*' || periodOf(t) === key);
  return _txByMonth[key];
}
function monthEx(m){
  const key = (!m || m === 'all') ? '*' : String(m);
  if (!_exByMonth) _exByMonth = Object.create(null);
  if (!_exByMonth[key]) _exByMonth[key] = DB.expenses.filter(e => key === '*' || periodOf(e) === key);
  return _exByMonth[key];
}
function exTotal(e){ return (Number(e.cash)||0)+(Number(e.visa)||0)+(Number(e.instapay)||0)+(Number(e.vodafone)||0)+(Number(e.advance)||0)+(Number(e.salaries)||0)+(Number(e.paidFromRemaining)||0); }
function salesTotal(list){ return sum(list, t => Number(t.amount)||0); }
function expensesTotal(list){ return sum(list, exTotal); }
function methodTotals(list){
  return PAY_METHODS.map(p => ({ label:p.label, color:p.color, value: sum(list, t => Number(t[p.key])||0) }));
}
function monthOptions(sel, withAll){
  let h = withAll ? '<option value="all">ظƒظ„ ط§ظ„ط´ظ‡ظˆط±</option>' : '';
  const ps = dataPeriods().slice().reverse();
  if (!withAll && ps.length && ps.indexOf(String(sel)) < 0) sel = ps[0];
  ps.forEach(p => { h += '<option value="' + p + '"' + (String(sel) === p ? ' selected' : '') + '>' + periodLabel(p) + '</option>'; });
  return h;
}
function typeBadge(t){
  const map = { BODYBUILDING:'b-acc', FITNESS:'b-blue', CONDITIONING:'b-purple' };
  return '<span class="badge ' + (map[t] || 'b-mut') + '">' + esc(t || 'ط؛ظٹط± ظ…ط­ط¯ط¯') + '</span>';
}
function noRow(cols){ return '<tr><td colspan="' + cols + '" class="empty"><div class="e-ico">ًں“­</div>ظ„ط§ طھظˆط¬ط¯ ط¨ظٹط§ظ†ط§طھ</td></tr>'; }
function deniedBtn(){ return ''; }

/* =========================================================
   ظ„ظˆط­ط© ط§ظ„طھط­ظƒظ…
========================================================= */
PAGES.dashboard = function(){
  const ms = buildMembers();
  const active = ms.filter(m => m.status === 'active').length;
  const soon   = ms.filter(m => m.status === 'soon').length;
  const expired= ms.filter(m => m.status === 'expired').length;
  const txs = DB.transactions, exps = DB.expenses;
  const today = todayISO();
  const todayAtt = DB.attendance.filter(a => a.date === today);
  const todayAttCount = todayAtt.length;
  const renewalRate = (active + expired) > 0 ? Math.round((active / (active + expired)) * 100) : 0;

  // Birthdays
  const mmdd = today.substring(5); // "MM-DD"
  const birthdaysToday = ms.filter(m => m.birthDate && m.birthDate.substring(5) === mmdd);

  // Peak Hours Calculation (last 30 days)
  const hourCounts = new Array(24).fill(0);
  const thirtyDaysAgo = addDays(today, -30);
  DB.attendance.filter(a => a.date >= thirtyDaysAgo && a.time).forEach(a => {
    const h = parseInt(a.time.split(':')[0]);
    if (!isNaN(h)) hourCounts[h]++;
  });

  const periods = dataPeriods();
  const salesByMonth = periods.map(p => ({ label:periodShort(p), value: salesTotal(monthTx(p)) }));
  const expByMonth   = periods.map(p => ({ label:periodShort(p), value: expensesTotal(monthEx(p)) }));
  const totalSales = sum(txs, t => Number(t.amount)||0);
  const totalExp   = expensesTotal(exps);
  const methods    = methodTotals(txs);
  const due = sum(txs, t => Number(t.remaining)||0);

  const kpi = (cls, ico, lb, vl, sub) =>
    '<div class="kpi ' + cls + '"><span class="k-ico">' + ico + '</span>' +
    '<div class="k-lb">' + lb + '</div><div class="k-vl mono">' + vl + '</div>' +
    (sub ? '<div class="k-sub">' + sub + '</div>' : '') + '</div>';

  // HEADING: expiry warning banner
  const soonCount = ms.filter(m => m.status === 'soon').length;
  const warningHTML = soonCount
    ? '<div class="expiry-warning" style="background:#fffbeb; border:1px solid #f59e0b; border-radius:8px; padding:12px 16px; margin-bottom:16px; direction:rtl; text-align:center">'
    + '<b style="color:#92400e">âڑ ï¸ڈ طھظ†ط¨ظٹظ‡: ' + soonCount + ' Member(s) soon to expire</b>'
    + '<div class="small mut" style="margin-top:4px; color:#92400e">Auto-WhatsApp reminders will be sent â€” Review "Dues" list</div>'
    + '</div>' : '';

  const soonList = ms.filter(m => m.status === 'soon')
    .sort((a,b) => (a.endDate||'').localeCompare(b.endDate||'')).slice(0, 7);

  const latest = DB.transactions.slice().sort((a,b) => (b.date||'').localeCompare(a.date||'')).slice(0, 8);

  // Render Chart.js after mount (ظٹظڈط­ظ…ظژظ‘ظ„ ط§ظ„ظ…ظƒطھط¨ط© ط¹ظ†ط¯ ط§ظ„ط­ط§ط¬ط© ظپظ‚ط·)
  setTimeout(() => {
    const drawCharts = () => {
    try {
      const ctxSales = document.getElementById('salesChartCanvas');
      if (ctxSales && window.Chart) {
        if (Chart.getChart) { const old = Chart.getChart(ctxSales); if (old) old.destroy(); }
        new Chart(ctxSales, {
          type: 'bar',
          data: {
            labels: salesByMonth.map(x => x.label),
            datasets: [{ label: 'ط§ظ„ظ…ط¨ظٹط¹ط§طھ', data: salesByMonth.map(x => x.value), backgroundColor: '#3b82f6', borderRadius: 6 }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
        });
      }
      const ctxExp = document.getElementById('expChartCanvas');
      if (ctxExp && window.Chart) {
        if (Chart.getChart) { const old = Chart.getChart(ctxExp); if (old) old.destroy(); }
        new Chart(ctxExp, {
          type: 'line',
          data: {
            labels: expByMonth.map(x => x.label),
            datasets: [{ label: 'ط§ظ„ظ…طµط±ظˆظپط§طھ', data: expByMonth.map(x => x.value), borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)', fill: true, tension: 0.3 }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
        });
      }
      const ctxPay = document.getElementById('payChartCanvas');
      if (ctxPay && window.Chart) {
        if (Chart.getChart) { const old = Chart.getChart(ctxPay); if (old) old.destroy(); }
        new Chart(ctxPay, {
          type: 'doughnut',
          data: {
            labels: methods.map(x => x.label),
            datasets: [{ data: methods.map(x => x.value), backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'] }]
          },
          options: { responsive: true, maintainAspectRatio: false }
        });
      }
      const ctxPeak = document.getElementById('peakChartCanvas');
      if (ctxPeak && window.Chart) {
        if (Chart.getChart) { const old = Chart.getChart(ctxPeak); if (old) old.destroy(); }
        new Chart(ctxPeak, {
          type: 'line',
          data: {
            labels: hourCounts.map((_, i) => i + ':00'),
            datasets: [{ label: 'ط¹ط¯ط¯ ط§ظ„ط²ظٹط§ط±ط§طھ', data: hourCounts, borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.1)', fill: true, tension: 0.4 }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
        });
      }
    } catch(e){ console.error('chart err', e); }
    };
    if (window.Chart) drawCharts();
    else ensureChart().then(drawCharts).catch(() => {});
  }, 100);

    const defaultPwUsers = (DB.users||[]).filter(u => (DEFAULT_USERS||[]).some(d => d.username === u.username && d.pass === u.pass));
  return `
  ${defaultPwUsers.length ? `<div class="notice warn">ًں”گ <b>طھظ†ط¨ظٹظ‡ ط£ظ…ظ†ظٹ:</b> ظٹظˆط¬ط¯ ${defaultPwUsers.length} ط­ط³ط§ط¨ ط¨ظƒظ„ظ…ط© ظ…ط±ظˆط± ط§ظپطھط±ط§ط¶ظٹط©. ط؛ظٹظ‘ط± ظƒظ„ظ…ط§طھ ط§ظ„ظ…ط±ظˆط± ظ…ظ† طµظپط­ط© <b>ط§ظ„ظ…ط³طھط®ط¯ظ…ظˆظ† ظˆط§ظ„طµظ„ط§ط­ظٹط§طھ</b>.</div>` : ''}  ${txs.length === 0 ? `<div class="notice warn">âڑ ï¸ڈ ظ„ط§ طھظˆط¬ط¯ ط¨ظٹط§ظ†ط§طھ ط¨ط¹ط¯ ط¹ظ„ظ‰ ظ‡ط°ط§ ط§ظ„ط¬ظ‡ط§ط².
    ${cloudOnline() ? 'ط§ط¶ط؛ط· آ«ظ…ط²ط§ظ…ظ†ط© ط§ظ„ط¢ظ†آ» ظ…ظ† ط´ط§ط´ط© ط§ظ„ط¥ط¹ط¯ط§ط¯ط§طھ ظ„ط³ط­ط¨ ط§ظ„ط¨ظٹط§ظ†ط§طھ ظ…ظ† ط§ظ„ط³ط­ط§ط¨ط©.'
      : 'ط§طھطµظ„ ط¨ط§ظ„ظ…ط²ط§ظ…ظ†ط© ط§ظ„ط³ط­ط§ط¨ظٹط© ظ…ظ† ط´ط§ط´ط© ط§ظ„ط¥ط¹ط¯ط§ط¯ط§طھطŒ ط£ظˆ ط§ط³طھظˆط±ط¯ ظ†ط³ط®ط© ط§ط­طھظٹط§ط·ظٹط© ظ…ظ† ظ†ظپط³ ط§ظ„ط´ط§ط´ط©.'}
    <button class="btn btn-sm" data-go="settings" style="margin-right:8px">ظپطھط­ ط§ظ„ط¥ط¹ط¯ط§ط¯ط§طھ</button></div>` : ''}
  <div class="kpis">
    ${kpi('k-green', 'ًںں¢', 'ط­ط¶ظˆط± ط§ظ„ظٹظˆظ… (Live)', fmt(todayAttCount), 'ط¹ط¶ظˆ طھظˆط§ط¬ط¯ ط§ظ„ظٹظˆظ… ط¨ط§ظ„ط¬ظٹظ…')}
    ${kpi('k-blue', 'ًں“ٹ', 'ظ†ط³ط¨ط© ط§ظ„طھط¬ط¯ظٹط¯', renewalRate + '%', 'ظ†ط´ط· ظ…ظ† ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ط£ط¹ط¶ط§ط،')}
    ${kpi('k-purple', 'ًںژ‚', 'ط£ط¹ظٹط§ط¯ ظ…ظٹظ„ط§ط¯ ط§ظ„ظٹظˆظ…', fmt(birthdaysToday.length), 'ظƒظ„ ط³ظ†ط© ظˆظ‡ظ… ط·ظٹط¨ظٹظ†! ًںژ‰')}
    ${kpi('', 'ًں‘¥', 'ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ط£ط¹ط¶ط§ط،', fmt(ms.length), fmt(active) + ' ظ†ط´ط· آ· ' + fmt(expired) + ' ظ…ظ†طھظ‡ظٹ')}
    ${kpi('k-yellow', 'âڈ³', 'ظ‚ط§ط±ط¨ظˆظ† ط¹ظ„ظ‰ ط§ظ„ط§ظ†طھظ‡ط§ط،', fmt(soon), 'ط®ظ„ط§ظ„ ' + DB.settings.expirySoonDays + ' ظٹظˆظ…')}
    ${kpi('k-green', 'ًں’°', 'ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ظ…ط¨ظٹط¹ط§طھ', fmt(totalSales), 'ظ„ط¬ظ…ظٹط¹ ط§ظ„ط´ظ‡ظˆط±')}
    ${kpi('k-red', 'ًں§¾', 'ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ظ…طµط±ظˆظپط§طھ', fmt(totalExp), 'ظ„ط¬ظ…ظٹط¹ ط§ظ„ط´ظ‡ظˆط±')}
    ${kpi('k-blue', 'ًں“ˆ', 'طµط§ظپظٹ ط§ظ„ط±ط¨ط­', fmt(totalSales - totalExp), 'ط§ظ„ظ…ط¨ظٹط¹ط§طھ âˆ’ ط§ظ„ظ…طµط±ظˆظپط§طھ')}
  </div>

  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>ًں“ٹ ط§ظ„ظ…ط¨ظٹط¹ط§طھ ط§ظ„ط´ظ‡ط±ظٹط©</h3><span class="badge b-acc">${DB.settings.currency}</span></div>
      <div class="panel-body" style="height:240px; position:relative;"><canvas id="salesChartCanvas"></canvas></div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>âڈ° ط£ظˆظ‚ط§طھ ط§ظ„ط°ط±ظˆط© (ط¢ط®ط± 30 ظٹظˆظ…)</h3></div>
      <div class="panel-body" style="height:240px; position:relative;"><canvas id="peakChartCanvas"></canvas></div>
    </div>
  </div>

  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>ًں’³ طھظˆط²ظٹط¹ ط·ط±ظ‚ ط§ظ„ط¯ظپط¹</h3></div>
      <div class="panel-body" style="height:240px; position:relative;"><canvas id="payChartCanvas"></canvas></div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>âڈ³ ط§ط´طھط±ط§ظƒط§طھ ظ‚ط§ط±ط¨طھ ط¹ظ„ظ‰ ط§ظ„ط§ظ†طھظ‡ط§ط،</h3>
        <button class="btn btn-sm" data-go="members">ط¹ط±ط¶ ط§ظ„ظƒظ„</button></div>
      <div class="panel-body" style="padding:0">
        ${soonList.length ? soonList.map(m => `
          <div class="list-row">
            <div class="avatar" style="width:34px;height:34px;font-size:14px">${esc((m.name||'?').charAt(0))}</div>
            <div class="lr-main">
              <div class="lr-title">${esc(m.name)}</div>
              <div class="lr-sub">${esc(m.phone || 'ط¨ط¯ظˆظ† طھظ„ظٹظپظˆظ†')} آ· ${fmtDate(m.endDate)}</div>
            </div>
            <span class="badge b-warn">${daysBetween(todayISO(), m.endDate)} ظٹظˆظ…</span>
          </div>`).join('')
          : '<div class="empty"><div class="e-ico">ًںژ‰</div>ظ„ط§ طھظˆط¬ط¯ ط§ط´طھط±ط§ظƒط§طھ ظ‚ط§ط±ط¨ط© ط¹ظ„ظ‰ ط§ظ„ط§ظ†طھظ‡ط§ط،</div>'}
      </div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>ًں†• ط¢ط®ط± ط¹ظ…ظ„ظٹط§طھ ط§ظ„ط§ط´طھط±ط§ظƒ</h3>
      <button class="btn btn-sm" data-go="subscriptions">ط¹ط±ط¶ ط§ظ„ظƒظ„</button></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>ط§ظ„طھط§ط±ظٹط®</th><th>ط§ظ„ط¹ط¶ظˆ</th><th>ط§ظ„ط¨ط§ظ‚ط©</th><th>ط§ظ„ظ†ظˆط¹</th>
          <th class="num">ط§ظ„ظ…ط¨ظ„ط؛</th><th class="num">ظ…ط¯ظپظˆط¹</th><th class="num">ظ…طھط¨ظ‚ظٹ</th><th>ط§ظ„ط´ظ‡ط±</th></tr></thead>
        <tbody>
        ${latest.map(t => `<tr>
          <td class="nowrap">${fmtDate(t.date)}</td>
          <td><b>${esc(t.name)}</b><div class="small mut">${esc(t.phone||'')}</div></td>
          <td>${esc(t.duration||'â€”')}</td>
          <td>${typeBadge(t.type)}</td>
          <td class="num">${fmt(t.amount)}</td>
          <td class="num" style="color:#7ef0a8">${fmt(txPaid(t))}</td>
          <td class="num" style="color:#ff9d9d">${fmt(t.remaining)}</td>
          <td><span class="badge b-mut">${periodBadge(t)}</span></td>
        </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
};

/* =========================================================
   ط§ظ„ط£ط¹ط¶ط§ط،
========================================================= */
PAGES.members = function(){
  // quick actions bar injected
  const _membersHeaderExtra = can('members','add') ? '<button class="btn btn-accent" id="addMemberProfileBtn" style="margin-inline-start:8px">+ ظ…ظ„ظپ ط¹ط¶ظˆ</button>' : '';
  const all = buildMembers();
  const q = UI.memberQuery.trim();
  let list = all.filter(m => {
    if (UI.memberStatus !== 'all' && m.status !== UI.memberStatus) return false;
    if (UI.memberType === '__none__'){ if (m.types.length) return false; }
    else if (UI.memberType !== 'all' && m.types.indexOf(UI.memberType) < 0) return false;
    if (q && !matchQuery(q, memberSearchFields(m)) && !sameCode(q, m.memberNo)) return false;
    return true;
  });
  if (q && list.length > 1){
    list.sort((a, b) => memberSearchRank(q, a) - memberSearchRank(q, b) ||
      String(b.lastDate || '').localeCompare(String(a.lastDate || '')));
  }
  const limit = pageLimit('memberLimit');
  const shown = list.length > limit ? list.slice(0, limit) : list;

  const canAdd = can('members','add');
  const canEd  = can('members','edit');
  const canDel = can('members','delete');
  const canNotif = can('notifications','add');

  return `
  <div class="notice">
    ًں’¾ طھظ… طھط­ظ…ظٹظ„ <b>${fmt(all.length)}</b> ط¹ط¶ظˆ ظ…ظ† ظ…ظ„ظپ ط§ظ„ط¥ظƒط³ظ„ ط§ظ„ظ…ط±ظپظ‚
    (<b>Gym_October_Sales_Final</b>) ظ„ظٹط´ظ…ظ„ ط´ظ‡ط±ظٹ ط£ظƒطھظˆط¨ط± ظˆظ†ظˆظپظ…ط¨ط± ظˆط¯ظٹط³ظ…ط¨ط±.
    ظٹظ…ظƒظ†ظƒ ط¥ط¶ط§ظپط© ط£ط¹ط¶ط§ط، ط¬ط¯ط¯ ط£ظˆ ط§ط³طھظٹط±ط§ط¯ ظ…ظ„ظپ CSV ط¢ط®ط± ظپظٹ ط£ظٹ ظˆظ‚طھ.
  </div>

  <div class="panel">
    <div class="panel-head">
      <h3>ًں‘¥ ظ‚ط§ط¦ظ…ط© ط§ظ„ط£ط¹ط¶ط§ط، <span class="mut small">(ط¹ط±ط¶ ${fmt(shown.length)} ظ…ظ† ${fmt(list.length)} â€” ط¥ط¬ظ…ط§ظ„ظٹ ${fmt(all.length)})</span></h3>
      <div class="toolbar">
        <input class="input search" id="mSearch" placeholder="ًں”ژ ط§ط³ظ… / طھظ„ظٹظپظˆظ† / ط±ظ‚ظ… ط¹ط¶ظˆظٹط©..." value="${esc(UI.memberQuery)}">
        <select class="select" id="mStatus">
          <option value="all">ظƒظ„ ط§ظ„ط­ط§ظ„ط§طھ</option>
          ${Object.keys(STATUS_META).map(k => '<option value="' + k + '"' + (UI.memberStatus===k?' selected':'') + '>' + STATUS_META[k].label + '</option>').join('')}
        </select>
        <select class="select" id="mType">
          <option value="all">ظƒظ„ ط§ظ„ط£ظ‚ط³ط§ظ…</option>
          ${(() => { const ts = allTypes().slice();
            if (UI.memberType !== 'all' && UI.memberType !== '__none__' && ts.indexOf(UI.memberType) < 0) ts.push(UI.memberType);
            let h = ts.map(x => '<option value="' + esc(x) + '"' + (UI.memberType===x?' selected':'') + '>' + esc(x) + '</option>').join('');
            if (UI.memberType === '__none__' || all.some(m => !m.types.length))
              h += '<option value="__none__"' + (UI.memberType==='__none__'?' selected':'') + '>ط؛ظٹط± ظ…ط­ط¯ط¯</option>';
            return h; })()}
        </select>
        <span class="sp"></span>
        <button class="btn" id="btnScanMember">ًں“· ظ…ط³ط­ ط¨ط§ط±ظƒظˆط¯</button>
        ${canAdd ? '<button class="btn btn-accent" id="btnAddMember">â‍• ط¥ط¶ط§ظپط© ط¹ط¶ظˆ</button>' : ''}
        <button class="btn" id="btnImportCsv">ًں“¥ ط§ط³طھظٹط±ط§ط¯ CSV</button>
        <button class="btn" id="btnExportMembers">ًں“¤ طھطµط¯ظٹط± CSV</button>
        <button class="btn btn-accent" id="btnExportMembersExcel">ًں“ٹ طھطµط¯ظٹط± Excel</button>
        ${can('notifications','add') ? '<button class="btn" id="btnExportWhitelist">ًں“± ظƒط´ظپ Numbers ظˆط§طھط³ط§ط¨</button>' : ''}
      </div>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr>
          <th>#</th><th>ط§ظ„ط§ط³ظ…</th><th>ط§ظ„طھظ„ظٹظپظˆظ†</th><th>ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط©</th><th>ط§ظ„ط£ظ‚ط³ط§ظ…</th>
          <th class="num">ط§ط´طھط±ط§ظƒط§طھ</th><th class="num">ط¥ط¬ظ…ط§ظ„ظٹ</th><th class="num">ظ…ط¯ظپظˆط¹</th><th class="num">ظ…طھط¨ظ‚ظٹ</th>
          <th>ط¢ط®ط± ط§ط´طھط±ط§ظƒ</th><th>ط§ظ„ط§ظ†طھظ‡ط§ط،</th><th>ط§ظ„ط­ط§ظ„ط©</th><th></th>
        </tr></thead>
        <tbody>
        ${shown.length ? shown.map((m, i) => `<tr>
          <td class="num mut">${i+1}</td>
          <td><b>${esc(m.name)}</b>${m.memberNo ? '<div class="small mut">ID ' + esc(m.memberNo) + '</div>' : ''}</td>
          <td class="nowrap mono">${esc(m.phone || 'â€”')}</td>
          <td class="num">${esc(m.memberNo || 'â€”')}</td>
          <td>${m.types.map(typeBadge).join(' ')}</td>
          <td class="num">${m.txCount}</td>
          <td class="num">${fmt(m.total)}</td>
          <td class="num" style="color:#7ef0a8">${fmt(m.paid)}</td>
          <td class="num" style="color:${m.due>0?'#ff9d9d':'#8ea0bd'}">${fmt(m.due)}</td>
          <td class="nowrap">${fmtDate(m.lastDate)}</td>
          <td class="nowrap">${m.endDate ? fmtDate(m.endDate) : 'â€”'}</td>
          <td><span class="badge ${STATUS_META[m.status].cls}">${STATUS_META[m.status].label}</span></td>
          <td><div class="row-actions">
            <button class="btn btn-sm" data-view-member="${esc(m.key)}">ًں‘پ</button>
            <button class="btn btn-sm" data-card-member="${esc(m.key)}" title="ظƒط§ط±طھ ظˆط¨ط§ط±ظƒظˆط¯">ًںژ«</button>
            <button class="btn btn-sm" data-profile-member="${esc(m.key)}" title="ظ…ظ„ظپ ط§ظ„ط¹ط¶ظˆ">ظ…ظ„ظپ</button>
            ${canNotif ? '<button class="btn btn-sm" data-notify-member="' + esc(m.key) + '" title="ط¥ط±ط³ط§ظ„ ط¥ط´ط¹ط§ط±">ًں“£</button>' : ''}
            ${canEd ? '<button class="btn btn-sm" data-edit-member="' + esc(m.key) + '">âœڈï¸ڈ</button>' : ''}
            ${canDel ? '<button class="btn btn-sm btn-danger" data-del-member="' + esc(m.key) + '">ًں—‘</button>' : ''}
          </div></td>
        </tr>`).join('') : noRow(13)}
        </tbody>
      </table>
    </div>
    ${list.length > shown.length ? `<div class="more-wrap"><button class="btn" id="btnMoreMembers">â–¼ ط¹ط±ط¶ ط§ظ„ظ…ط²ظٹط¯ (${fmt(list.length - shown.length)} ظ…طھط¨ظ‚ظٹ)</button></div>` : ''}
  </div>`;
};

AFTER.members = function(){
  /* ط§ظ„ط¨ط­ط« (ظ…ط¹ ط¥ط¹ط§ط¯ط© ط§ظ„طھط±ظƒظٹط² ط¨ط¹ط¯ ط¥ط¹ط§ط¯ط© ط§ظ„ط±ط³ظ…) */
  const s = $('#mSearch');
  if (s){
    let tm = null;
    s.addEventListener('input', e => {
      UI.memberQuery = e.target.value; UI.memberLimit = ROW_PAGE;
      const p = e.target.selectionStart;
      if (tm) clearTimeout(tm);
      tm = setTimeout(() => { tm = null; render(); const n = $('#mSearch'); if (n){ n.focus(); n.setSelectionRange(p, p); } }, 150);
    });
  }
  /* ط§ظ„ظپظ„ط§طھط± */
  const st = $('#mStatus'); if (st) st.addEventListener('change', e => { UI.memberStatus = e.target.value; UI.memberLimit = ROW_PAGE; render(); });
  const ty = $('#mType');   if (ty) ty.addEventListener('change', e => { UI.memberType = e.target.value; UI.memberLimit = ROW_PAGE; render(); });
  /* ط¹ط±ط¶ ط§ظ„ظ…ط²ظٹط¯ */
  const more = $('#btnMoreMembers'); if (more) more.addEventListener('click', () => { UI.memberLimit = pageLimit('memberLimit') + ROW_PAGE; render(); });
  /* ط£ط²ط±ط§ط± ط§ظ„ط´ط±ظٹط· ط§ظ„ط¹ظ„ظˆظٹ */
  const add = $('#btnAddMember'); if (add) add.addEventListener('click', () => openTxForm(null));
  const imp = $('#btnImportCsv'); if (imp) imp.addEventListener('click', importCsv);
  const exp = $('#btnExportMembers'); if (exp) exp.addEventListener('click', () => exportMembersCsv());
  const expEx = $('#btnExportMembersExcel'); if (expEx) expEx.addEventListener('click', () => exportMembersExcel());
  const sc = $('#btnScanMember'); if (sc) sc.addEventListener('click', () => openScanner(handleScanResult));
  const whitelistBtn = $('#btnExportWhitelist'); if (whitelistBtn) whitelistBtn.onclick = () => exportAllMembersWhitelist();
  /* ط£ط²ط±ط§ط± ط§ظ„طµظپظˆظپ */
  $$('#view [data-view-member]').forEach(b => b.addEventListener('click', () => viewMember(b.dataset.viewMember)));
  $$('#view [data-card-member]').forEach(b => b.addEventListener('click', () => showMemberCard(b.dataset.cardMember)));
  $$('#view [data-profile-member]').forEach(b => b.addEventListener('click', () => openMemberProfileModal(b.dataset.profileMember)));
  $$('#view [data-edit-member]').forEach(b => b.addEventListener('click', () => editMember(b.dataset.editMember)));
  $$('#view [data-del-member]').forEach(b => b.addEventListener('click', () => delMember(b.dataset.delMember)));
  wireNotifyButtons();
  /* ط²ط± آ«+ ظ…ظ„ظپ ط¹ط¶ظˆآ» ظپظٹ ط±ط£ط³ ط§ظ„طµظپط­ط© */
  const addMp = $('#addMemberProfileBtn'); if (addMp) addMp.onclick = () => openMemberProfileModal();
  const head = document.querySelector('#view .page-head .page-actions') || document.querySelector('#view .page-head') || document.querySelector('#view .panel-head');
  if (head && !document.getElementById('addMemberProfileBtn2')){
    const b = document.createElement('button'); b.className = 'btn btn-accent'; b.id = 'addMemberProfileBtn2';
    b.style.marginInlineStart = '8px'; b.textContent = '+ ظ…ظ„ظپ ط¹ط¶ظˆ'; b.onclick = () => openMemberProfileModal(); head.appendChild(b);
  }
};

/* ---------------------------------------------------------
   ط­طµطµ ط§ظ„ط¹ط¶ظˆ: ط³ظˆظ†ط§ / ط¨ط®ط§ط± / InBody / ط¬ظ„ط³ط§طھ ظ…ط¬ط§ظ†ظٹط© (ط§ظ„ظ…طھط¨ظ‚ظٹ)
--------------------------------------------------------- */
const QUOTA_KINDS = [
  { key:'sauna',  ico:'ًں§–', label:'ط¬ظ„ط³ط§طھ ط§ظ„ط³ظˆظ†ط§' },
  { key:'steam',  ico:'â™¨ï¸ڈ', label:'ط¬ظ„ط³ط§طھ ط§ظ„ط¨ط®ط§ط±' },
  { key:'inbody', ico:'ًں“ڈ', label:'ط§ط³طھط®ط¯ط§ظ… ط¬ظ‡ط§ط² InBody' },
  { key:'free',   ico:'ًںژںï¸ڈ', label:'ط¬ظ„ط³ط§طھ ظ…ط¬ط§ظ†ظٹط© (Free)' }
];
function quotasDB(){ return DB.quotas || (DB.quotas = {}); }
function quotaOf(key){
  const q = quotasDB()[key] || {};
  const out = { updated_at: q.updated_at || null };
  QUOTA_KINDS.forEach(k => {
    const r = q[k.key] || {};
    out[k.key] = { total: Math.max(0, Number(r.total) || 0), used: Math.max(0, Number(r.used) || 0) };
  });
  return out;
}
function quotaLeft(r){ return Math.max(0, (Number(r.total) || 0) - (Number(r.used) || 0)); }
function quotaHasAny(q){ return QUOTA_KINDS.some(k => q[k.key].total > 0 || q[k.key].used > 0); }
/* ظ…ط·ط§ط¨ظ‚ط© ط­ط³ط§ط¨ ط§ظ„ط¯ط®ظˆظ„ ط¨ط³ط¬ظ„ ط§ظ„ط¹ط¶ظˆ (طھظ„ظٹظپظˆظ† ط£ظˆ ط±ظ‚ظ… ط¹ط¶ظˆظٹط©) */
function findMemberForAccount(acc){
  const ph = canonPhone(acc.phone);
  const list = buildMembers();
  return (ph ? list.find(m => m.phone && canonPhone(m.phone) === ph) : null) ||
    (acc.memberId ? list.find(m => String(m.memberNo) === String(acc.memberId)) : null) || null;
}

function findMember(key){
  return buildMembers().find(m => m.key === key) || null;
}

function viewMember(key){
  const m = findMember(key);
  if (!m) return;
  const txs = DB.transactions.filter(t => memberKey(t) === key)
    .sort((a,b) => (b.date||'').localeCompare(a.date||''));
  const q = quotaOf(key);
  const canEditQ = can('members','edit');
  const body = `
    <div class="member-hero">
      <div class="avatar">${esc((m.name||'?').charAt(0))}</div>
      <div style="flex:1">
        <div style="font-size:19px;font-weight:800">${esc(m.name)}</div>
        <div class="mut small">${esc(m.phone || 'ط¨ط¯ظˆظ† طھظ„ظٹظپظˆظ†')} آ· ط±ظ‚ظ… ط¹ط¶ظˆظٹط© ${esc(m.memberNo || 'â€”')}</div>
      </div>
      <span class="badge ${STATUS_META[m.status].cls}" style="font-size:13px">${STATUS_META[m.status].label}</span>
    </div>
    <div class="stat-row" style="margin-top:16px">
      <div class="stat-box"><div class="s-lb">ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ط§ط´طھط±ط§ظƒط§طھ</div><div class="s-vl mono">${fmt(m.total)}</div></div>
      <div class="stat-box"><div class="s-lb">ط§ظ„ظ…ط¯ظپظˆط¹</div><div class="s-vl mono" style="color:#7ef0a8">${fmt(m.paid)}</div></div>
      <div class="stat-box"><div class="s-lb">ط§ظ„ظ…طھط¨ظ‚ظٹ</div><div class="s-vl mono" style="color:#ff9d9d">${fmt(m.due)}</div></div>
      <div class="stat-box"><div class="s-lb">ط¹ط¯ط¯ ط§ظ„ط§ط´طھط±ط§ظƒط§طھ</div><div class="s-vl mono">${m.txCount}</div></div>
    </div>
    <div class="stat-row" style="margin-top:10px">
      <div class="stat-box"><div class="s-lb">ط£ظˆظ„ ط§ط´طھط±ط§ظƒ</div><div class="s-vl">${fmtDate(m.joinDate)}</div></div>
      <div class="stat-box"><div class="s-lb">ط¢ط®ط± ط§ط´طھط±ط§ظƒ</div><div class="s-vl">${fmtDate(m.lastDate)}</div></div>
      <div class="stat-box"><div class="s-lb">طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط،</div><div class="s-vl">${m.endDate ? fmtDate(m.endDate) : 'â€”'}</div></div>
    </div>
    <div style="margin-top:14px">
      ${m.types.map(typeBadge).join(' ')}
      ${m.packages.map(p => '<span class="chip">' + esc(p) + '</span>').join('')}
      ${m.discount.map(d => '<span class="chip" style="color:#ffc290">ط®طµظ…: ' + esc(d) + '</span>').join('')}
      ${m.coaches.map(c => '<span class="chip" style="color:#9ec5ff">ظƒظˆطھط´: ' + esc(c) + '</span>').join('')}
    </div>
    <h4 style="margin:18px 0 8px">ًں§– ط­طµطµ ظˆط¬ظ„ط³ط§طھ <span class="mut small" style="font-weight:400">(ط§ظ„ظ…طھط¨ظ‚ظٹ = ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ âˆ’ ط§ظ„ظ…ط³طھط®ط¯ظ…)</span></h4>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>ط§ظ„ظ†ظˆط¹</th><th class="num">ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ</th><th class="num">ط§ظ„ظ…ط³طھط®ط¯ظ…</th><th class="num">ط§ظ„ظ…طھط¨ظ‚ظٹ</th></tr></thead>
        <tbody>${QUOTA_KINDS.map(k => {
          const r = q[k.key];
          return `<tr>
            <td><b>${k.ico}</b> ${esc(k.label)}</td>
            <td class="num"><input class="q-in mono" type="number" min="0" step="1" inputmode="numeric" data-q="${k.key}" data-qf="total" value="${r.total}"${canEditQ ? '' : ' disabled'}></td>
            <td class="num"><input class="q-in mono" type="number" min="0" step="1" inputmode="numeric" data-q="${k.key}" data-qf="used" value="${r.used}"${canEditQ ? '' : ' disabled'}></td>
            <td class="num"><b class="q-left mono" data-ql="${k.key}">${quotaLeft(r)}</b></td>
          </tr>`;
        }).join('')}</tbody>
      </table>
    </div>
    <div class="small mut" style="margin-top:6px">${canEditQ
      ? 'ط¹ط¯ظ‘ظ„ ط§ظ„ط£ط±ظ‚ط§ظ… ط«ظ… ط§ط¶ط؛ط· آ«ًں’¾ ط­ظپط¸ ط§ظ„ط­طµطµآ» â€” طھط¸ظ‡ط± ط­طµطµ ط§ظ„ط¹ط¶ظˆ ط§ظ„ظ…طھط¨ظ‚ظٹط© ظ„ظ‡ ظپظٹ ط¨ظˆط§ط¨طھظ‡ ط§ظ„ط®ط§طµط©.'
      : 'ظ„طھط¹ط¯ظٹظ„ ط§ظ„ط­طµطµ طھط­طھط§ط¬ طµظ„ط§ط­ظٹط© آ«طھط¹ط¯ظٹظ„آ» ظپظٹ ظ‚ط³ظ… ط§ظ„ط£ط¹ط¶ط§ط،.'}</div>
    <h4 style="margin:18px 0 8px">ًں“… ط³ط¬ظ„ ط§ظ„ط­ط¶ظˆط± <span class="mut small" style="font-weight:400">(طھظپطµظٹظ„ظٹ + ط¥ط­طµط§ط، ط§ظ„طھط²ط§ظ…)</span></h4>
    ${(() => {
      const att = (DB.attendance||[]).filter(a => (m.phone && a.phone && canonPhone(a.phone)===canonPhone(m.phone)) || normName(a.name).toLowerCase()===normName(m.name).toLowerCase())
        .slice().sort((a,b)=> (String(b.date||'')+String(b.time||'')).localeCompare(String(a.date||'')+String(a.time||'')));
      const now = new Date();
      const thisMonth = todayISO().slice(0,7);
      const monthCount = att.filter(a=>String(a.date||'').slice(0,7)===thisMonth).length;
      const last = att[0];
      const days30 = att.filter(a=>a.date && a.date >= addDays(todayISO(), -30)).length;
      const bal = getMemberSessionBalance(m.key);
      return '<div class="stat-row" style="margin-bottom:10px">'
        + '<div class="stat-box"><div class="s-lb">ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ط­ط¶ظˆط±</div><div class="s-vl mono">'+fmt(att.length)+'</div></div>'
        + '<div class="stat-box"><div class="s-lb">ظ‡ط°ط§ ط§ظ„ط´ظ‡ط±</div><div class="s-vl mono">'+fmt(monthCount)+'</div></div>'
        + '<div class="stat-box"><div class="s-lb">ط¢ط®ط± 30 ظٹظˆظ…</div><div class="s-vl mono">'+fmt(days30)+'</div></div>'
        + '<div class="stat-box"><div class="s-lb">ط¢ط®ط± ط­ط¶ظˆط±</div><div class="s-vl">'+(last?fmtDate(last.date)+' '+esc(last.time||''):'â€”')+'</div></div>'
        + '<div class="stat-box"><div class="s-lb">ط±طµظٹط¯ ط§ظ„ط­طµطµ</div><div class="s-vl mono">'+(bal===null?'ط؛ظٹط± ظ…طھطھط¨ط¹':fmt(bal))+'</div></div>'
        + '</div>'
        + '<div class="tbl-wrap" style="max-height:220px"><table class="tbl"><thead><tr><th>ط§ظ„طھط§ط±ظٹط®</th><th>ط§ظ„ظˆظ‚طھ</th><th>ظ…ظ„ط§ط­ط¸ط©</th></tr></thead><tbody>'
        + (att.length ? att.slice(0,60).map(a=>'<tr><td>'+fmtDate(a.date)+'</td><td class="mono">'+esc(a.time||'â€”')+'</td><td>'+esc(a.note||'')+'</td></tr>').join('') : '<tr><td colspan="3" class="mut">ظ„ط§ ظٹظˆط¬ط¯ ط­ط¶ظˆط± ظ…ط³ط¬ظ„</td></tr>')
        + '</tbody></table></div>' + (att.length>60?'<div class="small mut" style="margin-top:6px">ط¹ط±ط¶ ط¢ط®ط± 60 ط³ط¬ظ„ ظ…ظ† '+att.length+'</div>':'');
    })()}

    <h4 style="margin:18px 0 8px">ط³ط¬ظ„ ط§ظ„ط§ط´طھط±ط§ظƒط§طھ</h4>
    <div class="tbl-wrap" style="max-height:280px">
      <table class="tbl">
        <thead><tr><th>ط§ظ„طھط§ط±ظٹط®</th><th>ط§ظ„ط¨ط§ظ‚ط©</th><th class="num">ط§ظ„ظ…ط¨ظ„ط؛</th><th class="num">ظ…طھط¨ظ‚ظٹ</th><th>ط§ظ„ط´ظ‡ط±</th></tr></thead>
        <tbody>${txs.map(t => `<tr>
          <td>${fmtDate(t.date)}</td><td>${esc(t.duration||'â€”')}</td>
          <td class="num">${fmt(t.amount)}</td><td class="num">${fmt(t.remaining)}</td>
          <td><span class="badge b-mut">${periodBadge(t)}</span></td></tr>`).join('')}
        </tbody>
      </table>
    </div>`;
  openModal('ط¨ظٹط§ظ†ط§طھ ط§ظ„ط¹ط¶ظˆ', body,
    '<button class="btn" onclick="closeModal()">ط¥ط؛ظ„ط§ظ‚</button>' +
    '<button class="btn" id="mvCard">ًںژ« ظƒط§ط±طھ + ط¨ط§ط±ظƒظˆط¯</button>' +
    (canEditQ ? '<button class="btn btn-accent" id="mvQuotas">ًں’¾ ط­ظپط¸ ط§ظ„ط­طµطµ</button>' : '') +
    (can('notifications','add') ? '<button class="btn btn-accent" id="mvNotify">ًں“£ ط¥ط±ط³ط§ظ„ ط¥ط´ط¹ط§ط±</button>' : '') +
    (canEditQ ? '<button class="btn btn-accent" id="mvEdit">âœڈï¸ڈ طھط¹ط¯ظٹظ„ ط§ظ„ط¨ظٹط§ظ†ط§طھ</button>' : ''));
  /* طھط­ط¯ظٹط« ط§ظ„ظ…طھط¨ظ‚ظٹ ظپظˆط±ظ‹ط§ ط£ط«ظ†ط§ط، ط§ظ„ظƒطھط§ط¨ط© */
  $$('#modalBody [data-q]').forEach(inp => inp.addEventListener('input', () => {
    const kk = inp.dataset.q;
    const t = Number($('#modalBody [data-q="' + kk + '"][data-qf="total"]').value) || 0;
    const u = Number($('#modalBody [data-q="' + kk + '"][data-qf="used"]').value) || 0;
    const cell = $('#modalBody [data-ql="' + kk + '"]');
    if (cell) cell.textContent = Math.max(0, t - u);
  }));
  const qb = $('#mvQuotas');
  if (qb) qb.addEventListener('click', () => {
    const rec = { updated_at: new Date().toISOString() };
    let bad = false;
    QUOTA_KINDS.forEach(k => {
      const t = Number($('#modalBody [data-q="' + k.key + '"][data-qf="total"]').value);
      const u = Number($('#modalBody [data-q="' + k.key + '"][data-qf="used"]').value);
      if (!isFinite(t) || !isFinite(u) || t < 0 || u < 0) bad = true;
      rec[k.key] = { total: Math.max(0, Math.round(t) || 0), used: Math.max(0, Math.round(u) || 0) };
    });
    if (bad){ toast('ط£ط±ظ‚ط§ظ… ط؛ظٹط± طµط­ظٹط­ط© ظپظٹ ط§ظ„ط­طµطµ', 'err'); return; }
    quotasDB()[key] = rec;
    saveDB(); closeModal(); toast('طھظ… ط­ظپط¸ ط­طµطµ ط§ظ„ط¹ط¶ظˆ âœ…');
  });
  const b = $('#mvEdit');
  if (b) b.addEventListener('click', () => { closeModal(); editMember(key); });
  const c = $('#mvCard');
  if (c) c.addEventListener('click', () => { closeModal(); showMemberCard(key); });
  const nt = $('#mvNotify');
  if (nt) nt.addEventListener('click', () => { closeModal(); openNotifyModal(key); });
  if (can('users','edit')) addAccountButton(key);
}

/* --- ط¥ظ†ط´ط§ط، ط­ط³ط§ط¨ ط¹ط¶ظˆ ظ„ط¯ط®ظˆظ„ ط§ظ„طھط·ط¨ظٹظ‚ --- */
function addAccountButton(key){
  const foot = $('#modalFoot');
  if (!foot) return;
  const btn = document.createElement('button');
  btn.className = 'btn';
  btn.id = 'mvAccount';
  btn.textContent = 'ًں”‘ ط­ط³ط§ط¨ ط§ظ„ط¯ط®ظˆظ„';
  btn.addEventListener('click', () => { closeModal(); openAccountForm(key); });
  foot.appendChild(btn);
}
function openAccountForm(key){
  const m = findMember(key);
  if (!m) return;
  const existing = m.phone ? findAccountByPhone(m.phone) : null;
  const body = `
    <form id="modalForm" class="form-grid">
      <div class="full notice">ط³ظٹطھظ…ظƒظ† ط§ظ„ط¹ط¶ظˆ ظ…ظ† ط§ظ„ط¯ط®ظˆظ„ ط¹ظ„ظ‰ ط§ظ„طھط·ط¨ظٹظ‚ ط¨ط§ط³طھط®ط¯ط§ظ… <b>ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ† + ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط±</b>
        ظˆظٹط±ظ‰ ط¨ظٹط§ظ†ط§طھظ‡ ظˆط¥ط´ط¹ط§ط±ط§طھظ‡ ظپظ‚ط·.</div>
      <label class="field"><span>ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ† (ط§ط³ظ… ط§ظ„ظ…ط³طھط®ط¯ظ…)</span>
        <input name="phone" dir="ltr" value="${esc(m.phone || '')}" placeholder="01xxxxxxxxx" required></label>
      <label class="field"><span>ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط± (4 ط£ط±ظ‚ط§ظ… ط¹ظ„ظ‰ ط§ظ„ط£ظ‚ظ„)</span>
        <input name="pass" dir="ltr" value="${esc(existing ? existing.pass : '1234')}" required></label>
      <label class="field full"><span class="chk" style="width:fit-content">
        <input type="checkbox" name="active" ${(!existing || existing.active) ? 'checked' : ''}> ط§ظ„ط­ط³ط§ط¨ ظپط¹ظ‘ط§ظ„</span></label>
      <div class="full small mut">ط§ظ„ط­ط³ط§ط¨ ط§ظ„ط­ط§ظ„ظٹ: ${existing ? '<b class="mono">' + esc(existing.phone) + '</b> (ط³ظٹطھظ… طھط­ط¯ظٹط« ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط±)' : '<b>ظ„ط§ ظٹظˆط¬ط¯</b> â€” ط³ظٹطھظ… ط¥ظ†ط´ط§ط¤ظ‡'}</div>
    </form>`;
  openModal('ًں”‘ ط­ط³ط§ط¨ ط¹ط¶ظˆ â€” ' + m.name, body,
    '<button class="btn" onclick="closeModal()">ط¥ظ„ط؛ط§ط،</button>' +
    (existing ? '<button class="btn btn-danger" id="delAcc">ًں—‘ ط¥ظ„ط؛ط§ط، ط§ظ„ط­ط³ط§ط¨</button>' : '') +
    '<button class="btn btn-accent" id="saveAcc">ًں’¾ ط­ظپط¸</button>');
  $('#saveAcc').addEventListener('click', () => {
    const f = $('#modalForm');
    const r = createAccountFor({ phone: f.phone.value, name: m.name, memberId: m.memberNo }, f.pass.value);
    if (!r.ok){ toast(r.msg, 'err'); return; }
    r.acc.active = f.active.checked;
    saveDB(); closeModal(); render(); toast('طھظ… ط­ظپط¸ ط­ط³ط§ط¨ ط§ظ„ط¹ط¶ظˆ â€” ط§ظ„ط¯ط®ظˆظ„ ط¨ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ†');
  });
  const d = $('#delAcc');
  if (d) d.addEventListener('click', () => {
    if (!confirm('ط¥ظ„ط؛ط§ط، ط­ط³ط§ط¨ ط§ظ„ط¯ط®ظˆظ„ ظ„ظ‡ط°ط§ ط§ظ„ط¹ط¶ظˆطں')) return;
    deleteAccount(existing.phone);
    closeModal(); render(); toast('طھظ… ط¥ظ„ط؛ط§ط، ط§ظ„ط­ط³ط§ط¨');
  });
}

/* ط¥ظ†ط´ط§ط، ط­ط³ط§ط¨ ط¹ط¶ظˆ ظ…ط¨ط§ط´ط±ط© ظ…ظ† ط´ط§ط´ط© آ«ط§ظ„ظ…ط³طھط®ط¯ظ…ظˆظ†آ» */
function openMemberAccPicker(){
  const list = buildMembers().filter(m => m.phone);
  if (!list.length){ toast('ظ„ط§ ظٹظˆط¬ط¯ ط£ط¹ط¶ط§ط، ط¨ط£ط±ظ‚ط§ظ… طھظ„ظٹظپظˆظ†ط§طھ', 'err'); return; }
  const opts = list.map((m,i) =>
    '<option value="' + i + '">' + esc(m.name) + ' â€” ' + esc(m.phone) +
    (m.memberNo ? ' (#' + esc(m.memberNo) + ')' : '') + '</option>').join('');
  const body = `
    <form id="modalForm" class="form-grid">
      <div class="full notice">ط§ط®طھط± ط§ظ„ط¹ط¶ظˆ ظ„ط¥ظ†ط´ط§ط،/طھط­ط¯ظٹط« ط­ط³ط§ط¨ ط¯ط®ظˆظ„ ظ„ظ‡.
        طµظ„ط§ط­ظٹط§طھ ط§ظ„ط¹ط¶ظˆ ظ…ط­ط¯ظˆط¯ط©: <b>ظٹط±ظ‰ ط¨ظٹط§ظ†ط§طھظ‡ ظˆط¥ط´ط¹ط§ط±ط§طھظ‡ ظˆظƒط§ط±طھظ‡ ظپظ‚ط·</b> ظˆظ„ط§ ظٹط±ظ‰ ط£ظٹ ظ‚ط³ظ… ط¥ط¯ط§ط±ظٹ.</div>
      <label class="field full"><span>ط§ظ„ط¹ط¶ظˆ *</span>
        <select name="mem" id="accMemSel">${opts}</select></label>
      <label class="field"><span>ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ† (ط§ط³ظ… ط§ظ„ظ…ط³طھط®ط¯ظ…)</span>
        <input name="phone" id="accPhone" dir="ltr" inputmode="numeric" required></label>
      <label class="field"><span>ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط±</span>
        <input name="pass" id="accPass" dir="ltr" value="1234" required></label>
      <div class="full small mut" id="accHint"></div>
    </form>`;
  openModal('â‍• ط¥ط¶ط§ظپط© ط­ط³ط§ط¨ ط¹ط¶ظˆ', body,
    '<button class="btn" onclick="closeModal()">ط¥ظ„ط؛ط§ط،</button><button class="btn btn-accent" id="saveMemberAcc">ًں’¾ ط­ظپط¸ ط§ظ„ط­ط³ط§ط¨</button>');
  const sel = $('#accMemSel'), phIn = $('#accPhone'), passIn = $('#accPass'), hint = $('#accHint');
  const sync = () => {
    const m = list[Number(sel.value)];
    if (!m) return;
    phIn.value = m.phone || '';
    const ex = findAccountByPhone(m.phone);
    if (ex){ passIn.value = ex.pass; hint.innerHTML = 'ظ„ط¯ظ‰ ظ‡ط°ط§ ط§ظ„ط¹ط¶ظˆ ط­ط³ط§ط¨ ظ…ظˆط¬ظˆط¯ â€” ط³ظٹطھظ… <b>طھط­ط¯ظٹط«</b> ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط±.'; }
    else { hint.textContent = 'ظ„ط§ ظٹظˆط¬ط¯ ط­ط³ط§ط¨ ظ„ظ‡ط°ط§ ط§ظ„ط¹ط¶ظˆ â€” ط³ظٹطھظ… ط¥ظ†ط´ط§ط¤ظ‡ ط§ظ„ط¢ظ†.'; }
  };
  sel.addEventListener('change', sync);
  sync();
  $('#saveMemberAcc').addEventListener('click', () => {
    const m = list[Number(sel.value)];
    if (!m){ toast('ط§ط®طھط± ط§ظ„ط¹ط¶ظˆ', 'err'); return; }
    const phone = normPhone(phIn.value);
    if (!phone){ toast('ط£ط¯ط®ظ„ ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ†', 'err'); return; }
    const dup = findAccountByPhone(phone);
    const cur = m.phone ? findAccountByPhone(m.phone) : null;
    if (dup && dup !== cur){ toast('ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ† ط¯ظ‡ ظ…ط³طھط®ط¯ظ… ظ„ط­ط³ط§ط¨ ط¢ط®ط±', 'err'); return; }
    const r = createAccountFor({ phone: phone, name: m.name, memberId: m.memberNo }, passIn.value);
    if (!r.ok){ toast(r.msg, 'err'); return; }
    closeModal(); render(); toast('طھظ… ط­ظپط¸ ط­ط³ط§ط¨ ط§ظ„ط¹ط¶ظˆ â€” ط§ظ„ط¯ط®ظˆظ„ ط¨ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ† âœ…');
  });
}

function editMember(key){
  const m = findMember(key);
  if (!m) return;
  const body = `
    <form id="modalForm" class="form-grid">
      <label class="field"><span>ط§ط³ظ… ط§ظ„ط¹ط¶ظˆ *</span><input name="name" value="${esc(m.name)}" required></label>
      <label class="field"><span>ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ†</span><input name="phone" value="${esc(m.phone)}" inputmode="numeric"></label>
      <label class="field"><span>ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط©</span><input name="memberNo" value="${esc(m.memberNo)}"></label>
      <label class="field"><span>طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط،</span><input type="date" name="endDate" value="${esc(m.endDate||'')}"></label>
      <div class="full notice">ط³ظٹطھظ… طھط­ط¯ظٹط« ط¨ظٹط§ظ†ط§طھ ط§ظ„ط¹ط¶ظˆ ظپظٹ ط¬ظ…ظٹط¹ ط§ط´طھط±ط§ظƒط§طھظ‡ (${m.txCount} ط³ط¬ظ„).</div>
    </form>`;
  openModal('طھط¹ط¯ظٹظ„ ط¨ظٹط§ظ†ط§طھ ط§ظ„ط¹ط¶ظˆ', body,
    '<button class="btn" onclick="closeModal()">ط¥ظ„ط؛ط§ط،</button><button class="btn btn-accent" id="saveMember">ًں’¾ ط­ظپط¸</button>');
  $('#saveMember').addEventListener('click', () => {
    const f = $('#modalForm');
    if (!f.name.value.trim()){ toast('ط§ظ„ط§ط³ظ… ظ…ط·ظ„ظˆط¨', 'err'); return; }
    const nn = normName(f.name.value), np = normPhone(f.phone.value), nm = f.memberNo.value.trim();
    const ne = f.endDate.value || null;
    DB.transactions.forEach(t => {
      if (memberKey(t) !== key) return;
      t.name = nn; t.phone = np; if (nm) t.memberId = nm;
      if (ne) t.endDate = ne;
    });
    saveDB(); closeModal(); render(); renderNav();
    toast('طھظ… طھط­ط¯ظٹط« ط¨ظٹط§ظ†ط§طھ ط§ظ„ط¹ط¶ظˆ');
  });
}

function delMember(key){
  const m = findMember(key);
  if (!m) return;
  if (!confirm('ظ‡ظ„ طھط±ظٹط¯ ط­ط°ظپ ط§ظ„ط¹ط¶ظˆ "' + m.name + '" ظˆظƒظ„ ط§ط´طھط±ط§ظƒط§طھظ‡ (' + m.txCount + ')طں')) return;
  DB.transactions = DB.transactions.filter(t => memberKey(t) !== key);
  saveDB(); render(); renderNav();
  toast('طھظ… ط­ط°ظپ ط§ظ„ط¹ط¶ظˆ');
}

/* =========================================================
   ط§ظ„ط§ط´طھط±ط§ظƒط§طھ  +  ظ†ظ…ظˆط°ط¬ ط§ظ„ط¥ط¶ط§ظپط©/ط§ظ„طھط¹ط¯ظٹظ„
========================================================= */
const PACKAGES = ['12MON+3MONFREE','12MON+1MONFREE+1MONFREZZE','12MONTHS','6MONTHS','3MONTHS',
  '1MONTH','FITNESS','CONDITIONING','PT40SES','PT30SES','PT25SES','PT20SES','PT15SES','PT12SES',
  'GX 1MONTH 12SES','DAYUSE','INBODY','3MON+25SES','6MON+15SES','12MON+40SES'];


/* =========================================================
   ط§ظ„ط¨ط§ظ‚ط§طھ ظˆط§ظ„ط®ط·ط·
========================================================= */
PAGES.plans = function(){
  const list = (DB.plans||[]).slice().sort((a,b)=> (b.active===a.active? (a.name||'').localeCompare(b.name||'', 'ar') : (b.active?1:0)-(a.active?1:0)));
  return `
  <div class="page-head">
    <div>
      <h2>ط§ظ„ط¨ط§ظ‚ط§طھ ظˆط§ظ„ط®ط·ط·</h2>
      <p class="mut">طھط¹ط±ظٹظپ ط§ظ„ط¨ط§ظ‚ط§طھ (ط§ظ„ظ…ط¯ط©طŒ ط§ظ„ط³ط¹ط±طŒ ط¹ط¯ط¯ ط§ظ„ط­طµطµطŒ ط§ظ„ظ†ظˆط¹) ظ„ط§ط³طھط®ط¯ط§ظ…ظ‡ط§ ط¹ظ†ط¯ طھط³ط¬ظٹظ„ ط§ظ„ط§ط´طھط±ط§ظƒط§طھ.</p>
    </div>
    <div class="page-actions">
      ${can('plans','add') ? '<button class="btn btn-accent" id="addPlanBtn">+ ط¥ط¶ط§ظپط© ط¨ط§ظ‚ط©</button>' : ''}
    </div>
  </div>
  <div class="panel">
    <div class="panel-head"><h3>ظ‚ط§ط¦ظ…ط© ط§ظ„ط¨ط§ظ‚ط§طھ</h3><span class="badge b-acc">${list.length} ط¨ط§ظ‚ط©</span></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>ط§ظ„ط§ط³ظ…</th><th>ط§ظ„ظ†ظˆط¹</th><th>ط§ظ„ظ…ط¯ط©</th><th>ط§ظ„ط­طµطµ</th><th class="num">ط§ظ„ط³ط¹ط±</th><th>ط§ظ„ط­ط§ظ„ط©</th><th>ط¥ط¬ط±ط§ط،</th></tr></thead>
        <tbody>
          ${list.length ? list.map(p => `
            <tr>
              <td><b>${esc(p.name||'')}</b><div class="small mut">${esc(p.notes||'')}</div></td>
              <td>${esc(p.type||'-')}</td>
              <td>${p.durationMonths? (p.durationMonths+' ط´ظ‡ط±') : (p.durationDays? (p.durationDays+' ظٹظˆظ…') : '-')}</td>
              <td>${p.sessions? p.sessions : 'ظ…ظپطھظˆط­'}</td>
              <td class="num">${fmt(p.price||0)}</td>
              <td>${p.active!==false ? '<span class="badge b-ok">ظ…ظپط¹ظ‘ظ„ط©</span>' : '<span class="badge b-mut">ظ…ظˆظ‚ظˆظپط©</span>'}</td>
              <td class="nowrap">
                ${can('plans','edit') ? `<button class="btn btn-sm" data-edit-plan="${p.id}">طھط¹ط¯ظٹظ„</button>` : ''}
                ${can('plans','delete') ? `<button class="btn btn-sm btn-danger" data-del-plan="${p.id}">ط­ط°ظپ</button>` : ''}
              </td>
            </tr>`).join('') : noRow(7)}
        </tbody>
      </table>
    </div>
  </div>`;
};

AFTER.plans = function(){
  const add = $('#addPlanBtn');
  if (add) add.onclick = () => openPlanModal();
  $$('#view [data-edit-plan]').forEach(btn => btn.onclick = () => openPlanModal(btn.getAttribute('data-edit-plan')));
  $$('#view [data-del-plan]').forEach(btn => btn.onclick = () => {
    const id = btn.getAttribute('data-del-plan');
    const p = (DB.plans||[]).find(x=>String(x.id)===String(id));
    if (!p) return;
    if (!confirm('ط­ط°ظپ ط§ظ„ط¨ط§ظ‚ط© "' + (p.name||'') + '"طں')) return;
    DB.plans = (DB.plans||[]).filter(x=>String(x.id)!==String(id));
    logAudit('delete','plan',id,p.name||'');
    saveDB(); render(); toast('طھظ… ط­ط°ظپ ط§ظ„ط¨ط§ظ‚ط©');
  });
};

function openPlanModal(id){
  const p = id ? (DB.plans||[]).find(x=>String(x.id)===String(id)) : null;
  openModal(p ? 'طھط¹ط¯ظٹظ„ ط¨ط§ظ‚ط©' : 'ط¥ط¶ط§ظپط© ط¨ط§ظ‚ط©', `
    <form id="modalForm">
      <div class="form-grid">
        <label class="field"><span>ط§ط³ظ… ط§ظ„ط¨ط§ظ‚ط© *</span><input name="name" id="plName" value="${esc(p?.name||'')}" required></label>
        <label class="field"><span>ط§ظ„ظ†ظˆط¹</span><input name="type" id="plType" value="${esc(p?.type||'')}" placeholder="BODYBUILDING / FITNESS / ..."></label>
        <label class="field"><span>ط§ظ„ظ…ط¯ط© (ط£ط´ظ‡ط±)</span><input name="durationMonths" id="plMonths" type="number" min="0" value="${p?.durationMonths||''}"></label>
        <label class="field"><span>ط§ظ„ظ…ط¯ط© (ط£ظٹط§ظ…) - ط§ط®طھظٹط§ط±ظٹ</span><input name="durationDays" id="plDays" type="number" min="0" value="${p?.durationDays||''}"></label>
        <label class="field"><span>ط¹ط¯ط¯ ط§ظ„ط­طµطµ (0 = ظ…ظپطھظˆط­)</span><input name="sessions" id="plSessions" type="number" min="0" value="${p?.sessions||''}"></label>
        <label class="field"><span>ط§ظ„ط³ط¹ط±</span><input name="price" id="plPrice" type="number" min="0" step="0.5" value="${p?.price||''}"></label>
        <label class="field full"><span>ظ…ظ„ط§ط­ط¸ط§طھ</span><input name="notes" id="plNotes" value="${esc(p?.notes||'')}"></label>
        <label class="field"><span>ظ…ظپط¹ظ‘ظ„ط©</span><select name="active" id="plActive"><option value="1" ${p?.active!==false?'selected':''}>ظ†ط¹ظ…</option><option value="0" ${p?.active===false?'selected':''}>ظ„ط§</option></select></label>
      </div>
      <div class="form-actions" style="margin-top:14px;display:flex;gap:8px;justify-content:flex-start;">
        <button type="submit" class="btn btn-accent">ط­ظپط¸</button>
        <button type="button" class="btn btn-ghost" id="plCancel">ط¥ظ„ط؛ط§ط،</button>
      </div>
    </form>`, '', () => {
      const name = $('#plName').value.trim();
      if (!name){ toast('ط§ط³ظ… ط§ظ„ط¨ط§ظ‚ط© ظ…ط·ظ„ظˆط¨','err'); return; }
      const rec = {
        id: p ? p.id : nextSeq('plan'),
        name,
        type: $('#plType').value.trim(),
        durationMonths: Number($('#plMonths').value)||0,
        durationDays: Number($('#plDays').value)||0,
        sessions: Number($('#plSessions').value)||0,
        price: Number($('#plPrice').value)||0,
        notes: $('#plNotes').value.trim(),
        active: $('#plActive').value === '1',
        updatedAt: new Date().toISOString()
      };
      if (!p) { rec.createdAt = new Date().toISOString(); if(!Array.isArray(DB.plans)) DB.plans=[]; DB.plans.push(rec); logAudit('add','plan',rec.id,rec.name); }
      else { Object.assign(p, rec); logAudit('edit','plan',p.id,p.name); }
      saveDB(); closeModal(); render(); toast('طھظ… ط­ظپط¸ ط§ظ„ط¨ط§ظ‚ط©');
    });
  setTimeout(()=>{ const c=$('#plCancel'); if(c) c.onclick=closeModal; },0);
}
PAGES.subscriptions = function(){
  const q = UI.txQuery.trim();
  let list = monthTx(UI.txMonth === 'all' ? null : UI.txMonth);
  if (q) list = list.filter(t => matchQuery(q, [t.name, t.phone, t.memberId, t.duration, t.type,
                                                t.discount, t.note, t.accountSales, t.doneCoach,
                                                t.withCoach, t.date]));
  list = list.slice().sort((a,b) => (b.date||'').localeCompare(a.date||''));
  const limit = pageLimit('txLimit');
  const shown = list.length > limit ? list.slice(0, limit) : list;

  const canAdd = can('subscriptions','add');
  const canEd  = can('subscriptions','edit');
  const canDel = can('subscriptions','delete');
  const total = salesTotal(list), paid = sum(list, txPaid), due = sum(list, t => Number(t.remaining)||0);

  const soon = buildMembers().filter(m => m.status === 'soon')
    .sort((a,b) => (a.endDate||'').localeCompare(b.endDate||''));

  return `
  ${soon.length ? `<div class="notice warn">âڈ³ <b>${fmt(soon.length)}</b> ط¹ط¶ظˆ ط§ط´طھط±ط§ظƒظ‡ظ… ظ‚ط§ط±ط¨ ط¹ظ„ظ‰ ط§ظ„ط§ظ†طھظ‡ط§ط، â€” ط±ط§ط¬ط¹ظ‡ظ… ظ‚ط¨ظ„ ط§ظ„ظپظˆط§طھ:
    ${soon.slice(0,6).map(m => '<span class="chip">' + esc(m.name) + ' آ· ' + fmtDate(m.endDate) + '</span>').join('')}</div>` : ''}

  <div class="panel">
    <div class="panel-head">
      <h3>ًںژ« ط§ظ„ط§ط´طھط±ط§ظƒط§طھ</h3>
      <div class="toolbar">
        <input class="input search" id="txSearch" placeholder="ًں”ژ ط¨ط­ط«..." value="${esc(UI.txQuery)}">
        <select class="select" id="txMonth">${monthOptions(UI.txMonth, true)}</select>
        <span class="sp"></span>
        ${canAdd ? '<button class="btn btn-accent" id="btnAddTx">â‍• ط§ط´طھط±ط§ظƒ ط¬ط¯ظٹط¯</button>' : ''}
        <button class="btn" id="btnExportTx">ًں“¤ طھطµط¯ظٹط± CSV</button>
        <button class="btn btn-accent" id="btnExportTxExcel">ًں“ٹ طھطµط¯ظٹط± Excel</button>
      </div>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr>
          <th>ط§ظ„طھط§ط±ظٹط®</th><th>ط§ظ„ط¹ط¶ظˆ</th><th>ط§ظ„ط¨ط§ظ‚ط©</th><th>ط§ظ„ظ†ظˆط¹</th><th>ط§ظ„ط®طµظ…</th>
          <th class="num">ط§ظ„ظ…ط¨ظ„ط؛</th><th class="num">ظƒط§ط´</th><th class="num">ظپظٹط²ط§</th>
          <th class="num">ط§ظ†ط³طھط§</th><th class="num">ظپظˆط¯ط§ظپظˆظ†</th><th class="num">ظ…طھط¨ظ‚ظٹ</th>
          <th>ط§ظ„ط§ظ†طھظ‡ط§ط،</th><th>ط§ظ„ط´ظ‡ط±</th><th></th>
        </tr></thead>
        <tbody>
        ${shown.length ? shown.map(t => {
          const e = txEnd(t); const st = statusOf(e, t.date);
          return `<tr>
            <td class="nowrap">${fmtDate(t.date)}</td>
            <td><b>${esc(t.name)}</b><div class="small mut">${esc(t.phone||'')}</div></td>
            <td>${esc(t.duration||'â€”')}</td>
            <td>${typeBadge(t.type)}</td>
            <td class="small">${esc(t.discount||'â€”')}</td>
            <td class="num"><b>${fmt(t.amount)}</b></td>
            <td class="num">${t.cash ? fmt(t.cash) : 'â€”'}</td>
            <td class="num">${t.visa ? fmt(t.visa) : 'â€”'}</td>
            <td class="num">${t.instapay ? fmt(t.instapay) : 'â€”'}</td>
            <td class="num">${t.vodafone ? fmt(t.vodafone) : 'â€”'}</td>
            <td class="num" style="color:${t.remaining>0?'#ff9d9d':'#8ea0bd'}">${fmt(t.remaining)}</td>
            <td class="nowrap">${e ? fmtDate(e) : 'â€”'}</td>
            <td><span class="badge b-mut">${periodBadge(t)}</span></td>
            <td><div class="row-actions">
              <button class="btn btn-sm" data-print-tx="${t.id}" title="ط·ط¨ط§ط¹ط© ط¥ظٹطµط§ظ„ ط­ط±ط§ط±ظٹ">ًں–¨ï¸ڈ</button>
              ${canEd ? '<button class="btn btn-sm" data-edit-tx="' + t.id + '">âœڈï¸ڈ</button>' : ''}
              ${canDel ? '<button class="btn btn-sm btn-danger" data-del-tx="' + t.id + '">ًں—‘</button>' : ''}
            </div></td>
          </tr>`;
        }).join('') : noRow(14)}
        </tbody>
        <tfoot><tr>
          <td colspan="5">ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ (${fmt(list.length)} ط¹ظ…ظ„ظٹط©)</td>
          <td class="num">${fmt(total)}</td>
          <td class="num">${fmt(sum(list,t=>t.cash))}</td>
          <td class="num">${fmt(sum(list,t=>t.visa))}</td>
          <td class="num">${fmt(sum(list,t=>t.instapay))}</td>
          <td class="num">${fmt(sum(list,t=>t.vodafone))}</td>
          <td class="num">${fmt(due)}</td>
          <td colspan="3">ظ…ط¯ظپظˆط¹: ${fmt(paid)}</td>
        </tr></tfoot>
      </table>
    </div>
    ${list.length > shown.length ? `<div class="more-wrap"><button class="btn" id="btnMoreTx">â–¼ ط¹ط±ط¶ ط§ظ„ظ…ط²ظٹط¯ (${fmt(list.length - shown.length)} ظ…طھط¨ظ‚ظٹ ظ…ظ† ${fmt(list.length)})</button></div>` : ''}
  </div>`;
};

AFTER.subscriptions = function(){
  const s = $('#txSearch');
  if (s){
    let tm = null;
    s.addEventListener('input', e => {
      UI.txQuery = e.target.value; UI.txLimit = ROW_PAGE;
      const p = e.target.selectionStart;
      if (tm) clearTimeout(tm);
      tm = setTimeout(() => { tm = null; render(); const n = $('#txSearch'); if (n){ n.focus(); n.setSelectionRange(p,p); } }, 150);
    });
  }
  const mm = $('#txMonth'); if (mm) mm.addEventListener('change', e => { UI.txMonth = e.target.value; UI.txLimit = ROW_PAGE; render(); });
  const more = $('#btnMoreTx'); if (more) more.addEventListener('click', () => { UI.txLimit = pageLimit('txLimit') + ROW_PAGE; render(); });
  const a = $('#btnAddTx'); if (a) a.addEventListener('click', () => openTxForm(null));
  const x = $('#btnExportTx'); if (x) x.addEventListener('click', exportTxCsv);
  const xEx = $('#btnExportTxExcel'); if (xEx) xEx.addEventListener('click', () => exportTxExcel());
  $$('[data-edit-tx]').forEach(b => b.addEventListener('click', () => openTxForm(Number(b.dataset.editTx))));
  $$('[data-print-tx]').forEach(b => b.addEventListener('click', () => {
    const tx = DB.transactions.find(x => x.id === Number(b.dataset.printTx));
    if (tx) printReceipt(tx);
  }));
  $$('[data-del-tx]').forEach(b => b.addEventListener('click', () => {
    const id = Number(b.dataset.delTx);
    if (!confirm('ط­ط°ظپ ظ‡ط°ط§ ط§ظ„ط§ط´طھط±ط§ظƒطں')) return;
    DB.transactions = DB.transactions.filter(t => t.id !== id);
    saveDB(); render(); renderNav(); toast('طھظ… ط§ظ„ط­ط°ظپ');
  }));
};

function openTxForm(id){
  const t = id ? DB.transactions.find(x => x.id === id) : null;
  const defMonth = t ? (periodOf(t) || '') : (UI.txMonth !== 'all' ? String(UI.txMonth) : (dataPeriods().slice(-1)[0] || ''));
  const v = (k, d) => esc(t && t[k] != null ? t[k] : (d == null ? '' : d));
  const body = `
  <form id="modalForm" class="form-grid">
    <div class="sec-title">ط¨ظٹط§ظ†ط§طھ ط§ظ„ط¹ط¶ظˆ</div>
    <label class="field"><span>ط§ط³ظ… ط§ظ„ط¹ط¶ظˆ *</span><input name="name" list="pkgList" value="${v('name')}" required></label>
    <label class="field"><span>ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ†</span><input name="phone" inputmode="numeric" value="${v('phone')}"></label>
    <label class="field"><span>طھط§ط±ظٹط® ط§ظ„ظ…ظٹظ„ط§ط¯</span><input type="date" name="birthDate" value="${v('birthDate')}"></label>
    <label class="field"><span>ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط© (ID)</span><input name="memberId" value="${v('memberId')}"></label>
    <label class="field"><span>ط§ظ„ظ‚ط³ظ…</span>
      <select name="type">
        ${(() => { const cur = t ? normType(t.type) : ''; const ts = allTypes().slice();
                   if (cur && ts.indexOf(cur) < 0) ts.push(cur);
                   return ts.map(x => '<option' + (cur === x ? ' selected' : '') + '>' + esc(x) + '</option>').join(''); })()}
      </select></label>

    <div class="sec-title">ط§ظ„ط§ط´طھط±ط§ظƒ</div>
    <label class="field"><span>ط§ظ„ط¨ط§ظ‚ط© / ظ…ط¯ط© ط§ظ„ط§ط´طھط±ط§ظƒ *</span><input name="duration" list="pkgList2" value="${v('duration')}" placeholder="12MON+3MONFREE"></label>
    <label class="field"><span>طھط§ط±ظٹط® ط§ظ„ط§ط´طھط±ط§ظƒ *</span><input type="date" name="date" value="${v('date', todayISO())}" required></label>
    <label class="field"><span>طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط، (ط§ط®طھظٹط§ط±ظٹ)</span><input type="date" name="endDate" value="${v('endDate')}"></label>
    <label class="field"><span>ظ†ظˆط¹ ط§ظ„ط®طµظ…</span><input name="discount" value="${v('discount')}" placeholder="BASIC / RENEW / VIP..."></label>
    <label class="field"><span>ط§ظ„ظ…ط¨ظ„ط؛ ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ *</span><input type="number" name="amount" min="0" step="1" value="${v('amount', 0)}" required></label>
    <label class="field"><span>ط§ظ„ط´ظ‡ط±</span>
      <select name="month">${dataPeriods().slice().reverse().map(p => '<option value="' + p + '"' + (String(defMonth)===p ? ' selected' : '') + '>' + periodLabel(p) + '</option>').join('')}</select></label>

    <div class="sec-title">ط§ظ„طھط­طµظٹظ„</div>
    <label class="field"><span>ظƒط§ط´</span><input type="number" name="cash" min="0" step="1" value="${v('cash',0)}"></label>
    <label class="field"><span>ظپظٹط²ط§</span><input type="number" name="visa" min="0" step="1" value="${v('visa',0)}"></label>
    <label class="field"><span>ط§ظ†ط³طھط§ ط¨ط§ظٹ</span><input type="number" name="instapay" min="0" step="1" value="${v('instapay',0)}"></label>
    <label class="field"><span>ظپظˆط¯ط§ظپظˆظ† ظƒط§ط´</span><input type="number" name="vodafone" min="0" step="1" value="${v('vodafone',0)}"></label>
    <label class="field"><span>ط§ظ„ظ…طھط¨ظ‚ظٹ (ظٹظڈط­ط³ط¨ طھظ„ظ‚ط§ط¦ظٹظ‹ط§)</span><input type="number" name="remaining" id="fRemaining" value="${v('remaining',0)}"></label>
    <label class="field"><span>ط§ظ„ظ…طھط¨ظ‚ظٹ ط§ظ„طھظ„ظ‚ط§ط¦ظٹ</span><input type="text" id="fAutoRem" disabled value="â€”"></label>

    <div class="sec-title">ط§ظ„ظ…ط³ط¤ظˆظ„ظٹط§طھ</div>
    <label class="field"><span>ط­ط³ط§ط¨ ط§ظ„ط¨ظٹط¹ (Account Sales)</span><input name="accountSales" value="${v('accountSales')}"></label>
    <label class="field"><span>ظƒظˆطھط´ ط§ظ„طھظ†ظپظٹط° (Done Coach)</span><input name="doneCoach" value="${v('doneCoach')}"></label>
    <label class="field"><span>ظ…ط¹ ط§ظ„ظƒظˆطھط´ (With Coach)</span><input name="withCoach" value="${v('withCoach')}"></label>
    <label class="field"><span>ط§ظ„ط±ظˆطھظٹط´ظ† (Rotation)</span><input name="rotation" value="${v('rotation')}"></label>
    <label class="field full"><span>ظ…ظ„ط§ط­ط¸ط§طھ</span><textarea name="note">${v('note')}</textarea></label>
    <datalist id="pkgList">${PACKAGES.map(p => '<option value="' + p + '">').join('')}</datalist>
    <datalist id="pkgList2">${PACKAGES.map(p => '<option value="' + p + '">').join('')}</datalist>
  </form>`;
  openModal(t ? 'طھط¹ط¯ظٹظ„ ط§ظ„ط§ط´طھط±ط§ظƒ' : 'ط¥ط¶ط§ظپط© ط¹ط¶ظˆ / ط§ط´طھط±ط§ظƒ ط¬ط¯ظٹط¯', body,
    '<button class="btn" onclick="closeModal()">ط¥ظ„ط؛ط§ط،</button>' +
    '<button class="btn btn-accent" id="saveTx">ًں’¾ ط­ظپط¸</button>');

  const f = $('#modalForm');
  const recalc = () => {
    const amt = Number(f.amount.value)||0;
    const paid = (Number(f.cash.value)||0)+(Number(f.visa.value)||0)+(Number(f.instapay.value)||0)+(Number(f.vodafone.value)||0);
    const rem = Math.max(0, amt - paid);
    $('#fAutoRem').value = 'ط§ظ„ظ…ط¯ظپظˆط¹ ' + fmt(paid) + ' â†گ ط§ظ„ظ…طھط¨ظ‚ظٹ ' + fmt(rem);
    if (!t) f.remaining.value = rem;
  };
  ['amount','cash','visa','instapay','vodafone'].forEach(n => f[n].addEventListener('input', recalc));
  recalc();
  const planSel = $('#txPlanSel');
  if (planSel) planSel.addEventListener('change', () => {
    const opt = planSel.options[planSel.selectedIndex];
    if (!opt || !opt.value) return;
    const months = Number(opt.dataset.months)||0;
    const days = Number(opt.dataset.days)||0;
    const price = Number(opt.dataset.price)||0;
    const type = opt.dataset.type||'';
    const name = opt.dataset.name||'';
    const sessions = Number(opt.dataset.sessions)||0;
    if (name) f.duration.value = name;
    if (price > 0) { f.amount.value = price; }
    if (type && f.type) { f.type.value = type; }
    if (f.date.value){
      if (months > 0) f.endDate.value = addMonths(f.date.value, months);
      else if (days > 0) f.endDate.value = addDays(f.date.value, days);
    }
    if (sessions > 0 && !f.note.value) f.note.value = 'ط¹ط¯ط¯ ط§ظ„ط­طµطµ: ' + sessions;
    recalc();
  });

  $('#saveTx').addEventListener('click', () => {
    if (!f.name.value.trim()){ toast('ط§ط³ظ… ط§ظ„ط¹ط¶ظˆ ظ…ط·ظ„ظˆط¨', 'err'); return; }
    if (!f.date.value){ toast('طھط§ط±ظٹط® ط§ظ„ط§ط´طھط±ط§ظƒ ظ…ط·ظ„ظˆط¨', 'err'); return; }
    const rec = {
      name: normName(f.name.value), phone: normPhone(f.phone.value),
      birthDate: f.birthDate.value || null,
      memberId: f.memberId.value.trim(), type: normType(f.type.value),
      duration: f.duration.value.trim(), date: f.date.value,
      endDate: f.endDate.value || null, discount: f.discount.value.trim(),
      amount: Number(f.amount.value)||0, month: Number(String(f.month.value).split('-')[1])||0,
      year: Number(String(f.month.value).split('-')[0])||null,
      cash: Number(f.cash.value)||0, visa: Number(f.visa.value)||0,
      instapay: Number(f.instapay.value)||0, vodafone: Number(f.vodafone.value)||0,
      remaining: Number(f.remaining.value)||0,
      accountSales: f.accountSales.value.trim(), doneCoach: f.doneCoach.value.trim(),
      withCoach: f.withCoach.value.trim(), rotation: f.rotation.value.trim(),
      note: f.note.value.trim()
    };
    if (!rec.endDate && rec.duration){
      const months = getMonthsFrom(rec.duration);
      if (months != null) rec.endDate = addMonths(rec.date, months);
    }
    if (t){ Object.assign(t, rec); logAudit('edit','transaction', t.id, rec.name); }
    else { rec.id = ++DB.seq.tx; if (!rec.id || DB.transactions.some(x=>x.id===rec.id)) rec.id = uid(); DB.transactions.push(rec); logAudit('add','transaction', rec.id, rec.name); }
    // upsert member profile automatically
    try {
      const mKey = memberKey(rec);
      if (mKey && mKey !== '|') {
        const mp = ensureMemberProfile(mKey, { name: rec.name, phone: rec.phone, memberNo: rec.memberId || '' });
        mp.name = rec.name || mp.name;
        mp.phone = rec.phone || mp.phone;
        if (rec.memberId) mp.memberNo = rec.memberId;
        if (rec.birthDate) mp.birthDate = rec.birthDate;
        mp.updatedAt = new Date().toISOString();
        // add sessions balance if this subscription includes sessions
        const plan = (DB.plans||[]).find(p => String(p.id) === String((f.planId && f.planId.value) || ''));
        const sess = Number((plan && plan.sessions) || rec.sessions || 0) || 0;
        if (sess > 0 && !t) { mp.sessionBalance = (Number(mp.sessionBalance)||0) + sess; }
      }
    } catch(e) { console.warn('member profile upsert', e); }
    saveDB(); closeModal(); render(); renderNav();
    toast(t ? 'طھظ… طھط¹ط¯ظٹظ„ ط§ظ„ط§ط´طھط±ط§ظƒ' : 'طھظ…طھ ط¥ط¶ط§ظپط© ط§ظ„ط¹ط¶ظˆ ط¨ظ†ط¬ط§ط­');
  });
}

function getMonthsFrom(dur){
  if (!dur) return null;
  const t = String(dur).toUpperCase();
  if (/^(FITNESS|CONDITIONING)$/.test(t)) return 1;
  const clean = t.replace(/\d+\s*SES/g, ' ');
  let m = 0, found = false;
  const re = /(\d+)\s*M/g; let x;
  while ((x = re.exec(clean))){ m += Number(x[1]); found = true; }
  if (found) return m;
  if (/DAYUSE|INBODY/.test(t)) return 0;
  if (/MONTH|MON/.test(t)) return 1;
  return null;
}

/* =========================================================
   ط§ظ„ط­ط¶ظˆط±
========================================================= */
/* ظپظ‡ط±ط³ ط§ظ„ط£ط¹ط¶ط§ط، ط¨ط§ظ„طھظ„ظٹظپظˆظ† ظˆط§ظ„ط§ط³ظ… â€” ظ„ط¹ط±ط¶ ط­طµطµ ط§ظ„ط¹ط¶ظˆ ظپظٹ ط³ط¬ظ„ ط§ظ„ط­ط¶ظˆط± */
function memberQuotaIndex(){
  const phones = new Map(), names = new Map();
  buildMembers().forEach(m => {
    const p = canonPhone(m.phone);
    if (p && !phones.has(p)) phones.set(p, m.key);
    const n = normText(m.name);
    if (n && !names.has(n)) names.set(n, m.key);
  });
  return { phones, names };
}
function attMemberKey(a, idx){
  const p = canonPhone(a.phone);
  if (p && idx.phones.has(p)) return idx.phones.get(p);
  const n = normText(a.name);
  return (n && idx.names.get(n)) || null;
}
/* ط±ظ‚ط§ط¦ظ‚ ط§ظ„ط­طµطµ ط§ظ„ظ…طھط¨ظ‚ظٹط© (ط³ظˆظ†ط§ / ط¨ط®ط§ط± / InBody / ظ…ط¬ط§ظ†ظٹ) */
function quotaChips(qq, key){
  if (!qq || !quotaHasAny(qq)) return '<span class="mut small">â€”</span>';
  const chips = QUOTA_KINDS.map(k => {
    const r = qq[k.key], left = quotaLeft(r), on = r.total > 0 || r.used > 0;
    return '<span class="chip"' + (on ? '' : ' style="opacity:.45"') +
      ' title="' + esc(k.label) + ' â€” ظ…طھط¨ظ‚ظٹ ' + left + ' (ظ…ط³طھط®ط¯ظ… ' + (r.used||0) + ' ظ…ظ† ' + (r.total||0) + ')">' +
      k.ico + ' ' + left + '</span>';
  }).join(' ');
  return '<span class="qcell" data-qmem="' + esc(key) + '" title="ط§ط¶ط؛ط· ظ„ط¹ط±ط¶ ط§ظ„ط¹ط¶ظˆ ظˆطھط¹ط¯ظٹظ„ ط§ظ„ط­طµطµ" style="cursor:pointer">' + chips + '</span>';
}

PAGES.attendance = function(){
  const date = UI.attDate || todayISO();
  const list = DB.attendance.filter(a => a.date === date)
    .slice().sort((a,b) => (b.time||'').localeCompare(a.time||''));
  const q = UI.attQuery.trim();
  const filtered = q ? list.filter(a => matchQuery(q, [a.name, a.phone, a.memberNo, a.note])) : list;
  /* ط§ظ„ط­طµطµ طھط¸ظ‡ط± ظ„ظ…ظ† ظٹظ…ظ„ظƒ طµظ„ط§ط­ظٹط© طھط¹ط¯ظٹظ„ ط§ظ„ط­طµطµ (ظ…ط¯ظٹط± ط§ظ„ظ†ط¸ط§ظ… / ظ…ط¯ظٹط± ط¹ط§ظ… / ط£ظ…ظٹظ† ط§ظ„طµظ†ط¯ظˆظ‚ / ط§ط³طھظ‚ط¨ط§ظ„) */
  const showQ = can('members','edit');
  const idx = showQ ? memberQuotaIndex() : null;
  const cols = showQ ? 7 : 6;

  return `
  <div class="kpis">
    <div class="kpi k-green"><span class="k-ico">âœ…</span><div class="k-lb">ط­ط¶ظˆط± ط§ظ„ظٹظˆظ…</div>
      <div class="k-vl mono">${fmt(list.length)}</div><div class="k-sub">${fmtDate(date)}</div></div>
    <div class="kpi"><span class="k-ico">ًں“…</span><div class="k-lb">ط¥ط¬ظ…ط§ظ„ظٹ ط³ط¬ظ„ط§طھ ط§ظ„ط­ط¶ظˆط±</div>
      <div class="k-vl mono">${fmt(DB.attendance.length)}</div></div>
    <div class="kpi k-blue"><span class="k-ico">ًں‘¥</span><div class="k-lb">ط§ظ„ط£ط¹ط¶ط§ط، ط§ظ„ظ…ط³ط¬ظ‘ظ„ظˆظ†</div>
      <div class="k-vl mono">${fmt(new Set(DB.attendance.map(a => a.name + a.phone)).size)}</div></div>
  </div>

  <div class="panel">
    <div class="panel-head">
      <h3>âœ… ط³ط¬ظ„ ط§ظ„ط­ط¶ظˆط±</h3>
      <div class="toolbar">
        <input type="date" class="input" id="attDate" value="${date}">
        <input class="input search" id="attSearch" placeholder="ًں”ژ ط¨ط­ط«..." value="${esc(UI.attQuery)}">
        <span class="sp"></span>
        ${can('attendance','add') ? '<button class="btn btn-accent" id="btnAttAdd">â‍• طھط³ط¬ظٹظ„ ط­ط¶ظˆط±</button>' : ''}
      </div>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>#</th><th>ط§ظ„ظˆظ‚طھ</th><th>ط§ظ„ط¹ط¶ظˆ</th><th>ط§ظ„طھظ„ظٹظپظˆظ†</th>${showQ ? '<th>ًں§– ط§ظ„ط­طµطµ ط§ظ„ظ…طھط¨ظ‚ظٹط©</th>' : ''}<th>ظ…ظ„ط§ط­ط¸ط§طھ</th><th></th></tr></thead>
        <tbody>
        ${filtered.length ? filtered.map((a,i) => {
          const mk = idx ? attMemberKey(a, idx) : null;
          const qq = mk ? quotaOf(mk) : null;
          return `<tr>
          <td class="num mut">${i+1}</td>
          <td class="num mono">${esc(a.time)}</td>
          <td><b>${esc(a.name)}</b></td>
          <td class="mono">${esc(a.phone||'â€”')}</td>
          ${showQ ? '<td class="small nowrap">' + (mk ? quotaChips(qq, mk) : '<span class="mut">â€”</span>') + '</td>' : ''}
          <td class="small mut">${esc(a.note||'â€”')}</td>
          <td>${can('attendance','delete') ? '<button class="btn btn-sm btn-danger" data-del-att="' + a.id + '">ًں—‘</button>' : ''}</td>
        </tr>`; }).join('') : noRow(cols)}
        </tbody>
      </table>
    </div>
  </div>`;
};

AFTER.attendance = function(){
  const d = $('#attDate'); if (d) d.addEventListener('change', e => { UI.attDate = e.target.value; render(); });
  const s = $('#attSearch'); if (s) s.addEventListener('input', e => { UI.attQuery = e.target.value; const p=e.target.selectionStart; render(); const n=$('#attSearch'); if(n){n.focus();n.setSelectionRange(p,p);} });
  const a = $('#btnAttAdd'); if (a) a.addEventListener('click', openAttForm);
  /* ط§ظ„ط¶ط؛ط· ط¹ظ„ظ‰ ط±ظ‚ط§ط¦ظ‚ ط§ظ„ط­طµطµ ظٹظپطھط­ ظƒط§ط±طھ ط§ظ„ط¹ط¶ظˆ (ظ„طھط¹ط¯ظٹظ„ ط§ظ„ط­طµطµ) */
  $$('#view .qcell').forEach(sp => sp.addEventListener('click', () => {
    const k = sp.dataset.qmem;
    if (k && can('members','view')) viewMember(k);
  }));
  $$('[data-del-att]').forEach(b => b.addEventListener('click', () => {
    if (!confirm('ط­ط°ظپ ط³ط¬ظ„ ط§ظ„ط­ط¶ظˆط±طں')) return;
    DB.attendance = DB.attendance.filter(x => String(x.id) !== b.dataset.delAtt);
    saveDB(); render(); toast('طھظ… ط§ظ„ط­ط°ظپ');
  }));
};

function openAttForm(){
  const ms = buildMembers();
  const body = `
  <form id="modalForm" class="form-grid">
    <label class="field full"><span>ط§ظ„ط¹ط¶ظˆ *</span>
      <input name="name" id="attMember" list="attMembers" placeholder="ط§ظƒطھط¨ ط§ط³ظ… ط§ظ„ط¹ط¶ظˆ ط£ظˆ ط§ظ„طھظ„ظٹظپظˆظ†" required>
      <datalist id="attMembers">${ms.map(m => '<option value="' + esc(m.name) + '">' + esc(m.phone||'') + '</option>').join('')}</datalist>
    </label>
    <label class="field"><span>ط§ظ„طھظ„ظٹظپظˆظ†</span><input name="phone" id="attPhone" inputmode="numeric"></label>
    <label class="field"><span>ط§ظ„طھط§ط±ظٹط®</span><input type="date" name="date" value="${UI.attDate || todayISO()}"></label>
    <label class="field full"><span>ظ…ظ„ط§ط­ط¸ط§طھ</span><input name="note" placeholder="ط­طµط© طµط¨ط§ط­ظٹط© / طھط¬ط±ط¨ط© / ..."></label>
  </form>`;
  openModal('طھط³ط¬ظٹظ„ ط­ط¶ظˆط±', body,
    '<button class="btn" onclick="closeModal()">ط¥ظ„ط؛ط§ط،</button><button class="btn btn-accent" id="saveAtt">âœ… طھط³ط¬ظٹظ„</button>');

  $('#attMember').addEventListener('change', e => {
    const m = ms.find(x => x.name.toLowerCase() === e.target.value.trim().toLowerCase());
    if (m) $('#attPhone').value = m.phone;
  });

  $('#saveAtt').addEventListener('click', () => {
    const f = $('#modalForm');
    const name = normName(f.name.value);
    if (!name){ toast('ط§ط³ظ… ط§ظ„ط¹ط¶ظˆ ظ…ط·ظ„ظˆط¨', 'err'); return; }
    const phone = normPhone(f.phone.value);
    // check member status / sessions
    const m = buildMembers().find(x => (phone && canonPhone(x.phone)===canonPhone(phone)) || normName(x.name).toLowerCase()===name.toLowerCase());
    if (m) {
      const decision = gateAccessDecision(m);
      if (!decision.ok){ toast('ظ„ط§ ظٹظ…ظƒظ† طھط³ط¬ظٹظ„ ط§ظ„ط­ط¶ظˆط±: ' + decision.reason, 'err'); return; }
      const cons = consumeSessionForMember(m, 'attendance');
      if (!cons.ok){ toast('ظ„ط§ ظٹظ…ظƒظ† طھط³ط¬ظٹظ„ ط§ظ„ط­ط¶ظˆط±: ' + (cons.reason||'ظ„ط§ ظٹظˆط¬ط¯ ط±طµظٹط¯ ط­طµطµ'), 'err'); return; }
    }
    const now = new Date();
    DB.attendance.push({
      id: ++DB.seq.att || uid(), date: f.date.value, time: pad(now.getHours()) + ':' + pad(now.getMinutes()),
      name: name, phone: phone, note: f.note.value.trim()
    });
    saveDB(); closeModal(); render(); toast('طھظ… طھط³ط¬ظٹظ„ ط§ظ„ط­ط¶ظˆط± âœ…' + (m && getMemberSessionBalance(m.key)!==null ? (' â€” ط§ظ„ط±طµظٹط¯ ط§ظ„ظ…طھط¨ظ‚ظٹ: '+getMemberSessionBalance(m.key)) : ''));
  });
};

function getDuesFiltered(){
  const list = buildMembers();
  const q = (UI.duesQuery||'').trim();
  const filter = UI.duesFilter || 'all';
  let rows = list.map(m => {
    const daysLeft = m.endDate ? daysBetween(todayISO(), m.endDate) : null;
    return Object.assign({}, m, { daysLeft });
  }).filter(m => {
    const due = Number(m.due)||0;
    const soon = m.status === 'soon';
    const expired = m.status === 'expired';
    if (filter === 'due') return due > 0;
    if (filter === 'expired') return expired;
    if (filter === 'soon') return soon;
    if (filter === 'active') return m.status === 'active';
    return (due > 0 || expired || soon);
  });
  if (q) rows = rows.filter(m => matchQuery(q, [m.name, m.phone, m.memberNo, m.cardId]));
  rows.sort((a,b) => (Number(b.due)||0) - (Number(a.due)||0) || (a.daysLeft??9999) - (b.daysLeft??9999));
  return rows;
}
function exportDuesCsv(){
  const rows = getDuesFiltered();
  if (!rows.length){ toast('ظ„ط§ طھظˆط¬ط¯ ط¨ظٹط§ظ†ط§طھ ظ„ظ„طھطµط¯ظٹط±','err'); return; }
  const header = ['ط§ظ„ط§ط³ظ…','ط§ظ„ظ‡ط§طھظپ','ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط©','ط§ظ„ط­ط§ظ„ط©','طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط،','ط§ظ„ظ…طھط¨ظ‚ظٹ','ط§ظ„ظ…ط¯ظپظˆط¹','ط±ط³ط§ظ„ط© ظˆط§طھط³ط§ط¨'];
  const lines = [header.join(',')];
  rows.forEach(m => {
    const msg = buildReminderMsg(m).replace(/"/g,'""');
    const vals = [m.name||'', m.phone||'', m.memberNo||'', (STATUS_META[m.status]||{}).label||m.status||'', m.endDate||'', m.due||0, m.paid||0, msg];
    lines.push(vals.map(v => '"'+String(v??'').replace(/"/g,'""')+'"').join(','));
  });
  downloadBlob('dues-reminders-' + todayISO() + '.csv', new Blob(['\uFEFF'+lines.join('\n')], {type:'text/csv;charset=utf-8;'}));
  toast('طھظ… طھطµط¯ظٹط± ظ‚ط§ط¦ظ…ط© ط§ظ„ظ…ط³طھط­ظ‚ظٹظ† ('+rows.length+')');
}
async function copyDuesMessages(){
  const rows = getDuesFiltered().filter(m => m.phone);
  if (!rows.length){ toast('ظ„ط§ طھظˆط¬ط¯ ط£ط±ظ‚ط§ظ… ظ„ظ„طھط°ظƒظٹط±','err'); return; }
  const text = rows.map(m => (m.name||'') + ' ('+(m.phone||'')+'):\n' + buildReminderMsg(m)).join('\n\n----------------\n\n');
  try { await navigator.clipboard.writeText(text); toast('طھظ… ظ†ط³ط® '+rows.length+' ط±ط³ط§ظ„ط©'); }
  catch(e){ prompt('ط§ظ†ط³ط® ط§ظ„ط±ط³ط§ط¦ظ„:', text.slice(0,2000)); }
}

/* --ط¥ط±ط³ط§ظ„ ظˆط§طھط³ط§ط¨ ط¬ظ…ط§ط¹ظٹ ط¥ظ„ظ‰ ظƒظ„ ط§ظ„ط£ط¹ط¶ط§ط، (ط£ظˆ ط§ظ„ظ…ط®طھط§ط±ط©)-- */
function sendBatchWhatsApp(){
  const rows = buildMembers().filter(m => m.phone);
  if (!rows.length){ toast('ظ„ط§ طھظˆط¬ط¯ ط£ط±ظ‚ط§ظ… ظ…ط³ط¬ظ„ط©', 'err'); return; }
  const text = rows.map(m => (m.name||'') + ' ('+(m.phone||'')+'):\n' + buildReminderMsg(m)).join('\n\n----------------\n\n');
  try { navigator.clipboard.writeText(text); toast('طھظ… ظ†ط³ط® ' + rows.length + ' ط±ط³ط§ظ„ط© ظ„ظ„ظˆط­ط© ط§ظ„ظ…ظ‚طµ'); }
  catch(e){ prompt('ط§ظ†ط³ط® ط§ظ„ط±ط³ط§ط¦ظ„:', text.slice(0,3000)); }
  toast('طھظ… ظ†ط³ط® ' + rows.length + ' ط±ط³ط§ظ„ط© â€” ظٹظ…ظƒظ†ظƒ ط§ظ„ط¢ظ† ظ„طµظ‚ظ‡ط§ ظپظٹ ظˆط§طھط³ط§ط¨', 'ok');
}
function buildReminderMsg(m){
  const tmpl = (DB.settings && DB.settings.whatsappTemplate) || 'ظ…ط±ط­ط¨ط§ظ‹ {name}طŒ ظ†ظˆط¯ طھط°ظƒظٹط±ظƒ ط¨ط®طµظˆطµ ط§ط´طھط±ط§ظƒظƒ ظپظٹ {gym}.';
  const status = m.status==='expired' ? 'ظ…ظ†طھظ‡ظٹ' : (m.status==='soon' ? 'ظ‚ط§ط±ط¨ ط¹ظ„ظ‰ ط§ظ„ط§ظ†طھظ‡ط§ط،' : (Number(m.due)>0 ? 'ط¹ظ„ظٹظ‡ ظ…طھط¨ظ‚ظٹ' : 'ظ†ط´ط·'));
  return tmpl
    .replaceAll('{name}', m.name||'')
    .replaceAll('{gym}', (DB.settings&&DB.settings.gymName)||'ط§ظ„ط¬ظٹظ…')
    .replaceAll('{status}', status)
    .replaceAll('{end}', m.endDate?fmtDate(m.endDate):'-')
    .replaceAll('{due}', String(m.due||0))
    .replaceAll('{currency}', (DB.settings&&DB.settings.currency)||'');
}

/* --طµط¯ط± ظ‚ط§ط¦ظ…ط© ظƒظ„ ط§ظ„ط£ط¹ط¶ط§ط، ظ„ط£ط؛ط±ط§ط¶ ظˆط§طھط³ط§ط¨ ط§ظ„ط¬ظ…ط§ط¹ظٹط©-- */
function exportAllMembersWhitelist(){
  if (!Array.isArray(DB.members)) DB.members = [];
  const list = DB.members.filter(m => m && m.phone);
  if (!list.length){ toast('ظ„ط§ طھظˆط¬ط¯ ط£ط±ظ‚ط§ظ… طھظ„ظٹظپظˆظ†ط§طھ ظ…ط³ط¬ظ„ط© ظ„ظ„ط£ط¹ط¶ط§ط،', 'err'); return; }
  const lines = list.map(m => normPhone(m.phone) || '').filter(p => p).join('\n');
  const blob = new Blob(['\uFEFF' + lines], {type:'text/plain;charset=utf-8;'});
  downloadBlob('whatsapp-contacts-' + todayISO() + '.txt', blob);
  toast('طھظ… طھطµط¯ظٹط± ' + list.length + ' ط±ظ‚ظ… ظ„ظ„ظˆط§طھط³ط§ط¨', 'ok');
  logAudit('export','whatsapp-contacts','','طµط¯ط±طھ ظ‚ط§ط¦ظ…ط© contact ظ„'+list.length+' ط¹ط¶ظˆ');
}

/* =========================================================
   ط³ط¬ظ„ ط§ظ„طھط¯ظ‚ظٹظ‚
========================================================= */
PAGES.audit = function(){
  const q = (UI.auditQuery||'').trim().toLowerCase();
  let rows = (DB.audit||[]).slice();
  if (q) rows = rows.filter(r => [r.user,r.action,r.entity,r.entityId,r.details,r.role].some(v => String(v||'').toLowerCase().includes(q)));
  rows = rows.slice(0, 300);
  return `
  <div class="page-head">
    <div>
      <h2>ط³ط¬ظ„ ط§ظ„طھط¯ظ‚ظٹظ‚</h2>
      <p class="mut">ظ…طھط§ط¨ط¹ط© ظ…ظ† ط£ط¶ط§ظپ/ط¹ط¯ظ‘ظ„/ط­ط°ظپ ط¯ط§ط®ظ„ ط§ظ„ظ†ط¸ط§ظ… (ط¢ط®ط± 2000 ط­ط±ظƒط© ظ…ط­ظپظˆط¸ط©).</p>
    </div>
    <div class="page-actions">
      ${can('audit','delete') ? '<button class="btn btn-ghost" id="clearAuditBtn">ظ…ط³ط­ ط§ظ„ط³ط¬ظ„</button>' : ''}
    </div>
  </div>
  <div class="panel">
    <div class="panel-head">
      <h3>ط¢ط®ط± ط§ظ„ط­ط±ظƒط§طھ</h3>
      <input id="auditSearch" class="input" placeholder="ط¨ط­ط«..." value="${esc(q)}" style="max-width:260px">
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>ط§ظ„ظˆظ‚طھ</th><th>ط§ظ„ظ…ط³طھط®ط¯ظ…</th><th>ط§ظ„ط¥ط¬ط±ط§ط،</th><th>ط§ظ„ظƒظٹط§ظ†</th><th>ط§ظ„ظ…ط¹ط±ظپ</th><th>طھظپط§طµظٹظ„</th></tr></thead>
        <tbody>
          ${rows.map(r => `<tr>
            <td class="nowrap">${fmtDateTime(r.at)}</td>
            <td>${esc(r.user||'')}<div class="small mut">${esc(r.role||'')}</div></td>
            <td>${esc(r.action||'')}</td>
            <td>${esc(r.entity||'')}</td>
            <td class="mono">${esc(r.entityId||'')}</td>
            <td>${esc(r.details||'')}</td>
          </tr>`).join('') || noRow(6)}
        </tbody>
      </table>
    </div>
  </div>`;
};
AFTER.audit = function(){
  const s=$('#auditSearch'); if(s) s.oninput=(e)=>{ UI.auditQuery=e.target.value; render(); const el=$('#auditSearch'); if(el){el.focus(); el.selectionStart=el.value.length;} };
  const c=$('#clearAuditBtn'); if(c) c.onclick=()=>{ if(!confirm('ظ…ط³ط­ ط³ط¬ظ„ ط§ظ„طھط¯ظ‚ظٹظ‚طں')) return; DB.audit=[]; saveDB(); render(); toast('طھظ… ظ…ط³ط­ ط§ظ„ط³ط¬ظ„'); };
};
PAGES.payments = function(){
  const m = UI.payMonth === 'all' ? null : UI.payMonth;
  const txs = monthTx(m).filter(t => txPaid(t) > 0 || Number(t.remaining) > 0);
  const payLimit = pageLimit('payLimit');
  const shownTx = txs.length > payLimit ? txs.slice(0, payLimit) : txs;
  const mt = methodTotals(monthTx(m));
  const due = sum(monthTx(m), t => Number(t.remaining)||0);
  const manual = DB.payments.filter(p => !m || periodOf(p) === String(m))
    .slice().sort((a,b) => (b.date||'').localeCompare(a.date||''));
  const canAdd = can('payments','add');
  const canDel = can('payments','delete');

  return `
  <div class="kpis">
    ${mt.map((x,i) => `<div class="kpi ${['k-green','k-blue','k-purple','k-yellow'][i]}">
      <span class="k-ico">${['ًں’µ','ًں’³','ًں“±','ًں“²'][i]}</span>
      <div class="k-lb">${x.label}</div><div class="k-vl mono">${fmt(x.value)}</div>
      <div class="k-sub">${m ? periodLabel(m) : 'ظƒظ„ ط§ظ„ط´ظ‡ظˆط±'}</div></div>`).join('')}
    <div class="kpi k-red"><span class="k-ico">âڈ°</span><div class="k-lb">ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ظ…طھط¨ظ‚ظٹ</div>
      <div class="k-vl mono">${fmt(due)}</div></div>
  </div>

  <div class="panel">
    <div class="panel-head">
      <h3>ًں’³ طھط­طµظٹظ„ ط§ظ„ط§ط´طھط±ط§ظƒط§طھ</h3>
      <div class="toolbar">
        <select class="select" id="payMonth">${monthOptions(UI.payMonth, true)}</select>
        <span class="sp"></span>
        ${canAdd ? '<button class="btn btn-accent" id="btnAddPay">â‍• طھط³ط¬ظٹظ„ ط¯ظپط¹ط©</button>' : ''}
      </div>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>ط§ظ„طھط§ط±ظٹط®</th><th>ط§ظ„ط¹ط¶ظˆ</th><th>ط§ظ„ط¨ط§ظ‚ط©</th>
          <th class="num">ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ</th><th class="num">ظƒط§ط´</th><th class="num">ظپظٹط²ط§</th>
          <th class="num">ط§ظ†ط³طھط§</th><th class="num">ظپظˆط¯ط§ظپظˆظ†</th><th class="num">ط§ظ„ظ…ط¯ظپظˆط¹</th><th class="num">ط§ظ„ظ…طھط¨ظ‚ظٹ</th></tr></thead>
        <tbody>
        ${shownTx.length ? shownTx.map(t => `<tr>
          <td class="nowrap">${fmtDate(t.date)}</td>
          <td><b>${esc(t.name)}</b><div class="small mut">${esc(t.phone||'')}</div></td>
          <td>${esc(t.duration||'â€”')}</td>
          <td class="num">${fmt(t.amount)}</td>
          <td class="num">${t.cash?fmt(t.cash):'â€”'}</td>
          <td class="num">${t.visa?fmt(t.visa):'â€”'}</td>
          <td class="num">${t.instapay?fmt(t.instapay):'â€”'}</td>
          <td class="num">${t.vodafone?fmt(t.vodafone):'â€”'}</td>
          <td class="num" style="color:#7ef0a8"><b>${fmt(txPaid(t))}</b></td>
          <td class="num" style="color:${t.remaining>0?'#ff9d9d':'#8ea0bd'}">${fmt(t.remaining)}</td>
        </tr>`).join('') : noRow(10)}
        </tbody>
        <tfoot><tr>
          <td colspan="3">ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ</td>
          <td class="num">${fmt(sum(txs,t=>t.amount))}</td>
          <td class="num">${fmt(sum(txs,t=>t.cash))}</td>
          <td class="num">${fmt(sum(txs,t=>t.visa))}</td>
          <td class="num">${fmt(sum(txs,t=>t.instapay))}</td>
          <td class="num">${fmt(sum(txs,t=>t.vodafone))}</td>
          <td class="num" style="color:#7ef0a8">${fmt(sum(txs,txPaid))}</td>
          <td class="num">${fmt(sum(txs,t=>t.remaining))}</td>
        </tr></tfoot>
      </table>
    </div>
    ${txs.length > shownTx.length ? `<div class="more-wrap"><button class="btn" id="btnMorePay">â–¼ ط¹ط±ط¶ ط§ظ„ظ…ط²ظٹط¯ (${fmt(txs.length - shownTx.length)} ظ…طھط¨ظ‚ظٹ ظ…ظ† ${fmt(txs.length)})</button></div>` : ''}
  </div>

  <div class="panel">
    <div class="panel-head"><h3>ًں§¾ ط³ط¬ظ„ ط§ظ„ط¯ظپط¹ط§طھ ط§ظ„ظ…ط³ط¬ظ‘ظ„ط© ظٹط¯ظˆظٹظ‹ط§</h3></div>
    <div class="tbl-wrap" style="max-height:300px">
      <table class="tbl">
        <thead><tr><th>ط§ظ„طھط§ط±ظٹط®</th><th>ط§ظ„ط¹ط¶ظˆ</th><th>ط§ظ„ط·ط±ظٹظ‚ط©</th><th class="num">ط§ظ„ظ…ط¨ظ„ط؛</th><th>ظ…ظ„ط§ط­ط¸ط§طھ</th><th></th></tr></thead>
        <tbody>
        ${manual.length ? manual.map(p => `<tr>
          <td>${fmtDate(p.date)}</td><td><b>${esc(p.name)}</b></td>
          <td><span class="badge b-blue">${esc(p.methodLabel)}</span></td>
          <td class="num" style="color:#7ef0a8">${fmt(p.amount)}</td>
          <td class="small mut">${esc(p.note||'â€”')}</td>
          <td>${canDel ? '<button class="btn btn-sm btn-danger" data-del-pay="' + p.id + '">ًں—‘</button>' : ''}</td>
        </tr>`).join('') : noRow(6)}
        </tbody>
      </table>
    </div>
  </div>`;
};

AFTER.payments = function(){
  const m = $('#payMonth'); if (m) m.addEventListener('change', e => { UI.payMonth = e.target.value; UI.payLimit = ROW_PAGE; render(); });
  const more = $('#btnMorePay'); if (more) more.addEventListener('click', () => { UI.payLimit = pageLimit('payLimit') + ROW_PAGE; render(); });
  const a = $('#btnAddPay'); if (a) a.addEventListener('click', openPayForm);
  $$('[data-del-pay]').forEach(b => b.addEventListener('click', () => {
    if (!confirm('ط­ط°ظپ ط§ظ„ط¯ظپط¹ط©طں')) return;
    DB.payments = DB.payments.filter(x => String(x.id) !== b.dataset.delPay);
    saveDB(); render(); toast('طھظ… ط§ظ„ط­ط°ظپ');
  }));
};

function openPayForm(){
  const ms = buildMembers();
  const body = `
  <form id="modalForm" class="form-grid">
    <label class="field full"><span>ط§ظ„ط¹ط¶ظˆ *</span>
      <input name="member" id="payMember" list="payMembers" placeholder="ط§ظƒطھط¨ ط§ط³ظ… ط§ظ„ط¹ط¶ظˆ" required>
      <datalist id="payMembers">${ms.map(m => '<option value="' + esc(m.name) + '">' + esc(m.phone||'') + '</option>').join('')}</datalist>
    </label>
    <label class="field"><span>ط·ط±ظٹظ‚ط© ط§ظ„ط¯ظپط¹ *</span>
      <select name="method">${PAY_METHODS.map(p => '<option value="' + p.key + '">' + p.label + '</option>').join('')}</select></label>
    <label class="field"><span>ط§ظ„ظ…ط¨ظ„ط؛ *</span><input type="number" name="amount" min="1" step="1" required></label>
    <label class="field"><span>ط§ظ„طھط§ط±ظٹط®</span><input type="date" name="date" value="${todayISO()}"></label>
    <label class="field"><span>ط§ظ„ط´ظ‡ط±</span><select name="month">${dataPeriods().slice().reverse().map(p => '<option value="' + p + '"' + (String(UI.payMonth)===p ? ' selected' : '') + '>' + periodLabel(p) + '</option>').join('')}</select></label>
    <label class="field full"><span>ظ…ظ„ط§ط­ط¸ط§طھ</span><input name="note" placeholder="ط¯ظپط¹ط© ظ…ظ‚ط¯ظ…ط© / ط³ط¯ط§ط¯ ظ…طھط¨ظ‚ظٹ..."></label>
  </form>
  <div class="notice" style="margin-top:12px">ط³ظٹطھظ… ط¥ط¶ط§ظپط© ط§ظ„ظ…ط¨ظ„ط؛ ط¥ظ„ظ‰ ط£ظ‚ط±ط¨ ط§ط´طھط±ط§ظƒ ظ„ظ„ظ…ط¹ط¶ظˆ ظ„ط¯ظٹظ‡ ظ…طھط¨ظ‚ظٹطŒ ظˆطھط³ط¬ظٹظ„ ط§ظ„ط¯ظپط¹ط© ظپظٹ ط§ظ„ط³ط¬ظ„.</div>`;

  openModal('طھط³ط¬ظٹظ„ ط¯ظپط¹ط©', body,
    '<button class="btn" onclick="closeModal()">ط¥ظ„ط؛ط§ط،</button><button class="btn btn-accent" id="savePay">ًں’¾ ط­ظپط¸</button>');

  $('#savePay').addEventListener('click', () => {
    const f = $('#modalForm');
    const name = normName(f.member.value);
    const amount = Number(f.amount.value)||0;
    if (!name){ toast('ط§ط®طھط± ط§ظ„ط¹ط¶ظˆ', 'err'); return; }
    if (amount <= 0){ toast('ط£ط¯ط®ظ„ ظ…ط¨ظ„ط؛ طµط­ظٹط­', 'err'); return; }
    const ms = buildMembers();
    const m = ms.find(x => x.name.toLowerCase() === name.toLowerCase()) ||
              ms.find(x => x.name.toLowerCase().indexOf(name.toLowerCase()) === 0);
    if (!m){ toast('ظ„ظ… ظٹطھظ… ط§ظ„ط¹ط«ظˆط± ط¹ظ„ظ‰ ط§ظ„ط¹ط¶ظˆ', 'err'); return; }

    const key = m.key;
    const target = DB.transactions.filter(t => memberKey(t) === key && Number(t.remaining) > 0)
      .sort((a,b) => (a.date||'').localeCompare(b.date||''))[0] ||
      DB.transactions.filter(t => memberKey(t) === key).slice(-1)[0];

    const mk = PAY_METHODS.find(p => p.key === f.method.value) || PAY_METHODS[0];
    if (target){
      target[mk.key] = (Number(target[mk.key])||0) + amount;
      target.remaining = Math.max(0, (Number(target.remaining)||0) - amount);
    }
    DB.payments.push({
      id: ++DB.seq.pay || uid(), txId: target ? target.id : null, name: m.name, phone: m.phone,
      method: mk.key, methodLabel: mk.label, amount: amount, date: f.date.value,
      month: Number(String(f.month.value).split('-')[1])||0,
      year: Number(String(f.month.value).split('-')[0])||null, note: f.note.value.trim()
    });
    saveDB(); closeModal(); render(); toast('طھظ… طھط³ط¬ظٹظ„ ط§ظ„ط¯ظپط¹ط© âœ…');
  });
}

/* =========================================================
   ط§ظ„ظ…طµط±ظˆظپط§طھ
========================================================= */
PAGES.expenses = function(){
  const list = monthEx(UI.exMonth === 'all' ? null : UI.exMonth);
  const q = (UI.exQuery||'').trim();
  const filtered = q ? list.filter(e => matchQuery(q, [e.desc, e.date, e.month ? ('M' + e.month + '/' + e.year) : ''])) : list;
  const exLimit = pageLimit('exLimit');
  const shownEx = filtered.length > exLimit ? filtered.slice(0, exLimit) : filtered;
  const canAdd = can('expenses','add'), canEd = can('expenses','edit'), canDel = can('expenses','delete');
  const t = k => sum(filtered, e => Number(e[k])||0);

  return `
  <div class="kpis">
    ${[['cash','ًں’µ','ظ…طµط±ظˆظپط§طھ ظƒط§ط´','k-green'],['visa','ًں’³','ظ…طµط±ظˆظپط§طھ ظپظٹط²ط§','k-blue'],
       ['instapay','ًں“±','ط§ظ†ط³طھط§ ط¨ط§ظٹ','k-purple'],['vodafone','ًں“²','ظپظˆط¯ط§ظپظˆظ† ظƒط§ط´','k-yellow'],
       ['advance','ًں¤‌','ط§ظ„ط³ظ„ظپ',''],['salaries','ًںڈ¦','ط§ظ„ط±ظˆط§طھط¨','k-red'],
       ['paidFromRemaining','ًں”پ','ظ…ط¯ظپظˆط¹ ظ…ظ† ط§ظ„ظ…طھط¨ظ‚ظٹط§طھ','']].map(x => `
      <div class="kpi ${x[3]}"><span class="k-ico">${x[1]}</span>
        <div class="k-lb">${x[2]}</div><div class="k-vl mono">${fmt(t(x[0]))}</div></div>`).join('')}
    <div class="kpi k-red"><span class="k-ico">خ£</span><div class="k-lb">ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ظ…طµط±ظˆظپط§طھ</div>
      <div class="k-vl mono">${fmt(sum(filtered, exTotal))}</div></div>
  </div>

  <div class="panel">
    <div class="panel-head">
      <h3>ًں§¾ ط§ظ„ظ…طµط±ظˆظپط§طھ</h3>
      <div class="toolbar">
        <input class="input search" id="exSearch" placeholder="ًں”ژ ط¨ط­ط« ظپظٹ ط§ظ„ط¨ظٹط§ظ†..." value="${esc(UI.exQuery||'')}">
        <select class="select" id="exMonth">${monthOptions(UI.exMonth, true)}</select>
        <span class="sp"></span>
        ${canAdd ? '<button class="btn btn-accent" id="btnAddEx">â‍• ط¥ط¶ط§ظپط© ظ…طµط±ظˆظپ</button>' : ''}
      </div>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>#</th><th>ط¨ظٹط§ظ† ط§ظ„ظ…طµط±ظˆظپط§طھ</th>
          <th class="num">ظƒط§ط´</th><th class="num">ظپظٹط²ط§</th><th class="num">ط§ظ†ط³طھط§</th><th class="num">ظپظˆط¯ط§ظپظˆظ†</th>
          <th class="num">ط³ظ„ظپ</th><th class="num">ط±ظˆط§طھط¨</th><th class="num">ظ…ظ† ط§ظ„ظ…طھط¨ظ‚ظٹط§طھ</th>
          <th class="num">ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ</th><th>ط§ظ„ط´ظ‡ط±</th><th></th></tr></thead>
        <tbody>
        ${shownEx.length ? shownEx.map((e,i) => `<tr>
          <td class="num mut">${i+1}</td>
          <td><b>${esc(e.desc)}</b></td>
          <td class="num">${e.cash?fmt(e.cash):'â€”'}</td>
          <td class="num">${e.visa?fmt(e.visa):'â€”'}</td>
          <td class="num">${e.instapay?fmt(e.instapay):'â€”'}</td>
          <td class="num">${e.vodafone?fmt(e.vodafone):'â€”'}</td>
          <td class="num">${e.advance?fmt(e.advance):'â€”'}</td>
          <td class="num">${e.salaries?fmt(e.salaries):'â€”'}</td>
          <td class="num">${e.paidFromRemaining?fmt(e.paidFromRemaining):'â€”'}</td>
          <td class="num"><b>${fmt(exTotal(e))}</b></td>
          <td><span class="badge b-mut">${periodBadge(e)}</span></td>
          <td><div class="row-actions">
            ${canEd ? '<button class="btn btn-sm" data-edit-ex="' + e.id + '">âœڈï¸ڈ</button>' : ''}
            ${canDel ? '<button class="btn btn-sm btn-danger" data-del-ex="' + e.id + '">ًں—‘</button>' : ''}
          </div></td>
        </tr>`).join('') : noRow(12)}
        </tbody>
        <tfoot><tr>
          <td colspan="2">ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ (${fmt(filtered.length)} ط¨ظ†ط¯)</td>
          <td class="num">${fmt(t('cash'))}</td><td class="num">${fmt(t('visa'))}</td>
          <td class="num">${fmt(t('instapay'))}</td><td class="num">${fmt(t('vodafone'))}</td>
          <td class="num">${fmt(t('advance'))}</td><td class="num">${fmt(t('salaries'))}</td>
          <td class="num">${fmt(t('paidFromRemaining'))}</td>
          <td class="num">${fmt(sum(filtered, exTotal))}</td><td colspan="2"></td>
        </tr></tfoot>
      </table>
    </div>
    ${filtered.length > shownEx.length ? `<div class="more-wrap"><button class="btn" id="btnMoreEx">â–¼ ط¹ط±ط¶ ط§ظ„ظ…ط²ظٹط¯ (${fmt(filtered.length - shownEx.length)} ظ…طھط¨ظ‚ظٹ ظ…ظ† ${fmt(filtered.length)})</button></div>` : ''}
  </div>`;
};

AFTER.expenses = function(){
  const s = $('#exSearch');
  if (s){
    let tm = null;
    s.addEventListener('input', e => {
      UI.exQuery = e.target.value; UI.exLimit = ROW_PAGE;
      const p = e.target.selectionStart;
      if (tm) clearTimeout(tm);
      tm = setTimeout(() => { tm = null; render(); const n = $('#exSearch'); if (n){ n.focus(); n.setSelectionRange(p,p); } }, 150);
    });
  }
  const m = $('#exMonth'); if (m) m.addEventListener('change', e => { UI.exMonth = e.target.value; UI.exLimit = ROW_PAGE; render(); });
  const more = $('#btnMoreEx'); if (more) more.addEventListener('click', () => { UI.exLimit = pageLimit('exLimit') + ROW_PAGE; render(); });
  const a = $('#btnAddEx'); if (a) a.addEventListener('click', () => openExForm(null));
  $$('[data-edit-ex]').forEach(b => b.addEventListener('click', () => openExForm(Number(b.dataset.editEx))));
  $$('[data-del-ex]').forEach(b => b.addEventListener('click', () => {
    if (!confirm('ط­ط°ظپ ظ‡ط°ط§ ط§ظ„ظ…طµط±ظˆظپطں')) return;
    DB.expenses = DB.expenses.filter(x => x.id !== Number(b.dataset.delEx));
    saveDB(); render(); toast('طھظ… ط§ظ„ط­ط°ظپ');
  }));
};

function openExForm(id){
  const e = id ? DB.expenses.find(x => x.id === id) : null;
  const v = k => esc(e && e[k] != null ? e[k] : 0);
  const body = `
  <form id="modalForm" class="form-grid">
    <label class="field full"><span>ط¨ظٹط§ظ† ط§ظ„ظ…طµط±ظˆظپط§طھ *</span>
      <input name="desc" value="${e?esc(e.desc):''}" placeholder="ط¥ظٹط¬ط§ط± / ظ…ظٹط§ظ‡ / ظƒظ‡ط±ط¨ط§ط، / طµظٹط§ظ†ط©..." required></label>
    <label class="field"><span>ظƒط§ط´</span><input type="number" name="cash" step="1" value="${v('cash')}"></label>
    <label class="field"><span>ظپظٹط²ط§</span><input type="number" name="visa" step="1" value="${v('visa')}"></label>
    <label class="field"><span>ط§ظ†ط³طھط§ ط¨ط§ظٹ</span><input type="number" name="instapay" step="1" value="${v('instapay')}"></label>
    <label class="field"><span>ظپظˆط¯ط§ظپظˆظ† ظƒط§ط´</span><input type="number" name="vodafone" step="1" value="${v('vodafone')}"></label>
    <label class="field"><span>ط§ظ„ط³ظ„ظپ</span><input type="number" name="advance" step="1" value="${v('advance')}"></label>
    <label class="field"><span>ط§ظ„ط±ظˆط§طھط¨</span><input type="number" name="salaries" step="1" value="${v('salaries')}"></label>
    <label class="field"><span>ظ…ط¯ظپظˆط¹ ظ…ظ† ط§ظ„ظ…طھط¨ظ‚ظٹط§طھ</span><input type="number" name="paidFromRemaining" step="1" value="${v('paidFromRemaining')}"></label>
    <label class="field"><span>ط§ظ„ط´ظ‡ط±</span>
      <select name="month">${dataPeriods().slice().reverse().map(p => '<option value="' + p + '"' + ((e && periodOf(e)===p) || (!e && String(UI.exMonth)===p) ? ' selected' : '') + '>' + periodLabel(p) + '</option>').join('')}</select></label>
  </form>`;
  openModal(e ? 'طھط¹ط¯ظٹظ„ ظ…طµط±ظˆظپ' : 'ط¥ط¶ط§ظپط© ظ…طµط±ظˆظپ', body,
    '<button class="btn" onclick="closeModal()">ط¥ظ„ط؛ط§ط،</button><button class="btn btn-accent" id="saveEx">ًں’¾ ط­ظپط¸</button>');
  $('#saveEx').addEventListener('click', () => {
    const f = $('#modalForm');
    const desc = f.desc.value.trim();
    if (!desc){ toast('ط¨ظٹط§ظ† ط§ظ„ظ…طµط±ظˆظپ ظ…ط·ظ„ظˆط¨', 'err'); return; }
    const rec = { desc: desc, month: Number(String(f.month.value).split('-')[1])||0,
                  year: Number(String(f.month.value).split('-')[0])||null };
    ['cash','visa','instapay','vodafone','advance','salaries','paidFromRemaining'].forEach(k => rec[k] = Number(f[k].value)||0);
    if (e) Object.assign(e, rec);
    else { rec.id = uid(); DB.expenses.push(rec); }
    saveDB(); closeModal(); render(); toast('طھظ… ط§ظ„ط­ظپط¸');
  });
}

/* =========================================================
   ط§ظ„ظ…ط¯ط±ط¨ظˆظ† ظˆط§ظ„ط£ظ‚ط³ط§ظ…
========================================================= */
PAGES.coaches = function(){
  const txs = DB.transactions;
  const depts = deptBreakdown(txs).map(d => ({ name:d.name, count:d.count, value:Math.round(d.value), members:d.members.size }));
  const deptsTotal = depts.reduce((s,d) => s + d.value, 0);

  const staffMap = new Map();
  const push = (name, role, t) => {
    name = String(name||'').trim();
    if (!name || name.toUpperCase() === 'NO') return;
    const k = name.toUpperCase().replace(/\s+/g,'');
    if (!staffMap.has(k)) staffMap.set(k, { name:name, roles:new Set(), count:0, value:0, months:new Set() });
    const s = staffMap.get(k);
    s.roles.add(role); s.count++; s.value += Number(t.amount)||0; if (t.month || t.date) s.months.add(periodOf(t));
  };
  txs.forEach(t => {
    push(t.accountSales, 'ط­ط³ط§ط¨ ط§ظ„ط¨ظٹط¹', t);
    push(t.doneCoach, 'ظƒظˆطھط´ ط§ظ„طھظ†ظپظٹط°', t);
    push(t.withCoach, 'ظ…ط¹ ط§ظ„ظƒظˆطھط´', t);
    push(t.rotation, 'ط±ظˆطھظٹط´ظ†', t);
  });
  const staff = Array.from(staffMap.values()).map(s => ({ name:s.name, roles:Array.from(s.roles),
    count:s.count, value:Math.round(s.value), months:Array.from(s.months).sort() }));
  staff.sort((a,b) => b.value - a.value);

  const roleColor = r => r.indexOf('ط±ظˆطھظٹط´ظ†')>=0 ? 'b-purple' : (r.indexOf('ط­ط³ط§ط¨ ط§ظ„ط¨ظٹط¹')>=0 ? 'b-acc' : 'b-blue');
  const maxVal = Math.max.apply(null, staff.map(s => s.value).concat([1]));

  return `
  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>ًںڈ—ï¸ڈ ط£ظ‚ط³ط§ظ… ط§ظ„ط¬ظٹظ…</h3></div>
      <div class="panel-body">
        ${depts.map(d => `
          <div style="margin-bottom:16px">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px">
              <b>${esc(d.name)}</b>
              <span class="mut small">${fmt(d.count)} ط§ط´طھط±ط§ظƒ آ· ${fmt(d.members)} ط¹ط¶ظˆ</span>
            </div>
            <div class="meter"><i style="width:${Math.max(3, d.value/Math.max.apply(null,depts.map(x=>x.value).concat([1]))*100)}%;background:linear-gradient(90deg,var(--acc),#ff5a00)"></i></div>
            <div class="small mut" style="margin-top:5px">ط§ظ„ط¥ظٹط±ط§ط¯: <b style="color:#7ef0a8">${fmt(d.value)}</b> ${DB.settings.currency}</div>
          </div>`).join('')}
        <div style="border-top:1px dashed var(--line);padding-top:10px;display:flex;justify-content:space-between">
          <b>ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ</b>
          <b class="mono" style="color:#7ef0a8">${fmt(deptsTotal)} ${esc(DB.settings.currency)}</b>
        </div>
        <div class="small mut" style="margin-top:6px">
          ${deptsTotal === salesTotal(txs) ? 'âœ… ظ…ط·ط§ط¨ظ‚ ظ„ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ظ…ط¨ظٹط¹ط§طھ' : 'âڑ ï¸ڈ ظپط±ظ‚ ' + fmt(salesTotal(txs) - deptsTotal) + ' ط¹ظ† ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ظ…ط¨ظٹط¹ط§طھ'}
        </div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>ًں“ٹ ط§ظ„ط¥ظٹط±ط§ط¯ ط­ط³ط¨ ط§ظ„ظ‚ط³ظ…</h3></div>
      <div class="panel-body">${barChart(depts.map(d => ({ label:d.name, value:d.value })))}</div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>ًںڈ‹ï¸ڈ ط§ظ„ظ…ط¯ط±ط¨ظˆظ† ظˆط§ظ„ظ…ظˆط¸ظپظˆظ†</h3>
      <span class="mut small">${fmt(staff.length)} ظ…ظˆط¸ظپ ظ…ط³ط¬ظ‘ظ„ ظپظٹ ط¨ظٹط§ظ†ط§طھ ط§ظ„ط§ط´طھط±ط§ظƒط§طھ</span></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>#</th><th>ط§ظ„ط§ط³ظ…</th><th>ط§ظ„ظ…ط³ط¤ظˆظ„ظٹط§طھ</th><th class="num">ط¹ط¯ط¯ ط§ظ„ط§ط´طھط±ط§ظƒط§طھ</th>
          <th class="num">ظ‚ظٹظ…ط© ط§ظ„ط§ط´طھط±ط§ظƒط§طھ</th><th>ط§ظ„ط´ظ‡ظˆط±</th><th style="width:180px">ط§ظ„ط­طµط©</th></tr></thead>
        <tbody>
        ${staff.length ? staff.map((s,i) => `<tr>
          <td class="num mut">${i+1}</td>
          <td><b>${esc(s.name)}</b></td>
          <td>${Array.from(s.roles).map(r => '<span class="badge ' + roleColor(r) + '">' + esc(r) + '</span>').join(' ')}</td>
          <td class="num">${fmt(s.count)}</td>
          <td class="num" style="color:#7ef0a8">${fmt(s.value)}</td>
          <td>${s.months.map(m => '<span class="badge b-mut">' + periodLabel(m) + '</span>').join(' ')}</td>
          <td><div class="meter"><i style="width:${Math.max(3, s.value/maxVal*100)}%;background:linear-gradient(90deg,var(--blue),#60a5fa)"></i></div></td>
        </tr>`).join('') : noRow(7)}
        </tbody>
      </table>
    </div>
  </div>`;
};

/* =========================================================
   ط§ظ„طھظ‚ط§ط±ظٹط±
========================================================= */
PAGES.reports = function(){
  const ps = dataPeriods();
  let m = UI.reportMonth;
  if (!m || m === 'all' || ps.indexOf(String(m)) < 0) m = ps[ps.length-1] || 'all';
  const txs = monthTx(m), exps = monthEx(m);
  const sales = salesTotal(txs), exp = expensesTotal(exps);
  const mt = methodTotals(txs);
  const due = sum(txs, t => Number(t.remaining)||0);

  const rows = dataPeriods().map(mm => {
    const t2 = monthTx(mm), e2 = monthEx(mm);
    const s2 = salesTotal(t2), x2 = expensesTotal(e2);
    return { m:mm, sales:s2, cash:sum(t2,t=>t.cash), visa:sum(t2,t=>t.visa),
             insta:sum(t2,t=>t.instapay), voda:sum(t2,t=>t.vodafone),
             due:sum(t2,t=>t.remaining), exp:x2, net:s2-x2, txs:t2.length };
  });

  const pkgMap = new Map();
  txs.forEach(t => { const k = t.duration || 'ط؛ظٹط± ظ…ط­ط¯ط¯'; pkgMap.set(k, (pkgMap.get(k)||0) + 1); });
  const topPkg = Array.from(pkgMap.entries()).sort((a,b) => b[1]-a[1]).slice(0,8);
  const maxPkg = Math.max.apply(null, topPkg.map(x=>x[1]).concat([1]));

  const discMap = new Map();
  txs.forEach(t => { const k = t.discount || 'ط¨ط¯ظˆظ† ط®طµظ…'; discMap.set(k, (discMap.get(k)||0) + (Number(t.amount)||0)); });
  const topDisc = Array.from(discMap.entries()).sort((a,b) => b[1]-a[1]).slice(0,6);

  return `
  <div class="toolbar">
    <select class="select" id="repMonth">${monthOptions(m, false)}</select>
    <span class="sp"></span>
    <button class="btn" id="btnPrint">ًں–¨ï¸ڈ ط·ط¨ط§ط¹ط©</button>
    <button class="btn" id="btnExportRep">ًں“¤ طھطµط¯ظٹط± CSV</button>
  </div>

  <div class="kpis">
    <div class="kpi k-green"><span class="k-ico">ًں’°</span><div class="k-lb">ظ…ط¨ظٹط¹ط§طھ ${periodLabel(m)}</div>
      <div class="k-vl mono">${fmt(sales)}</div><div class="k-sub">${fmt(txs.length)} ط¹ظ…ظ„ظٹط©</div></div>
    <div class="kpi k-red"><span class="k-ico">ًں§¾</span><div class="k-lb">ظ…طµط±ظˆظپط§طھ ${periodLabel(m)}</div>
      <div class="k-vl mono">${fmt(exp)}</div><div class="k-sub">${fmt(exps.length)} ط¨ظ†ط¯</div></div>
    <div class="kpi k-blue"><span class="k-ico">ًں“ˆ</span><div class="k-lb">طµط§ظپظٹ ط§ظ„ط±ط¨ط­</div>
      <div class="k-vl mono">${fmt(sales-exp)}</div></div>
    <div class="kpi k-purple"><span class="k-ico">âڈ°</span><div class="k-lb">ط§ظ„ظ…طھط¨ظ‚ظٹط§طھ</div>
      <div class="k-vl mono">${fmt(due)}</div></div>
    <div class="kpi k-yellow"><span class="k-ico">ًں’µ</span><div class="k-lb">ظ†ظ‚ط¯ظٹط© ظ…ط­طµظ‘ظ„ط©</div>
      <div class="k-vl mono">${fmt(sum(txs,txPaid))}</div></div>
  </div>

  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>ًں’³ ط·ط±ظ‚ ط§ظ„ط¯ظپط¹ â€” ${periodLabel(m)}</h3></div>
      <div class="panel-body">${donut(mt, 'ط§ظ„ظ…ط­طµظ‘ظ„', sum(mt, x=>x.value))}</div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>ًںژ« ط£ظƒط«ط± ط§ظ„ط¨ط§ظ‚ط§طھ ط·ظ„ط¨ظ‹ط§</h3></div>
      <div class="panel-body">
        ${topPkg.length ? topPkg.map(p => `
          <div style="margin-bottom:11px">
            <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px">
              <span>${esc(p[0])}</span><b>${fmt(p[1])}</b></div>
            <div class="meter"><i style="width:${p[1]/maxPkg*100}%;background:linear-gradient(90deg,var(--purple),#c084fc)"></i></div>
          </div>`).join('') : '<div class="empty">ظ„ط§ ط¨ظٹط§ظ†ط§طھ</div>'}
      </div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>ًں“ٹ ظ…ظ‚ط§ط±ظ†ط© ط´ظ‡ط±ظٹط©</h3></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>ط§ظ„ط´ظ‡ط±</th><th class="num">ط¹ظ…ظ„ظٹط§طھ</th><th class="num">ط§ظ„ظ…ط¨ظٹط¹ط§طھ</th>
          <th class="num">ظƒط§ط´</th><th class="num">ظپظٹط²ط§</th><th class="num">ط§ظ†ط³طھط§ ط¨ط§ظٹ</th>
          <th class="num">ظپظˆط¯ط§ظپظˆظ† ظƒط§ط´</th><th class="num">ط§ظ„ظ…طھط¨ظ‚ظٹ</th>
          <th class="num">ط§ظ„ظ…طµط±ظˆظپط§طھ</th><th class="num">طµط§ظپظٹ ط§ظ„ط±ط¨ط­</th></tr></thead>
        <tbody>
        ${rows.map(r => `<tr${String(r.m)===String(m)?' style="background:#1b2842"':''}>
          <td><b>${periodLabel(r.m)}</b></td>
          <td class="num">${fmt(r.txs)}</td>
          <td class="num"><b>${fmt(r.sales)}</b></td>
          <td class="num">${fmt(r.cash)}</td>
          <td class="num">${fmt(r.visa)}</td>
          <td class="num">${fmt(r.insta)}</td>
          <td class="num">${fmt(r.voda)}</td>
          <td class="num" style="color:#ff9d9d">${fmt(r.due)}</td>
          <td class="num" style="color:#ffb0b0">${fmt(r.exp)}</td>
          <td class="num" style="color:${r.net>=0?'#7ef0a8':'#ff9d9d'}"><b>${fmt(r.net)}</b></td>
        </tr>`).join('')}
        </tbody>
        <tfoot><tr>
          <td>ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ</td><td class="num">${fmt(sum(rows,r=>r.txs))}</td>
          <td class="num">${fmt(sum(rows,r=>r.sales))}</td>
          <td class="num">${fmt(sum(rows,r=>r.cash))}</td>
          <td class="num">${fmt(sum(rows,r=>r.visa))}</td>
          <td class="num">${fmt(sum(rows,r=>r.insta))}</td>
          <td class="num">${fmt(sum(rows,r=>r.voda))}</td>
          <td class="num">${fmt(sum(rows,r=>r.due))}</td>
          <td class="num">${fmt(sum(rows,r=>r.exp))}</td>
          <td class="num">${fmt(sum(rows,r=>r.net))}</td>
        </tr></tfoot>
      </table>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>ًںڈ·ï¸ڈ ظ…ط¨ظٹط¹ط§طھ ط­ط³ط¨ ظ†ظˆط¹ ط§ظ„ط®طµظ… â€” ${periodLabel(m)}</h3></div>
    <div class="panel-body">
      <div class="stat-row">
        ${topDisc.map(d => `<div class="stat-box"><div class="s-lb">${esc(d[0])}</div>
          <div class="s-vl mono">${fmt(d[1])}</div></div>`).join('') || '<div class="mut">ظ„ط§ ط¨ظٹط§ظ†ط§طھ</div>'}
      </div>
    </div>
  </div>

  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>ًںڈ‹ï¸ڈ ط£ط¯ط§ط، ط§ظ„ظ…ط¯ط±ط¨ظٹظ† â€” ${periodLabel(m)}</h3></div>
      <div class="panel-body">
        ${(() => {
          const map = new Map();
          txs.forEach(t => {
            const coach = (t.doneCoach || t.withCoach || t.rotation || '').trim();
            if (!coach) return;
            if (!map.has(coach)) map.set(coach, {name:coach, count:0, revenue:0, members:new Set()});
            const d = map.get(coach); d.count++; d.revenue += (Number(t.amount)||0); d.members.add((t.name||'')+'|'+(t.phone||''));
          });
          const rows = Array.from(map.values()).sort((a,b)=>b.revenue-a.revenue).slice(0,10);
          if (!rows.length) return '<div class="mut">ظ„ط§ طھظˆط¬ط¯ ط¨ظٹط§ظ†ط§طھ ظ…ط¯ط±ط¨ظٹظ† ظ„ظ‡ط°ط§ ط§ظ„ط´ظ‡ط±</div>';
          return '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>ط§ظ„ظ…ط¯ط±ط¨</th><th class="num">ط§ط´طھط±ط§ظƒط§طھ</th><th class="num">ط£ط¹ط¶ط§ط،</th><th class="num">ط¥ظٹط±ط§ط¯</th></tr></thead><tbody>'
            + rows.map(r=>'<tr><td>'+esc(r.name)+'</td><td class="num">'+fmt(r.count)+'</td><td class="num">'+fmt(r.members.size)+'</td><td class="num">'+fmt(r.revenue)+'</td></tr>').join('') + '</tbody></table></div>';
        })()}
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>ًں”پ ط§ظ„ط§ط­طھظپط§ط¸ / ط§ظ„طھط¬ط¯ظٹط¯</h3></div>
      <div class="panel-body">
        ${(() => {
          const all = buildMembers();
          const active = all.filter(x=>x.status==='active').length;
          const soonN = all.filter(x=>x.status==='soon').length;
          const expired = all.filter(x=>x.status==='expired').length;
          const renewed = all.filter(x=>x.txCount>1).length;
          const rate = (active+expired)>0 ? Math.round((active/(active+expired))*100) : 0;
          return '<div class="stat-row">'
            + '<div class="stat-box"><div class="s-lb">ظ†ط´ط·</div><div class="s-vl mono">'+fmt(active)+'</div></div>'
            + '<div class="stat-box"><div class="s-lb">ظ‚ط±ظٹط¨ ط§ظ„ط§ظ†طھظ‡ط§ط،</div><div class="s-vl mono">'+fmt(soonN)+'</div></div>'
            + '<div class="stat-box"><div class="s-lb">ظ…ظ†طھظ‡ظٹ</div><div class="s-vl mono">'+fmt(expired)+'</div></div>'
            + '<div class="stat-box"><div class="s-lb">ظ…ط¬ط¯ط¯ظˆظ†</div><div class="s-vl mono">'+fmt(renewed)+'</div></div>'
            + '<div class="stat-box"><div class="s-lb">ظ…ط¹ط¯ظ„ ط§ظ„ط§ط­طھظپط§ط¸</div><div class="s-vl mono">'+rate+'%</div></div>'
            + '</div>';
        })()}
      </div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>ًں§® ط¥ظ‚ظپط§ظ„ ظٹظˆظ…ظٹ (Cash Close)</h3></div>
    <div class="panel-body">
      <div class="form-grid" style="margin-bottom:12px">
        <label class="field"><span>طھط§ط±ظٹط® ط§ظ„ط¥ظ‚ظپط§ظ„</span><input type="date" id="closeDate" value="${UI.closeDate||todayISO()}"></label>
        <label class="field"><span>ط§ظ„ظ†ظ‚ط¯ظٹ ط§ظ„ظپط¹ظ„ظٹ ظپظٹ ط§ظ„ط®ط²ظ†ط©</span><input type="number" id="closeActualCash" min="0" step="1" placeholder="0"></label>
        <label class="field full"><span>ظ…ظ„ط§ط­ط¸ط©</span><input id="closeNote" placeholder="ظ…ظ„ط§ط­ط¸ط© ط§ط®طھظٹط§ط±ظٹط©"></label>
      </div>
      ${(() => {
        const d = UI.closeDate || todayISO();
        const dayTx = DB.transactions.filter(t => t.date === d);
        const dayEx = DB.expenses.filter(e => e.date === d);
        const cashIn = sum(dayTx, t=>t.cash) - sum(dayEx, e=>e.cash);
        const visa = sum(dayTx,t=>t.visa) - sum(dayEx,e=>e.visa);
        const insta = sum(dayTx,t=>t.instapay) - sum(dayEx,e=>e.instapay);
        const voda = sum(dayTx,t=>t.vodafone) - sum(dayEx,e=>e.vodafone);
        const total = cashIn + visa + insta + voda;
        return '<div class="stat-row">'
          + '<div class="stat-box"><div class="s-lb">طµط§ظپظٹ ظƒط§ط´ ط§ظ„ظٹظˆظ…</div><div class="s-vl mono">'+fmt(cashIn)+'</div></div>'
          + '<div class="stat-box"><div class="s-lb">ظپظٹط²ط§</div><div class="s-vl mono">'+fmt(visa)+'</div></div>'
          + '<div class="stat-box"><div class="s-lb">ط§ظ†ط³طھط§</div><div class="s-vl mono">'+fmt(insta)+'</div></div>'
          + '<div class="stat-box"><div class="s-lb">ظپظˆط¯ط§ظپظˆظ†</div><div class="s-vl mono">'+fmt(voda)+'</div></div>'
          + '<div class="stat-box"><div class="s-lb">ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„طµط§ظپظٹ</div><div class="s-vl mono">'+fmt(total)+'</div></div>'
          + '</div><div class="small mut" style="margin-top:8px">ظٹطھظ… ط§ظ„ط­ط³ط§ط¨ ظ…ظ† ظ…ط¹ط§ظ…ظ„ط§طھ/ظ…طµط±ظˆظپط§طھ ظ†ظپط³ ط§ظ„طھط§ط±ظٹط® ('+esc(d)+').</div>';
      })()}
      <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-accent" id="saveCashClose">ط­ظپط¸ ط§ظ„ط¥ظ‚ظپط§ظ„</button>
      </div>
      <div style="margin-top:14px">
        <h4 style="margin:0 0 8px 0">ط¢ط®ط± ط§ظ„ط¥ظ‚ظپط§ظ„ط§طھ</h4>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>ط§ظ„طھط§ط±ظٹط®</th><th>ط§ظ„ظ…ط³طھط®ط¯ظ…</th><th class="num">ط§ظ„ظ…طھظˆظ‚ط¹ (ظƒط§ط´)</th><th class="num">ط§ظ„ظپط¹ظ„ظٹ</th><th class="num">ط§ظ„ظپط±ظ‚</th><th>ظ…ظ„ط§ط­ط¸ط©</th></tr></thead><tbody>
          ${(DB.cashCloses||[]).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,10).map(c=>'<tr><td>'+esc(c.date||'')+'</td><td>'+esc(c.user||'')+'</td><td class="num">'+fmt(c.expectedCash||0)+'</td><td class="num">'+fmt(c.actualCash||0)+'</td><td class="num" style="color:'+((Number(c.diff)||0)===0?'#7ef0a8':'#ff9d9d')+'">'+fmt(c.diff||0)+'</td><td>'+esc(c.note||'')+'</td></tr>').join('') || '<tr><td colspan="6" class="mut">ظ„ط§ طھظˆط¬ط¯ ط¥ظ‚ظپط§ظ„ط§طھ ط¨ط¹ط¯</td></tr>'}
        </tbody></table></div>
      </div>
    </div>
  </div>`;
}

AFTER.reports = function(){
  const m = $('#repMonth'); if (m) m.addEventListener('change', e => { UI.reportMonth = e.target.value; render(); });
  const p = $('#btnPrint'); if (p) p.addEventListener('click', () => window.print());
  const x = $('#btnExportRep'); if (x) x.addEventListener('click', exportReportCsv);

  const cd = $('#closeDate'); if (cd) cd.addEventListener('change', e => { UI.closeDate = e.target.value; render(); });
  const saveClose = $('#saveCashClose');
  if (saveClose) saveClose.addEventListener('click', () => {
    const d = ($('#closeDate') && $('#closeDate').value) || todayISO();
    const actual = Number($('#closeActualCash') && $('#closeActualCash').value) || 0;
    const note = ($('#closeNote') && $('#closeNote').value.trim()) || '';
    const dayTx = DB.transactions.filter(t => t.date === d);
    const dayEx = DB.expenses.filter(e => e.date === d);
    const expectedCash = sum(dayTx, t=>t.cash) - sum(dayEx, e=>e.cash);
    const rec = { id: nextSeq('cashClose'), date:d, expectedCash, actualCash:actual, diff: actual-expectedCash, note, user: USER ? (USER.name||USER.username) : 'system', at:new Date().toISOString() };
    if(!Array.isArray(DB.cashCloses)) DB.cashCloses=[];
    DB.cashCloses.push(rec);
    logAudit('add','cashClose', rec.id, d + ' diff=' + rec.diff);
    saveDB(); render(); toast('طھظ… ط­ظپط¸ ط§ظ„ط¥ظ‚ظپط§ظ„');
  });
}

/* =========================================================
   ط§ظ„ظ…ط³طھط®ط¯ظ…ظˆظ† ظˆط§ظ„طµظ„ط§ط­ظٹط§طھ
========================================================= */
PAGES.users = function(){
  const canEditUsers = can('users','edit');
  const roleTag = r => {
    const rec = DB.roles[r] || DEFAULT_ROLES[r] || { label:r };
    const cls = r==='admin' ? 'b-acc' : (r==='manager' ? 'b-blue' : (r==='cashier' ? 'b-ok' : (r==='trainer' ? 'b-purple' : 'b-mut')));
    return '<span class="role-tag badge ' + cls + '">' + esc(rec.label) + '</span>';
  };

  const matrix = MODULES.map(mod => {
    const cells = Object.keys(DB.roles).map(rid => {
      const rec = DB.roles[rid];
      const str = rec.locked ? 'vaed' : ((rec.perms && rec.perms[mod.id]) || '');
      const boxes = PERMS.map(p => {
        const on = str.indexOf(codeOf(p)) >= 0;
        return '<label class="chk' + (on?' on':'') + (rec.locked?' dis':'') + '">' +
          '<input type="checkbox" data-role="' + rid + '" data-mod="' + mod.id + '" data-perm="' + p + '"' +
          (on?' checked':'') + (rec.locked?' disabled':'') + '>' + PERM_LABEL[p] + '</label>';
      }).join('');
      return '<td><div class="perm">' + boxes + '</div></td>';
    }).join('');
    return '<tr><td class="mod">' + mod.ico + ' ' + esc(mod.label) + '<div class="small mut">' + esc(mod.group) + '</div></td>' + cells + '</tr>';
  }).join('');

  return `
  <div class="notice ok">ًں”گ <b>ط®طµظˆطµظٹط§طھ ط§ظ„ط¥ط¯ط§ط±ط© ط¹ظ„ظ‰ ط¨ظ‚ظٹط© ط£ظ‚ط³ط§ظ… ط§ظ„ط¬ظٹظ…:</b>
    ظƒظ„ ط¯ظˆط± (ظ…ط¯ظٹط± / ط£ظ…ظٹظ† طµظ†ط¯ظˆظ‚ / ظ…ط¯ط±ط¨ / ط§ط³طھظ‚ط¨ط§ظ„) ظٹظڈط³ظ…ط­ ظ„ظ‡ ط¨ظ…ط§ ظٹط±ظٹط¯ ظپظ‚ط· ظ…ظ† ظƒظ„ ظ‚ط³ظ….
    ط¯ظˆط± <b>ظ…ط¯ظٹط± ط§ظ„ظ†ط¸ط§ظ…</b> ظٹظ…طھظ„ظƒ ظƒظ„ ط§ظ„طµظ„ط§ط­ظٹط§طھ ظˆظ„ط§ ظٹظ…ظƒظ† طھط¹ط¯ظٹظ„ظ‡.</div>

  <div class="panel">
    <div class="panel-head"><h3>ًں‘¥ ط§ظ„ظ…ط³طھط®ط¯ظ…ظˆظ†</h3>
      <div class="toolbar"><span class="sp"></span>
      ${canEditUsers ? '<button class="btn btn-accent" id="btnAddUser">â‍• ط¥ط¶ط§ظپط© ظ…ط³طھط®ط¯ظ…</button>' : ''}</div></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>#</th><th>ط§ظ„ط§ط³ظ…</th><th>ط§ط³ظ… ط§ظ„ظ…ط³طھط®ط¯ظ…</th><th>ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط±</th><th>ط§ظ„ط¯ظˆط±</th><th>ط§ظ„ط­ط§ظ„ط©</th><th></th></tr></thead>
        <tbody>
        ${DB.users.map((u,i) => `<tr>
          <td class="num mut">${i+1}</td>
          <td><b>${esc(u.name)}</b></td>
          <td class="mono">${esc(u.username)}</td>
          <td class="mono mut">${esc(u.pass)}</td>
          <td>${roleTag(u.role)}</td>
          <td>${u.active ? '<span class="badge b-ok">ظپط¹ظ‘ط§ظ„</span>' : '<span class="badge b-bad">ظ…ظˆظ‚ظˆظپ</span>'}</td>
          <td><div class="row-actions">
            ${canEditUsers && u.id !== USER.id && u.role !== 'admin' ? '<button class="btn btn-sm" data-edit-user="' + u.id + '">âœڈï¸ڈ</button>' : ''}
            ${canEditUsers && u.id !== USER.id && u.role !== 'admin' ? '<button class="btn btn-sm btn-danger" data-del-user="' + u.id + '">ًں—‘</button>' : ''}
            ${u.id === USER.id ? '<span class="badge b-acc">ط­ط³ط§ط¨ظƒ ط§ظ„ط­ط§ظ„ظٹ</span>' : ''}
            ${u.role === 'admin' && u.id !== USER.id ? '<span class="badge b-mut">ظ…ط­ظپظˆط¸</span>' : ''}
          </div></td>
        </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>ًں§چ ط­ط³ط§ط¨ط§طھ ط§ظ„ط£ط¹ط¶ط§ط، (ط§ظ„ط¹ظ…ظ„ط§ط، â€” ط¯ط®ظˆظ„ ط§ظ„طھط·ط¨ظٹظ‚)</h3>
      <div class="toolbar"><span class="sp"></span>
      ${canEditUsers ? '<button class="btn btn-accent" id="btnAddMemberAcc">â‍• ط¥ط¶ط§ظپط© ط­ط³ط§ط¨ ط¹ط¶ظˆ</button>' : ''}
      <span class="mut small">طµظ„ط§ط­ظٹط© ط§ظ„ط¹ط¶ظˆ: ط¨ظٹط§ظ†ط§طھظ‡ ظˆط¥ط´ط¹ط§ط±ط§طھظ‡ ظپظ‚ط·</span></div></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>#</th><th>ط§ط³ظ… ط§ظ„ط¹ط¶ظˆ</th><th>ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ†</th><th>ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط±</th><th>ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط©</th><th>ط§ظ„ط­ط§ظ„ط©</th><th></th></tr></thead>
        <tbody>
        ${memberAccounts().length ? memberAccounts().map((a,i) => `
          <tr>
            <td class="num mut">${i+1}</td>
            <td><b>${esc(a.name || 'â€”')}</b></td>
            <td class="mono" dir="ltr">${esc(a.phone)}</td>
            <td class="mono mut">${esc(a.pass)}</td>
            <td class="mono">${esc(a.memberId || 'â€”')}</td>
            <td>${a.active ? '<span class="badge b-ok">ظپط¹ظ‘ط§ظ„</span>' : '<span class="badge b-bad">ظ…ظˆظ‚ظˆظپ</span>'}</td>
            <td><div class="row-actions">
              <button class="btn btn-sm" data-acc-view="${a.id}" title="ط¹ط±ط¶ ط¨ظٹط§ظ†ط§طھ ط§ظ„ط¹ط¶ظˆ ظˆط­طµطµظ‡">ًں‘پ</button>
              <button class="btn btn-sm" data-acc-edit="${a.id}">âœڈï¸ڈ</button>
              <button class="btn btn-sm btn-danger" data-acc-del="${a.id}">ًں—‘</button>
            </div></td>
          </tr>`).join('')
          : '<tr><td colspan="7" class="empty"><div class="e-ico">ًں§چ</div>ظ„ط§ طھظˆط¬ط¯ ط­ط³ط§ط¨ط§طھ ط£ط¹ط¶ط§ط، ط¨ط¹ط¯ â€” ط£ظ†ط´ط¦ ط­ط³ط§ط¨ظ‹ط§ ظ…ظ† ط²ط± آ«â‍• ط¥ط¶ط§ظپط© ط­ط³ط§ط¨ ط¹ط¶ظˆآ» ط£ظˆ ظ…ظ† ط²ط± آ«ط­ط³ط§ط¨ ط§ظ„ط¯ط®ظˆظ„آ» ط¯ط§ط®ظ„ ط¨ظٹط§ظ†ط§طھ ط£ظٹ ط¹ط¶ظˆ.</td></tr>'}
        </tbody>
      </table>
    </div>
    <div class="panel-body" style="border-top:1px solid var(--line)">
      <div class="small mut">ط§ظ„ط¹ط¶ظˆ ظٹط¯ط®ظ„ ط¨ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ† + ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط±طŒ ظˆظ„ط§ ظٹط±ظ‰ ط¥ظ„ط§ <b>ط¨ظٹط§ظ†ط§طھظ‡ ظˆط¥ط´ط¹ط§ط±ط§طھظ‡ ظˆظƒط§ط±طھظ‡</b> â€” ظ„ط§ ظٹط±ظ‰ ط£ظٹ ظ‚ط³ظ… ط¥ط¯ط§ط±ظٹ.
        ظ„ظ„طھط¹ط¯ظٹظ„: ط²ط± âœڈï¸ڈ آ· ظ„ط¹ط±ط¶ ط¨ظٹط§ظ†ط§طھظ‡ ظˆط­طµطµظ‡: ط²ط± ًں‘پ.</div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>ًں§­ ظ…طµظپظˆظپط© ط§ظ„طµظ„ط§ط­ظٹط§طھ</h3>
      <div class="toolbar"><span class="sp"></span>
        <span class="mut small">ط§ظ„طھط؛ظٹظٹط±ط§طھ طھظڈط­ظپط¸ طھظ„ظ‚ط§ط¦ظٹظ‹ط§</span>
        ${canEditUsers ? '<button class="btn btn-sm" id="btnResetPerms">â†؛ ط§ط³طھط¹ط§ط¯ط© ط§ظ„ط§ظپطھط±ط§ط¶ظٹ</button>' : ''}
      </div></div>
    <div class="tbl-wrap">
      <table class="matrix">
        <thead><tr><th style="text-align:right">ط§ظ„ظ‚ط³ظ… / ط§ظ„طµظ„ط§ط­ظٹط©</th>
          ${Object.keys(DB.roles).map(rid => '<th>' + esc(DB.roles[rid].label) + (DB.roles[rid].locked?' ًں”’':'') + '</th>').join('')}
        </tr></thead>
        <tbody>${matrix}</tbody>
      </table>
    </div>
    <div class="panel-body" style="border-top:1px solid var(--line)">
      <div class="small mut">ظ…ظ„ط§ط­ط¸ط©: ط¯ظˆط± ظ…ط¯ظٹط± ط§ظ„ظ†ط¸ط§ظ… (admin) ط¯ط§ط¦ظ…ط§ظ‹ ظٹظ…ظ„ظƒ ظƒظ„ ط§ظ„طµظ„ط§ط­ظٹط§طھ ظˆظ„ط§ ظٹظ…ظƒظ† طھط¹ط·ظٹظ„ظ‡.
        ط£ظٹ طھط؛ظٹظٹط± ظ‡ظ†ط§ ظٹظ†ط¹ظƒط³ ظپظˆط±ط§ظ‹ ط¹ظ„ظ‰ ظ‚ط§ط¦ظ…ط© ط§ظ„ظ…ط³طھط®ط¯ظ…ظٹظ† ط§ظ„ط£ظ‚ط³ط§ظ… ط§ظ„ظ…طھط§ط­ط© ظ„ظ‡ظ….</div>
    </div>
  </div>`;
};

AFTER.users = function(){
  const a = $('#btnAddUser'); if (a) a.addEventListener('click', () => openUserForm(null));
  const ba = $('#btnAddMemberAcc'); if (ba) ba.addEventListener('click', openMemberAccPicker);
  $$('[data-acc-view]').forEach(b => b.addEventListener('click', () => {
    const acc = memberAccounts().find(x => String(x.id) === String(b.dataset.accView));
    if (!acc) return;
    const m = findMemberForAccount(acc);
    if (!m){ toast('ظ„ط§ ظٹظˆط¬ط¯ ط³ط¬ظ„ ط¹ط¶ظˆ ظ…ط·ط§ط¨ظ‚ ظ„ظ‡ط°ط§ ط§ظ„ط­ط³ط§ط¨ (طھظ„ظٹظپظˆظ†/ط±ظ‚ظ… ط¹ط¶ظˆظٹط©)', 'err'); return; }
    viewMember(m.key);
  }));
  $$('[data-edit-user]').forEach(b => b.addEventListener('click', () => openUserForm(Number(b.dataset.editUser))));
  $$('[data-del-user]').forEach(b => b.addEventListener('click', () => {
    const id = Number(b.dataset.delUser);
    const u = DB.users.find(x => x.id === id);
    if (!u || !confirm('ط­ط°ظپ ط§ظ„ظ…ط³طھط®ط¯ظ… "' + u.name + '"طں')) return;
    DB.users = DB.users.filter(x => x.id !== id);
    saveDB(); render(); toast('طھظ… ط­ط°ظپ ط§ظ„ظ…ط³طھط®ط¯ظ…');
  }));

  $$('.matrix input[type=checkbox]').forEach(cb => cb.addEventListener('change', () => {
    const rid = cb.dataset.role, mod = cb.dataset.mod, code = codeOf(cb.dataset.perm);
    const rec = DB.roles[rid];
    if (!rec || rec.locked) return;
    let s = (rec.perms && rec.perms[mod]) || '';
    if (cb.checked){ if (s.indexOf(code) < 0) s += code; }
    else { s = s.split('').filter(c => c !== code).join(''); }
    if (!rec.perms) rec.perms = {};
    rec.perms[mod] = s;
    saveDB();
    cb.closest('.chk').classList.toggle('on', cb.checked);
    renderNav();
    toast('طھظ… طھط­ط¯ظٹط« طµظ„ط§ط­ظٹط§طھ ' + rec.label);
  }));

  const r = $('#btnResetPerms'); if (r) r.addEventListener('click', () => {
    if (!confirm('ط§ط³طھط¹ط§ط¯ط© ط§ظ„طµظ„ط§ط­ظٹط§طھ ط§ظ„ط§ظپطھط±ط§ط¶ظٹط©طں')) return;
    DB.roles = JSON.parse(JSON.stringify(DEFAULT_ROLES));
    saveDB(); render(); renderNav(); toast('طھظ…طھ ط§ظ„ط§ط³طھط¹ط§ط¯ط©');
  });

  $$('[data-acc-edit]').forEach(b => b.addEventListener('click', () => {
    const acc = memberAccounts().find(a => String(a.id) === String(b.dataset.accEdit));
    if (!acc) return;
    const body = `
      <form id="modalForm" class="form-grid">
        <label class="field"><span>ط§ط³ظ… ط§ظ„ط¹ط¶ظˆ</span><input name="name" value="${esc(acc.name||'')}"></label>
        <label class="field"><span>ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ†</span><input name="phone" dir="ltr" value="${esc(acc.phone)}"></label>
        <label class="field"><span>ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط±</span><input name="pass" dir="ltr" value="${esc(acc.pass)}"></label>
        <label class="field"><span>ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط©</span><input name="memberId" value="${esc(acc.memberId||'')}"></label>
        <label class="field full"><span class="chk" style="width:fit-content">
          <input type="checkbox" name="active" ${acc.active?'checked':''}> ط§ظ„ط­ط³ط§ط¨ ظپط¹ظ‘ط§ظ„</span></label>
      </form>`;
    openModal('طھط¹ط¯ظٹظ„ ط­ط³ط§ط¨ ط¹ط¶ظˆ', body,
      '<button class="btn" onclick="closeModal()">ط¥ظ„ط؛ط§ط،</button><button class="btn btn-accent" id="saveAccEdit">ًں’¾ ط­ظپط¸</button>');
    $('#saveAccEdit').addEventListener('click', () => {
      const f = $('#modalForm');
      if (f.pass.value.length < 4){ toast('ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط± 4 ط£ط±ظ‚ط§ظ… ط¹ظ„ظ‰ ط§ظ„ط£ظ‚ظ„', 'err'); return; }
      acc.name = f.name.value.trim();
      acc.phone = normPhone(f.phone.value);
      acc.pass = f.pass.value;
      acc.memberId = f.memberId.value.trim();
      acc.active = f.active.checked;
      saveDB(); closeModal(); render(); toast('طھظ… طھط­ط¯ظٹط« ط§ظ„ط­ط³ط§ط¨');
    });
  }));
  $$('[data-acc-del]').forEach(b => b.addEventListener('click', () => {
    const id = String(b.dataset.accDel);
    if (!confirm('ط­ط°ظپ ط­ط³ط§ط¨ ط§ظ„ط¹ط¶ظˆطں')) return;
    DB.accounts = memberAccounts().filter(a => String(a.id) !== id);
    saveDB(); render(); toast('طھظ… ط­ط°ظپ ط§ظ„ط­ط³ط§ط¨');
  }));
};

function openUserForm(id){
  const u = id ? DB.users.find(x => x.id === id) : null;
  const body = `
  <form id="modalForm" class="form-grid">
    <label class="field"><span>ط§ظ„ط§ط³ظ… *</span><input name="name" value="${u?esc(u.name):''}" required></label>
    <label class="field"><span>ط§ط³ظ… ط§ظ„ظ…ط³طھط®ط¯ظ… *</span><input name="username" dir="ltr" value="${u?esc(u.username):''}" required></label>
    <label class="field"><span>ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط± *</span><input name="pass" dir="ltr" value="${u?esc(u.pass):''}" required></label>
    <label class="field"><span>ط§ظ„ط¯ظˆط±</span>
      <select name="role">${Object.keys(DB.roles).map(r => '<option value="' + r + '"' + (u && u.role===r?' selected':'') + '>' + esc(DB.roles[r].label) + '</option>').join('')}</select></label>
    <label class="field full"><span class="chk" style="width:fit-content">
      <input type="checkbox" name="active" ${(!u||u.active)?'checked':''}> ط§ظ„ط­ط³ط§ط¨ ظپط¹ظ‘ط§ظ„</span></label>
    <div class="full notice">ط§ظ„طµظ„ط§ط­ظٹط© ط§ظ„ظ†ظ‡ط§ط¦ظٹط© طھظڈط­ط¯ظژظ‘ط¯ ظ…ظ† ظ…طµظپظˆظپط© ط§ظ„طµظ„ط§ط­ظٹط§طھ ط£ط¹ظ„ط§ظ‡ ط­ط³ط¨ ط§ظ„ط¯ظˆط± ط§ظ„ظ…ط®طھط§ط±.</div>
  </form>`;
  openModal(u ? 'طھط¹ط¯ظٹظ„ ظ…ط³طھط®ط¯ظ…' : 'ط¥ط¶ط§ظپط© ظ…ط³طھط®ط¯ظ…', body,
    '<button class="btn" onclick="closeModal()">ط¥ظ„ط؛ط§ط،</button><button class="btn btn-accent" id="saveUser">ًں’¾ ط­ظپط¸</button>');
  $('#saveUser').addEventListener('click', () => {
    const f = $('#modalForm');
    const name = f.name.value.trim(), username = f.username.value.trim(), pass = f.pass.value;
    if (!name || !username || !pass){ toast('ط£ظƒظ…ظ„ ط§ظ„ط­ظ‚ظˆظ„ ط§ظ„ظ…ط·ظ„ظˆط¨ط©', 'err'); return; }
    const dup = DB.users.find(x => x.username.toLowerCase() === username.toLowerCase() && (!u || x.id !== u.id));
    if (dup){ toast('ط§ط³ظ… ط§ظ„ظ…ط³طھط®ط¯ظ… ظ…ط³طھط®ط¯ظ… ط¨ط§ظ„ظپط¹ظ„', 'err'); return; }
    const rec = { name:name, username:username, pass:pass, role:f.role.value, active: f.active.checked };
    if (u) Object.assign(u, rec);
    else { rec.id = ++DB.seq.user || uid(); DB.users.push(rec); }
    saveDB(); closeModal(); render(); toast('طھظ… ط§ظ„ط­ظپط¸');
  });
}

/* =========================================================
   ط¨ط§ط±ظƒظˆط¯ QR ظ„ظپطھط­ ط§ظ„طھط·ط¨ظٹظ‚ ط¹ظ„ظ‰ ط§ظ„ظ…ظˆط¨ط§ظٹظ„
========================================================= */
const PUBLIC_APP_URL = 'https://ahmedkimo20262026-cpu.github.io/oxygen-gym-app/';

function appOpenUrl(){
  const custom = String((DB && DB.settings && DB.settings.appUrl) || '').trim();
  if (custom) return custom;
  const h = location.hostname;
  if (/\.github\.io$/i.test(h) || (location.protocol === 'https:' && h)){
    return location.origin + location.pathname.replace(/index\.html?$/i, '');
  }
  return PUBLIC_APP_URL;
}

/* طھظˆظ„ظٹط¯ ط¨ط§ط±ظƒظˆط¯ QR ظƒظ€ SVG â€” forImage=true ظ„ط¥طµط¯ط§ط± ط¨ط£ط¨ط¹ط§ط¯ ط«ط§ط¨طھط© ظ„ظ„طھط­ظ…ظٹظ„/ط§ظ„ط·ط¨ط§ط¹ط© */
function qrSvgMarkup(text, px, forImage){
  if (typeof qrcode !== 'function') return '';
  try{
    const qr = qrcode(0, 'M');
    qr.addData(String(text || ''));
    qr.make();
    if (forImage) return qr.createSvgTag({ cellSize: 16, margin: 2, scalable: false });
    let svg = qr.createSvgTag({ cellSize: 8, margin: 4, scalable: true });
    const size = Number(px) || 240;
    return svg.replace('<svg ', '<svg style="display:block;width:' + size + 'px;height:' + size + 'px;max-width:100%" ');
  }catch(e){ console.warn('qr', e); return ''; }
}
function qrBoxHtml(url, px){
  const svg = qrSvgMarkup(url, px, false);
  return svg ? '<div class="qr-box">' + svg + '</div>'
             : '<div class="notice warn">طھط¹ط°ظ‘ط± طھظˆظ„ظٹط¯ ط§ظ„ط¨ط§ط±ظƒظˆط¯ â€” طھط£ظƒط¯ ظ…ظ† طھط­ظ…ظٹظ„ ط§ظ„طµظپط­ط© ظƒط§ظ…ظ„ط©.</div>';
}

/* ظ†ط§ظپط°ط© ط¹ط±ط¶ ط§ظ„ط¨ط§ط±ظƒظˆط¯ (ظ…ظ† ط´ط§ط´ط© ط§ظ„ط¯ط®ظˆظ„ ط£ظˆ ط£ظٹ ظ…ظƒط§ظ†) */
function openAppQrModal(){
  const url = appOpenUrl();
  openModal('ًں“± ط¨ط§ط±ظƒظˆط¯ ظپطھط­ ط§ظ„طھط·ط¨ظٹظ‚ ط¹ظ„ظ‰ ط§ظ„ظ…ظˆط¨ط§ظٹظ„',
    '<div class="qr-modal">' +
      '<div class="notice">ًں“· ط§ظپطھط­ ظƒط§ظ…ظٹط±ط§ ط§ظ„ظ…ظˆط¨ط§ظٹظ„ ظˆظˆط¬ظ‘ظ‡ظ‡ط§ ظ†ط­ظˆ ط§ظ„ط¨ط§ط±ظƒظˆط¯ â€” ط³ظٹط¸ظ‡ط± ط±ط§ط¨ط· ط§ظ„طھط·ط¨ظٹظ‚طŒ ط§ط¶ط؛ط· ط¹ظ„ظٹظ‡ ظ„ظٹظپطھط­ ظ…ط¨ط§ط´ط±ط©.</div>' +
      qrBoxHtml(url, 250) +
      '<div class="qr-url" dir="ltr">' + esc(url) + '</div>' +
    '</div>',
    '<button class="btn" onclick="closeModal()">ط¥ط؛ظ„ط§ظ‚</button>' +
    '<button class="btn btn-accent" id="btnModalPrintQr">ًں–¨ï¸ڈ ط·ط¨ط§ط¹ط© ط§ظ„ط¨ط§ط±ظƒظˆط¯</button>');
  const p = $('#btnModalPrintQr');
  if (p) p.addEventListener('click', () => printAppQr(appOpenUrl()));
}

/* ظپطھط­ ظ†ط§ظپط°ط© ط·ط¨ط§ط¹ط© ط¨ظ…ظ„طµظ‚ ط¬ط§ظ‡ط² (ط§ط³ظ… ط§ظ„ط¬ظٹظ… + ط§ظ„ط¨ط§ط±ظƒظˆط¯ + طھط¹ظ„ظٹظ…ط§طھ ط§ظ„ظ…ط³ط­) */
function printAppQr(url){
  const svg = qrSvgMarkup(url, 0, true);
  if (!svg){ toast('طھط¹ط°ظ‘ط± طھظˆظ„ظٹط¯ ط§ظ„ط¨ط§ط±ظƒظˆط¯', 'err'); return; }
  const gym = (DB.settings && DB.settings.gymName) || 'ط§ظ„ط¬ظٹظ…';
  const w = window.open('', '_blank');
  if (!w){ toast('ط§ظ„ظ…طھطµظپط­ ظ…ظ†ط¹ ظپطھط­ ظ†ط§ظپط°ط© ط§ظ„ط·ط¨ط§ط¹ط© â€” ط§ط³طھط®ط¯ظ… ط²ط± طھط­ظ…ظٹظ„ PNG', 'warn'); return; }
  const doc =
    '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
    '<title>ط¨ط§ط±ظƒظˆط¯ ظپطھط­ ط§ظ„طھط·ط¨ظٹظ‚ - ' + esc(gym) + '</title><style>' +
    '*{box-sizing:border-box}body{margin:0;font-family:Tahoma,Arial,sans-serif;background:#fff;color:#111;' +
    'display:flex;align-items:center;justify-content:center;min-height:100vh;padding:28px}' +
    '.poster{width:640px;text-align:center;border:3px solid #111;border-radius:26px;padding:34px 30px 30px}' +
    '.poster h1{margin:0 0 6px;font-size:34px}.poster .sub{font-size:18px;color:#444;margin:0 0 18px}' +
    '.qr{display:flex;justify-content:center;margin:10px 0 12px}.qr svg{width:360px;height:360px;max-width:100%;height:auto}' +
    '.cta{font-size:27px;font-weight:800;margin:4px 0 8px}.hint{font-size:16px;color:#333;margin:0 0 14px}' +
    '.url{direction:ltr;font-family:Consolas,monospace;font-size:13px;color:#555;word-break:break-all;margin-top:10px}' +
    '@media print{body{min-height:auto;padding:0}}' +
    '</style></head><body><div class="poster">' +
    '<h1>' + esc(gym) + '</h1><p class="sub">ظ†ط¸ط§ظ… ط¥ط¯ط§ط±ط© ط§ظ„ط¬ظٹظ…</p>' +
    '<div class="qr">' + svg + '</div>' +
    '<div class="cta">ط§ظ…ط³ط­ ط§ظ„ظƒظˆط¯ ظ„ظپطھط­ ط§ظ„طھط·ط¨ظٹظ‚</div>' +
    '<p class="hint">ظˆط¬ظ‘ظ‡ ظƒط§ظ…ظٹط±ط§ ط§ظ„ظ…ظˆط¨ط§ظٹظ„ ظ†ط­ظˆ ط§ظ„ط¨ط§ط±ظƒظˆط¯ ط«ظ… ط§ط¶ط؛ط· ط¹ظ„ظ‰ ط§ظ„ط±ط§ط¨ط· ط§ظ„ط¸ط§ظ‡ط±</p>' +
    '<div class="url">' + esc(url) + '</div>' +
    '</div></body></html>';
  w.document.open();
  w.document.write(doc);
  w.document.close();
  setTimeout(() => { try{ w.focus(); w.print(); }catch(e){} }, 500);
}

/* طھط­ظ…ظٹظ„ ط§ظ„ط¨ط§ط±ظƒظˆط¯ ظƒطµظˆط±ط© PNG ط¹ط§ظ„ظٹط© ط§ظ„ط¬ظˆط¯ط© */
function downloadAppQrPng(url){
  const svg = qrSvgMarkup(url, 0, true);
  if (!svg){ toast('طھط¹ط°ظ‘ط± طھظˆظ„ظٹط¯ ط§ظ„ط¨ط§ط±ظƒظˆط¯', 'err'); return; }
  const svgUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  const img = new Image();
  img.onload = () => {
    try{
      const size = 1024;
      const c = document.createElement('canvas');
      c.width = size; c.height = size;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      URL.revokeObjectURL(svgUrl);
      c.toBlob(b => {
        if (!b){ toast('طھط¹ط°ظ‘ط± ط¥ظ†ط´ط§ط، ط§ظ„طµظˆط±ط©', 'err'); return; }
        const href = URL.createObjectURL(b);
        const a = document.createElement('a');
        a.href = href; a.download = 'gym-app-qr.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(href), 3000);
        toast('طھظ… طھط­ظ…ظٹظ„ طµظˆط±ط© ط§ظ„ط¨ط§ط±ظƒظˆط¯');
      }, 'image/png');
    }catch(e){ URL.revokeObjectURL(svgUrl); toast('طھط¹ط°ظ‘ط± ط¥ظ†ط´ط§ط، ط§ظ„طµظˆط±ط©', 'err'); }
  };
  img.onerror = () => { URL.revokeObjectURL(svgUrl); toast('طھط¹ط°ظ‘ط± ط¥ظ†ط´ط§ط، ط§ظ„طµظˆط±ط©', 'err'); };
  img.src = svgUrl;
}

function copyQrLink(text){
  const fallback = () => {
    try{
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      toast(ok ? 'طھظ… ظ†ط³ط® ط§ظ„ط±ط§ط¨ط·' : 'طھط¹ط°ظ‘ط± ظ†ط³ط® ط§ظ„ط±ط§ط¨ط·', ok ? 'ok' : 'err');
    }catch(e){ toast('طھط¹ط°ظ‘ط± ظ†ط³ط® ط§ظ„ط±ط§ط¨ط·', 'err'); }
  };
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(() => toast('طھظ… ظ†ط³ط® ط§ظ„ط±ط§ط¨ط·'), fallback);
  } else fallback();
}

/* =========================================================
   ط§ظ„ط¥ط¹ط¯ط§ط¯ط§طھ
========================================================= */
PAGES.settings = function(){
  const s0 = DB.settings;
  return `
  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>âڑ™ï¸ڈ ط¨ظٹط§ظ†ط§طھ ط§ظ„ط¬ظٹظ…</h3></div>
      <div class="panel-body">
        <form id="settingsForm" class="form-grid">
          <label class="field full"><span>ط§ط³ظ… ط§ظ„ط¬ظٹظ…</span><input name="gymName" value="${esc(s0.gymName)}"></label>
          <label class="field"><span>ط§ظ„طھظ„ظٹظپظˆظ†</span><input name="phone" value="${esc(s0.phone||'')}" dir="ltr"></label>
          <label class="field"><span>ط§ظ„ط¹ظ…ظ„ط©</span><input name="currency" value="${esc(s0.currency)}"></label>
          <label class="field full"><span>ط§ظ„ط¹ظ†ظˆط§ظ†</span><input name="address" value="${esc(s0.address||'')}" dir="rtl"></label>
          <label class="field"><span>ظ…ط¯ط© ط¨ط§ظ‚ط© ط§ظ„ط­طµطµ (ط´ظ‡ظˆط±)</span>
            <input type="number" name="sessionMonths" min="1" max="24" value="${s0.sessionMonths}"></label>
          <label class="field"><span>طھظ†ط¨ظٹظ‡ ظ‚ط¨ظ„ ط§ظ„ط§ظ†طھظ‡ط§ط، ط¨ظ€ (ظٹظˆظ…)</span>
            <input type="number" name="expirySoonDays" min="1" max="120" value="${s0.expirySoonDays}"></label>
          <label class="field"><span>ط±ظ‚ظ… ط§ظ„ظ…ظˆط³ظ…</span><input type="number" name="seasonYear" value="${s0.seasonYear}"></label>
          <label class="field full"><span>ظ‚ط§ظ„ط¨ ط±ط³ط§ظ„ط© ظˆط§طھط³ط§ط¨ (ظ…طھط؛ظٹط±ط§طھ: {name} {gym} {status} {end} {due} {currency})</span>
            <textarea name="whatsappTemplate" rows="3">${esc(s0.whatsappTemplate||'')}</textarea></label>
          <label class="field full"><span>طھط°ظٹظٹظ„ ط§ظ„ط¥ظٹطµط§ظ„</span><input name="receiptFooter" value="${esc(s0.receiptFooter||'')}"></label>
          <div class="full"><button type="button" class="btn btn-accent" id="saveSettings">ًں’¾ ط­ظپط¸ ط§ظ„ط¥ط¹ط¯ط§ط¯ط§طھ</button></div>
        </form>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>ًں’¾ ط§ظ„ظ†ط³ط® ط§ظ„ط§ط­طھظٹط§ط·ظٹ ظˆط§ظ„ط§ط³طھظٹط±ط§ط¯</h3></div>
      <div class="panel-body" style="display:flex;flex-direction:column;gap:12px">
        <div class="notice">ط§ظ„ط¨ظٹط§ظ†ط§طھ ظ…ط­ظپظˆط¸ط© ظ…ط­ظ„ظٹظ‹ط§ ط¹ظ„ظ‰ ظ‡ط°ط§ ط§ظ„ط¬ظ‡ط§ط². ط®ط° ظ†ط³ط®ط© ط§ط­طھظٹط§ط·ظٹط© ط¨ط§ظ†طھط¸ط§ظ…. ظٹظ…ظƒظ†ظƒ ط§ظ„ط§ط³طھظٹط±ط§ط¯ ظ…ظ† Excel/CSV ط£ظˆ ظ…ظ† ظ†ط³ط®ط© JSON.</div>
        <button class="btn btn-block btn-accent" id="btnInstallApp">ًں“² طھط«ط¨ظٹطھ ط§ظ„طھط·ط¨ظٹظ‚ ط¹ظ„ظ‰ ط§ظ„ط¬ظ‡ط§ط² (ظ‡ط§طھظپ / ظ„ط§ط¨طھظˆط¨)</button>
        <button class="btn btn-block" id="btnBackup">â¬‡ï¸ڈ طھطµط¯ظٹط± ظ†ط³ط®ط© ط§ط­طھظٹط§ط·ظٹط© ظƒط§ظ…ظ„ط© (JSON)</button>
        <label class="btn btn-block" style="cursor:pointer">â¬†ï¸ڈ ط§ط³طھظٹط±ط§ط¯ ظ†ط³ط®ط© ط§ط­طھظٹط§ط·ظٹط© JSON (ط§ط³طھط¨ط¯ط§ظ„)
          <input type="file" id="fileBackupReplace" accept=".json" hidden></label>
        <label class="btn btn-block" style="cursor:pointer">ًں”€ ط§ط³طھظٹط±ط§ط¯ ظ†ط³ط®ط© ط§ط­طھظٹط§ط·ظٹط© JSON (ط¯ظ…ط¬)
          <input type="file" id="fileBackupMerge" accept=".json" hidden></label>
        <hr style="border-color:var(--line)">
        <button class="btn btn-block" id="btnImportExcel">ًں“¥ ط§ط³طھظٹط±ط§ط¯ Excel / CSV (ط£ط¹ط¶ط§ط، / ظ…ط¹ط§ظ…ظ„ط§طھ / ظ…طµط±ظˆظپط§طھ)</button>
        <div class="small mut">ظٹط¯ط¹ظ… .xlsx ظˆ .csv. ط³ظٹظڈط·ظ„ط¨ ظ…ظ†ظƒ ط§ط®طھظٹط§ط± ظ†ظˆط¹ ط§ظ„ط¨ظٹط§ظ†ط§طھ ظˆط·ط±ظٹظ‚ط© ط§ظ„طھط·ط¨ظٹظ‚ (ط¯ظ…ط¬/ط§ط³طھط¨ط¯ط§ظ„) ظˆظ…ط¹ط§ظٹظ†ط© ظ‚ط¨ظ„ ط§ظ„ط­ظپط¸.</div>
        <hr style="border-color:var(--line)">
        <button class="btn btn-danger btn-block" id="btnReset">âڑ ï¸ڈ ط¥ط¹ط§ط¯ط© طھط¹ظٹظٹظ† ظƒظ„ ط§ظ„ط¨ظٹط§ظ†ط§طھ</button>
        <div class="stat-row">
          <div class="stat-box"><div class="s-lb">ط§ظ„ط£ط¹ط¶ط§ط، (ظ…ظ„ظپط§طھ)</div><div class="s-vl mono">${fmt((DB.members||[]).length)}</div></div>
          <div class="stat-box"><div class="s-lb">ط§ظ„ط§ط´طھط±ط§ظƒط§طھ</div><div class="s-vl mono">${fmt(DB.transactions.length)}</div></div>
          <div class="stat-box"><div class="s-lb">ط§ظ„ظ…طµط±ظˆظپط§طھ</div><div class="s-vl mono">${fmt(DB.expenses.length)}</div></div>
          <div class="stat-box"><div class="s-lb">ط§ظ„ط¨ط§ظ‚ط§طھ</div><div class="s-vl mono">${fmt((DB.plans||[]).length)}</div></div>
        </div>
      </div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>ًں“± ط¨ط§ط±ظƒظˆط¯ ظپطھط­ ط§ظ„طھط·ط¨ظٹظ‚ ط¹ظ„ظ‰ ط§ظ„ظ…ظˆط¨ط§ظٹظ„ (QR)</h3></div>
    <div class="panel-body qr-panel">
      <div class="qr-view" id="settingsQrBox">${qrBoxHtml(appOpenUrl(), 230)}</div>
      <div class="qr-side">
        <div class="notice">ًں“· ط§ظ…ط³ط­ ط§ظ„ط¨ط§ط±ظƒظˆط¯ ط¨ظƒط§ظ…ظٹط±ط§ ط§ظ„ظ…ظˆط¨ط§ظٹظ„ ظ„ظٹظپطھط­ ط§ظ„طھط·ط¨ظٹظ‚ ظ…ط¨ط§ط´ط±ط© â€” ط§ط·ط¨ط¹ظ‡ ظˆط¹ظ„ظ‘ظ‚ظ‡ ط¹ظ†ط¯ ط§ظ„ط§ط³طھظ‚ط¨ط§ظ„ ط£ظˆ ط¹ظ„ظ‰ ظƒط±ظˆطھ ط§ظ„ط£ط¹ط¶ط§ط،.</div>
        <label class="field"><span>ط±ط§ط¨ط· ط§ظ„طھط·ط¨ظٹظ‚ ط¯ط§ط®ظ„ ط§ظ„ط¨ط§ط±ظƒظˆط¯</span>
          <input id="settingsQrUrl" dir="ltr" value="${esc(appOpenUrl())}" placeholder="${PUBLIC_APP_URL}"></label>
        <div class="qr-actions">
          <button type="button" class="btn btn-accent" id="btnSettingsPrintQr">ًں–¨ï¸ڈ ط·ط¨ط§ط¹ط© ط§ظ„ط¨ط§ط±ظƒظˆط¯</button>
          <button type="button" class="btn" id="btnSettingsDownloadQr">â¬‡ï¸ڈ طھط­ظ…ظٹظ„ PNG</button>
          <button type="button" class="btn" id="btnSettingsCopyQr">ًں“‹ ظ†ط³ط® ط§ظ„ط±ط§ط¨ط·</button>
        </div>
        <div class="small mut">ظ„ظˆ ط§ظ„طھط·ط¨ظٹظ‚ ط´ط؛ط§ظ„ ظ…ط­ظ„ظٹظ‹ط§ ط¹ظ„ظ‰ ط§ظ„ظ„ط§ط¨طŒ ط§ظ„ط¨ط§ط±ظƒظˆط¯ ظٹط³طھط®ط¯ظ… ط±ط§ط¨ط· ط§ظ„ظ†ط³ط®ط© ط§ظ„ظ…ظ†ط´ظˆط±ط© طھظ„ظ‚ط§ط¦ظٹظ‹ط§. ط¹ط¯ظ‘ظ„ ط§ظ„ط±ط§ط¨ط· ظ„ظˆ ط¹ظ†ط¯ظƒ ط±ط§ط¨ط· ط¢ط®ط±.</div>
      </div>
    </div>
  </div>

  <div id="cloudPanelHost">${cloudPanelHtml()}</div>

  <div class="panel">
    <div class="panel-head"><h3>â„¹ï¸ڈ ط¹ظ† ط§ظ„ظ†ط¸ط§ظ…</h3></div>
    <div class="panel-body small mut" style="line-height:2">
      ظ†ط¸ط§ظ… ط¥ط¯ط§ط±ط© ط§ظ„ط¬ظٹظ… â€” ظ†ط³ط®ط© ظ…ط·ظˆظ‘ط±ط© آ· ظٹط´ظ…ظ„: ظ„ظˆط­ط© طھط­ظƒظ…طŒ ط£ط¹ط¶ط§ط،طŒ ط¨ط§ظ‚ط§طھطŒ ط§ط´طھط±ط§ظƒط§طھطŒ ط­ط¶ظˆط±طŒ ط¨ظˆط§ط¨ط§طھطŒ ظ…ط¯ط±ط¨ظٹظ†طŒ ظ…ط³طھط­ظ‚ط§طھطŒ ظ…ط¯ظپظˆط¹ط§طھطŒ ظ…طµط±ظˆظپط§طھطŒ طھظ‚ط§ط±ظٹط±طŒ ظ…ط³طھط®ط¯ظ…ظˆظ†طŒ ط³ط¬ظ„ طھط¯ظ‚ظٹظ‚طŒ ط¥ط¹ط¯ط§ط¯ط§طھ.<br>
      ظٹط¯ط¹ظ… ط§ظ„ظ†ط³ط® ط§ظ„ط§ط­طھظٹط§ط·ظٹ/ط§ظ„ط§ط³طھط¹ط§ط¯ط© (JSON) ظˆط§ط³طھظٹط±ط§ط¯ Excel/CSV.
    </div>
  </div>`;
};

AFTER.settings = function(){
  if (typeof wireCloudPanel === 'function') wireCloudPanel();

  const qrUrlField = $('#settingsQrUrl');
  const qrBoxHost = $('#settingsQrBox');
  const qrUrlNow = () => ((qrUrlField && qrUrlField.value.trim()) || appOpenUrl());
  if (qrUrlField) qrUrlField.addEventListener('change', () => {
    DB.settings.appUrl = qrUrlField.value.trim();
    saveDB();
    if (qrBoxHost) qrBoxHost.innerHTML = qrBoxHtml(qrUrlNow(), 230);
  });
  const bPrintQr = $('#btnSettingsPrintQr');
  if (bPrintQr) bPrintQr.addEventListener('click', () => printAppQr(qrUrlNow()));
  const bDownQr = $('#btnSettingsDownloadQr');
  if (bDownQr) bDownQr.addEventListener('click', () => downloadAppQrPng(qrUrlNow()));
  const bCopyQr = $('#btnSettingsCopyQr');
  if (bCopyQr) bCopyQr.addEventListener('click', () => copyQrLink(qrUrlNow()));

  $('#saveSettings').addEventListener('click', () => {
    const f = $('#settingsForm');
    DB.settings.gymName = f.gymName.value.trim() || 'ط§ظ„ط¬ظٹظ…';
    DB.settings.phone = f.phone.value.trim();
    DB.settings.currency = f.currency.value.trim() || 'ط¬.ظ…';
    DB.settings.address = f.address.value.trim();
    DB.settings.sessionMonths = Number(f.sessionMonths.value)||3;
    DB.settings.expirySoonDays = Number(f.expirySoonDays.value)||15;
    DB.settings.seasonYear = Number(f.seasonYear.value)||2026;
    DB.settings.whatsappTemplate = f.whatsappTemplate.value.trim();
    DB.settings.receiptFooter = f.receiptFooter.value.trim();
    saveDB();
    $('#gymName').textContent = DB.settings.gymName;
    renderNav(); toast('طھظ… ط­ظپط¸ ط§ظ„ط¥ط¹ط¯ط§ط¯ط§طھ');
  });

  $('#btnBackup').addEventListener('click', () => exportFullBackup());

  const ib = $('#btnInstallApp');
  if (ib) ib.addEventListener('click', async () => {
    if (installPrompt){
      installPrompt.prompt();
      try{ await installPrompt.userChoice; }catch(e){}
      installPrompt = null;
      return;
    }
    if (isIOS()){
      toast('ط¹ظ„ظ‰ ط¢ظٹظپظˆظ†: ط²ط± ط§ظ„ظ…ط´ط§ط±ظƒط© â†گ آ«ط¥ط¶ط§ظپط© ط¥ظ„ظ‰ ط§ظ„ط´ط§ط´ط© ط§ظ„ط±ط¦ظٹط³ظٹط©آ»', 'warn');
    } else if (location.protocol === 'file:'){
      toast('ط´ط؛ظ‘ظ„ ط§ظ„طھط·ط¨ظٹظ‚ ط¹ط¨ط± start-app.bat ظ„طھظپط¹ظٹظ„ ط§ظ„طھط«ط¨ظٹطھ', 'warn');
    } else {
      toast('ط§ط³طھط®ط¯ظ… ظ‚ط§ط¦ظ…ط© ط§ظ„ظ…طھطµظپط­ â†گ آ«طھط«ط¨ظٹطھ ط§ظ„طھط·ط¨ظٹظ‚آ» ط£ظˆ آ«ط¥ط¶ط§ظپط© ط¥ظ„ظ‰ ط§ظ„ط´ط§ط´ط© ط§ظ„ط±ط¦ظٹط³ظٹط©آ»', 'warn');
    }
  });

  const wireBackup = (id, mode) => {
    const el = $(id); if (!el) return;
    el.addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      try{
        if (mode === 'replace' && !confirm('ط§ط³طھط¨ط¯ط§ظ„ ظƒظ„ ط§ظ„ط¨ظٹط§ظ†ط§طھ ط§ظ„ط­ط§ظ„ظٹط© ط¨ط§ظ„ظ†ط³ط®ط© ط§ظ„ظ…ط³طھظˆط±ط¯ط©طں')) { e.target.value=''; return; }
        await importFullBackup(f, mode);
        $('#gymName').textContent = DB.settings.gymName;
        renderNav(); render(); toast('طھظ… ط§ط³طھظٹط±ط§ط¯ ط§ظ„ظ†ط³ط®ط© ط§ظ„ط§ط­طھظٹط§ط·ظٹط©');
      }catch(err){ console.error(err); toast(err.message || 'ظ…ظ„ظپ ط؛ظٹط± طµط§ظ„ط­', 'err'); }
      e.target.value = '';
    });
  };
  wireBackup('#fileBackupReplace','replace');
  wireBackup('#fileBackupMerge','merge');

  const imp = $('#btnImportExcel');
  if (imp) imp.addEventListener('click', openImportWizard);

  $('#btnReset').addEventListener('click', () => {
    if (!confirm('ط³ظٹطھظ… ط­ط°ظپ ظƒظ„ ط§ظ„ط¨ظٹط§ظ†ط§طھ ظˆط¥ط¹ط§ط¯ط© ط§ظ„ظ†ط¸ط§ظ… ظƒظ…ط§ ظƒط§ظ†. ظ…طھط£ظƒط¯طں')) return;
    if (!confirm('طھط£ظƒظٹط¯ ظ†ظ‡ط§ط¦ظٹطں ظ„ظ† ظٹظ…ظƒظ† ط§ظ„طھط±ط§ط¬ط¹.')) return;
    resetDB(); $('#gymName').textContent = DB.settings.gymName;
    PAGE = 'dashboard'; renderNav(); render(); toast('طھظ…طھ ط¥ط¹ط§ط¯ط© ط§ظ„طھط¹ظٹظٹظ†');
  });
};


function openMemberProfileModal(key){
  const m = key ? buildMembers().find(x=>x.key===key) : null;
  const p = key ? (memberProfile(key) || {}) : {};
  const name = (p.name || m?.name || '');
  const phone = (p.phone || m?.phone || '');
  openModal(key ? 'طھط¹ط¯ظٹظ„ ظ…ظ„ظپ ط§ظ„ط¹ط¶ظˆ' : 'ط¥ط¶ط§ظپط© ظ…ظ„ظپ ط¹ط¶ظˆ', `
    <form id="modalForm">
      <div class="form-grid">
        <label class="field"><span>ط§ظ„ط§ط³ظ… *</span><input id="mpName" value="${esc(name)}" required></label>
        <label class="field"><span>ط§ظ„ظ‡ط§طھظپ</span><input id="mpPhone" value="${esc(phone)}" dir="ltr"></label>
        <label class="field"><span>ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط©</span><input id="mpNo" value="${esc(p.memberNo||m?.memberNo||'')}"></label>
        <label class="field"><span>ط§ظ„ط±ظ‚ظ… ط§ظ„ظ‚ظˆظ…ظٹ</span><input id="mpNid" value="${esc(p.nationalId||'')}"></label>
        <label class="field"><span>ظ‡ط§طھظپ ط¨ط¯ظٹظ„</span><input id="mpAlt" value="${esc(p.altPhone||'')}"></label>
        <label class="field"><span>ط¬ظ‡ط© ط§ظ„ط·ظˆط§ط±ط¦</span><input id="mpEmg" value="${esc(p.emergencyContact||'')}"></label>
        <label class="field"><span>طھط§ط±ظٹط® ط§ظ„ظ…ظٹظ„ط§ط¯</span><input id="mpBirth" type="date" value="${esc((p.birthDate||'').slice(0,10))}"></label>
        <label class="field"><span>ط±ظ‚ظ… ط§ظ„ظƒط§ط±طھ / ط§ظ„ط¨طµظ…ط©</span><input id="mpCard" value="${esc(p.cardId||'')}"></label>
        <label class="field"><span>ط±طµظٹط¯ ط§ظ„ط­طµطµ (ظپط§ط±ط؛ = ط؛ظٹط± ظ…طھطھط¨ط¹)</span><input id="mpSessionBalance" type="number" min="0" step="1" value="${p.sessionBalance===undefined||p.sessionBalance===null||p.sessionBalance===''?'':esc(String(p.sessionBalance))}"></label>
        <label class="field full"><span>ظ…ظ„ط§ط­ط¸ط§طھ طµط­ظٹط©</span><textarea id="mpHealth" rows="2">${esc(p.healthNotes||'')}</textarea></label>
        <label class="field full"><span>ظ…ظ„ط§ط­ط¸ط§طھ</span><textarea id="mpNotes" rows="2">${esc(p.notes||'')}</textarea></label>
        <label class="field full"><span>طµظˆط±ط© (ط§ط®طھظٹط§ط±ظٹ)</span><input id="mpPhoto" type="file" accept="image/*">
          ${p.photo?'<div class="small mut" style="margin-top:6px">طھظˆط¬ط¯ طµظˆط±ط© ظ…ط­ظپظˆط¸ط© (ط§ط±ظپط¹ طµظˆط±ط© ط¬ط¯ظٹط¯ط© ظ„ظ„ط§ط³طھط¨ط¯ط§ظ„)</div>':''}
        </label>
      </div>
      <div class="form-actions" style="margin-top:14px;display:flex;gap:8px;justify-content:flex-start;">
        <button type="submit" class="btn btn-accent">ط­ظپط¸</button>
        <button type="button" class="btn btn-ghost" id="mpCancel">ط¥ظ„ط؛ط§ط،</button>
      </div>
    </form>`, '', async () => {
      const nm = $('#mpName').value.trim();
      if (!nm){ toast('ط§ظ„ط§ط³ظ… ظ…ط·ظ„ظˆط¨','err'); return; }
      const ph = $('#mpPhone').value.trim();
      const k = key || (normName(nm).toLowerCase() + '|' + normPhone(ph));
      let photo = p.photo || '';
      const file = $('#mpPhoto').files && $('#mpPhoto').files[0];
      if (file){
        photo = await new Promise((res,rej)=>{ const rd=new FileReader(); rd.onload=()=>res(String(rd.result||'')); rd.onerror=()=>rej(new Error('طھط¹ط°ط± ظ‚ط±ط§ط،ط© ط§ظ„طµظˆط±ط©')); rd.readAsDataURL(file); });
      }
      const rec = {
        id: p.id || nextSeq('member'),
        key: k,
        name: nm, phone: ph,
        memberNo: $('#mpNo').value.trim(),
        nationalId: $('#mpNid').value.trim(),
        altPhone: $('#mpAlt').value.trim(),
        emergencyContact: $('#mpEmg').value.trim(),
        birthDate: $('#mpBirth').value || '',
        cardId: $('#mpCard').value.trim(),
        healthNotes: $('#mpHealth').value.trim(),
        notes: $('#mpNotes').value.trim(),
        sessionBalance: ($('#mpSessionBalance').value === '' ? '' : Math.max(0, Math.round(Number($('#mpSessionBalance').value)||0))),
        photo,
        createdAt: p.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const existing = (DB.members||[]).find(x=>x.key===k);
      if (existing) { Object.assign(existing, rec); logAudit('edit','member',k,nm); }
      else { if(!Array.isArray(DB.members)) DB.members=[]; DB.members.push(rec); logAudit('add','member',k,nm); }
      saveDB(); closeModal(); render(); toast('طھظ… ط­ظپط¸ ظ…ظ„ظپ ط§ظ„ط¹ط¶ظˆ');
    });
  setTimeout(()=>{ const c=$('#mpCancel'); if(c) c.onclick=closeModal; },0);
}
function openImportWizard(){
  openModal('ط§ط³طھظٹط±ط§ط¯ Excel / CSV', `
    <form id="modalForm">
      <div class="form-grid">
        <label class="field full"><span>ط§ظ„ظ…ظ„ظپ (.xlsx ط£ظˆ .csv)</span><input type="file" id="impFile" accept=".xlsx,.xls,.csv" required></label>
        <label class="field"><span>ظ†ظˆط¹ ط§ظ„ط¨ظٹط§ظ†ط§طھ</span>
          <select id="impTarget">
            <option value="members">ط£ط¹ط¶ط§ط، (ظ…ظ„ظپط§طھ ط£ط¹ط¶ط§ط،)</option>
            <option value="transactions">ظ…ط¹ط§ظ…ظ„ط§طھ / ط§ط´طھط±ط§ظƒط§طھ (transactions)</option>
            <option value="expenses">ظ…طµط±ظˆظپط§طھ (expenses)</option>
          </select>
        </label>
        <label class="field"><span>ط·ط±ظٹظ‚ط© ط§ظ„طھط·ط¨ظٹظ‚</span>
          <select id="impMode">
            <option value="merge">ط¯ظ…ط¬ (ط¥ط¶ط§ظپط©/طھط­ط¯ظٹط«)</option>
            <option value="replace">ط§ط³طھط¨ط¯ط§ظ„ ط§ظ„ط¨ظٹط§ظ†ط§طھ ظ„ظ‡ط°ط§ ط§ظ„ظ†ظˆط¹</option>
          </select>
        </label>
      </div>
      <div class="notice" style="margin-top:10px">
        <b>ط§ظ„ط£ط¹ظ…ط¯ط© ط§ظ„ظ…ط¯ط¹ظˆظ…ط© ظ„ظ„ط£ط¹ط¶ط§ط،:</b> name/ط§ظ„ط§ط³ظ…طŒ phone/ط§ظ„طھظ„ظٹظپظˆظ†طŒ memberNo/ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط©طŒ nationalId/ط§ظ„ط±ظ‚ظ… ط§ظ„ظ‚ظˆظ…ظٹطŒ birthDate/طھط§ط±ظٹط® ط§ظ„ظ…ظٹظ„ط§ط¯طŒ cardId/ط±ظ‚ظ… ط§ظ„ظƒط§ط±طھطŒ altPhoneطŒ emergencyContactطŒ healthNotesطŒ notes.<br>
        <b>ظ„ظ„ظ…ط¹ط§ظ…ظ„ط§طھ:</b> name, phone, amount, cash, visa, instapay, vodafone, remaining, date, endDate, type, duration, memberId, sessions, discount, note.<br>
        <b>ظ„ظ„ظ…طµط±ظˆظپط§طھ:</b> desc/ط§ظ„ظˆطµظپ, amount/cash..., date, month, year, note.
      </div>
      <div id="impPreview" class="small mut" style="margin-top:10px"></div>
      <div class="form-actions" style="margin-top:14px;display:flex;gap:8px;justify-content:flex-start;">
        <button type="button" class="btn" id="impPreviewBtn">ظ…ط¹ط§ظٹظ†ط©</button>
        <button type="submit" class="btn btn-accent">طھظ†ظپظٹط° ط§ظ„ط§ط³طھظٹط±ط§ط¯</button>
        <button type="button" class="btn btn-ghost" id="impCancel">ط¥ظ„ط؛ط§ط،</button>
      </div>
    </form>`, '', async () => {
      await runImport(false);
    });
  setTimeout(()=>{
    const c=$('#impCancel'); if(c) c.onclick=closeModal;
    const p=$('#impPreviewBtn'); if(p) p.onclick=()=>runImport(true);
  },0);
}

async function readImportRows(file){
  const name = (file.name||'').toLowerCase();
  if (name.endsWith('.csv')){
    const text = await file.text();
    return parseCsvRows(text);
  }
  // xlsx
  const buf = await file.arrayBuffer();
  try { await ensureXlsx(); }
  catch(e){ throw new Error('ظ…ظƒطھط¨ط© Excel ط؛ظٹط± ظ…ط­ظ…ظ„ط©. طھط£ظƒط¯ ظ…ظ† ط§ظ„ط§طھطµط§ظ„ ط¨ط§ظ„ط¥ظ†طھط±ظ†طھ ط£ظˆ ط§ط³طھط®ط¯ظ… CSV.'); }
  const wb = XLSX.read(buf, {type:'array', cellDates:true});
  const ws = wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json(ws, {defval:''});
}

function parseCsvRows(text){
  // simple CSV parser
  const lines = String(text||'').replace(/\r\n/g,'\n').replace(/\r/g,'\n').split('\n').filter(l=>l.trim().length);
  if (!lines.length) return [];
  const parseLine = (line) => {
    const out=[]; let cur=''; let q=false;
    for (let i=0;i<line.length;i++){
      const ch=line[i];
      if (q){ if (ch==='"' && line[i+1]==='"'){ cur+='"'; i++; } else if (ch==='"'){ q=false; } else cur+=ch; }
      else { if (ch==='"') q=true; else if (ch===','){ out.push(cur); cur=''; } else cur+=ch; }
    }
    out.push(cur); return out;
  };
  const headers = parseLine(lines[0]).map(h=>h.trim());
  return lines.slice(1).map(line => {
    const cols = parseLine(line);
    const o={}; headers.forEach((h,i)=>{ o[h]=cols[i]??''; }); return o;
  });
}

function pick(row, keys){
  for (const k of keys){ if (row[k] !== undefined && row[k] !== '') return row[k]; }
  // case-insensitive / trimmed match
  const map = {};
  Object.keys(row).forEach(rk => { map[String(rk).trim().toLowerCase()] = row[rk]; });
  for (const k of keys){ const v = map[String(k).trim().toLowerCase()]; if (v !== undefined && v !== '') return v; }
  return '';
}
function toNum(v){ if (v===null||v===undefined||v==='') return 0; const n = Number(String(v).replace(/[^0-9.-]/g,'')); return isFinite(n)?n:0; }
function toDateStr(v){
  if (!v) return '';
  if (v instanceof Date && !isNaN(v)) return v.toISOString().slice(0,10);
  const s = String(v).trim();
  if (/^d{4}-d{2}-d{2}/.test(s)) return s.slice(0,10);
  const m = s.match(/^(d{1,2})[/-](d{1,2})[/-](d{4})$/);
  if (m) return m[3] + '-' + String(m[2]).padStart(2,'0') + '-' + String(m[1]).padStart(2,'0');
  const d = new Date(s); if (!isNaN(d)) return d.toISOString().slice(0,10);
  return '';
}

async function runImport(previewOnly){
  const fileEl = $('#impFile');
  const f = fileEl && fileEl.files && fileEl.files[0];
  if (!f){ toast('ط§ط®طھط± ظ…ظ„ظپظ‹ط§ ط£ظˆظ„ط§ظ‹','err'); return; }
  const target = $('#impTarget').value;
  const mode = $('#impMode').value;
  try{
    const rows = await readImportRows(f);
    if (!rows.length){ toast('ط§ظ„ظ…ظ„ظپ ظپط§ط±ط؛ ط£ظˆ ظ„ط§ ظٹظ…ظƒظ† ظ‚ط±ط§ط،طھظ‡','err'); return; }
    const normalized = rows.map(r => normalizeImportRow(r, target)).filter(Boolean);
    $('#impPreview').innerHTML = '<div class="notice">طھظ… ظ‚ط±ط§ط،ط© <b>'+rows.length+'</b> طµظپ â€” طµط§ظ„ط­ ظ„ظ„ط§ط³طھظٹط±ط§ط¯: <b>'+normalized.length+'</b> ('+esc(target)+')</div>'
      + '<div style="max-height:180px;overflow:auto;margin-top:8px"><table class="tbl"><thead><tr>'
      + Object.keys(normalized[0]||{}).slice(0,8).map(k=>'<th>'+esc(k)+'</th>').join('') + '</tr></thead><tbody>'
      + normalized.slice(0,5).map(r=>'<tr>'+Object.keys(normalized[0]||{}).slice(0,8).map(k=>'<td>'+esc(String(r[k]??''))+'</td>').join('')+'</tr>').join('')
      + '</tbody></table></div>';
    if (previewOnly) return;
    if (!confirm('ط³ظٹطھظ… ط§ط³طھظٹط±ط§ط¯ '+normalized.length+' ط³ط¬ظ„ ط¥ظ„ظ‰ '+target+' ('+(mode==='replace'?'ط§ط³طھط¨ط¯ط§ظ„':'ط¯ظ…ط¬')+'). ظ…طھط§ط¨ط¹ط©طں')) return;
    applyImport(normalized, target, mode);
    closeModal(); render(); toast('طھظ… ط§ظ„ط§ط³طھظٹط±ط§ط¯ ط¨ظ†ط¬ط§ط­ ('+normalized.length+')');
  }catch(err){ console.error(err); toast(err.message||'ظپط´ظ„ ط§ظ„ط§ط³طھظٹط±ط§ط¯','err'); }
}

function normalizeImportRow(r, target){
  if (target === 'members'){
    const name = String(pick(r,['name','ط§ظ„ط§ط³ظ…','ط§ط³ظ… ط§ظ„ط¹ط¶ظˆ','ط§ط³ظ…','memberName'])||'').trim();
    const phone = String(pick(r,['phone','ط§ظ„طھظ„ظٹظپظˆظ†','ط§ظ„ظ‡ط§طھظپ','ظ…ظˆط¨ط§ظٹظ„','mobile','ط±ظ‚ظ… ط§ظ„ظ‡ط§طھظپ'])||'').trim();
    if (!name && !phone) return null;
    const key = (normName(name).toLowerCase() + '|' + normPhone(phone));
    return {
      key: key !== '|' ? key : uidp('mem'),
      name, phone,
      memberNo: String(pick(r,['memberNo','ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط©','ظƒظˆط¯','code','id'])||'').trim(),
      nationalId: String(pick(r,['nationalId','ط§ظ„ط±ظ‚ظ… ط§ظ„ظ‚ظˆظ…ظٹ','ظ‚ظ… ظ‚ظˆظ…ظٹ'])||'').trim(),
      altPhone: String(pick(r,['altPhone','ظ‡ط§طھظپ ط¨ط¯ظٹظ„','طھظ„ظٹظپظˆظ† ط¨ط¯ظٹظ„'])||'').trim(),
      emergencyContact: String(pick(r,['emergencyContact','ط¬ظ‡ط© ط·ظˆط§ط±ط¦','ط·ظˆط§ط±ط¦'])||'').trim(),
      healthNotes: String(pick(r,['healthNotes','ظ…ظ„ط§ط­ط¸ط§طھ طµط­ظٹط©','طµط­ط©'])||'').trim(),
      birthDate: toDateStr(pick(r,['birthDate','طھط§ط±ظٹط® ط§ظ„ظ…ظٹظ„ط§ط¯','ظ…ظٹظ„ط§ط¯'])),
      cardId: String(pick(r,['cardId','ط±ظ‚ظ… ط§ظ„ظƒط§ط±طھ','ظƒط§ط±طھ','fingerprint'])||'').trim(),
      notes: String(pick(r,['notes','ظ…ظ„ط§ط­ط¸ط§طھ','note'])||'').trim(),
      statusManual: String(pick(r,['statusManual','ط­ط§ظ„ط© ظٹط¯ظˆظٹط©'])||'').trim(),
      updatedAt: new Date().toISOString()
    };
  }
  if (target === 'transactions'){
    const name = String(pick(r,['name','ط§ظ„ط§ط³ظ…','ط§ط³ظ… ط§ظ„ط¹ط¶ظˆ','member','memberName'])||'').trim();
    if (!name) return null;
    return {
      id: pick(r,['id','ID']) || undefined,
      memberId: String(pick(r,['memberId','memberNo','ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط©','ظƒظˆط¯'])||'').trim(),
      name,
      phone: String(pick(r,['phone','ط§ظ„طھظ„ظٹظپظˆظ†','ط§ظ„ظ‡ط§طھظپ','mobile'])||'').trim(),
      type: String(pick(r,['type','ط§ظ„ظ†ظˆط¹','ظ†ظˆط¹ ط§ظ„ط§ط´طھط±ط§ظƒ'])||'').trim(),
      duration: String(pick(r,['duration','ط§ظ„ظ…ط¯ط©','ط§ظ„ط¨ط§ظ‚ط©'])||'').trim(),
      sessions: toNum(pick(r,['sessions','ط§ظ„ط­طµطµ','ط¹ط¯ط¯ ط§ظ„ط­طµطµ'])),
      amount: toNum(pick(r,['amount','ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ','ط§ظ„ط³ط¹ط±','total'])),
      cash: toNum(pick(r,['cash','ظƒط§ط´','ظ†ظ‚ط¯ظٹ'])),
      visa: toNum(pick(r,['visa','ظپظٹط²ط§'])),
      instapay: toNum(pick(r,['instapay','ط§ظ†ط³طھط§','ط§ظ†ط³طھط§ط¨ط§ظٹ'])),
      vodafone: toNum(pick(r,['vodafone','ظپظˆط¯ط§ظپظˆظ†','ظ…ط­ظپط¸ط©'])),
      remaining: toNum(pick(r,['remaining','ط§ظ„ظ…طھط¨ظ‚ظٹ','ط¨ط§ظ‚ظٹ','due'])),
      discount: String(pick(r,['discount','ط®طµظ…'])||'').trim(),
      date: toDateStr(pick(r,['date','ط§ظ„طھط§ط±ظٹط®','طھط§ط±ظٹط® ط§ظ„ط¨ط¯ط،','startDate'])),
      endDate: toDateStr(pick(r,['endDate','طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط،','ط§ظ†طھظ‡ط§ط،'])),
      note: String(pick(r,['note','ظ…ظ„ط§ط­ط¸ط§طھ','notes'])||'').trim()
    };
  }
  if (target === 'expenses'){
    const desc = String(pick(r,['desc','description','ط§ظ„ظˆطµظپ','ط¨ظٹط§ظ†','ط§ظ„ظ…طµط±ظˆظپ'])||'').trim();
    if (!desc) return null;
    const date = toDateStr(pick(r,['date','ط§ظ„طھط§ط±ظٹط®']));
    return {
      id: pick(r,['id','ID']) || undefined,
      desc,
      cash: toNum(pick(r,['cash','ظƒط§ط´','amount','ط§ظ„ظ…ط¨ظ„ط؛','ظ‚ظٹظ…ط©'])),
      visa: toNum(pick(r,['visa','ظپظٹط²ط§'])),
      instapay: toNum(pick(r,['instapay','ط§ظ†ط³طھط§'])),
      vodafone: toNum(pick(r,['vodafone','ظپظˆط¯ط§ظپظˆظ†'])),
      date,
      month: date ? Number(date.slice(5,7)) : toNum(pick(r,['month','ط§ظ„ط´ظ‡ط±'])),
      year: date ? Number(date.slice(0,4)) : toNum(pick(r,['year','ط§ظ„ط³ظ†ط©'])),
      note: String(pick(r,['note','ظ…ظ„ط§ط­ط¸ط§طھ'])||'').trim()
    };
  }
  return null;
}

function applyImport(rows, target, mode){
  if (target === 'members'){
    if (!Array.isArray(DB.members)) DB.members = [];
    if (mode === 'replace') DB.members = [];
    const byKey = new Map(DB.members.map(m => [m.key, m]));
    rows.forEach(r => {
      const ex = byKey.get(r.key);
      if (ex) Object.assign(ex, r);
      else { r.id = r.id || nextSeq('member'); r.createdAt = new Date().toISOString(); DB.members.push(r); byKey.set(r.key, r); }
    });
    logAudit('import','members','', (mode==='replace'?'ط§ط³طھط¨ط¯ط§ظ„':'ط¯ظ…ط¬') + ' ' + rows.length + ' ط³ط¬ظ„');
  } else if (target === 'transactions'){
    if (mode === 'replace') DB.transactions = [];
    rows.forEach(r => { if (!r.id) r.id = nextSeq('tx'); DB.transactions.push(r); });
    logAudit('import','transactions','', (mode==='replace'?'ط§ط³طھط¨ط¯ط§ظ„':'ط¯ظ…ط¬') + ' ' + rows.length + ' ط³ط¬ظ„');
  } else if (target === 'expenses'){
    if (mode === 'replace') DB.expenses = [];
    rows.forEach(r => { if (!r.id) r.id = nextSeq('ex'); DB.expenses.push(r); });
    logAudit('import','expenses','', (mode==='replace'?'ط§ط³طھط¨ط¯ط§ظ„':'ط¯ظ…ط¬') + ' ' + rows.length + ' ط³ط¬ظ„');
  }
  bumpDataRev(); saveDB();
}
PAGES.notifications = function(){
  const members = buildMembers();
  const soon = members.filter(m => m.status === 'soon')
    .sort((a,b) => (a.endDate||'').localeCompare(b.endDate||''));
  const expired = members.filter(m => m.status === 'expired');
  const today = todayISO().substring(5); // "MM-DD"
  const birthdays = members.filter(m => m.birthDate && m.birthDate.substring(5) === today);
  const list = allNotifs().slice().sort((a,b) => String(b.at).localeCompare(String(a.at)));

  const targetOpts = ['<option value="all">ًں“¢ ظƒظ„ ط§ظ„ط£ط¹ط¶ط§ط،</option>'].concat(
    members.filter(m => m.phone).slice(0, 400).map(m =>
      '<option value="' + esc(m.phone) + '">' + esc(m.name) + ' â€” ' + esc(m.phone) + '</option>')).join('');

  return `
  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>ًں“¤ ط¥ط±ط³ط§ظ„ طھظ†ط¨ظٹظ‡</h3></div>
      <div class="panel-body">
        <form id="notifForm" class="form-grid">
          <label class="field full"><span>ط§ظ„ظ…ط³طھظ„ظ…</span>
            <select name="to">${targetOpts}</select></label>
          <label class="field full"><span>ط¹ظ†ظˆط§ظ† ط§ظ„طھظ†ط¨ظٹظ‡ *</span>
            <input name="title" placeholder="ظ…ط«ط§ظ„: ط§ط´طھط±ط§ظƒظƒ ظ‚ط§ط±ط¨ ط¹ظ„ظ‰ ط§ظ„ط§ظ†طھظ‡ط§ط،" required></label>
          <label class="field full"><span>ظ†طµ ط§ظ„طھظ†ط¨ظٹظ‡ *</span>
            <textarea name="body" rows="4" placeholder="ط§ظƒطھط¨ ط±ط³ط§ظ„ط© ط§ظ„طھظ†ط¨ظٹظ‡ ظ‡ظ†ط§..." required></textarea></label>
          <div class="full" style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-accent" id="btnSendInternal">ًں’¾ ط­ظپط¸ ط¯ط§ط®ظ„ ط§ظ„طھط·ط¨ظٹظ‚</button>
            <button type="button" class="btn btn-wa" id="btnSendWa">ًں’¬ ظˆط§طھط³ط§ط¨</button>
            <button type="button" class="btn" id="btnSendMail">ًں“§ ط¥ظٹظ…ظٹظ„</button>
            <button type="button" class="btn" id="btnSendSms">âœ‰ï¸ڈ ط±ط³ط§ظ„ط© ظ†طµظٹط©</button>
          </div>
          <div class="full small mut">ط²ط± آ«ط­ظپط¸ ط¯ط§ط®ظ„ ط§ظ„طھط·ط¨ظٹظ‚آ» ظٹط¶ط¹ ط§ظ„طھظ†ط¨ظٹظ‡ ظپظٹ ط¥ط´ط¹ط§ط±ط§طھ ط§ظ„ط¹ط¶ظˆ ظپظˆط±ظ‹ط§.
            ط£ط²ط±ط§ط± ظˆط§طھط³ط§ط¨/ط¥ظٹظ…ظٹظ„/ط±ط³ط§ظ„ط© طھظپطھط­ ط±ط³ط§ظ„ط© ط¬ط§ظ‡ط²ط© ظ„ظ„ط¥ط±ط³ط§ظ„ ظ„طھظپط§ط¯ظٹ ط£ظٹ ط±ط³ظˆظ… ط®ط¯ظ…ط©.</div>
        </form>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>ًںژ‚ ط£ط¹ظٹط§ط¯ ظ…ظٹظ„ط§ط¯ ط§ظ„ظٹظˆظ… (${fmt(birthdays.length)})</h3></div>
      <div class="panel-body" style="padding:0;max-height:200px;overflow:auto">
        ${birthdays.length ? birthdays.map(m => `
          <div class="list-row">
            <div class="avatar" style="width:34px;height:34px;background:#ec4899;font-size:14px">ًںژ‚</div>
            <div class="lr-main">
              <div class="lr-title">${esc(m.name)}</div>
              <div class="lr-sub">${esc(m.phone||'ط¨ط¯ظˆظ† طھظ„ظٹظپظˆظ†')} آ· ظƒظ„ ط³ظ†ط© ظˆط£ظ†طھ ط·ظٹط¨! ًںژ‰</div>
            </div>
            <a class="btn btn-sm btn-wa" target="_blank" rel="noopener" href="${waLink(m.phone,
              'ظƒظ„ ط³ظ†ط© ظˆط£ظ†طھ ط·ظٹط¨ ظٹط§ ' + m.name + '! ًںژ‰ ط¨ظ…ظ†ط§ط³ط¨ط© ط¹ظٹط¯ ظ…ظٹظ„ط§ط¯ظƒطŒ ط¥ط¯ط§ط±ط© ' + DB.settings.gymName + ' ط¨طھظ‡ظ†ظٹظƒ ظˆظ†طھظ…ظ†ظ‰ ظ„ظƒ ظٹظˆظ… ط³ط¹ظٹط¯ ظˆطھظ…ط±ظٹظ† ظ‚ظˆظٹ! ًں’ھ') || '#'}">ًں’¬ طھظ‡ظ†ط¦ط©</a>
          </div>`).join('')
          : '<div class="empty" style="padding:20px"><div class="e-ico">ًںژˆ</div>ظ„ط§ طھظˆط¬ط¯ ط£ط¹ظٹط§ط¯ ظ…ظٹظ„ط§ط¯ ط§ظ„ظٹظˆظ…</div>'}
      </div>
      <div class="panel-head" style="border-top:1px solid var(--border)"><h3>âڈ³ طھظ†ط¨ظٹظ‡ط§طھ طھط¬ط¯ظٹط¯ ط¬ط§ظ‡ط²ط©</h3></div>
      <div class="panel-body" style="padding:0;max-height:220px;overflow:auto">
        ${soon.length ? soon.map(m => `
          <div class="list-row">
            <div class="avatar" style="width:34px;height:34px;font-size:14px">${esc((m.name||'?').charAt(0))}</div>
            <div class="lr-main">
              <div class="lr-title">${esc(m.name)}</div>
              <div class="lr-sub">${esc(m.phone||'ط¨ط¯ظˆظ† طھظ„ظٹظپظˆظ†')} آ· ظٹظ†طھظ‡ظٹ ${fmtDate(m.endDate)}</div>
            </div>
            <span class="badge b-warn">${daysBetween(todayISO(), m.endDate)} ظٹظˆظ…</span>
            <button class="btn btn-sm" data-notify-member="${esc(m.key)}" title="ط¥ط±ط³ط§ظ„ ط¥ط´ط¹ط§ط± ط¯ط§ط®ظ„ ط§ظ„طھط·ط¨ظٹظ‚">ًں“£</button>
            <a class="btn btn-sm btn-wa" target="_blank" rel="noopener" href="${waLink(m.phone,
              'ط¹ط²ظٹط²ظ†ط§ ' + m.name + 'طŒ ط§ط´طھط±ط§ظƒظƒ ظپظٹ ' + DB.settings.gymName + ' ظٹظ†طھظ‡ظٹ ط¨طھط§ط±ظٹط® ' + fmtDate(m.endDate) + ' â€” ظ†ط±ط¬ظˆ ط§ظ„طھط¬ط¯ظٹط¯.') || '#'}">ًں’¬</a>
          </div>`).join('')
          : '<div class="empty"><div class="e-ico">ًںژ‰</div>ظ„ط§ طھظˆط¬ط¯ ط§ط´طھط±ط§ظƒط§طھ ظ‚ط§ط±ط¨ط© ط¹ظ„ظ‰ ط§ظ„ط§ظ†طھظ‡ط§ط،</div>'}
      </div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>ًں—‚ ط³ط¬ظ„ ط§ظ„ط¥ط´ط¹ط§ط±ط§طھ <span class="mut small">(${fmt(list.length)})</span></h3></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>ط§ظ„طھط§ط±ظٹط®</th><th>ط§ظ„ظ…ط³طھظ„ظ…</th><th>ط§ظ„ط¹ظ†ظˆط§ظ†</th><th>ط§ظ„ظ†طµ</th><th>ط¥ط¬ط±ط§ط،ط§طھ</th></tr></thead>
        <tbody>
        ${list.length ? list.map(n => {
          const mem = n.to === 'all' ? null : buildMembers().find(m => canonPhone(m.phone) === canonPhone(n.to));
          const target = n.to === 'all' ? 'ًں“¢ ظƒظ„ ط§ظ„ط£ط¹ط¶ط§ط،' : esc((mem ? mem.name : '') + ' آ· ' + n.to);
          const seen = n.to === 'all' ? allMembersSeen(n) : 0;
          return `<tr>
            <td class="nowrap small">${new Date(n.at).toLocaleString('en-GB')}</td>
            <td class="nowrap">${target}${n.to !== 'all' ? '<div class="small mut">' + fmt(seen) + ' ظ…ط´ط§ظ‡ط¯ط©</div>' : ''}</td>
            <td><b>${esc(n.title)}</b></td>
            <td class="small">${esc(n.body)}</td>
            <td><div class="row-actions">
              ${n.to !== 'all' ? `
                <a class="btn btn-sm btn-wa" target="_blank" rel="noopener" href="${waLink(n.to, n.title + '\n' + n.body) || '#'}">ًں’¬</a>
                <a class="btn btn-sm" href="${mailLink((mem && mem.email) || '', n.title, n.body)}">ًں“§</a>
                <a class="btn btn-sm" href="${smsLink(n.to, n.title + '\n' + n.body) || '#'}">âœ‰ï¸ڈ</a>` :
                '<span class="badge b-mut">ظ„ظƒظ„ ط§ظ„ط£ط¹ط¶ط§ط،</span>'}
              <button class="btn btn-sm btn-danger" data-del-notif="${n.id}">ًں—‘</button>
            </div></td>
          </tr>`;
        }).join('') : noRow(5)}
        </tbody>
      </table>
    </div>
  </div>`;
};
function allMembersSeen(n){
  if (!n.seenBy) return 0;
  return n.seenBy.length;
}

AFTER.notifications = function(){
  const get = () => {
    const f = $('#notifForm');
    return { to: f.to.value, title: f.title.value.trim(), body: f.body.value.trim() };
  };
  const need = d => { if (!d.title || !d.body){ toast('ط§ظƒطھط¨ ط§ظ„ط¹ظ†ظˆط§ظ† ظˆط§ظ„ظ†طµ', 'err'); return false; } return true; };

  const si = $('#btnSendInternal'); if (si) si.addEventListener('click', () => {
    const d = get(); if (!need(d)) return;
    pushNotification(d.title, d.body, d.to);
    render(); toast('طھظ… ط­ظپط¸ ط§ظ„طھظ†ط¨ظٹظ‡ ط¯ط§ط®ظ„ ط§ظ„طھط·ط¨ظٹظ‚');
  });
  const sw = $('#btnSendWa'); if (sw) sw.addEventListener('click', () => {
    const d = get(); if (!need(d)) return;
    pushNotification(d.title, d.body, d.to);
    const link = d.to === 'all' ? null : waLink(d.to, d.title + '\n' + d.body);
    if (link) window.open(link, '_blank', 'noopener');
    else toast('طھظ… ط§ظ„ط­ظپط¸ â€” ط§ط®طھط± ط¹ط¶ظˆظ‹ط§ ظ…ط­ط¯ط¯ظ‹ط§ ظ„ط¥ط±ط³ط§ظ„ ظˆط§طھط³ط§ط¨', 'warn');
    render();
  });
  const sm = $('#btnSendMail'); if (sm) sm.addEventListener('click', () => {
    const d = get(); if (!need(d)) return;
    pushNotification(d.title, d.body, d.to);
    if (d.to !== 'all'){
      const mem = buildMembers().find(m => canonPhone(m.phone) === canonPhone(d.to));
      window.open(mailLink((mem && mem.email) || '', d.title, d.body), '_blank');
    }
    render(); toast('طھظ… ط§ظ„ط­ظپط¸');
  });
  const ss = $('#btnSendSms'); if (ss) ss.addEventListener('click', () => {
    const d = get(); if (!need(d)) return;
    pushNotification(d.title, d.body, d.to);
    const link = d.to === 'all' ? null : smsLink(d.to, d.title + '\n' + d.body);
    if (link) window.open(link, '_blank');
    else toast('طھظ… ط§ظ„ط­ظپط¸ â€” ط§ط®طھط± ط¹ط¶ظˆظ‹ط§ ظ…ط­ط¯ط¯ظ‹ط§ ظ„ط¥ط±ط³ط§ظ„ ط±ط³ط§ظ„ط©', 'warn');
    render();
  });

  $$('[data-del-notif]').forEach(b => b.addEventListener('click', () => {
    DB.notifications = allNotifs().filter(n => String(n.id) !== String(b.dataset.delNotif));
    saveDB(); render(); toast('طھظ… ط­ط°ظپ ط§ظ„ط¥ط´ط¹ط§ط±');
  }));
  wireNotifyButtons();
};

/* ---------------------------------------------------------
   ط§ظ„ط¥ط±ط³ط§ظ„ ط§ظ„ط³ط±ظٹط¹ ظ„ط¹ط¶ظˆ (ط²ط± ًں“£ ظپظٹ طµظپظˆظپ ط§ظ„ط£ط¹ط¶ط§ط،)
--------------------------------------------------------- */
function wireNotifyButtons(root){
  $$('[data-notify-member]', root).forEach(b => {
    if (b.dataset.wired) return;
    b.dataset.wired = '1';
    b.addEventListener('click', () => openNotifyModal(b.dataset.notifyMember));
  });
}
/* ظ‚ظˆط§ظ„ط¨ ط±ط³ط§ط¦ظ„ ط¬ط§ظ‡ط²ط© â€” ط§ظ„ظ†طµ ظٹظڈط¨ظ†ظ‰ ط­ط³ط¨ ط¨ظٹط§ظ†ط§طھ ط§ظ„ط¹ط¶ظˆ ظˆظ‚طھ ط§ظ„ظپطھط­ */
function notifTemplates(m){
  const gym = DB.settings.gymName;
  const end = m.endDate ? fmtDate(m.endDate) : 'â€”';
  const phone = DB.settings.phone || '';
  const due = m.due > 0 ? fmt(m.due) + ' ' + DB.settings.currency : null;
  const soon = m.endDate ? daysBetween(todayISO(), m.endDate) : null;
  return [
    { label:'âڈ³ طھط¬ط¯ظٹط¯ ط§ط´طھط±ط§ظƒ',
      title:'طھط¬ط¯ظٹط¯ ط§ط´طھط±ط§ظƒظƒ ظپظٹ ' + gym,
      body:'ط¹ط²ظٹط²ظ†ط§ ' + m.name + 'طŒ ظ†ط°ظƒط±ظƒ ط¨ط£ظ† ط§ط´طھط±ط§ظƒظƒ ظپظٹ ' + gym + ' ظٹظ†طھظ‡ظٹ ط¨طھط§ط±ظٹط® ' + end +
           (soon != null && soon >= 0 ? ' (ظ…طھط¨ظ‚ظ‰ ' + soon + ' ظٹظˆظ…).' : '.') +
           ' ظ†ط±ط¬ظˆ ط§ظ„طھط¬ط¯ظٹط¯ ظ„ظ„ط­ظپط§ط¸ ط¹ظ„ظ‰ ط§ط³طھظ…ط±ط§ط± طھط¯ط±ظٹط¨ظƒ. ظ„ظ„ط§ط³طھظپط³ط§ط±: ' + phone },
    { label:'ًں’° طھط°ظƒظٹط± ط¨ظ…ط¨ظ„ط؛ ظ…طھط¨ظ‚ظٹ',
      title:'ظ…ط¨ظ„ط؛ ظ…طھط¨ظ‚ظٹ ط¹ظ„ظ‰ ط­ط³ط§ط¨ظƒ',
      body:'ط¹ط²ظٹط²ظ†ط§ ' + m.name + 'طŒ ظٹظˆط¬ط¯ ظ…ط¨ظ„ط؛ ظ…طھط¨ظ‚ظٹ ط¨ظ‚ظٹظ…ط© ' + (due || 'â€”') +
           ' ط¹ظ„ظ‰ ط­ط³ط§ط¨ظƒ ظپظٹ ' + gym + '. ظ†ط±ط¬ظˆ ظ…ط±ط§ط¬ط¹ط© ط§ظ„ط§ط³طھظ‚ط¨ط§ظ„ ظ„طھط³ظˆظٹط© ط§ظ„ظ…ط¨ظ„ط؛. ظ„ظ„ط§ط³طھظپط³ط§ط±: ' + phone },
    { label:'ًںژ‰ طھط±ط­ظٹط¨ ط¨ط¹ظ…ظٹظ„ ط¬ط¯ظٹط¯',
      title:'ط£ظ‡ظ„ظ‹ط§ ط¨ظƒ ظپظٹ ' + gym,
      body:'ظ…ط±ط­ط¨ظ‹ط§ ' + m.name + '! ظٹط³ط¹ط¯ظ†ط§ ط§ظ†ط¶ظ…ط§ظ…ظƒ ط¥ظ„ظ‰ ' + gym + '. ظ†طھظ…ظ†ظ‰ ظ„ظƒ طھط¯ط±ظٹط¨ظ‹ط§ ظ…ظ…طھط¹ظ‹ط§طŒ ظˆظ„ط§ طھطھط±ط¯ط¯ ظپظٹ ط§ظ„طھظˆط§طµظ„ ظ…ط¹ظ†ط§ ظ„ط£ظٹ ط§ط³طھظپط³ط§ط±: ' + phone },
    { label:'âœ… طھط£ظƒظٹط¯ طھط¬ط¯ظٹط¯ ط§ظ„ط§ط´طھط±ط§ظƒ',
      title:'طھظ… طھط¬ط¯ظٹط¯ ط§ط´طھط±ط§ظƒظƒ ط¨ظ†ط¬ط§ط­',
      body:'ط¹ط²ظٹط²ظ†ط§ ' + m.name + 'طŒ طھظ… طھط³ط¬ظٹظ„ طھط¬ط¯ظٹط¯ ط§ط´طھط±ط§ظƒظƒ ظپظٹ ' + gym +
           ' ط¨طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط، ' + end + '. ط´ظƒط±ظ‹ط§ ظ„ط«ظ‚طھظƒ ط¨ظ†ط§ â€” ظ…ظˆط¹ط¯ظ†ط§ ظپظٹ ط§ظ„ظ†ط§ط¯ظٹ!' },
    { label:'ًںڈ† طھظ‡ظ†ط¦ط© ط¨ط§ظ„ط­ط¶ظˆط± ط§ظ„ظ…ظ†طھط¸ظ…',
      title:'طھظ‡ط§ظ†ظٹظ†ط§! ط­ط¶ظˆط±ظƒ ظ…ظ…طھط§ط²',
      body:'ط£ط­ط³ظ†طھ ' + m.name + '! ظ†ط¨ط§ط±ظƒ ظ„ظƒ ظ„ط­ط¶ظˆط±ظƒ ط§ظ„ظ…ظ†طھط¸ظ… ظپظٹ ' + gym + '. ط§ط³طھظ…ط± ط¨ظ‡ط°ط§ ط§ظ„ط­ظ…ط§ط³ ظˆط³طھط­ظ‚ظ‚ ظ†طھط§ط¦ط¬ظƒ ط§ظ„ظ…ط«ظ„ظ‰ ًں’ھ' },
    { label:'ًں“¢ ط¥ط´ط¹ط§ط± ط¹ط§ظ…',
      title:'ط¥ط´ط¹ط§ط± ظ…ظ† ' + gym,
      body:'ط¹ط²ظٹط²ظٹ ط§ظ„ط¹ط¶ظˆ ' + m.name + 'طŒ ' }
  ];
}
function openNotifyModal(key){
  const m = findMember(key);
  if (!m) return;
  if (!m.phone){ toast('ظ‡ط°ط§ ط§ظ„ط¹ط¶ظˆ ط¨ط¯ظˆظ† ط±ظ‚ظ… طھظ„ظٹظپظˆظ† â€” ط£ط¶ظپ ط§ظ„طھظ„ظٹظپظˆظ† ط£ظˆظ„ظ‹ط§', 'err'); return; }
  const tpls = notifTemplates(m);
  const body = `
  <div class="notice ok">ًں“£ ط¥ط±ط³ط§ظ„ ط¥ط´ط¹ط§ط± ظ„ظ€ <b>${esc(m.name)}</b>
    (<span class="mono" dir="ltr">${esc(m.phone)}</span>) â€” ظٹط¸ظ‡ط± ظپظˆط±ظ‹ط§ ظپظٹ آ«ط¥ط´ط¹ط§ط±ط§طھظٹآ» ط¯ط§ط®ظ„ ط§ظ„طھط·ط¨ظٹظ‚.</div>
  <form id="modalForm" class="form-grid">
    <label class="field full"><span>ظ‚ط§ظ„ط¨ ط¬ط§ظ‡ط² (ط§ط®طھظٹط§ط±ظٹ)</span>
      <select name="tpl" id="ntpl">
        <option value="">â€” ط§ظƒطھط¨ ظٹط¯ظˆظٹظ‹ط§ â€”</option>
        ${tpls.map((t, i) => '<option value="' + i + '">' + esc(t.label) + '</option>').join('')}
      </select></label>
    <label class="field full"><span>ط¹ظ†ظˆط§ظ† ط§ظ„ط¥ط´ط¹ط§ط± *</span>
      <input name="title" id="nTitle" placeholder="ظ…ط«ط§ظ„: طھط¬ط¯ظٹط¯ ط§ط´طھط±ط§ظƒظƒ" required></label>
    <label class="field full"><span>ظ†طµ ط§ظ„ط¥ط´ط¹ط§ط± *</span>
      <textarea name="body" id="nBody" rows="5" placeholder="ط§ظƒطھط¨ ط±ط³ط§ظ„ط© ط§ظ„ط¥ط´ط¹ط§ط± ظ‡ظ†ط§..." required></textarea></label>
  </form>`;
  openModal('ًں“¤ ط¥ط±ط³ط§ظ„ ط¥ط´ط¹ط§ط± ظ„ظ„ط¹ط¶ظˆ', body,
    '<button class="btn" onclick="closeModal()">ط¥ظ„ط؛ط§ط،</button>' +
    '<button class="btn btn-accent" id="nSendApp">ًں“£ ط¥ط±ط³ط§ظ„ ط¯ط§ط®ظ„ ط§ظ„طھط·ط¨ظٹظ‚</button>' +
    '<button class="btn btn-wa" id="nSendWa">ًں’¬ ظˆط§طھط³ط§ط¨</button>' +
    '<button class="btn" id="nSendMail">ًں“§ ط¥ظٹظ…ظٹظ„</button>' +
    '<button class="btn" id="nSendSms">âœ‰ï¸ڈ ط±ط³ط§ظ„ط©</button>');

  $('#ntpl').addEventListener('change', e => {
    const i = e.target.value;
    if (i === '') return;
    $('#nTitle').value = tpls[i].title;
    $('#nBody').value = tpls[i].body;
  });
  const read = () => {
    const title = $('#nTitle').value.trim(), text = $('#nBody').value.trim();
    if (!title || !text){ toast('ط§ظƒطھط¨ ط§ظ„ط¹ظ†ظˆط§ظ† ظˆط§ظ„ظ†طµ', 'err'); return null; }
    return { title, text };
  };
  /* ط¥ط±ط³ط§ظ„ ط¯ط§ط®ظ„ ط§ظ„طھط·ط¨ظٹظ‚ = ط­ظپط¸ ط§ظ„ط¥ط´ط¹ط§ط± ظ„ظٹط¸ظ‡ط± ظ„ظ„ط¹ط¶ظˆ ظپظˆط±ظ‹ط§ */
  $('#nSendApp').addEventListener('click', () => {
    const d = read(); if (!d) return;
    pushNotification(d.title, d.text, m.phone);
    closeModal(); toast('طھظ… ط¥ط±ط³ط§ظ„ ط§ظ„ط¥ط´ط¹ط§ط± ط¯ط§ط®ظ„ ط§ظ„طھط·ط¨ظٹظ‚ ًں“£', 'ok');
    if (PAGE === 'notifications') render();
  });
  $('#nSendWa').addEventListener('click', () => {
    const d = read(); if (!d) return;
    pushNotification(d.title, d.text, m.phone);
    window.open(waLink(m.phone, d.title + '\n' + d.text), '_blank', 'noopener');
    closeModal(); toast('طھظ… ط§ظ„ط­ظپط¸ â€” ط§ظپطھط­ ظˆط§طھط³ط§ط¨ ظ„ط¥طھظ…ط§ظ… ط§ظ„ط¥ط±ط³ط§ظ„');
    if (PAGE === 'notifications') render();
  });
  $('#nSendMail').addEventListener('click', () => {
    const d = read(); if (!d) return;
    pushNotification(d.title, d.text, m.phone);
    window.open(mailLink(m.email || '', d.title, d.text), '_blank');
    closeModal(); toast('طھظ… ط§ظ„ط­ظپط¸ â€” ط§ظپطھط­ ط§ظ„ط¥ظٹظ…ظٹظ„ ظ„ط¥طھظ…ط§ظ… ط§ظ„ط¥ط±ط³ط§ظ„');
    if (PAGE === 'notifications') render();
  });
  $('#nSendSms').addEventListener('click', () => {
    const d = read(); if (!d) return;
    pushNotification(d.title, d.text, m.phone);
    window.open(smsLink(m.phone, d.title + '\n' + d.text), '_blank');
    closeModal(); toast('طھظ… ط§ظ„ط­ظپط¸ â€” ط§ظپطھط­ ط§ظ„ط±ط³ط§ط¦ظ„ ظ„ط¥طھظ…ط§ظ… ط§ظ„ط¥ط±ط³ط§ظ„');
    if (PAGE === 'notifications') render();
  });
}

/* =========================================================
   ط¨ظˆط§ط¨ط© ط§ظ„ط¹ط¶ظˆ (ط­ط³ط§ط¨ ط§ظ„ط¹ظ…ظٹظ„)
========================================================= */
function currentMemberRecord(){
  if (!isMember()) return null;
  const phone = canonPhone(USER.phone), no = USER.memberId;
  const list = buildMembers();
  return list.find(m => canonPhone(m.phone) === phone) ||
         (no ? list.find(m => String(m.memberNo) === String(no)) : null) || null;
}
function memberNotifs(){
  if (!isMember()) return [];
  const phone = canonPhone(USER.phone);
  return allNotifs()
    .filter(n => n.to === 'all' || canonPhone(n.to) === phone)
    .slice().sort((a,b) => String(b.at).localeCompare(String(a.at)))
    .map(n => Object.assign({}, n, { unread: (n.seenBy || []).indexOf(phone) < 0 }));
}
function portalNoAccess(){
  return '<div class="access-denied"><div class="ad-ico">ًں§چ</div>' +
    '<h3>ظ„ظ… ظٹطھظ… ط±ط¨ط· ط­ط³ط§ط¨ظƒ ط¨ط³ط¬ظ„ ط¹ط¶ظˆ</h3>' +
    '<p class="mut">طھظˆط§طµظ„ ظ…ط¹ ط§ظ„ط§ط³طھظ‚ط¨ط§ظ„ ظ„ط±ط¨ط· ط±ظ‚ظ… طھظ„ظٹظپظˆظ†ظƒ ط¨ط¨ظٹط§ظ†ط§طھ ط¹ط¶ظˆظٹطھظƒ.</p></div>';
}

PAGES.portal = function(){
  const m = currentMemberRecord();
  if (!m) return portalNoAccess();
  const days = m.endDate ? daysBetween(todayISO(), m.endDate) : null;
  const q = quotaOf(m.key);
  const qHas = quotaHasAny(q);
  const txs = DB.transactions.filter(t => memberKey(t) === m.key)
    .sort((a,b) => (b.date||'').localeCompare(a.date||''));
  const notifs = memberNotifs();

  return `
  <div class="panel hero-member">
    <div class="panel-body" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
      <div class="avatar" style="width:64px;height:64px;font-size:26px">${esc((m.name||'?').charAt(0))}</div>
      <div style="flex:1;min-width:200px">
        <div style="font-size:21px;font-weight:800">ط£ظ‡ظ„ط§ظ‹ ${esc(m.name)} ًں‘‹</div>
        <div class="mut small">ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط© ${esc(m.memberNo || 'â€”')} آ· ${esc(m.phone || '')}</div>
      </div>
      <span class="badge ${STATUS_META[m.status].cls}" style="font-size:14px">${STATUS_META[m.status].label}</span>
    </div>
  </div>

  <div class="kpis">
    <div class="kpi"><span class="k-ico">ًں“…</span><div class="k-lb">طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط،</div>
      <div class="k-vl mono">${m.endDate ? fmtDate(m.endDate) : 'â€”'}</div></div>
    <div class="kpi ${days != null && days <= DB.settings.expirySoonDays ? 'k-yellow' : 'k-green'}">
      <span class="k-ico">âڈ³</span><div class="k-lb">ط§ظ„ظ…طھط¨ظ‚ظٹ</div>
      <div class="k-vl mono">${days == null ? 'â€”' : (days >= 0 ? days + ' ظٹظˆظ…' : 'ظ…ظ†طھظ‡ظچ')}</div></div>
    <div class="kpi k-blue"><span class="k-ico">ًںژ«</span><div class="k-lb">ط¹ط¯ط¯ ط§ظ„ط§ط´طھط±ط§ظƒط§طھ</div>
      <div class="k-vl mono">${m.txCount}</div></div>
    <div class="kpi k-purple"><span class="k-ico">ًں’°</span><div class="k-lb">ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ظ…ط¯ظپظˆط¹</div>
      <div class="k-vl mono">${fmt(m.paid)}</div></div>
    <div class="kpi ${m.due > 0 ? 'k-red' : ''}"><span class="k-ico">âڈ°</span><div class="k-lb">ط§ظ„ظ…طھط¨ظ‚ظٹ ط¹ظ„ظٹظƒ</div>
      <div class="k-vl mono">${fmt(m.due)}</div></div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>ًں§– ط­طµطµظٹ ط§ظ„ظ…طھط¨ظ‚ظٹط©</h3>
      <span class="mut small">${qHas ? 'ظٹظڈط­ط¯ظژظ‘ط« ظ…ظ† ط·ط±ظپ ط§ظ„ط¥ط¯ط§ط±ط©' : ''}</span></div>
    <div class="panel-body">
      ${qHas ? '<div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">' +
        QUOTA_KINDS.map(k => {
          const r = q[k.key], left = quotaLeft(r);
          return `<div class="kpi ${left === 0 && (r.total > 0 || r.used > 0) ? 'k-red' : 'k-green'}">
            <span class="k-ico">${k.ico}</span>
            <div class="k-lb">${esc(k.label)}</div>
            <div class="k-vl mono">${left}</div>
            <div class="k-sub">ظ…ط³طھط®ط¯ظ… ${r.used} ظ…ظ† ${r.total}</div></div>`;
        }).join('') + '</div>'
        : '<div class="empty"><div class="e-ico">ًں§–</div>ظ„ظ… ظٹطھظ… طھط®طµظٹطµ ط­طµطµ (ط³ظˆظ†ط§ / ط¨ط®ط§ط± / InBody / ط¬ظ„ط³ط§طھ ظ…ط¬ط§ظ†ظٹط©) ظ„ط­ط³ط§ط¨ظƒ ط¨ط¹ط¯ â€” طھظˆط§طµظ„ ظ…ط¹ ط§ظ„ط§ط³طھظ‚ط¨ط§ظ„.</div>'}
    </div>
  </div>

  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>ًں§¾ ط¢ط®ط± ط¥ط´ط¹ط§ط±ط§طھظƒ</h3>
        <button class="btn btn-sm" data-go="portalNotif">ط¹ط±ط¶ ط§ظ„ظƒظ„</button></div>
      <div class="panel-body" style="padding:0">
        ${notifs.length ? notifs.slice(0,5).map(n => `
          <div class="list-row">
            <div class="lr-main">
              <div class="lr-title">${n.unread ? 'ًں”µ ' : ''}${esc(n.title)}</div>
              <div class="lr-sub">${esc(n.body)}</div>
            </div>
            <span class="small mut nowrap">${new Date(n.at).toLocaleDateString('en-GB')}</span>
          </div>`).join('')
          : '<div class="empty"><div class="e-ico">ًں“­</div>ظ„ط§ طھظˆط¬ط¯ ط¥ط´ط¹ط§ط±ط§طھ ط¨ط¹ط¯</div>'}
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>ًںڈ· ط¨ط§ظ‚ط§طھظٹ</h3>
        <button class="btn btn-sm" data-go="portalCard">ط§ظ„ظƒط§ط±طھ</button></div>
      <div class="panel-body">
        ${m.packages.length ? m.packages.map(p => '<span class="chip">' + esc(p) + '</span>').join(' ') : '<span class="mut small">â€”</span>'}
        <div style="margin-top:10px">${m.types.map(typeBadge).join(' ')}</div>
        ${m.coaches.length ? '<div class="small mut" style="margin-top:10px">ظƒظˆطھط´ظٹ: ' + esc(m.coaches.join('طŒ ')) + '</div>' : ''}
      </div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>ًں“œ ط³ط¬ظ„ ط§ط´طھط±ط§ظƒط§طھظٹ</h3></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>ط§ظ„طھط§ط±ظٹط®</th><th>ط§ظ„ط¨ط§ظ‚ط©</th><th class="num">ط§ظ„ظ…ط¨ظ„ط؛</th><th class="num">ط§ظ„ظ…ط¯ظپظˆط¹</th><th class="num">ط§ظ„ظ…طھط¨ظ‚ظٹ</th><th>ط§ظ„ط§ظ†طھظ‡ط§ط،</th></tr></thead>
        <tbody>${txs.length ? txs.map(t => `<tr>
          <td class="nowrap">${fmtDate(t.date)}</td>
          <td>${esc(t.duration || 'â€”')}</td>
          <td class="num">${fmt(t.amount)}</td>
          <td class="num" style="color:#7ef0a8">${fmt(txPaid(t))}</td>
          <td class="num" style="color:${Number(t.remaining) > 0 ? '#ff9d9d' : '#8ea0bd'}">${fmt(t.remaining)}</td>
          <td class="nowrap">${txEnd(t) ? fmtDate(txEnd(t)) : 'â€”'}</td>
        </tr>`).join('') : noRow(6)}</tbody>
      </table>
    </div>
  </div>`;
};

PAGES.portalNotif = function(){
  const list = memberNotifs();
  const phone = USER.phone;
  allNotifs().forEach(n => {
    if (n.to === 'all' || normPhone(n.to) === normPhone(phone)){
      if (!n.seenBy) n.seenBy = [];
      if (n.seenBy.indexOf(phone) < 0) n.seenBy.push(phone);
    }
  });
  saveDB();

  return `
  <div class="panel">
    <div class="panel-head"><h3>ًں”” ط¥ط´ط¹ط§ط±ط§طھظٹ</h3>
      <button class="btn btn-sm" id="btnClearNotif">ظ…ط³ط­ ط§ظ„ظƒظ„</button></div>
    <div class="panel-body" style="padding:0">
      ${list.length ? list.map(n => `
        <div class="list-row">
          <div class="lr-main">
            <div class="lr-title">${esc(n.title)}</div>
            <div class="lr-sub">${esc(n.body)}</div>
            <div class="small mut" style="margin-top:4px">${new Date(n.at).toLocaleString('en-GB')}</div>
          </div>
          ${n.to !== 'all' ? '<div class="row-actions">' +
            '<a class="btn btn-sm btn-wa" target="_blank" rel="noopener" href="' + (waLink(DB.settings.phone, n.title + '\n' + n.body) || '#') + '">ًں’¬ ط±ط¯</a></div>' : ''}
        </div>`).join('')
        : '<div class="empty"><div class="e-ico">ًں“­</div>ظ„ط§ طھظˆط¬ط¯ ط¥ط´ط¹ط§ط±ط§طھ</div>'}
    </div>
  </div>`;
};
AFTER.portalNotif = function(){
  const b = $('#btnClearNotif'); if (!b) return;
  b.addEventListener('click', () => {
    const phone = USER.phone;
    allNotifs().forEach(n => {
      if (n.to === phone && !n.seenBy) n.seenBy = [];
    });
    DB.notifications = allNotifs().filter(n => n.to !== phone);
    saveDB(); render(); renderNav(); toast('طھظ… ظ…ط³ط­ ط¥ط´ط¹ط§ط±ط§طھظƒ');
  });
};

PAGES.portalCard = function(){
  const m = currentMemberRecord();
  if (!m) return portalNoAccess();
  return `
  <div class="notice">ًںژ« ط§ط¹ط±ط¶ ظ‡ط°ط§ ط§ظ„ظƒط§ط±طھ ط¹ظ„ظ‰ ط§ظ„ط§ط³طھظ‚ط¨ط§ظ„ ط¹ظ†ط¯ ط§ظ„ط¯ط®ظˆظ„طŒ ط£ظˆ ط§ط·ط¨ط¹ظ‡ ظˆط§ط­ظ…ظ„ظ‡ ظ…ط¹ظƒ.
    ظٹظ…ظƒظ†ظƒ ط£ظٹط¶ط§ظ‹ ط§ظ„ط¨ط­ط« ط¨ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط© ظپظٹ ط´ط±ظٹط· ط§ظ„ط¨ط­ط« ط¨ط§ظ„طھط·ط¨ظٹظ‚.</div>
  <div class="card-holder">${memberCardHtml(m)}</div>
  <div style="text-align:center;margin-top:14px">
    <button class="btn btn-accent" id="btnPrintMyCard">ًں–¨ ط·ط¨ط§ط¹ط© ط§ظ„ظƒط§ط±طھ</button>
    <button class="btn" id="btnDownloadMyCard">â¬‡ï¸ڈ طھطµط¯ظٹط± ظƒطµظˆط±ط© (ط·ط¨ط§ط¹ط© PDF)</button>
  </div>`;
};
AFTER.portalCard = function(){
  const m = currentMemberRecord(); if (!m) return;
  const p = $('#btnPrintMyCard'); if (p) p.addEventListener('click', () => printMemberCard(m));
  const d = $('#btnDownloadMyCard'); if (d) d.addEventListener('click', () => printMemberCard(m));
};

PAGES.portalProfile = function(){
  const m = currentMemberRecord();
  return `
  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>ًں‘¤ ط¨ظٹط§ظ†ط§طھظٹ</h3></div>
      <div class="panel-body">
        <div class="stat-row">
          <div class="stat-box"><div class="s-lb">ط§ظ„ط§ط³ظ…</div><div class="s-vl">${esc(USER.name || 'â€”')}</div></div>
          <div class="stat-box"><div class="s-lb">ط±ظ‚ظ… ط§ظ„طھظ„ظٹظپظˆظ†</div><div class="s-vl mono" dir="ltr">${esc(USER.phone || 'â€”')}</div></div>
        </div>
        <div class="stat-row" style="margin-top:10px">
          <div class="stat-box"><div class="s-lb">ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط©</div><div class="s-vl mono">${esc((m && m.memberNo) || USER.memberId || 'â€”')}</div></div>
          <div class="stat-box"><div class="s-lb">ظ†ظˆط¹ ط§ظ„ط­ط³ط§ط¨</div><div class="s-vl">ط¹ط¶ظˆ</div></div>
        </div>
        <div class="notice" style="margin-top:14px">ظ„طھط¹ط¯ظٹظ„ ط¨ظٹط§ظ†ط§طھظƒ ظٹط±ط¬ظ‰ ط§ظ„طھظˆط§طµظ„ ظ…ط¹ ط§ظ„ط§ط³طھظ‚ط¨ط§ظ„.</div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>ًں”‘ طھط؛ظٹظٹط± ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط±</h3></div>
      <div class="panel-body">
        <form id="pwForm" class="form-grid">
          <label class="field full"><span>ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط± ط§ظ„ط­ط§ظ„ظٹط©</span><input type="password" name="old" dir="ltr" required></label>
          <label class="field full"><span>ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط± ط§ظ„ط¬ط¯ظٹط¯ط© (4 ط£ط±ظ‚ط§ظ… ط¹ظ„ظ‰ ط§ظ„ط£ظ‚ظ„)</span><input type="password" name="nw" dir="ltr" required></label>
          <label class="field full"><span>طھط£ظƒظٹط¯ ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط± ط§ظ„ط¬ط¯ظٹط¯ط©</span><input type="password" name="nw2" dir="ltr" required></label>
          <div class="full"><button type="button" class="btn btn-accent" id="savePw">ًں’¾ ط­ظپط¸ ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط±</button></div>
        </form>
      </div>
    </div>
  </div>`;
};
AFTER.portalProfile = function(){
  const b = $('#savePw'); if (!b) return;
  b.addEventListener('click', () => {
    const f = $('#pwForm');
    const acc = findAccountByPhone(USER.phone);
    if (!acc){ toast('ط§ظ„ط­ط³ط§ط¨ ط؛ظٹط± ظ…ظˆط¬ظˆط¯', 'err'); return; }
    if (f.old.value !== acc.pass){ toast('ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط± ط§ظ„ط­ط§ظ„ظٹط© ط؛ظٹط± طµط­ظٹط­ط©', 'err'); return; }
    if (f.nw.value.length < 4){ toast('ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط± 4 ط£ط±ظ‚ط§ظ… ط¹ظ„ظ‰ ط§ظ„ط£ظ‚ظ„', 'err'); return; }
    if (f.nw.value !== f.nw2.value){ toast('ظƒظ„ظ…طھط§ ط§ظ„ظ…ط±ظˆط± ط؛ظٹط± ظ…طھط·ط§ط¨ظ‚طھظٹظ†', 'err'); return; }
    acc.pass = f.nw.value;
    saveDB(); toast('طھظ… طھط؛ظٹظٹط± ظƒظ„ظ…ط© ط§ظ„ظ…ط±ظˆط±');
    f.reset();
  });
};

/* =========================================================
   ظ…ط³ط­ ط§ظ„ط¨ط§ط±ظƒظˆط¯ ط¨ط§ظ„ظƒط§ظ…ظٹط±ط§
========================================================= */
function openScanner(onResult){
  const body = `
    <div class="notice">ًں“· ظˆط¬ظ‘ظ‡ ط§ظ„ظƒط§ظ…ظٹط±ط§ ظ†ط­ظˆ ط¨ط§ط±ظƒظˆط¯ ط§ظ„ظƒط§ط±طھ (Code39) â€” ط£ظˆ ط§ظƒطھط¨ ط§ظ„ط±ظ‚ظ… ظٹط¯ظˆظٹظ‹ط§ ط¨ط§ظ„ط£ط³ظپظ„.</div>
    <div id="reader" class="reader-box"></div>
    <div class="form-grid" style="margin-top:12px">
      <label class="field full"><span>ط¥ط¯ط®ط§ظ„ ظٹط¯ظˆظٹ (ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط© ط£ظˆ ط§ظ„طھظ„ظٹظپظˆظ†)</span>
        <input id="manualCode" dir="ltr" inputmode="numeric" placeholder="01xxxxxxxxx"></label>
    </div>
    <div id="scanMsg" class="small mut" style="margin-top:8px">ط¬ط§ط±ظچ طھط´ط؛ظٹظ„ ط§ظ„ظƒط§ظ…ظٹط±ط§...</div>`;
  openModal('ًں“· ظ…ط³ط­ ط§ظ„ط¨ط§ط±ظƒظˆط¯', body,
    '<button class="btn" onclick="closeModal()">ط¥ط؛ظ„ط§ظ‚</button>' +
    '<button class="btn btn-accent" id="btnManualGo">ط¨ط­ط«</button>');

  const msg = $('#scanMsg');
  const done = val => {
    const v = String(val || '').trim();
    if (!v) return;
    closeModal();
    onResult(v);
  };
  $('#btnManualGo').addEventListener('click', () => done($('#manualCode').value));

  /* ظ…ظƒطھط¨ط© ط§ظ„ظ…ط³ط­ (366 ظƒظٹظ„ظˆط¨ط§ظٹطھ) ظ„ط§ طھظڈط­ظ…ظژظ‘ظ„ ط¥ظ„ط§ ط¹ظ†ط¯ ظپطھط­ ط§ظ„ظ…ط§ط³ط­ ط£ظˆظ„ ظ…ط±ط© â€” ط£ط³ط±ط¹ ظ„ظ„طھط·ط¨ظٹظ‚ */
  const startCam = () => {
    if (!document.getElementById('reader')) return;   /* ط§طھظ‚ظپظ„ ط§ظ„ظ…ظˆط¯ط§ظ„ ظ‚ط¨ظ„ طھط­ظ…ظٹظ„ ط§ظ„ظ…ظƒطھط¨ط© */
    let scanner = null;
    let stopped = false;
    let timer = null;
    const stop = () => {
      if (stopped) return;
      stopped = true;
      if (timer) clearTimeout(timer);
      try{ if (scanner) scanner.stop().then(() => scanner.clear()).catch(() => {}); }catch(e){}
    };
    modalCleanup = stop;
    scanner = new Html5Qrcode('reader');
    const cfg = { fps: 10, qrbox: { width: 240, height: 160 }, aspectRatio: 1.5 };
    timer = setTimeout(() => {
      if (stopped) return;
      if (!document.querySelector('#reader video')){
        msg.innerHTML = 'ظ„ظ… ظٹطھظ… طھط´ط؛ظٹظ„ ط§ظ„ظƒط§ظ…ظٹط±ط§ (طھط£ظƒط¯ ظ…ظ† ظ…ظ†ط­ ط§ظ„ط¥ط°ظ† ط£ظˆ ظ…ظ† ظˆط¬ظˆط¯ ظƒط§ظ…ظٹط±ط§). ' +
          'ظٹظ…ظƒظ†ظƒ ط§ط³طھط®ط¯ط§ظ… <b>ط§ظ„ط¥ط¯ط®ط§ظ„ ط§ظ„ظٹط¯ظˆظٹ</b> ط¨ط§ظ„ط£ط¹ظ„ظ‰ â€” ط§ظ„ط¨ط­ط« ظٹط¹ظ…ظ„ ط¨ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط© ط£ظˆ ط§ظ„طھظ„ظٹظپظˆظ†.';
      }
    }, 7000);
    scanner.start({ facingMode: 'environment' }, cfg,
      decoded => { stop(); closeModal(); onResult(decoded); },
      () => {}
    ).then(() => { if (!stopped) msg.textContent = 'ط§ظ„ظƒط§ظ…ظٹط±ط§ طھط¹ظ…ظ„ â€” ظˆط¬ظ‘ظ‡ظ‡ط§ ظ„ظ„ط¨ط§ط±ظƒظˆط¯.'; })
     .catch(err => {
       if (stopped) return;
       msg.innerHTML = 'طھط¹ط°ظ‘ط± طھط´ط؛ظٹظ„ ط§ظ„ظƒط§ظ…ظٹط±ط§ ط¹ظ„ظ‰ ظ‡ط°ط§ ط§ظ„ط¬ظ‡ط§ط² (' + esc(String(err && err.message || err)) +
         '). ط§ط³طھط®ط¯ظ… ط§ظ„ط¥ط¯ط®ط§ظ„ ط§ظ„ظٹط¯ظˆظٹ ط¨ط§ظ„ط£ط¹ظ„ظ‰.';
     });
  };
  if (typeof Html5Qrcode !== 'undefined'){ startCam(); return; }
  msg.textContent = 'ط¬ط§ط±ظچ طھط¬ظ‡ظٹط² ط§ظ„ظƒط§ظ…ظٹط±ط§...';
  loadScannerLib().then(startCam).catch(() => {
    msg.textContent = 'طھط¹ط°ظ‘ط± طھط­ظ…ظٹظ„ ظ…ظƒطھط¨ط© ط§ظ„ظ…ط³ط­ â€” ط§ط³طھط®ط¯ظ… ط§ظ„ط¥ط¯ط®ط§ظ„ ط§ظ„ظٹط¯ظˆظٹ ط¨ط§ظ„ط£ط¹ظ„ظ‰.';
  });
}
/* ---------------------------------------------------------
   ظ…ظƒطھط¨ط© ط§ظ„ظ…ط³ط­
--------------------------------------------------------- */
let _scanLibP = null;
function loadScannerLib(){
  if (typeof Html5Qrcode !== 'undefined') return Promise.resolve();
  if (_scanLibP) return _scanLibP;
  _scanLibP = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'html5-qrcode.min.js';
    s.onload = () => { if (typeof Html5Qrcode !== 'undefined') resolve(); else { _scanLibP = null; reject(new Error('lib')); } };
    s.onerror = () => { _scanLibP = null; reject(new Error('load')); };
    document.head.appendChild(s);
  });
  return _scanLibP;
}

function handleScanResult(code){
  const v = String(code).trim();
  const list = buildMembers();
  let m = list.find(x => x.memberNo && sameCode(x.memberNo, v));
  if (!m) m = list.find(x => canonPhone(x.phone) && canonPhone(x.phone) === canonPhone(v) && canonPhone(v).length >= 3);
  if (!m) m = list.find(x => x.name && normText(x.name) === normText(v));
  if (!m){ const hits = findMembers(v); if (hits.length === 1) m = hits[0]; }
  if (m){
    if (isMember()){ PAGE = 'portal'; renderNav(); render(); }
    else if (can('members','view')) viewMember(m.key);
    else toast('طھظ… ط§ظ„ط¹ط«ظˆط± ط¹ظ„ظ‰ ط§ظ„ط¹ط¶ظˆ ظ„ظƒظ† ظ„ظٹط³ ظ„ط¯ظٹظƒ طµظ„ط§ط­ظٹط© ط¹ط±ط¶ ط§ظ„ط¨ظٹط§ظ†ط§طھ', 'err');
    return;
  }
  toast('ظ„ظ… ظٹطھظ… ط§ظ„ط¹ط«ظˆط± ط¹ظ„ظ‰ ط¹ط¶ظˆ ط¨ظ‡ط°ط§ ط§ظ„ط±ظ‚ظ…: ' + v, 'err');
}

/* =========================================================
   Global events + init
========================================================= */
let installPrompt = null;
function isIOS(){ return /iphone|ipad|ipod/i.test(navigator.userAgent); }

function wireGlobal(){
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
  $('#nav').addEventListener('click', e => {
    const it = e.target.closest('[data-page]');
    if (it) go(it.dataset.page);
  });
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (g) go(g.dataset.go);
  });

  $('#menuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  $('#logoutBtn').addEventListener('click', logout);
  $('#modalClose').addEventListener('click', closeModal);
  $('#modalWrap').addEventListener('click', e => { if (e.target.id === 'modalWrap') closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  const gs = $('#globalSearch');
  gs.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const q = gs.value.trim();
    if (!q) return;
    gs.value = '';
    if (isMember()){
      UI.memberQuery = q;
      if (can('members','view')) go('members');
      return;
    }
    /* 1) ظ…ط·ط§ط¨ظ‚ط© طھط§ظ…ط© ظ„ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط© ط£ظˆ ط§ظ„ط§ط³ظ…/ط§ظ„طھظ„ظٹظپظˆظ† â†’ ظپطھط­ ط§ظ„ط¹ط¶ظˆ ظ…ط¨ط§ط´ط±ط© */
    const hits = findMembers(q);
    const codeHits = hits.filter(m => sameCode(q, m.memberNo));
    const exact = codeHits.length ? codeHits : hits.filter(m => matchExact(q, [m.name, m.phone, m.memberNo]));
    if (exact.length === 1 && can('members','view')){ viewMember(exact[0].key); return; }
    /* 2) ظ†طھط§ط¦ط¬ ط¬ط²ط¦ظٹط© â†’ ظ‚ط§ط¦ظ…ط© ط§ظ„ط£ط¹ط¶ط§ط، ط¨ط§ظ„ظپظ„طھط± */
    if (hits.length && can('members','view')){ UI.memberQuery = q; go('members'); return; }
    /* 3) ظ„ط§ ظٹظˆط¬ط¯ ط¹ط¶ظˆ â†’ ط§ظ„ط¨ط­ط« ظپظٹ ط§ظ„ط§ط´طھط±ط§ظƒط§طھ */
    if (can('subscriptions','view')){
      UI.txQuery = q; UI.txMonth = 'all'; go('subscriptions');
      if (!hits.length) toast('ظ†طھط§ط¦ط¬ ط§ظ„ط¨ط­ط« ظپظٹ ط§ظ„ط§ط´طھط±ط§ظƒط§طھ', 'ok');
      return;
    }
    if (can('members','view')){ UI.memberQuery = q; go('members'); return; }
    toast('ظ„ظٹط³ ظ„ط¯ظٹظƒ طµظ„ط§ط­ظٹط© ظ„ظ„ط¨ط­ط«', 'err');
  });

  const sb = $('#scanBtn');
  if (sb) sb.addEventListener('click', () => openScanner(handleScanResult));

  $('#notifBtn').addEventListener('click', e => {
    e.stopPropagation();
    const pop = $('#notifPop');
    if (isMember()){
      const list = memberNotifs();
      $('#notifBody').innerHTML =
        '<div class="pop-head" style="padding:10px 14px;border-bottom:1px solid var(--line)">ط¥ط´ط¹ط§ط±ط§طھظٹ</div>' +
        (list.length ? list.slice(0,12).map(n =>
          '<div class="pop-item"><span>' + (n.unread ? 'ًں”µ' : 'ًں””') + '</span><div><b>' + esc(n.title) + '</b>' +
          '<div class="small mut">' + esc(n.body) + '</div></div></div>').join('')
          : '<div class="pop-item mut">ظ„ط§ طھظˆط¬ط¯ ط¥ط´ط¹ط§ط±ط§طھ ًںژ‰</div>');
      pop.classList.toggle('hidden');
      return;
    }
    const soon = buildMembers().filter(m => m.status === 'soon')
      .sort((a,b) => (a.endDate||'').localeCompare(b.endDate||''));
    const exp = buildMembers().filter(m => m.status === 'expired').length;
    $('#notifBody').innerHTML =
      '<div class="pop-item"><span>âڈ³</span><div><b>' + fmt(soon.length) + '</b> ط§ط´طھط±ط§ظƒ ظ‚ط§ط±ط¨ ط¹ظ„ظ‰ ط§ظ„ط§ظ†طھظ‡ط§ط،' +
      (exp ? '<div class="small mut">' + fmt(exp) + ' ط¹ط¶ظˆ ظ…ظ†طھظ‡ظٹ ط¨ط§ظ„ظپط¹ظ„</div>' : '') + '</div></div>' +
      (soon.length ? soon.slice(0,10).map(m =>
        '<div class="pop-item"><span>ًں‘¤</span><div><b>' + esc(m.name) + '</b>' +
        '<div class="small mut">' + fmtDate(m.endDate) + ' آ· ط¨ط§ظ‚ظٹ ' + daysBetween(todayISO(), m.endDate) + ' ظٹظˆظ…</div></div></div>').join('')
        : '<div class="pop-item mut">ظ„ط§ طھظˆط¬ط¯ طھظ†ط¨ظٹظ‡ط§طھ ًںژ‰</div>');
    pop.classList.toggle('hidden');
  });
  document.addEventListener('click', e => {
    const pop = $('#notifPop');
    if (!pop.classList.contains('hidden') && !e.target.closest('#notifPop') && !e.target.closest('#notifBtn'))
      pop.classList.add('hidden');
  });

  $('#loginForm').addEventListener('submit', e => {
    e.preventDefault();
    doLogin($('#username').value, $('#password').value);
  });
  const btnBar = $('#btnShowAppQr');
  if (btnBar) btnBar.addEventListener('click', openAppQrModal);
  $('#demoList').addEventListener('click', e => {
    const r = e.target.closest('.demo-row');
    if (!r) return;
    $('#username').value = r.dataset.u;
    $('#password').value = r.dataset.p;
    doLogin(r.dataset.u, r.dataset.p);
  });
}

function init(){
  DB = loadDB();
  renderDemoAccounts();
  wireGlobal();

  let session = null;
  try{ session = localStorage.getItem(SESSION_KEY); }catch(e){}
  if (session){
    if (session.indexOf('member:') === 0){
      const phone = session.slice(7);
      const acc = findAccountByPhone(phone);
      if (acc && acc.active){
        USER = { kind:'member', username:normPhone(acc.phone), name:acc.name || 'ط¹ط¶ظˆ',
                 phone:normPhone(acc.phone), memberId:acc.memberId || '', role:'member' };
        enterApp();
        return;
      }
    } else {
      const u = DB.users.find(x => x.username === session && x.active);
      if (u){ USER = u; enterApp(); return; }
    }
    try{ localStorage.removeItem(SESSION_KEY); }catch(e){}
  }
}


/* =========================================================
   ط¯ظˆط§ظ„ ظ…ط³طھط¹ط§ط¯ط© (ظƒط§ظ†طھ ظ…ط­ط°ظˆظپط© ط¨ط§ظ„ط®ط·ط£ ظپظٹ commit 13e388f)
   ========================================================= */
/* طھظ†ط³ظٹظ‚ طھط§ط±ظٹط® ظˆظˆظ‚طھ ظ„ظ„ط³ط¬ظ„ ط§ظ„ط²ظ…ظ†ظٹ */
function fmtDateTime(at){
  if (!at) return 'â€”';
  const d = new Date(at);
  if (isNaN(d.getTime())) return String(at);
  return d.toLocaleDateString('en-GB') + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: GATE_SEEN_KEY] --- */
const GATE_SEEN_KEY = 'gym_gate_seen_v1';

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: GATE] --- */
const GATE = { events:[], eventsRev:null, eventsLoaded:false, status:null, online:false, timer:null, camTimer:null, _seen:null, cfg:null };

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: gateSeen] --- */
function gateSeen(){
  if (!GATE._seen){
    let a = [];
    try{ a = JSON.parse(localStorage.getItem(GATE_SEEN_KEY) || '[]'); }catch(e){}
    GATE._seen = new Set(Array.isArray(a) ? a : []);
  }
  return GATE._seen;
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: gateSeenSave] --- */
function gateSeenSave(){
  try{
    const arr = Array.from(gateSeen());
    localStorage.setItem(GATE_SEEN_KEY, JSON.stringify(arr.slice(-800)));
  }catch(e){}
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: gateFetch] --- */
async function gateFetch(path){
  try{
    const r = await fetch(path + (path.indexOf('?') >= 0 ? '&' : '?') + 'ts=' + Date.now(), { cache:'no-store' });
    if (!r.ok) return null;
    return await r.json();
  }catch(e){ return null; }
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: toMinutes] --- */
function toMinutes(t){
  const m = /(\d{1,2}):(\d{2})/.exec(String(t || ''));
  return m ? (Number(m[1]) * 60 + Number(m[2])) : -9999;
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: gateEventDate] --- */
function gateEventDate(ev){ const t = String(ev.t || ''); return /^\d{4}-\d{2}-\d{2}/.test(t) ? t.slice(0,10) : todayISO(); }

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: gateEventTime] --- */
function gateEventTime(ev){
  const t = String(ev.t || '');
  if (t.length >= 16 && t[4] === '-') return t.slice(11,16);
  const now = new Date();
  return pad(now.getHours()) + ':' + pad(now.getMinutes());
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: matchGateMember] --- */
function matchGateMember(ev){
  buildMembers();
  const c = _memCache;
  const card = String(ev.card || '').trim();
  const digits = card.replace(/\D/g, '');
  let m = null;
  if (digits) m = c.byPhone.get(canonPhone(digits)) || null;
  if (!m && card) m = c.byNo.get(card.toUpperCase()) || null;
  const nm = normName(ev.name).toLowerCase();
  if (!m && nm && nm !== 'unknown' && nm !== 'ط؛ظٹط± ظ…ط¹ط±ظˆظپ') m = c.byName.get(nm) || null;
  return m;
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: processGateEvents] --- */
function processGateEvents(list){
  if (!Array.isArray(list) || !list.length || !USER || isMember()) return 0;
  const seen = gateSeen();
  let added = 0, changed = false;
  list.slice().sort((a,b) => String(a.t || '').localeCompare(String(b.t || ''))).forEach(ev => {
    if (!ev || !ev.id || seen.has(ev.id)) return;
    seen.add(ev.id); changed = true;
    const m = matchGateMember(ev);
    if (!m) return;
    const date = gateEventDate(ev), time = gateEventTime(ev);
    /* ظ…ظ†ط¹ ط§ظ„طھظƒط±ط§ط±: ظ†ظپط³ ط§ظ„ط¹ط¶ظˆ ظپظٹ ظ†ظپط³ ط§ظ„ظٹظˆظ… ط®ظ„ط§ظ„ 10 ط¯ظ‚ط§ط¦ظ‚ */
    const dup = DB.attendance.some(a => a.date === date && a.phone && m.phone &&
      canonPhone(a.phone) === canonPhone(m.phone) &&
      Math.abs(toMinutes(a.time) - toMinutes(time)) <= 10);
    if (dup) return;
    DB.attendance.push({
      id: ++DB.seq.att || uid(), date: date, time: time,
      name: m.name, phone: m.phone,
      note: 'ًںڑھ ' + (ev.gate || 'ط§ظ„ط¨ظˆط§ط¨ط©') + (ev.door ? ' آ· ط¨ط§ط¨ ' + ev.door : '')
    });
    added++;
  });
  if (changed){ gateSeenSave(); }
  if (added){
    saveDB();
    toast('ًںڑھ ط­ط¶ظˆط± طھظ„ظ‚ط§ط¦ظٹ ظ…ظ† ط§ظ„ط¨ظˆط§ط¨ط©: ' + added + ' ط³ط¬ظ„', 'ok');
    if (PAGE === 'attendance' || PAGE === 'gates') render();
  }
  return added;
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: gatePoll] --- */
async function gatePoll(){
  if (!USER || isMember()) return;
  const st = await gateFetch('gate-status.json');
  GATE.status = st;
  if (!st){
    GATE.online = false;
    if (PAGE === 'gates') renderGatesLive(false);
    return;
  }
  const rev = (st.eventsRev !== undefined) ? String(st.eventsRev || '') : null;
  const unchanged = GATE.eventsLoaded && rev !== null && rev === GATE.eventsRev;
  let eventsChanged = false;
  if (unchanged){
    GATE.online = true;
  } else {
    const evFile = await gateFetch('gate-events.json');
    if (evFile && Array.isArray(evFile.events)){
      GATE.events = evFile.events;
      GATE.eventsRev = (rev !== null) ? rev : String(evFile.updated || '');
      GATE.eventsLoaded = true;
      GATE.online = true;
      eventsChanged = true;
      processGateEvents(evFile.events);
    } else {
      GATE.online = false;
    }
  }
  if (PAGE === 'gates') renderGatesLive(eventsChanged);
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: gateStartPolling] --- */
function gateStartPolling(){
  if (GATE.timer) return;
  let fails = 0;
  const tick = async () => {
    if (!USER || isMember()){ return; }
    const wasOnline = GATE.online;
    await gatePoll();
    fails = GATE.online ? 0 : fails + 1;
    /* ط§ظ„ط¬ط³ط± ط؛ظٹط± ظ…طھط§ط­ (ظ†ط³ط®ط© ط§ظ„ط¥ظ†طھط±ظ†طھ ظ…ط«ظ„ط§ظ‹): ظ†طھط±ط§ط¬ط¹ ظ„ط¯ظˆط±ط© ظƒظ„ 60 ط«ط§ظ†ظٹط© */
    const period = fails >= 2 ? 60000 : 5000;
    if (period !== GATE.period){
      GATE.period = period;
      clearInterval(GATE.timer);
      GATE.timer = setInterval(tick, period);
    }
    if (!wasOnline && GATE.online && PAGE === 'gates') render();
  };
  GATE.period = 5000;
  GATE.timer = setInterval(tick, 5000);
  tick();
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: renderGatesLive] --- */
function renderGatesLive(refreshEvents){
  if (refreshEvents !== false){
    const body = $('#gateEventsBody');
    if (body) body.innerHTML = gateEventsRows();
  }
  const line = $('#gateStatusLine');
  if (line) line.innerHTML = gateStatusLine();
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: gateStatusLine] --- */
function gateStatusLine(){
  if (GATE.online) return 'ًںں¢ ط§ظ„ط¬ط³ط± ظ…طھطµظ„ â€” ط¢ط®ط± طھط­ط¯ظٹط« ' + new Date().toLocaleTimeString('en-GB');
  return 'ًں”´ ط§ظ„ط¬ط³ط± ط؛ظٹط± ظ…طھط§ط­ â€” ط´ط؛ظ‘ظ„ <b>start-gates.bat</b> ط¹ظ„ظ‰ ط¬ظ‡ط§ط² ط§ظ„ط¬ظٹظ… (ط£ظˆ ظˆط¶ط¹ ط§ظ„ظ…ط­ط§ظƒط§ط©)';
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: gateEventsRows] --- */
function gateEventsRows(){
  if (!GATE.events.length)
    return '<tr><td colspan="7" class="mut center">ظ„ط§ طھظˆط¬ط¯ ط£ط­ط¯ط§ط« ط¨ط¹ط¯ â€” ط§ظ„ط¨ظˆط§ط¨ط© طھط±ط³ظ„ ط§ظ„ط£ط­ط¯ط§ط« ظپظˆط± ط­ط¯ظˆط«ظ‡ط§</td></tr>';
  const today = todayISO();
  return GATE.events.slice(0, 40).map(ev => {
    const m = matchGateMember(ev);
    const d = gateEventDate(ev);
    const okRes = !ev.result || /success|0|valid/i.test(String(ev.result));
    return `<tr>
      <td class="num mono">${esc(d)} ${esc(gateEventTime(ev))}</td>
      <td>${esc(ev.gate || 'â€”')}${ev.door ? ' <span class="small mut">(ط¨ط§ط¨ ' + esc(ev.door) + ')</span>' : ''}</td>
      <td><b>${esc(ev.name || 'â€”')}</b></td>
      <td class="mono" dir="ltr">${esc(ev.card || 'â€”')}</td>
      <td>${m ? 'âœ… ' + esc(m.name) + ' <span class="badge ' + (m.status === 'expired' ? 'b-bad' : (m.status === 'soon' ? 'b-warn' : 'b-ok')) + '">' + esc((STATUS_META[m.status] || {}).label || '') + '</span>'
              : '<span class="badge b-bad">âڑ ï¸ڈ ط؛ظٹط± ظ…ط¹ط±ظˆظپ</span>'}</td>
      <td>${okRes ? '<span class="badge b-ok">ط¯ط®ظˆظ„</span>' : '<span class="badge b-mut">' + esc(ev.result) + '</span>'}</td>
      <td class="small mut">${d === today ? 'ط§ظ„ظٹظˆظ…' : esc(d)}</td>
    </tr>`;
  }).join('');
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: PAGES.gates] --- */
PAGES.gates = function(){
  const st = GATE.status;
  const devs = (st && st.devices) || [];
  const cams = (st && st.cameras) || [];
  const today = todayISO();
  const todayEv = GATE.events.filter(e => gateEventDate(e) === today).length;
  const todayAtt = DB.attendance.filter(a => a.date === today && String(a.note || '').indexOf('ًںڑھ') === 0).length;
  const unknown = GATE.events.filter(e => !matchGateMember(e)).length;
  const kpi = (cls, ico, lb, vl, sub) =>
    '<div class="kpi ' + cls + '"><span class="k-ico">' + ico + '</span>' +
    '<div class="k-lb">' + lb + '</div><div class="k-vl mono">' + vl + '</div>' +
    (sub ? '<div class="k-sub">' + sub + '</div>' : '') + '</div>';
  const canCfg = can('gates','edit');
  const localHost = (location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].indexOf(location.hostname) >= 0);

  return `
  <div class="notice ${GATE.online ? 'ok' : 'warn'}">ًںڑ§ <b>ط±ط¨ط· ط§ظ„ط¨ظˆط§ط¨ط§طھ ظˆط§ظ„ظƒط§ظ…ظٹط±ط§طھ (Hikvision):</b>
    ظƒظ„ ط¯ط®ظˆظ„ ظ„ظ„ط¹ط¶ظˆ ظٹظڈط³ط¬ظژظ‘ظ„ <b>ط­ط¶ظˆط±ظ‹ط§ طھظ„ظ‚ط§ط¦ظٹظ‹ط§</b> ظپظٹ ط´ط§ط´ط© ط§ظ„ط­ط¶ظˆط± ظپظˆط±ظ‹ط§ (ظ…ط¹ ط§ظ„ط§ط³ظ… ظˆط§ظ„ط¨ط§ط¨ ظˆط§ظ„ظˆظ‚طھ).
    ${GATE.online ? 'ط§ظ„ط¬ط³ط± ظٹط¹ظ…ظ„ ط§ظ„ط¢ظ† âœ…' : 'ط´ط؛ظ‘ظ„ ط§ظ„ط¬ط³ط± ط¹ظ„ظ‰ ط¬ظ‡ط§ط² ط§ظ„ط¬ظٹظ…: <b>start-gates.bat</b> â€” ظˆط¨ط¯ظˆظ† ط£ط¬ظ‡ط²ط© ط¬ط±ظ‘ط¨ <b>ظˆط¶ط¹ ط§ظ„ظ…ط­ط§ظƒط§ط©</b>.'}</div>

  <div class="kpis">
    ${kpi(GATE.online ? 'k-green' : 'k-red', 'ًں”—', 'ط­ط§ظ„ط© ط§ظ„ط¬ط³ط±', GATE.online ? 'ظ…طھطµظ„' : 'ط؛ظٹط± ظ…طھطµظ„', 'ظٹطھط¬ط¯ط¯ ظƒظ„ 5 ط«ظˆط§ظ†ظچ')}
    ${kpi('', 'ًںڑھ', 'ط£ط­ط¯ط§ط« ط§ظ„ظٹظˆظ…', fmt(todayEv), 'ط¥ط¬ظ…ط§ظ„ظٹ ' + fmt(GATE.events.length))}
    ${kpi('k-blue', 'âœ…', 'ط­ط¶ظˆط± طھظ„ظ‚ط§ط¦ظٹ ط§ظ„ظٹظˆظ…', fmt(todayAtt), 'ظ…ظ† ط§ظ„ط¨ظˆط§ط¨ط©')}
    ${kpi(unknown ? 'k-yellow' : '', 'âڑ ï¸ڈ', 'ط£ط­ط¯ط§ط« ط؛ظٹط± ظ…ط·ط§ط¨ظ‚ط©', fmt(unknown), 'ظƒط§ط±طھ ط£ظˆ ط§ط³ظ… ط؛ظٹط± ظ…ط¹ط±ظˆظپ')}
    ${kpi('k-purple', 'ًں“·', 'ط§ظ„ظƒط§ظ…ظٹط±ط§طھ', fmt(cams.filter(c => c.ok).length) + '/' + fmt(cams.length), 'ظ„ط­ط¸ظٹط©')}
  </div>

  <div class="panel">
    <div class="sec-title">ًں“، ط­ط§ظ„ط© ط§ظ„ط£ط¬ظ‡ط²ط© <span class="small mut" id="gateStatusLine">${gateStatusLine()}</span></div>
    ${devs.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>ط§ظ„ط¬ظ‡ط§ط²</th><th>IP</th><th>ط§ظ„ط­ط§ظ„ط©</th><th>ط¢ط®ط± ط§طھطµط§ظ„</th><th>ط¢ط®ط± ط­ط¯ط«</th></tr></thead><tbody>
      ${devs.map(d => `<tr>
        <td><b>${esc(d.name)}</b></td>
        <td class="mono" dir="ltr">${esc(d.ip)}</td>
        <td>${d.ok ? '<span class="badge b-ok">ظٹط¹ظ…ظ„</span>' : '<span class="badge b-bad">ظ…ط¹ط·ظ„</span>' + (d.error ? ' <span class="small mut">' + esc(d.error) + '</span>' : '')}</td>
        <td class="mono">${esc(d.lastEvent || 'â€”')}</td>
        <td class="mono">${esc(d.lastEvent || 'â€”')}</td>
      </tr>`).join('')}
    </tbody></table></div>` : '<div class="mut">ظ„ط§ ظٹظˆط¬ط¯ ط¬ط³ط± â€” ط´ط؛ظ‘ظ„ start-gates.bat ظ„ط¹ط±ط¶ ط­ط§ظ„ط© ط§ظ„ط£ط¬ظ‡ط²ط©</div>'}
  </div>

  <div class="panel">
    <div class="sec-title">ًں“· ط§ظ„ظƒط§ظ…ظٹط±ط§طھ (ظ„ظ‚ط·ط© ظ…ط¨ط§ط´ط±ط©)
      <button class="btn btn-sm" id="btnCamRefresh" style="float:left">ًں”„ طھط­ط¯ظٹط«</button></div>
    ${cams.length ? `<div class="gate-cams">${cams.map((c,i) => `
      <figure class="gate-cam ${c.ok ? '' : 'off'}">
        <img src="${esc(c.file)}?ts=${Date.now()}" alt="${esc(c.name)}" loading="lazy"
             onerror="this.parentElement.classList.add('off')">
        <figcaption>${esc(c.name)} ${c.ok ? '' : 'آ· ط؛ظٹط± ظ…طھط§ط­'}</figcaption>
      </figure>`).join('')}</div>`
      : '<div class="mut">ظ„ط§ طھظˆط¬ط¯ ظƒط§ظ…ظٹط±ط§طھ ظ…ظ‡ظٹط£ط© â€” ط£ط¶ظپظ‡ط§ ظ…ظ† ط§ظ„ط¥ط¹ط¯ط§ط¯ط§طھ ط¨ط§ظ„ط£ط³ظپظ„</div>'}
  </div>

  <div class="panel">
    <div class="sec-title">ًں“œ ط£ط­ط¯ط§ط« ط§ظ„ط¨ظˆط§ط¨ط© (ظ…ط¨ط§ط´ط±)
      <button class="btn btn-sm" id="btnGateSim" style="float:left">ًں§ھ ظ…ط­ط§ظƒط§ط© ط­ط¯ط« ط¨ظˆط§ط¨ط©</button></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>ط§ظ„طھط§ط±ظٹط® ظˆط§ظ„ظˆظ‚طھ</th><th>ط§ظ„ط¨ظˆط§ط¨ط©</th><th>ط§ظ„ط§ط³ظ… ظ…ظ† ط§ظ„ط¬ظ‡ط§ط²</th><th>ط§ظ„ظƒط§ط±طھ</th><th>ظ…ط·ط§ط¨ظ‚ ظ„ط¹ط¶ظˆ</th><th>ط§ظ„ظ†طھظٹط¬ط©</th><th></th></tr></thead>
      <tbody id="gateEventsBody">${gateEventsRows()}</tbody>
    </table></div>
    <div class="small mut" style="margin-top:8px">
      ط§ظ„ط­ط¶ظˆط± ط§ظ„طھظ„ظ‚ط§ط¦ظٹ ظٹط³ط¬ظ„ ظ…ط±ط© ظˆط§ط­ط¯ط© ظ„ظƒظ„ ط­ط¯ط«طŒ ظˆظٹطھط¬ظ†ظ‘ط¨ ط§ظ„طھظƒط±ط§ط± ط®ظ„ط§ظ„ 10 ط¯ظ‚ط§ط¦ظ‚ ظ„ظ†ظپط³ ط§ظ„ط¹ط¶ظˆ.
      ط£ط­ط¯ط§ط« ط§ظ„ظٹظˆظ… ظپظ‚ط· طھظڈط±ط­ظژظ‘ظ„ ظ„ط´ط§ط´ط© ط§ظ„ط­ط¶ظˆط± ط¨ط­ط³ط¨ طھط§ط±ظٹط® ط§ظ„ط­ط¯ط« ظ…ظ† ط§ظ„ط¬ظ‡ط§ط².
    </div>
  </div>

  ${canCfg ? `
  <div class="panel">
    <div class="sec-title">âڑ™ï¸ڈ ط¥ط¹ط¯ط§ط¯ط§طھ ط§ظ„ط£ط¬ظ‡ط²ط© (gate-config.json)</div>
    ${localHost ? '' : '<div class="notice warn">âڑ ï¸ڈ طھط¹ط¯ظٹظ„ ط§ظ„ط¥ط¹ط¯ط§ط¯ط§طھ ظ…طھط§ط­ ظپظ‚ط· ظ…ظ† ط§ظ„ط¬ظ‡ط§ط² ط§ظ„ظ…ط­ظ„ظٹ (localhost) â€” ط¹ظ„ظ‰ ط§ظ„ظ†ط³ط®ط© ط§ظ„ظ…ظ†ط´ظˆط±ط© ط¹ظ„ظ‰ ط§ظ„ط¥ظ†طھط±ظ†طھ ط§ظپطھط­ ط§ظ„طھط·ط¨ظٹظ‚ ظ…ظ† ط¬ظ‡ط§ط² ط§ظ„ط¬ظٹظ….</div>'}
    <label class="field full"><span>ظ…ظ„ظپ ط§ظ„ط¥ط¹ط¯ط§ط¯ط§طھ (JSON)</span>
      <textarea id="gateCfgText" rows="12" dir="ltr" style="font-family:monospace;font-size:12px"
        ${localHost ? '' : 'disabled'}>${esc(GATE.cfg || '')}</textarea></label>
    <div class="small mut" style="margin-bottom:8px">
      devices = ط§ظ„ط¨ظˆط§ط¨ط§طھ (ip/user/pass) آ· cameras = ط§ظ„ظƒط§ظ…ظٹط±ط§طھ آ· sim = true ظ„ظˆط¶ط¹ ط§ظ„ظ…ط­ط§ظƒط§ط© ط¨ط¯ظˆظ† ط£ط¬ظ‡ط²ط©.
      ط¨ط¹ط¯ ط§ظ„ط­ظپط¸ ظٹط¹ظٹط¯ ط§ظ„ط¬ط³ط± ط§ظ„ظ‚ط±ط§ط،ط© طھظ„ظ‚ط§ط¦ظٹظ‹ط§ ط®ظ„ط§ظ„ ط«ظˆط§ظ†ظچ (ط¨ط¯ظˆظ† ط¥ط¹ط§ط¯ط© طھط´ط؛ظٹظ„).
    </div>
    <button class="btn btn-accent" id="btnGateCfgSave" ${localHost ? '' : 'disabled'}>ًں’¾ ط­ظپط¸ ط§ظ„ط¥ط¹ط¯ط§ط¯ط§طھ</button>
    <button class="btn" id="btnGateCfgReload">â†» ط¥ط¹ط§ط¯ط© طھط­ظ…ظٹظ„</button>
  </div>` : ''}
  `;
};

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: AFTER.gates] --- */
AFTER.gates = function(){
  /* ط­ط§ظ„ط© + ط£ط­ط¯ط§ط« ظ…ط¨ط§ط´ط±ط© */
  gateStartPolling();
  /* طھط­ط¯ظٹط« ط§ظ„ظ„ظ‚ط·ط§طھ ظƒظ„ 8 ط«ظˆط§ظ†ظچ (ظ…طھظˆظ‚ظپ ط¹ظ†ط¯ ظ…ط؛ط§ط¯ط±ط© ط§ظ„ط´ط§ط´ط©) */
  if (GATE.camTimer){ clearInterval(GATE.camTimer); GATE.camTimer = null; }
  const refreshCams = () => {
    if (PAGE !== 'gates'){ clearInterval(GATE.camTimer); GATE.camTimer = null; return; }
    $$('.gate-cam img').forEach(img => {
      const src = img.getAttribute('src').split('?')[0];
      img.src = src + '?ts=' + Date.now();
    });
  };
  GATE.camTimer = setInterval(refreshCams, 8000);

  const rc = $('#btnCamRefresh');
  if (rc) rc.addEventListener('click', async () => {
    GATE.status = await gateFetch('gate-status.json');
    render(); toast('طھظ… طھط­ط¯ظٹط« ط§ظ„ظ„ظ‚ط·ط§طھ');
  });

  const sim = $('#btnGateSim');
  if (sim) sim.addEventListener('click', () => {
    const ms = buildMembers().filter(m => m.phone);
    const m = ms.length ? ms[Math.floor(Math.random() * ms.length)] : null;
    const now = new Date();
    const ev = {
      id: 'sim-' + uid(), t: isoDate(now) + 'T' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds()),
      gate: 'ط¨ظˆط§ط¨ط© طھط¬ط±ظٹط¨ظٹط©', ip: 'sim',
      card: m ? (m.memberNo || m.phone) : String(100000000 + Math.floor(Math.random() * 899999999)),
      name: m ? m.name : 'Unknown', pid: '', door: '1', result: 'success'
    };
    GATE.events.unshift(ev);
    processGateEvents([ev]);
    renderGatesLive();
    toast(m ? 'ًں§ھ ط­ط¯ط« طھط¬ط±ظٹط¨ظٹ â€” ط³ظٹطھظ… طھط³ط¬ظٹظ„ ط­ط¶ظˆط±: ' + m.name : 'ًں§ھ ط­ط¯ط« طھط¬ط±ظٹط¨ظٹ (ط¹ط¶ظˆ ط؛ظٹط± ظ…ط·ط§ط¨ظ‚)');
  });

  /* ط¥ط¹ط¯ط§ط¯ط§طھ ط§ظ„ط£ط¬ظ‡ط²ط© */
  const ta = $('#gateCfgText');
  const loadCfg = async () => {
    if (!ta) return;
    const txt = await (async () => { try{
      const r = await fetch('gate-config.json?ts=' + Date.now(), { cache:'no-store' });
      return r.ok ? await r.text() : '';
    }catch(e){ return ''; } })();
    GATE.cfg = txt;
    if (ta && document.activeElement !== ta) ta.value = txt;
  };
  if (ta) loadCfg();
  const rl = $('#btnGateCfgReload');
  if (rl) rl.addEventListener('click', () => { loadCfg(); toast('طھظ…طھ ط¥ط¹ط§ط¯ط© ط§ظ„طھط­ظ…ظٹظ„'); });
  const sv = $('#btnGateCfgSave');
  if (sv) sv.addEventListener('click', async () => {
    const txt = (ta && ta.value || '').trim();
    try{ JSON.parse(txt); }
    catch(e){ toast('ط§ظ„طµظٹط؛ط© ط؛ظٹط± طµط­ظٹط­ط© â€” طھط£ظƒط¯ ظ…ظ† JSON', 'err'); return; }
    try{
      const r = await fetch('save-config', {
        method:'POST', headers:{ 'Content-Type':'application/json' }, body: txt
      });
      const j = await r.json();
      if (j && j.ok){ GATE.cfg = txt; toast('طھظ… ط­ظپط¸ ط§ظ„ط¥ط¹ط¯ط§ط¯ط§طھ âœ… ط§ظ„ط¬ط³ط± ظٹظ‚ط±ط£ظ‡ط§ طھظ„ظ‚ط§ط¦ظٹظ‹ط§'); }
      else toast('ظپط´ظ„ ط§ظ„ط­ظپط¸: ' + (j && j.error || 'ط®ط·ط£'), 'err');
    }catch(e){ toast('طھط¹ط°ظ‘ط± ط§ظ„ط­ظپط¸ â€” ط§ظ„ط³ظٹط±ظپط± ط§ظ„ظ…ط­ظ„ظٹ ط؛ظٹط± ظ…طھط§ط­', 'err'); }
  });
};

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: download] --- */
function download(filename, text, mime){
  const blob = new Blob(['\ufeff' + text], { type: (mime||'text/plain') + ';charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: csvCell] --- */
function csvCell(v){
  const s = String(v == null ? '' : v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g,'""') + '"' : s;
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: toCsv] --- */
function toCsv(rows){ return rows.map(r => r.map(csvCell).join(',')).join('\r\n'); }

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: exportMembersExcel] --- */
async function exportMembersExcel(){
  try {
    await ensureXlsx();
    const data = buildMembers().map(m => ({
      'ط§ظ„ط§ط³ظ…': m.name,
      'ط§ظ„طھظ„ظٹظپظˆظ†': m.phone,
      'ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط©': m.memberNo,
      'ط§ظ„ط£ظ‚ط³ط§ظ…': m.types.join(' | '),
      'ط¹ط¯ط¯ ط§ظ„ط§ط´طھط±ط§ظƒط§طھ': m.txCount,
      'ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ': m.total,
      'ط§ظ„ظ…ط¯ظپظˆط¹': m.paid,
      'ط§ظ„ظ…طھط¨ظ‚ظٹ': m.due,
      'ط£ظˆظ„ ط§ط´طھط±ط§ظƒ': m.joinDate,
      'ط¢ط®ط± ط§ط´طھط±ط§ظƒ': m.lastDate,
      'طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط،': m.endDate,
      'ط§ظ„ط­ط§ظ„ط©': STATUS_META[m.status].label
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "ط§ظ„ط£ط¹ط¶ط§ط،");
    XLSX.writeFile(wb, 'members-' + todayISO() + '.xlsx');
    toast('طھظ… طھطµط¯ظٹط± ط§ظ„ط£ط¹ط¶ط§ط، Excel ط¨ظ†ط¬ط§ط­');
  } catch(e){ console.error(e); toast('ط®ط·ط£ ظپظٹ ط§ظ„طھطµط¯ظٹط±', 'err'); }
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: exportTxExcel] --- */
async function exportTxExcel(){
  try {
    await ensureXlsx();
    const data = monthTx(UI.txMonth === 'all' ? null : UI.txMonth).map(t => ({
      'ط§ظ„طھط§ط±ظٹط®': t.date,
      'ط§ظ„ط§ط³ظ…': t.name,
      'ط§ظ„طھظ„ظٹظپظˆظ†': t.phone,
      'ط§ظ„ط¨ط§ظ‚ط©': t.duration,
      'ط§ظ„ظ†ظˆط¹': t.type,
      'ط§ظ„ط®طµظ…': t.discount,
      'ط§ظ„ظ…ط¨ظ„ط؛': t.amount,
      'ظƒط§ط´': t.cash,
      'ظپظٹط²ط§': t.visa,
      'ط§ظ†ط³طھط§ ط¨ط§ظٹ': t.instapay,
      'ظپظˆط¯ط§ظپظˆظ† ظƒط§ط´': t.vodafone,
      'ط§ظ„ظ…طھط¨ظ‚ظٹ': t.remaining,
      'ط§ظ„ط§ظ†طھظ‡ط§ط،': txEnd(t),
      'ط§ظ„ط´ظ‡ط±': periodLabel(periodOf(t)),
      'ط­ط³ط§ط¨ ط§ظ„ط¨ظٹط¹': t.accountSales,
      'ط§ظ„ظƒظˆطھط´': t.doneCoach,
      'ظ…ظ„ط§ط­ط¸ط§طھ': t.note
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "ط§ظ„ط§ط´طھط±ط§ظƒط§طھ");
    XLSX.writeFile(wb, 'subscriptions-' + todayISO() + '.xlsx');
    toast('طھظ… طھطµط¯ظٹط± ط§ظ„ط§ط´طھط±ط§ظƒط§طھ Excel ط¨ظ†ط¬ط§ط­');
  } catch(e){ console.error(e); toast('ط®ط·ط£ ظپظٹ ط§ظ„طھطµط¯ظٹط±', 'err'); }
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: printReceipt] --- */
function printReceipt(tx){
  const w = window.open('', '_blank', 'width=400,height=600');
  if (!w) { toast('طھظ… ط­ط¸ط± ط§ظ„ظ†ط§ظپط°ط© ط§ظ„ظ…ظ†ط¨ط«ظ‚ط©', 'err'); return; }
  w.document.write(`
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="utf-8">
      <title>ط¥ظٹطµط§ظ„ ط§ط³طھظ„ط§ظ… - ${esc(DB.settings.gymName || 'GYM')}</title>
      <style>
        body { font-family: Tahoma, Arial, sans-serif; padding: 20px; color: #111; max-width: 320px; margin: auto; }
        .head { text-align: center; border-bottom: 2px dashed #333; padding-bottom: 10px; margin-bottom: 15px; }
        .row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 14px; }
        .total { border-top: 1px solid #333; margin-top: 10px; padding-top: 10px; font-weight: bold; font-size: 16px; }
        .footer { text-align: center; margin-top: 25px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="head">
        <h2>${esc(DB.settings.gymName || 'ظ†ط¸ط§ظ… ط§ظ„ط¬ظٹظ…')}</h2>
        <div>ط¥ظٹطµط§ظ„ ط³ط¯ط§ط¯ ط§ط´طھط±ط§ظƒ</div>
      </div>
      <div class="row"><span>ط§ظ„طھط§ط±ظٹط®:</span> <b>${esc(tx.date)}</b></div>
      <div class="row"><span>ط§ظ„ط¹ط¶ظˆ:</span> <b>${esc(tx.name)}</b></div>
      <div class="row"><span>ط§ظ„ط¨ط§ظ‚ط©:</span> <b>${esc(tx.duration)}</b></div>
      <div class="row"><span>ط§ظ„ظ†ظˆط¹:</span> <b>${esc(tx.type)}</b></div>
      <div class="row"><span>ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ظ…ط¨ظ„ط؛:</span> <b>${fmt(tx.amount)}</b></div>
      <div class="row"><span>ط§ظ„ظ…ط¯ظپظˆط¹:</span> <b>${fmt(txPaid(tx))}</b></div>
      <div class="row"><span>ط§ظ„ظ…طھط¨ظ‚ظٹ:</span> <b>${fmt(tx.remaining)}</b></div>
      <div class="total row"><span>ط§ظ„ظ…ط¬ظ…ظˆط¹ ط§ظ„طµط§ظپظٹ:</span> <span>${fmt(txPaid(tx))} ${DB.settings.currency}</span></div>
      <div class="footer">ط´ظƒط±ط§ظ‹ ظ„ط§ظ†ط¶ظ…ط§ظ…ظƒ ط¥ظ„ظٹظ†ط§!<br>ظ†طھظ…ظ†ظ‰ ظ„ظƒ طھظ…ط±ظٹظ†ط§ظ‹ ظ…ظˆظپظ‚ط§ظ‹ ًںڈ‹ï¸ڈ</div>
      <script>window.print(); setTimeout(() => window.close(), 1000);<\/script>
    </body>
    </html>
  `);
  w.document.close();
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: CSV_HEADERS] --- */
const CSV_HEADERS = {
  memberId:0, name:1, amount:2, duration:3, date:4, type:5, phone:6, discount:7, note:8,
  accountSales:9, doneCoach:10, withCoach:11, rotation:12, feedback:13,
  cash:14, visa:15, instapay:16, vodafone:17, remaining:18
};

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: splitCsvLine] --- */
function splitCsvLine(line){
  const out = []; let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++){
    const ch = line[i];
    if (inQ){
      if (ch === '"'){ if (line[i+1] === '"'){ cur += '"'; i++; } else inQ = false; }
      else cur += ch;
    } else {
      if (ch === '"') inQ = true;
      else if (ch === ','){ out.push(cur); cur = ''; }
      else cur += ch;
    }
  }
  out.push(cur);
  return out;
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: parseDateLoose] --- */
function parseDateLoose(s){
  s = String(s||'').trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (m) return m[3] + '-' + pad(m[2]) + '-' + pad(m[1]);
  const n = Number(s);
  if (n > 20000 && n < 80000){
    const d = new Date(Date.UTC(1899, 11, 30) + n * 86400000);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth()+1) + '-' + pad(d.getUTCDate());
  }
  return null;
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: importCsv] --- */
function importCsv(){ pickCsvFile(); }

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: pickCsvFile] --- */
function pickCsvFile(){
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.csv,text/csv';
  inp.onchange = () => {
    const f = inp.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => importCsvText(rd.result);
    rd.readAsText(f, 'utf-8');
  };
  inp.click();
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: importCsvText] --- */
function importCsvText(text){
  const lines = String(text).replace(/\r/g,'').split('\n').filter(l => l.trim().length);
  if (!lines.length){ toast('ط§ظ„ظ…ظ„ظپ ظپط§ط±ط؛', 'err'); return; }
  let start = 0;
  const first = splitCsvLine(lines[0]);
  if (String(first[0]||'').replace(/\s/g,'').toUpperCase() === 'ID' || String(first[1]||'').indexOf('ط§ظ„ط§ط³ظ…') >= 0) start = 1;

  let added = 0;
  for (let i = start; i < lines.length; i++){
    const c = splitCsvLine(lines[i]);
    const name = String(c[CSV_HEADERS.name]||'').trim();
    const dateRaw = String(c[CSV_HEADERS.date]||'').trim();
    if (!name || !dateRaw) continue;
    if (name === 'ط§ظ„ط§ط³ظ…') continue;
    const num = k => { const v = Number(String(c[k]||'').replace(/[^\d.\-]/g,'')); return isNaN(v) ? 0 : v; };
    const date = parseDateLoose(dateRaw);
    if (!date) continue;
    const dur = String(c[CSV_HEADERS.duration]||'').trim();
    const months = getMonthsFrom(dur);
    const rec = {
      id: uid() + i, month: Number(String(date).split('-')[1]) || 12,
      year: Number(String(date).split('-')[0]) || null,
      memberId: String(c[CSV_HEADERS.memberId]||'').trim(), name: normName(name),
      amount: num(CSV_HEADERS.amount), duration: dur, date: date,
      endDate: months != null ? addMonths(date, months) : null,
      months: months, sessions: 0,
      type: String(c[CSV_HEADERS.type]||'').trim(), phone: normPhone(c[CSV_HEADERS.phone]),
      discount: String(c[CSV_HEADERS.discount]||'').trim(), note: String(c[CSV_HEADERS.note]||'').trim(),
      accountSales: String(c[CSV_HEADERS.accountSales]||'').trim(),
      doneCoach: String(c[CSV_HEADERS.doneCoach]||'').trim(),
      withCoach: String(c[CSV_HEADERS.withCoach]||'').trim(),
      rotation: String(c[CSV_HEADERS.rotation]||'').trim(),
      feedback: String(c[CSV_HEADERS.feedback]||'').trim(),
      cash: num(CSV_HEADERS.cash), visa: num(CSV_HEADERS.visa),
      instapay: num(CSV_HEADERS.instapay), vodafone: num(CSV_HEADERS.vodafone),
      remaining: num(CSV_HEADERS.remaining)
    };
    if (DB.transactions.some(x => x.name === rec.name && x.phone === rec.phone && x.date === rec.date && x.duration === rec.duration)) continue;
    DB.transactions.push(rec);
    added++;
  }
  if (added){
    saveDB(); render(); renderNav();
    toast('طھظ… ط§ط³طھظٹط±ط§ط¯ ' + fmt(added) + ' ط³ط¬ظ„ ط¨ظ†ط¬ط§ط­');
  } else {
    toast('ظ„ظ… ظٹطھظ… ط§ظ„ط¹ط«ظˆط± ط¹ظ„ظ‰ ط³ط¬ظ„ط§طھ ط¬ط¯ظٹط¯ط©', 'warn');
  }
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: CODE39] --- */
const CODE39 = {
  '0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn','4':'nnnwwnnnw',
  '5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw','8':'wnnwnnwnn','9':'nnwwnnwnn',
  'A':'wnnnnwnnw','B':'nnwnnwnnw','C':'wnwnnwnnn','D':'nnnnwwnnw','E':'wnnnwwnnn',
  'F':'nnwnwwnnn','G':'nnnnnwwnw','H':'wnnnnwwnn','I':'nnwnnwwnn','J':'nnnnwwwnn',
  'K':'wnnnnnnww','L':'nnwnnnnww','M':'wnwnnnnwn','N':'nnnnwnnww','O':'wnnnwnnwn',
  'P':'nnwnwnnwn','Q':'nnnnnnwww','R':'wnnnnnwwn','S':'nnwnnnwwn','T':'nnnnwnwwn',
  'U':'wwnnnnnnw','V':'nwwnnnnnw','W':'wwwnnnnnn','X':'nwnnwnnnw','Y':'wwnnwnnnn',
  'Z':'nwwnwnnnn','-':'nwnnnnwnw','.':'wwnnnnwnn',' ':'nwwnnnwnn','*':'nwnnwnwnn',
  '$':'nwnwnwnnn','/':'nwnwnnnwn','+':'nwnnnwnwn','%':'nnnwnwnwn'
};

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: barcodeSvg] --- */
function barcodeSvg(text, opt){
  opt = opt || {};
  const unit = opt.unit || 2, h = opt.height || 64;
  let data = String(text || '').toUpperCase().replace(/[^0-9A-Z\-. $/+%]/g, '');
  if (!data) data = '0';
  data = '*' + data + '*';
  let x = 0, rects = '';
  for (let i = 0; i < data.length; i++){
    const pat = CODE39[data[i]] || CODE39['-'];
    for (let j = 0; j < 9; j++){
      const w = pat[j] === 'w' ? unit * 3 : unit;
      if (j % 2 === 0) rects += '<rect x="' + x + '" y="0" width="' + w + '" height="' + h + '" fill="#0b1220"/>';
      x += w;
    }
    if (i < data.length - 1) x += unit; /* ظپط§طµظ„ ط¨ظٹظ† ط§ظ„ط­ط±ظˆظپ */
  }
  const w = x + unit;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" ' +
         'width="' + Math.min(w, opt.maxW || 420) + '" height="' + h + '" ' +
         'preserveAspectRatio="xMidYMid meet" role="img" aria-label="barcode">' + rects + '</svg>';
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: memberBarcodeValue] --- */
function memberBarcodeValue(m){
  return String(m.memberNo || m.phone || m.name || '').trim().toUpperCase();
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: memberCardHtml] --- */
function memberCardHtml(m){
  const s = DB.settings;
  return `
  <div class="mcard">
    <div class="mc-head">
      <div>
        <div class="mc-gym">${esc(s.gymName)}</div>
        <div class="mc-sub">ظƒط§ط±طھ ط¹ط¶ظˆظٹط© آ· Member Card</div>
      </div>
      <div class="mc-logo">ًںڈ‹ï¸ڈ</div>
    </div>
    <div class="mc-body">
      <div class="mc-avatar">${esc((m.name||'?').charAt(0))}</div>
      <div class="mc-info">
        <div class="mc-name">${esc(m.name)}</div>
        <div class="mc-line"><span>ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط©</span><b class="mono">${esc(m.memberNo || 'â€”')}</b></div>
        <div class="mc-line"><span>ط§ظ„طھظ„ظٹظپظˆظ†</span><b class="mono" dir="ltr">${esc(m.phone || 'â€”')}</b></div>
        <div class="mc-line"><span>طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط،</span><b>${m.endDate ? fmtDate(m.endDate) : 'â€”'}</b></div>
        <div class="mc-line"><span>ط§ظ„ط­ط§ظ„ط©</span><span class="badge ${STATUS_META[m.status].cls}">${STATUS_META[m.status].label}</span></div>
      </div>
    </div>
    <div class="mc-bar">${barcodeSvg(memberBarcodeValue(m))}</div>
    <div class="mc-code mono" dir="ltr">${esc(memberBarcodeValue(m))}</div>
    <div class="mc-foot">${esc(s.phone ? 'ًں“‍ ' + s.phone : '')} ${s.address ? ' آ· ًں“چ ' + esc(s.address) : ''}</div>
  </div>`;
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: showMemberCard] --- */
function showMemberCard(key){
  const m = findMember(key);
  if (!m) return;
  openModal('ًںژ« ظƒط§ط±طھ ط§ظ„ط¹ط¶ظˆظٹط© â€” ' + m.name, memberCardHtml(m),
    '<button class="btn" onclick="closeModal()">ط¥ط؛ظ„ط§ظ‚</button>' +
    '<button class="btn btn-accent" id="printCard">ًں–¨ ط·ط¨ط§ط¹ط© ط§ظ„ظƒط§ط±طھ</button>');
  const p = $('#printCard');
  if (p) p.addEventListener('click', () => printMemberCard(m));
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: printMemberCard] --- */
function printMemberCard(m){
  const w = window.open('', '_blank');
  if (!w){ toast('ط§ط³ظ…ط­ ط¨ط§ظ„ظ†ط§ظپط°ط© ط§ظ„ظ…ظ†ط¨ط«ظ‚ط© ظ„ظ„ط·ط¨ط§ط¹ط©', 'err'); return; }
  w.document.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>ظƒط§ط±طھ ' +
    esc(m.name) + '</title><style>body{font-family:Tahoma,Arial,sans-serif;display:flex;gap:14px;' +
    'justify-content:center;padding:30px;background:#f3f4f6}.mcard{width:340px;background:#0f1826;' +
    'color:#e9f0ff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.25);' +
    'padding:16px}.mc-head{display:flex;justify-content:space-between;align-items:center}' +
    '.mc-gym{font-weight:800;font-size:17px;color:#ff9a45}.mc-sub{font-size:11px;opacity:.7}' +
    '.mc-body{display:flex;gap:12px;margin-top:14px}.mc-avatar{width:56px;height:56px;border-radius:14px;' +
    'background:#ff7a1a;color:#122;display:flex;align-items:center;justify-content:center;font-size:26px;' +
    'font-weight:800}.mc-info{flex:1;font-size:13px}.mc-name{font-size:17px;font-weight:800;margin-bottom:6px}' +
    '.mc-line{display:flex;justify-content:space-between;padding:2px 0;opacity:.92}' +
    '.mc-bar{margin-top:14px;background:#fff;padding:8px;border-radius:8px;text-align:center}' +
    '.mc-code{text-align:center;letter-spacing:2px;font-size:13px;margin-top:6px}' +
    '.mc-foot{font-size:11px;opacity:.7;margin-top:8px;text-align:center}' +
    '@media print{body{padding:0;background:#fff}}</style></head><body>' +
    memberCardHtml(m) + '</body></html>');
  w.document.close();
  setTimeout(() => { try{ w.focus(); w.print(); }catch(e){} }, 350);
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: allNotifs] --- */
function allNotifs(){ return DB.notifications || (DB.notifications = []); }

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: pushNotification] --- */
function pushNotification(title, body, to){
  allNotifs().push({ id: uid(), title: String(title||'').trim(), body: String(body||'').trim(),
    to: to || 'all', at: new Date().toISOString(), seenBy: [] });
  saveDB();
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: intlPhone] --- */
function intlPhone(p){
  p = normPhone(p);
  if (!p) return null;
  if (p[0] === '0') return '2' + p;                 /* 010... -> 2010... */
  if (p.length === 10 && p[0] === '1') return '20' + p; /* 100... -> 20100... */
  if (p[0] !== '2') return '20' + p;
  return p;
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: smsLink] --- */
function smsLink(phone, text){
  let p = normPhone(phone);
  if (!p) return null;
  if (p.length === 10 && p[0] === '1') p = '0' + p;
  return 'sms:' + p + (text ? '?body=' + encodeURIComponent(text) : '');
}

/* --- [ظ…ط³طھط¹ط§ط¯ ظ…ظ† baa73c0: mailLink] --- */
function mailLink(to, subject, body){
  return 'mailto:' + encodeURIComponent(to || '') +
    '?subject=' + encodeURIComponent(subject || '') + '&body=' + encodeURIComponent(body || '');
}

/* ---------------------------------------------------------
   طھطµط¯ظٹط± CSV (ظƒط§ظ†طھ ط¯ظˆط§ظ„ ظ…ظپظ‚ظˆط¯ط© â€” ط£ظڈط¹ظٹط¯ طھط¹ط±ظٹظپظ‡ط§)
--------------------------------------------------------- */
/* طھطµط¯ظٹط± ظƒط´ظپ ط§ظ„ط£ط¹ط¶ط§ط، CSV */
function exportMembersCsv(){
  const rows = [['ط§ظ„ط§ط³ظ…','ط§ظ„ظ‡ط§طھظپ','ط±ظ‚ظ… ط§ظ„ط¹ط¶ظˆظٹط©','ط§ظ„ط£ظ‚ط³ط§ظ…','ط¹ط¯ط¯ ط§ظ„ط§ط´طھط±ط§ظƒط§طھ','ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ','ط§ظ„ظ…ط¯ظپظˆط¹','ط§ظ„ظ…طھط¨ظ‚ظٹ','ط£ظˆظ„ ط§ط´طھط±ط§ظƒ','ط¢ط®ط± ط§ط´طھط±ط§ظƒ','طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط،','ط§ظ„ط­ط§ظ„ط©']];
  buildMembers().forEach(m => rows.push([m.name, m.phone, m.memberNo, m.types.join(' | '), m.txCount,
    m.total, m.paid, m.due, m.joinDate, m.lastDate, m.endDate, (STATUS_META[m.status] || {}).label || m.status]));
  download('members-' + todayISO() + '.csv', toCsv(rows), 'text/csv');
  toast('طھظ… طھطµط¯ظٹط± ' + (rows.length - 1) + ' ط¹ط¶ظˆ');
}
function exportTxCsv(){
  const rows = [['ط§ظ„طھط§ط±ظٹط®','ط§ظ„ط¹ط¶ظˆ','ط§ظ„ظ‡ط§طھظپ','ط§ظ„ط¨ط§ظ‚ط©','ط§ظ„ظ†ظˆط¹','ط§ظ„ط®طµظ…','ط§ظ„ظ…ط¨ظ„ط؛','ظƒط§ط´','ظپظٹط²ط§','ط§ظ†ط³طھط§','ظپظˆط¯ط§ظپظˆظ†','ط§ظ„ظ…طھط¨ظ‚ظٹ','طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط،','ط§ظ„ط´ظ‡ط±','ط­ط³ط§ط¨ ط§ظ„ط¨ظٹط¹','ط§ظ„ظ…ط¯ط±ط¨','ظ…ظ„ط§ط­ط¸ط§طھ']];
  let list = monthTx(UI.txMonth === 'all' ? null : UI.txMonth);
  const q = (UI.txQuery || '').trim();
  if (q) list = list.filter(t => matchQuery(q, [t.name, t.phone, t.memberId, t.duration, t.type,
                                                t.discount, t.note, t.accountSales, t.doneCoach,
                                                t.withCoach, t.date]));
  list.slice().sort((a,b) => (b.date||'').localeCompare(a.date||'')).forEach(t => rows.push([
    t.date, t.name, t.phone, t.duration, t.type, t.discount, t.amount, t.cash, t.visa, t.instapay,
    t.vodafone, t.remaining, txEnd(t), periodBadge(t), t.accountSales, t.doneCoach, t.note]));
  download('subscriptions-' + todayISO() + '.csv', toCsv(rows), 'text/csv');
  toast('طھظ… طھطµط¯ظٹط± ' + (rows.length - 1) + ' ط¹ظ…ظ„ظٹط©');
}
function exportReportCsv(){
  const rows = [['ط§ظ„ط´ظ‡ط±','ط¹ط¯ط¯ ط§ظ„ط¹ظ…ظ„ظٹط§طھ','ط§ظ„ظ…ط¨ظٹط¹ط§طھ','ظƒط§ط´','ظپظٹط²ط§','ط§ظ†ط³طھط§','ظپظˆط¯ط§ظپظˆظ†','ط§ظ„ظ…طھط¨ظ‚ظٹ','ط§ظ„ظ…طµط±ظˆظپط§طھ','ط§ظ„طµط§ظپظٹ']];
  const per = (UI.reportMonth && UI.reportMonth !== 'all') ? [UI.reportMonth] : dataPeriods();
  per.forEach(p => {
    const t = monthTx(p), e = monthEx(p);
    const s = salesTotal(t), x = expensesTotal(e);
    rows.push([periodLabel(p), t.length, s, sum(t, r => r.cash), sum(t, r => r.visa),
               sum(t, r => r.instapay), sum(t, r => r.vodafone),
               sum(t, r => Number(r.remaining) || 0), x, s - x]);
  });
  download('report-' + todayISO() + '.csv', toCsv(rows), 'text/csv');
  toast('طھظ… طھطµط¯ظٹط± ط§ظ„طھظ‚ط±ظٹط±');
}

/* ---------------------------------------------------------
   طµظپط­ط© ط§ظ„ظ…ط³طھط­ظ‚ط§طھ ظˆط§ظ„طھط­طµظٹظ„
--------------------------------------------------------- */
PAGES.dues = function(){
  const rows = getDuesFiltered();
  const q = (UI.duesQuery || '').trim();
  const filter = UI.duesFilter || 'all';
  const totalDue = sum(rows, m => Number(m.due) || 0);
  const limit = pageLimit('duesLimit');
  const shown = rows.length > limit ? rows.slice(0, limit) : rows;
  const filters = [['all','ط§ظ„ظƒظ„'], ['due','ط¹ظ„ظٹظ‡ ظ…طھط¨ظ‚ظٹ'], ['expired','ظ…ظ†طھظ‡ظٹ'], ['soon','ظ‚ط§ط±ط¨ ط§ظ„ط§ظ†طھظ‡ط§ط،'], ['active','ظ†ط´ط·']];
  const canMembers = can('members','view');

  return `
  <div class="panel">
    <div class="panel-head">
      <h3>ًں’° ط§ظ„ظ…ط³طھط­ظ‚ط§طھ ظˆط§ظ„طھط­طµظٹظ„</h3>
      <div class="toolbar">
        <input class="input search" id="duesSearch" placeholder="ًں”ژ ط¨ط­ط« ط¨ط§ظ„ط§ط³ظ… ط£ظˆ ط§ظ„ظ‡ط§طھظپ..." value="${esc(q)}">
        <span class="sp"></span>
        <button class="btn" id="btnDuesExport">ًں“¤ طھطµط¯ظٹط± CSV</button>
        <button class="btn" id="btnDuesCopy">ًں“‹ ظ†ط³ط® ط±ط³ط§ط¦ظ„ ط§ظ„طھط°ظƒظٹط±</button>
        <button class="btn btn-accent" id="btnDuesWa">ًںں¢ ظˆط§طھط³ط§ط¨ ط¬ظ…ط§ط¹ظٹ</button>
      </div>
    </div>
    <div class="toolbar" style="padding:0 14px 10px;border-bottom:1px solid var(--line)">
      ${filters.map(f => `<button class="btn btn-sm ${filter === f[0] ? 'btn-accent' : ''}" data-dues-filter="${f[0]}">${f[1]}</button>`).join('')}
      <span class="sp"></span>
      <span class="small mut">ط¥ط¬ظ…ط§ظ„ظٹ ط§ظ„ظ…طھط¨ظ‚ظٹ: <b>${fmt(totalDue)} ${esc(DB.settings.currency || '')}</b> آ· ${fmt(rows.length)} ط¹ط¶ظˆ</span>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr>
          <th>ط§ظ„ط¹ط¶ظˆ</th><th>ط§ظ„ظ‡ط§طھظپ</th><th>ط§ظ„ط­ط§ظ„ط©</th><th>طھط§ط±ظٹط® ط§ظ„ط§ظ†طھظ‡ط§ط،</th>
          <th class="num">ط§ظ„ظ…طھط¨ظ‚ظٹ</th><th class="num">ط§ظ„ظ…ط¯ظپظˆط¹</th><th class="num">ط¨ط§ظ‚ظٹ ط§ظ„ط£ظٹط§ظ…</th><th></th>
        </tr></thead>
        <tbody>
        ${shown.length ? shown.map(m => {
          const sm = STATUS_META[m.status] || { label: m.status || '', cls: 'b-mut' };
          const dl = (m.daysLeft === null || m.daysLeft === undefined) ? 'â€”' : m.daysLeft;
          const dlColor = (typeof dl === 'number' && dl < 0) ? '#ff9d9d' : (typeof dl === 'number' && dl <= 15 ? '#ffd479' : '#8ea0bd');
          return `<tr>
            <td><b>${esc(m.name)}</b><div class="small mut">${esc(m.memberNo || '')}</div></td>
            <td class="nowrap" dir="ltr">${esc(m.phone || 'â€”')}</td>
            <td><span class="badge ${sm.cls}">${esc(sm.label)}</span></td>
            <td class="nowrap">${m.endDate ? fmtDate(m.endDate) : 'â€”'}</td>
            <td class="num" style="color:${(Number(m.due)||0) > 0 ? '#ff9d9d' : '#8ea0bd'}"><b>${fmt(m.due)}</b></td>
            <td class="num">${fmt(m.paid)}</td>
            <td class="num" style="color:${dlColor}">${dl}</td>
            <td><div class="row-actions">
              ${m.phone ? `<a class="btn btn-sm" href="${waLink(m.phone, buildReminderMsg(m))}" target="_blank" rel="noopener" title="ظˆط§طھط³ط§ط¨">ًںں¢</a>` : ''}
              ${canMembers ? `<button class="btn btn-sm" data-view-member="${esc(m.key)}" title="ظ…ظ„ظپ ط§ظ„ط¹ط¶ظˆ">ًں‘¤</button>` : ''}
            </div></td>
          </tr>`;
        }).join('') : noRow(8)}
        </tbody>
        <tfoot><tr>
          <td colspan="4">ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹ (${fmt(rows.length)} ط¹ط¶ظˆ)</td>
          <td class="num">${fmt(totalDue)}</td>
          <td class="num">${fmt(sum(rows, m => Number(m.paid) || 0))}</td>
          <td colspan="2"></td>
        </tr></tfoot>
      </table>
    </div>
    ${rows.length > shown.length ? `<div class="more-wrap"><button class="btn" id="btnMoreDues">â–¼ ط¹ط±ط¶ ط§ظ„ظ…ط²ظٹط¯ (${fmt(rows.length - shown.length)} ظ…طھط¨ظ‚ظٹ ظ…ظ† ${fmt(rows.length)})</button></div>` : ''}
  </div>`;
};

AFTER.dues = function(){
  const s = $('#duesSearch');
  if (s){
    let tm = null;
    s.addEventListener('input', e => {
      UI.duesQuery = e.target.value; UI.duesLimit = ROW_PAGE;
      const p = e.target.selectionStart;
      if (tm) clearTimeout(tm);
      tm = setTimeout(() => { tm = null; render(); const n = $('#duesSearch'); if (n){ n.focus(); n.setSelectionRange(p, p); } }, 150);
    });
  }
  $$('[data-dues-filter]').forEach(b => b.addEventListener('click', () => {
    UI.duesFilter = b.dataset.duesFilter; UI.duesLimit = ROW_PAGE; render();
  }));
  const x = $('#btnDuesExport'); if (x) x.addEventListener('click', exportDuesCsv);
  const c = $('#btnDuesCopy'); if (c) c.addEventListener('click', copyDuesMessages);
  const w = $('#btnDuesWa'); if (w) w.addEventListener('click', sendBatchWhatsApp);
  const more = $('#btnMoreDues'); if (more) more.addEventListener('click', () => { UI.duesLimit = pageLimit('duesLimit') + ROW_PAGE; render(); });
  $$('[data-view-member]').forEach(b => b.addEventListener('click', () => viewMember(b.dataset.viewMember)));
};

/* ط¥ظ‚ظ„ط§ط¹ ط§ظ„ظ…ط²ط§ظ…ظ†ط© ط§ظ„ط³ط­ط§ط¨ظٹط© (ط¨ط¯ظˆظ† طھط£ط®ظٹط± ظپطھط­ ط§ظ„طھط·ط¨ظٹظ‚) */
function localSeedPath(){
  const h = location.hostname;
  return (location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || h === '[::1]')
    ? 'seed-data.json' : null;
}
/* ط¹ظ†ط¯ ط؛ظٹط§ط¨ ط§ظ„ط¨ظٹط§ظ†ط§طھ (ط¬ظ‡ط§ط² ط¬ط¯ظٹط¯) ظ†ط­ط§ظˆظ„ طھط­ظ…ظٹظ„ ط§ظ„ط¨ط°ط±ط© ط§ظ„ظ…ط­ظ„ظٹط© ظ‚ط¨ظ„ ط§ظ„ظ…ط²ط§ظ…ظ†ط© */
async function tryLocalSeed(){
  const p = localSeedPath();
  if (!p || (DB.transactions && DB.transactions.length)) return false;
  try{
    const res = await fetch(p, { cache: 'no-store' });
    if (!res.ok) return false;
    const seed = await res.json();
    if (!seed || !seed.transactions || !seed.transactions.length) return false;
    DB.transactions = seed.transactions.map(o => Object.assign({}, o));
    DB.expenses = (seed.expenses || []).map(o => Object.assign({}, o));
    saveDB();
    if (USER){ renderNav(); render(); }
    toast('طھظ… طھط­ظ…ظٹظ„ ط§ظ„ط¨ظٹط§ظ†ط§طھ ط§ظ„ظ…ط­ظ„ظٹط©', 'ok');
    return true;
  }catch(e){ return false; }
}

const deferBoot = (fn, ms) => {
  const run = () => { try { fn(); } catch(e) { console.warn('boot', e); } };
  if (typeof requestIdleCallback === 'function') setTimeout(() => requestIdleCallback(run, { timeout: ms }), ms);
  else setTimeout(run, ms);
};
deferBoot(() => { if (typeof tryLocalSeed === 'function') tryLocalSeed(); }, 1500);
deferBoot(() => { if (typeof cloudInit === 'function') cloudInit(); }, 2500);

init();

