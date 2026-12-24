/* =========================================================
   نظام إدارة الجيم  -  Gym Management System
   ========================================================= */
'use strict';

const STORE_KEY = 'gym_db_v1';
const SESSION_KEY = 'gym_session_v1';

const MODULES = [
  { id:'dashboard',    label:'لوحة التحكم',          ico:'📊', group:'عام'   },
  { id:'notifications',label:'الإشعارات والتنبيهات', ico:'📣', group:'عام'   },
  { id:'members',      label:'الأعضاء',              ico:'👥', group:'الإدارة' },
  { id:'plans',        label:'الباقات والخطط',       ico:'📦', group:'الإدارة' },
  { id:'subscriptions',label:'الاشتراكات',           ico:'🎫', group:'الإدارة' },
  { id:'attendance',   label:'الحضور',               ico:'✅', group:'الإدارة' },
  { id:'gates',        label:'البوابة والكاميرات',   ico:'🚧', group:'الإدارة' },
  { id:'coaches',      label:'المدربون والأقسام',    ico:'🏋️', group:'الإدارة' },
  { id:'dues',         label:'المستحقات والتحصيل',   ico:'💰', group:'المالي' },
  { id:'payments',     label:'المدفوعات',            ico:'💳', group:'المالي' },
  { id:'expenses',     label:'المصروفات',            ico:'🧾', group:'المالي' },
  { id:'reports',      label:'التقارير',             ico:'📈', group:'المالي' },
  { id:'users',        label:'المستخدمون والصلاحيات',ico:'🔐', group:'النظام' },
  { id:'audit',        label:'سجل التدقيق',          ico:'📝', group:'النظام' },
  { id:'settings',     label:'الإعدادات',            ico:'⚙️', group:'النظام' }
];

const PERMS = ['view','add','edit','delete'];
const PERM_LABEL = { view:'عرض', add:'إضافة', edit:'تعديل', delete:'حذف' };

/* وحدات حساب العضو (بوابة العميل) */
const MEMBER_MODULES = [
  { id:'portal',        label:'حسابي',        ico:'🏠', group:'حسابي' },
  { id:'portalNotif',   label:'إشعاراتي',     ico:'🔔', group:'حسابي' },
  { id:'portalCard',    label:'كارت العضوية', ico:'🎫', group:'حسابي' },
  { id:'portalProfile', label:'إعداداتي',     ico:'⚙️', group:'حسابي' }
];
const MEMBER_MODULE_IDS = MEMBER_MODULES.map(m => m.id);

const DEFAULT_ROLES = {
  admin: { label:'مدير النظام', locked:true, perms:null },
  manager: { label:'مدير عام / مشرف', locked:false, perms:{
    dashboard:'vaed', notifications:'vaed', members:'vaed', plans:'vaed', subscriptions:'vaed', dues:'vaed', payments:'vaed',
    attendance:'vae', gates:'vaed', expenses:'vaed', coaches:'vae', reports:'vaed',
    users:'v', audit:'v', settings:'vaed' }},
  cashier: { label:'كاشير استقبال', locked:false, perms:{
    dashboard:'v', notifications:'vae', members:'vae', plans:'v', subscriptions:'vae', dues:'vae', payments:'vae', attendance:'va',
    gates:'v', expenses:'va', coaches:'v', reports:'v', users:'', audit:'', settings:'' }},
  trainer: { label:'مدرب', locked:false, perms:{
    dashboard:'v', notifications:'vae', members:'v', plans:'v', subscriptions:'v', dues:'v', payments:'', attendance:'vae',
    gates:'v', expenses:'', coaches:'v', reports:'', users:'', audit:'', settings:'' }},
  reception: { label:'استقبال', locked:false, perms:{
    dashboard:'v', notifications:'vaed', members:'vaed', plans:'v', subscriptions:'vae', dues:'vae', payments:'va', attendance:'vae',
    gates:'va', expenses:'', coaches:'v', reports:'', users:'', audit:'', settings:'' }}
};

const DEFAULT_SETTINGS = { gymName:'اسبــاير جيم', phone:'', address:'', currency:'ج.م',
                sessionMonths:3, expirySoonDays:15, seasonYear:2026, passDays:90, passNotifyDays:5,
                gymLogo:'', whatsappTemplate:'مرحباً {name}، نود تذكيرك بأن اشتراكك في {gym} {status}. تاريخ الانتهاء: {end}. المتبقي: {due} {currency}.', receiptFooter:'شكراً لزيارتكم' };

const DEFAULT_USERS = [
  { id:1, username:'admin',     pass:'admin123',     name:'مدير النظام', role:'admin',     active:true },
  { id:2, username:'manager',   pass:'manager123',   name:'المدير العام', role:'manager',   active:true },
  { id:3, username:'cashier',   pass:'cashier123',   name:'أمين الصندوق', role:'cashier',   active:true },
  { id:4, username:'trainer',   pass:'trainer123',   name:'المدرب',       role:'trainer',   active:true },
  { id:5, username:'reception', pass:'reception123', name:'الاستقبال',    role:'reception', active:true }
];

const MONTH_LABEL = { 1:'يناير', 2:'فبراير', 3:'مارس', 4:'ابريل', 5:'مايو', 6:'يونيو',
                      7:'يوليو', 8:'اغسطس', 9:'سبتمبر', 10:'أكتوبر', 11:'نوفمبر', 12:'ديسمبر' };
const MONTH_EN = ['','January','February','March','April','May','June','July','August','September','October','November','December'];
function pad2(n){ n = Number(n)||0; return (n < 10 ? '0' : '') + n; }
/* زيادة/إنقاص أيام من تاريخ بصيغة 'YYYY-MM-DD' */
function addDays(iso, n){
  const d = new Date(String(iso).slice(0, 10) + 'T00:00:00');
  d.setDate(d.getDate() + (Number(n) || 0));
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

/* ---------------------------------------------------------
   تحميل المكتبات الثقيلة عند الحاجة فقط (لتسريع فتح التطبيق)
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
/* الفترة = 'YYYY-MM' (مع بقاء month رقمي لتوافق البيانات القديمة) */
function periodOf(x){
  if (!x) return '';
  if (x.year && x.month) return Number(x.year) + '-' + pad2(x.month);
  if (x.date && String(x.date).length >= 7) return String(x.date).slice(0, 7);
  if (x.month) return String(x.month);
  return '';
}
function periodLabel(p){
  if (!p || p === 'all') return 'كل الشهور';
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
function periodBadge(x){ const p = periodOf(x); return p ? periodLabel(p) : '—'; }
function dataPeriods(){
  if (_periodsCache) return _periodsCache;
  const set = new Set();
  DB.transactions.forEach(t => { const p = periodOf(t); if (p) set.add(p); });
  DB.expenses.forEach(e => { const p = periodOf(e); if (p) set.add(p); });
  _periodsCache = Array.from(set).sort();
  return _periodsCache;
}
const PAY_METHODS = [
  { key:'cash',     label:'كاش',          color:'#22c55e' },
  { key:'visa',     label:'فيزا',         color:'#3b82f6' },
  { key:'instapay', label:'انستا باي',    color:'#a855f7' },
  { key:'vodafone', label:'فودافون كاش',  color:'#f59e0b' }
];

/* ---------------------------------------------------------
   Helpers
--------------------------------------------------------- */
const $  = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
  ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const fmt = n => (n == null || isNaN(n)) ? '0' : Math.round(Number(n)).toLocaleString('en-US');
const money = n => fmt(n) + ' ' + (DB ? DB.settings.currency : 'ج.م');
const pad = n => String(n).padStart(2,'0');
const isoDate = d => d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate());
const todayISO = () => isoDate(new Date());
const fmtDate = iso => iso ? String(iso).split('-').reverse().join('/') : '—';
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
/* مقارنة التليفون بغض النظر عن الصفر الأول (الشيت يخزن بدون صفر) */
function canonPhone(s){ return normPhone(s).replace(/^0+/, ''); }

/* توحيد «القسم / النوع» — يجمع الأخطاء الإملائية (FITTNESS ↔ FITNESS) */
function normType(s){
  const v = String(s == null ? '' : s).trim().toUpperCase();
  if (!v) return '';
  if (v === 'FITTNESS' || v === 'FITNES') return 'FITNESS';
  if (v === 'BODY BUILDING') return 'BODYBUILDING';
  if (v === 'CONDTIONING') return 'CONDITIONING';
  return v;
}
const TYPE_BASE = ['BODYBUILDING','FITNESS','CONDITIONING'];
/* كل الأقسام — الأقسام الأساسية دائمًا + أي قسم آخر موجود في البيانات */
function allTypes(){
  if (_typesCache) return _typesCache;
  const seen = new Set();
  (DB && DB.transactions || []).forEach(t => { const v = normType(t.type); if (v) seen.add(v); });
  const rest = Array.from(seen).filter(v => TYPE_BASE.indexOf(v) < 0).sort();
  _typesCache = TYPE_BASE.concat(rest);
  return _typesCache;
}
/* الإيراد لكل قسم — يغطي كل الاشتراكات حتى يساوي إجمالي المبيعات بالظبط */
function deptBreakdown(txs){
  const map = new Map();
  const noType = { name:'غير محدد', count:0, value:0, members:new Set() };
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
   بحث موحّد «متطابق» — يُوحَّد النص العربي والإنجليزي والأرقام
   حتى يعطي نفس النتيجة مهما اختلفت الهمزات/التاء المربوطة/الألف
--------------------------------------------------------- */
function normText(s){
  return String(s == null ? '' : s)
    .replace(/[\u0660-\u0669]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x0660 + 48)) /* ٠-٩ → 0-9 */
    .replace(/[\u06F0-\u06F9]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x06F0 + 48)) /* ۰-۹ → 0-9 */
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')   /* تشكيل + تطويل */
    .replace(/[\u0623\u0625\u0622\u0671\u0627]/g, '\u0627') /* أ إ آ ٱ ا → ا */
    .replace(/\u0649/g, '\u064A')                  /* ى → ي */
    .replace(/\u0629/g, '\u0647')                  /* ة → ه */
    .replace(/\u0624/g, '\u0648')                  /* ؤ → و */
    .replace(/\u0626/g, '\u064A')                  /* ئ → ي */
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}
/* حقل واحد يطابق النص (عربي/إنجليزي) أو الأرقام (تليفون/رقم عضوية) */
function fieldHit(q, nq, cq, val){
  const p = val == null ? '' : String(val);
  if (nq && normText(p).indexOf(nq) >= 0) return true;
  if (cq.length >= 3){
    const cp = canonPhone(p);
    if (cp.length >= cq.length && cp.indexOf(cq) >= 0) return true;
  }
  return false;
}
/* q = نص البحث ، parts = الحقول المراد البحث فيها */
function matchQuery(q, parts){
  const nq = normText(q);
  if (!nq) return true;
  const cq = canonPhone(q);
  for (const raw of (parts || [])){ if (fieldHit(q, nq, cq, raw)) return true; }
  return false;
}
function queryParts(q){ return { nq: normText(q), cq: canonPhone(q) }; }
/* مطابقة تامة (للفتح المباشر من شريط البحث / الباركود) */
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
/* تطابق كود العضوية (يتجاهل فرق حالة الأحرف والأصفار البادئة) */
function sameCode(a, b){
  const x = normText(a), y = normText(b);
  if (!x || !y) return false;
  if (x === y) return true;
  if (/^\d+$/.test(x) && /^\d+$/.test(y)) return x.replace(/^0+/, '') === y.replace(/^0+/, '');
  return false;
}
/* ترتيب نتائج البحث حسب الدقة: الكود المطابق تمامًا أولًا ثم التليفون ثم الاسم... */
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
   كاشات الأداء — تُبطَل تلقائيًا مع أي تعديل في البيانات
--------------------------------------------------------- */
const ROW_PAGE = window.innerWidth < 768 ? 50 : 120;  /* عدد الصفوف المعروضة أولًا (تقليل الحمل على الموبايل) — ثم +ROW_PAGE مع «عرض المزيد» */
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

/* إصدار البيانات المضمّنة — يُستبدل transactions/expenses تلقائيًا عند تغيّره مع الحفاظ على باقي البيانات */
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
      { id:1, title:'مرحبًا بك في نظام إدارة الجيم', body:'من شاشة الإشعارات يمكنك إرسال تنبيهات للأعضاء عبر واتساب أو الإيميل.', to:'all', at:new Date().toISOString(), seen:true },
      { id:2, title:'تنبيه قرب انتهاء الاشتراك', body:'ستظهر هنا تلقائيًا كل الإشعارات الجديدة الخاصة بالأعضاء (انتهاء الاشتراك، تجديد الحصص، اقتراب صلاحية الكارت).', to:'all', at:new Date().toISOString(), seen:true }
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
  /* صلاحيات الأقسام الجديدة (البوابة، الإشعارات...) للأدوار المحفوظة قديمًا */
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
        /* تحديث البيانات المضمّنة (حسابات.xlsx) مع الحفاظ على الحسابات والإشعارات والحصص والصلاحيات
           حماية: ما نستبدلش بيانات موجودة ببذرة فاضية (النشر بدون بيانات) */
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
/* --- Member photos in IndexedDB (keeps localStorage small) --- */
const PHOTO_DB = 'gym_photos_v1';
const PHOTO_STORE = 'photos';
function photoDbOpen(){
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('no idb'));
    const req = indexedDB.open(PHOTO_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(PHOTO_STORE)) db.createObjectStore(PHOTO_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('idb open failed'));
  });
}
let _photoDbP = null;
function photoDb(){ return _photoDbP || (_photoDbP = photoDbOpen().catch(e => { _photoDbP = null; throw e; })); }
async function idbPhotoSet(key, val){
  try{
    const db = await photoDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).put(val, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }catch(_){ return false; }
}
async function idbPhotoGet(key){
  try{
    const db = await photoDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readonly');
      const req = tx.objectStore(PHOTO_STORE).get(key);
      req.onsuccess = () => resolve(req.result || '');
      req.onerror = () => reject(req.error);
    });
  }catch(_){ return ''; }
}
async function idbPhotoDel(key){
  try{
    const db = await photoDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }catch(_){ return false; }
}
function memberPhotoId(key, kind){ return 'member:' + key + ':' + kind; }
function isDataImage(v){ return typeof v === 'string' && v.startsWith('data:image'); }
async function hydrateMemberPhotos(){
  const members = Array.isArray(DB.members) ? DB.members : [];
  let changed = false;
  for (const m of members){
    const key = m.key || (typeof memberKeyFromRec === 'function' ? memberKeyFromRec(m) : '');
    if (!key) continue;
    if (isDataImage(m.photo)){
      const ok = await idbPhotoSet(memberPhotoId(key,'photo'), m.photo);
      if (ok){ m.photoIdb = 1; changed = true; }
    } else if (!isDataImage(m.photo) && m.photoIdb){
      const v = await idbPhotoGet(memberPhotoId(key,'photo'));
      if (v) { m.photo = v; }
    }
    if (isDataImage(m.cardPhoto)){
      const ok = await idbPhotoSet(memberPhotoId(key,'cardPhoto'), m.cardPhoto);
      if (ok){ m.cardPhotoIdb = 1; changed = true; }
    } else if (!isDataImage(m.cardPhoto) && m.cardPhotoIdb){
      const v = await idbPhotoGet(memberPhotoId(key,'cardPhoto'));
      if (v) { m.cardPhoto = v; }
    }
  }
  if (changed){
    try { flushDB(); } catch(_){}
  }
  try { if (typeof render === 'function' && document.getElementById('appScreen') && !document.getElementById('appScreen').classList.contains('hidden')) render(); } catch(_){}
}

let _saveTimer = null;
function flushDB(){
  if (_saveTimer){ clearTimeout(_saveTimer); _saveTimer = null; }
  try{
    const json = JSON.stringify(DB, (k, v) => {
      // Strip large data images from localStorage only when safely stored in IndexedDB
      if ((k === 'photo' || k === 'cardPhoto') && isDataImage(v)) {
        const parent = this;
        const flag = k === 'photo' ? parent && parent.photoIdb : parent && parent.cardPhotoIdb;
        return flag ? '' : v;
      }
      return v;
    });
    localStorage.setItem(STORE_KEY, json);
  }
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
  DB = defaultDB(); saveDB({immediate:true});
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
  const hasSessionPlan = (member.packages||[]).some(x => /ses|session|حص|pt/i.test(String(x||''))) || (member.sessions > 0);
  if (bal === null && !hasSessionPlan) return { ok:true, tracked:false };
  const cur = bal === null ? 0 : bal;
  if (cur <= 0) return { ok:false, tracked:true, balance:0, reason:'لا يوجد رصيد حصص متبقي' };
  setMemberSessionBalance(member.key, cur - 1);
  logAudit('session-use','member', member.key, (member.name||'') + ' -1 (' + (source||'attendance') + ') المتبقي=' + (cur-1));
  return { ok:true, tracked:true, balance:cur-1 };
}

/* -- 게이트_accessDecision -- يحدد هل يُسمح للعضو بدخول البوابة */
function gateAccessDecision(member){
  if (!member) return { ok:false, reason:'بيانات membre غير كاملة' };
  // 1. تحقق من حالة الاشتراك
  const status = member.statusManual || member.status;
  if (status === 'expired') return { ok:false, reason:'انتهى الاشتراك' };
  if (status === 'soon') return { ok:false, reason:'قارب على الانتهاء — يجدد الاشتراك' };
  // 2. التحقق من رصيد الحصص (إذا تم تتبعه)
  const bal = getMemberSessionBalance(member.key);
  if (bal !== null && bal <= 0) return { ok:false, reason:'لا يوجد رصيد حصص متبقي' };
  // 3. التحقق من تاريخ الانتهاء التلقائي
  const endDate = member.endDate;
  if (endDate) {
    const d = daysBetween(todayISO(), endDate);
    if (d < 0) return { ok:false, reason:'انتهى الاشتراك في ' + fmtDate(endDate) };
    if (d <= Number(DB.settings.expirySoonDays || 15)) return { ok:false, reason:'قارب على الانتهاء — يتبقى ' + (d+1) + ' يوم' };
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
  logAudit('export','backup','','تصدير نسخة احتياطية كاملة');
  saveDB();
  toast('تم تنزيل النسخة الاحتياطية');
}
function importFullBackup(file, mode){
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة الملف'));
    reader.onload = () => {
      try{
        const payload = JSON.parse(String(reader.result||''));
        const incoming = payload && payload.db ? payload.db : payload;
        if (!incoming || !Array.isArray(incoming.transactions)) throw new Error('ملف النسخة الاحتياطية غير صالح');
        if (mode === 'replace'){
          DB = migrateDB(incoming);
          bumpDataRev(); saveDB();
          logAudit('import','backup','','استعادة نسخة احتياطية (استبدال)');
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
          logAudit('import','backup','','استعادة نسخة احتياطية (دمج)');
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
  active:{ label:'نشط',      cls:'b-ok'   },
  soon:  { label:'قارب الانتهاء', cls:'b-warn' },
  expired:{label:'منتهي',    cls:'b-bad'  },
  oneoff:{ label:'اشتراك لمرة واحدة', cls:'b-mut' }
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
  /* فهارس بحث سريعة: المفتاح / التليفون / رقم العضوية / الاسم (الأحدث أولًا عند التكرار) */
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
      '<span>' + esc(u.name) + ' <b>· ' + esc(DEFAULT_ROLES[u.role].label) + '</b></span>' +
      '<span class="cred">' + u.username + ' / ' + u.pass + '</span>' +
    '</div>').join('') +
    '<div class="demo-row member-hint">' +
      '<span>👤 حساب عضو: <b>رقم التليفون + كلمة المرور</b> (تُنشأ من شاشة الأعضاء)</span>' +
      '<span class="cred">01xxxxxxxxx / 1234</span>' +
    '</div>';
}

/* --- حسابات الأعضاء --- */
function memberAccounts(){ return DB.accounts || (DB.accounts = []); }
function findAccountByPhone(phone){
  const p = canonPhone(phone);
  if (!p) return null;
  return memberAccounts().find(a => canonPhone(a.phone) === p);
}
function createAccountFor(member, pass){
  const p = canonPhone(member.phone);
  if (!p) return { ok:false, msg:'لا يوجد رقم تليفون لهذا العضو' };
  let acc = findAccountByPhone(p);
  const pwd = String(pass || '1234');
  if (pwd.length < 4) return { ok:false, msg:'كلمة المرور 4 أرقام على الأقل' };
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
    if (!u.active){ $('#loginError').textContent = 'هذا الحساب موقوف، راجع مدير النظام'; $('#loginError').classList.remove('hidden'); return false; }
    $('#loginError').textContent = 'اسم المستخدم أو كلمة المرور غير صحيحة';
    $('#loginError').classList.add('hidden');
    USER = u;
    try{ localStorage.setItem(SESSION_KEY, u.username); }catch(e){}
    enterApp();
    return true;
  }
  // محاولة الدخول كعضو (رقم التليفون)
  const acc = findAccountByPhone(username);
  if (acc && acc.pass === String(pass)){
    if (!acc.active){ $('#loginError').textContent = 'حساب هذا العضو موقوف'; $('#loginError').classList.remove('hidden'); return false; }
    $('#loginError').classList.add('hidden');
    USER = { kind:'member', username:normPhone(acc.phone), name:acc.name || 'عضو',
             phone:normPhone(acc.phone), memberId:acc.memberId || '', role:'member' };
    try{ localStorage.setItem(SESSION_KEY, 'member:' + normPhone(acc.phone)); }catch(e){}
    enterApp();
    return true;
  }
  $('#loginError').textContent = 'اسم المستخدم أو كلمة المرور غير صحيحة';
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
  $('#uRole').textContent = isMember() ? 'عضو' : ((roleRec(USER.role)||{}).label || '');
  $('#uAvatar').textContent = (USER.name||'?').trim().charAt(0);
  if (!can(PAGE,'view')){
    const first = modulesForUser().find(m => can(m.id,'view'));
    PAGE = first ? first.id : 'dashboard';
  }
  renderNav();
  render();
  /* Defer gate polling so first paint stays fast */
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
  if (!can(page,'view')) { toast('ليس لديك صلاحية لعرض هذا القسم', 'err'); return; }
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
  return '<div class="access-denied"><div class="ad-ico">🔒</div>' +
    '<h3>ليس لديك صلاحية الدخول لهذا القسم</h3>' +
    '<p class="mut">تواصل مع مدير النظام لمنحك الصلاحية من شاشة «المستخدمون والصلاحيات».</p></div>';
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
  let h = withAll ? '<option value="all">كل الشهور</option>' : '';
  const ps = dataPeriods().slice().reverse();
  if (!withAll && ps.length && ps.indexOf(String(sel)) < 0) sel = ps[0];
  ps.forEach(p => { h += '<option value="' + p + '"' + (String(sel) === p ? ' selected' : '') + '>' + periodLabel(p) + '</option>'; });
  return h;
}
function typeBadge(t){
  const map = { BODYBUILDING:'b-acc', FITNESS:'b-blue', CONDITIONING:'b-purple' };
  return '<span class="badge ' + (map[t] || 'b-mut') + '">' + esc(t || 'غير محدد') + '</span>';
}
function noRow(cols){ return '<tr><td colspan="' + cols + '" class="empty"><div class="e-ico">📭</div>لا توجد بيانات</td></tr>'; }
function deniedBtn(){ return ''; }

/* =========================================================
   لوحة التحكم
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
    + '<b style="color:#92400e">⚠️ تنبيه: ' + soonCount + ' Member(s) soon to expire</b>'
    + '<div class="small mut" style="margin-top:4px; color:#92400e">Auto-WhatsApp reminders will be sent — Review "Dues" list</div>'
    + '</div>' : '';

  const soonList = ms.filter(m => m.status === 'soon')
    .sort((a,b) => (a.endDate||'').localeCompare(b.endDate||'')).slice(0, 7);

  const latest = DB.transactions.slice().sort((a,b) => (b.date||'').localeCompare(a.date||'')).slice(0, 8);

  // Render Chart.js after mount (يُحمَّل المكتبة عند الحاجة فقط)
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
            datasets: [{ label: 'المبيعات', data: salesByMonth.map(x => x.value), backgroundColor: '#3b82f6', borderRadius: 6 }]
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
            datasets: [{ label: 'المصروفات', data: expByMonth.map(x => x.value), borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)', fill: true, tension: 0.3 }]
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
            datasets: [{ label: 'عدد الزيارات', data: hourCounts, borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.1)', fill: true, tension: 0.4 }]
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
  ${defaultPwUsers.length ? `<div class="notice warn">🔐 <b>تنبيه أمني:</b> يوجد ${defaultPwUsers.length} حساب بكلمة مرور افتراضية. غيّر كلمات المرور من صفحة <b>المستخدمون والصلاحيات</b>.</div>` : ''}  ${txs.length === 0 ? `<div class="notice warn">⚠️ لا توجد بيانات بعد على هذا الجهاز.
    ${cloudOnline() ? 'اضغط «مزامنة الآن» من شاشة الإعدادات لسحب البيانات من السحابة.'
      : 'اتصل بالمزامنة السحابية من شاشة الإعدادات، أو استورد نسخة احتياطية من نفس الشاشة.'}
    <button class="btn btn-sm" data-go="settings" style="margin-right:8px">فتح الإعدادات</button></div>` : ''}
  <div class="kpis">
    ${kpi('k-green', '🟢', 'حضور اليوم (Live)', fmt(todayAttCount), 'عضو تواجد اليوم بالجيم')}
    ${kpi('k-blue', '📊', 'نسبة التجديد', renewalRate + '%', 'نشط من إجمالي الأعضاء')}
    ${kpi('k-purple', '🎂', 'أعياد ميلاد اليوم', fmt(birthdaysToday.length), 'كل سنة وهم طيبين! 🎉')}
    ${kpi('', '👥', 'إجمالي الأعضاء', fmt(ms.length), fmt(active) + ' نشط · ' + fmt(expired) + ' منتهي')}
    ${kpi('k-yellow', '⏳', 'قاربون على الانتهاء', fmt(soon), 'خلال ' + DB.settings.expirySoonDays + ' يوم')}
    ${kpi('k-green', '💰', 'إجمالي المبيعات', fmt(totalSales), 'لجميع الشهور')}
    ${kpi('k-red', '🧾', 'إجمالي المصروفات', fmt(totalExp), 'لجميع الشهور')}
    ${kpi('k-blue', '📈', 'صافي الربح', fmt(totalSales - totalExp), 'المبيعات − المصروفات')}
  </div>

  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>📊 المبيعات الشهرية</h3><span class="badge b-acc">${DB.settings.currency}</span></div>
      <div class="panel-body" style="height:240px; position:relative;"><canvas id="salesChartCanvas"></canvas></div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>⏰ أوقات الذروة (آخر 30 يوم)</h3></div>
      <div class="panel-body" style="height:240px; position:relative;"><canvas id="peakChartCanvas"></canvas></div>
    </div>
  </div>

  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>💳 توزيع طرق الدفع</h3></div>
      <div class="panel-body" style="height:240px; position:relative;"><canvas id="payChartCanvas"></canvas></div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>⏳ اشتراكات قاربت على الانتهاء</h3>
        <button class="btn btn-sm" data-go="members">عرض الكل</button></div>
      <div class="panel-body" style="padding:0">
        ${soonList.length ? soonList.map(m => `
          <div class="list-row">
            <div class="avatar" style="width:34px;height:34px;font-size:14px">${esc((m.name||'?').charAt(0))}</div>
            <div class="lr-main">
              <div class="lr-title">${esc(m.name)}</div>
              <div class="lr-sub">${esc(m.phone || 'بدون تليفون')} · ${fmtDate(m.endDate)}</div>
            </div>
            <span class="badge b-warn">${daysBetween(todayISO(), m.endDate)} يوم</span>
          </div>`).join('')
          : '<div class="empty"><div class="e-ico">🎉</div>لا توجد اشتراكات قاربة على الانتهاء</div>'}
      </div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>🆕 آخر عمليات الاشتراك</h3>
      <button class="btn btn-sm" data-go="subscriptions">عرض الكل</button></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>التاريخ</th><th>العضو</th><th>الباقة</th><th>النوع</th>
          <th class="num">المبلغ</th><th class="num">مدفوع</th><th class="num">متبقي</th><th>الشهر</th></tr></thead>
        <tbody>
        ${latest.map(t => `<tr>
          <td class="nowrap">${fmtDate(t.date)}</td>
          <td><b>${esc(t.name)}</b><div class="small mut">${esc(t.phone||'')}</div></td>
          <td>${esc(t.duration||'—')}</td>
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
   الأعضاء
========================================================= */
PAGES.members = function(){
  // quick actions bar injected
  const _membersHeaderExtra = can('members','add') ? '<button class="btn btn-accent" id="addMemberProfileBtn" style="margin-inline-start:8px">+ ملف عضو</button>' : '';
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
    💾 تم تحميل <b>${fmt(all.length)}</b> عضو من ملف الإكسل المرفق
    (<b>Gym_October_Sales_Final</b>) ليشمل شهري أكتوبر ونوفمبر وديسمبر.
    يمكنك إضافة أعضاء جدد أو استيراد ملف CSV آخر في أي وقت.
  </div>

  <div class="panel">
    <div class="panel-head">
      <h3>👥 قائمة الأعضاء <span class="mut small">(عرض ${fmt(shown.length)} من ${fmt(list.length)} — إجمالي ${fmt(all.length)})</span></h3>
      <div class="toolbar">
        <input class="input search" id="mSearch" placeholder="🔎 اسم / تليفون / رقم عضوية..." value="${esc(UI.memberQuery)}">
        <select class="select" id="mStatus">
          <option value="all">كل الحالات</option>
          ${Object.keys(STATUS_META).map(k => '<option value="' + k + '"' + (UI.memberStatus===k?' selected':'') + '>' + STATUS_META[k].label + '</option>').join('')}
        </select>
        <select class="select" id="mType">
          <option value="all">كل الأقسام</option>
          ${(() => { const ts = allTypes().slice();
            if (UI.memberType !== 'all' && UI.memberType !== '__none__' && ts.indexOf(UI.memberType) < 0) ts.push(UI.memberType);
            let h = ts.map(x => '<option value="' + esc(x) + '"' + (UI.memberType===x?' selected':'') + '>' + esc(x) + '</option>').join('');
            if (UI.memberType === '__none__' || all.some(m => !m.types.length))
              h += '<option value="__none__"' + (UI.memberType==='__none__'?' selected':'') + '>غير محدد</option>';
            return h; })()}
        </select>
        <span class="sp"></span>
        <button class="btn" id="btnScanMember">📷 مسح باركود</button>
        ${canAdd ? '<button class="btn btn-accent" id="btnAddMember">➕ إضافة عضو</button>' : ''}
        <button class="btn" id="btnImportCsv">📥 استيراد CSV</button>
        <button class="btn" id="btnExportMembers">📤 تصدير CSV</button>
        <button class="btn btn-accent" id="btnExportMembersExcel">📊 تصدير Excel</button>
        ${can('notifications','add') ? '<button class="btn" id="btnExportWhitelist">📱 كشف Numbers واتساب</button>' : ''}
      </div>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr>
          <th>#</th><th>الاسم</th><th>التليفون</th><th>رقم العضوية</th><th>الأقسام</th>
          <th class="num">اشتراكات</th><th class="num">إجمالي</th><th class="num">مدفوع</th><th class="num">متبقي</th>
          <th>آخر اشتراك</th><th>الانتهاء</th><th>الحالة</th><th></th>
        </tr></thead>
        <tbody>
        ${shown.length ? shown.map((m, i) => `<tr>
          <td class="num mut">${i+1}</td>
          <td><b>${esc(m.name)}</b>${m.memberNo ? '<div class="small mut">ID ' + esc(m.memberNo) + '</div>' : ''}</td>
          <td class="nowrap mono">${esc(m.phone || '—')}</td>
          <td class="num">${esc(m.memberNo || '—')}</td>
          <td>${m.types.map(typeBadge).join(' ')}</td>
          <td class="num">${m.txCount}</td>
          <td class="num">${fmt(m.total)}</td>
          <td class="num" style="color:#7ef0a8">${fmt(m.paid)}</td>
          <td class="num" style="color:${m.due>0?'#ff9d9d':'#8ea0bd'}">${fmt(m.due)}</td>
          <td class="nowrap">${fmtDate(m.lastDate)}</td>
          <td class="nowrap">${m.endDate ? fmtDate(m.endDate) : '—'}</td>
          <td><span class="badge ${STATUS_META[m.status].cls}">${STATUS_META[m.status].label}</span></td>
          <td><div class="row-actions">
            <button class="btn btn-sm" data-view-member="${esc(m.key)}">👁</button>
            <button class="btn btn-sm" data-card-member="${esc(m.key)}" title="كارت وباركود">🎫</button>
            <button class="btn btn-sm" data-profile-member="${esc(m.key)}" title="ملف العضو">ملف</button>
            ${canNotif ? '<button class="btn btn-sm" data-notify-member="' + esc(m.key) + '" title="إرسال إشعار">📣</button>' : ''}
            ${canEd ? '<button class="btn btn-sm" data-edit-member="' + esc(m.key) + '">✏️</button>' : ''}
            ${canDel ? '<button class="btn btn-sm btn-danger" data-del-member="' + esc(m.key) + '">🗑</button>' : ''}
          </div></td>
        </tr>`).join('') : noRow(13)}
        </tbody>
      </table>
    </div>
    ${list.length > shown.length ? `<div class="more-wrap"><button class="btn" id="btnMoreMembers">▼ عرض المزيد (${fmt(list.length - shown.length)} متبقي)</button></div>` : ''}
  </div>`;
};

AFTER.members = function(){
  /* البحث (مع إعادة التركيز بعد إعادة الرسم) */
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
  /* الفلاتر */
  const st = $('#mStatus'); if (st) st.addEventListener('change', e => { UI.memberStatus = e.target.value; UI.memberLimit = ROW_PAGE; render(); });
  const ty = $('#mType');   if (ty) ty.addEventListener('change', e => { UI.memberType = e.target.value; UI.memberLimit = ROW_PAGE; render(); });
  /* عرض المزيد */
  const more = $('#btnMoreMembers'); if (more) more.addEventListener('click', () => { UI.memberLimit = pageLimit('memberLimit') + ROW_PAGE; render(); });
  /* أزرار الشريط العلوي */
  const add = $('#btnAddMember'); if (add) add.addEventListener('click', () => openTxForm(null));
  const imp = $('#btnImportCsv'); if (imp) imp.addEventListener('click', importCsv);
  const exp = $('#btnExportMembers'); if (exp) exp.addEventListener('click', () => exportMembersCsv());
  const expEx = $('#btnExportMembersExcel'); if (expEx) expEx.addEventListener('click', () => exportMembersExcel());
  const sc = $('#btnScanMember'); if (sc) sc.addEventListener('click', () => openScanner(handleScanResult));
  const whitelistBtn = $('#btnExportWhitelist'); if (whitelistBtn) whitelistBtn.onclick = () => exportAllMembersWhitelist();
  /* أزرار الصفوف */
  $$('#view [data-view-member]').forEach(b => b.addEventListener('click', () => viewMember(b.dataset.viewMember)));
  $$('#view [data-card-member]').forEach(b => b.addEventListener('click', () => showMemberCard(b.dataset.cardMember)));
  $$('#view [data-profile-member]').forEach(b => b.addEventListener('click', () => openMemberProfileModal(b.dataset.profileMember)));
  $$('#view [data-edit-member]').forEach(b => b.addEventListener('click', () => editMember(b.dataset.editMember)));
  $$('#view [data-del-member]').forEach(b => b.addEventListener('click', () => delMember(b.dataset.delMember)));
  wireNotifyButtons();
  /* زر «+ ملف عضو» في رأس الصفحة */
  const addMp = $('#addMemberProfileBtn'); if (addMp) addMp.onclick = () => openMemberProfileModal();
  const head = document.querySelector('#view .page-head .page-actions') || document.querySelector('#view .page-head') || document.querySelector('#view .panel-head');
  if (head && !document.getElementById('addMemberProfileBtn2')){
    const b = document.createElement('button'); b.className = 'btn btn-accent'; b.id = 'addMemberProfileBtn2';
    b.style.marginInlineStart = '8px'; b.textContent = '+ ملف عضو'; b.onclick = () => openMemberProfileModal(); head.appendChild(b);
  }
};

/* ---------------------------------------------------------
   حصص العضو: سونا / بخار / InBody / جلسات مجانية (المتبقي)
--------------------------------------------------------- */
const QUOTA_KINDS = [
  { key:'sauna',  ico:'🧖', label:'جلسات السونا' },
  { key:'steam',  ico:'♨️', label:'جلسات البخار' },
  { key:'inbody', ico:'📏', label:'استخدام جهاز InBody' },
  { key:'free',   ico:'🎟️', label:'جلسات مجانية (Free)' }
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
/* مطابقة حساب الدخول بسجل العضو (تليفون أو رقم عضوية) */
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
  const prof = (typeof memberProfile === 'function') ? (memberProfile(key) || {}) : {};
  const cardPhoto = prof.cardPhoto || '';
  const body = `
    <div class="member-hero">
      <div class="avatar">${esc((m.name||'?').charAt(0))}</div>
      <div style="flex:1">
        <div style="font-size:19px;font-weight:800">${esc(m.name)}</div>
        <div class="mut small">${esc(m.phone || 'بدون تليفون')} · رقم عضوية ${esc(m.memberNo || '—')}</div>
      </div>
      <span class="badge ${STATUS_META[m.status].cls}" style="font-size:13px">${STATUS_META[m.status].label}</span>
    </div>
    ${cardPhoto ? `<div style="margin-top:12px"><div class="small mut" style="margin-bottom:6px">صورة البطاقة / الهوية</div><a href="${cardPhoto}" target="_blank" rel="noopener"><img src="${cardPhoto}" alt="صورة البطاقة" style="max-width:320px;max-height:200px;border-radius:10px;border:1px solid #ddd;object-fit:cover;cursor:pointer"></a></div>` : ''}
    <div class="stat-row" style="margin-top:16px">
      <div class="stat-box"><div class="s-lb">إجمالي الاشتراكات</div><div class="s-vl mono">${fmt(m.total)}</div></div>
      <div class="stat-box"><div class="s-lb">المدفوع</div><div class="s-vl mono" style="color:#7ef0a8">${fmt(m.paid)}</div></div>
      <div class="stat-box"><div class="s-lb">المتبقي</div><div class="s-vl mono" style="color:#ff9d9d">${fmt(m.due)}</div></div>
      <div class="stat-box"><div class="s-lb">عدد الاشتراكات</div><div class="s-vl mono">${m.txCount}</div></div>
    </div>
    <div class="stat-row" style="margin-top:10px">
      <div class="stat-box"><div class="s-lb">أول اشتراك</div><div class="s-vl">${fmtDate(m.joinDate)}</div></div>
      <div class="stat-box"><div class="s-lb">آخر اشتراك</div><div class="s-vl">${fmtDate(m.lastDate)}</div></div>
      <div class="stat-box"><div class="s-lb">تاريخ الانتهاء</div><div class="s-vl">${m.endDate ? fmtDate(m.endDate) : '—'}</div></div>
    </div>
    <div style="margin-top:14px">
      ${m.types.map(typeBadge).join(' ')}
      ${m.packages.map(p => '<span class="chip">' + esc(p) + '</span>').join('')}
      ${m.discount.map(d => '<span class="chip" style="color:#ffc290">خصم: ' + esc(d) + '</span>').join('')}
      ${m.coaches.map(c => '<span class="chip" style="color:#9ec5ff">كوتش: ' + esc(c) + '</span>').join('')}
    </div>
    <h4 style="margin:18px 0 8px">🧖 حصص وجلسات <span class="mut small" style="font-weight:400">(المتبقي = الإجمالي − المستخدم)</span></h4>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>النوع</th><th class="num">الإجمالي</th><th class="num">المستخدم</th><th class="num">المتبقي</th></tr></thead>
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
      ? 'عدّل الأرقام ثم اضغط «💾 حفظ الحصص» — تظهر حصص العضو المتبقية له في بوابته الخاصة.'
      : 'لتعديل الحصص تحتاج صلاحية «تعديل» في قسم الأعضاء.'}</div>
    <h4 style="margin:18px 0 8px">📅 سجل الحضور <span class="mut small" style="font-weight:400">(تفصيلي + إحصاء التزام)</span></h4>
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
        + '<div class="stat-box"><div class="s-lb">إجمالي الحضور</div><div class="s-vl mono">'+fmt(att.length)+'</div></div>'
        + '<div class="stat-box"><div class="s-lb">هذا الشهر</div><div class="s-vl mono">'+fmt(monthCount)+'</div></div>'
        + '<div class="stat-box"><div class="s-lb">آخر 30 يوم</div><div class="s-vl mono">'+fmt(days30)+'</div></div>'
        + '<div class="stat-box"><div class="s-lb">آخر حضور</div><div class="s-vl">'+(last?fmtDate(last.date)+' '+esc(last.time||''):'—')+'</div></div>'
        + '<div class="stat-box"><div class="s-lb">رصيد الحصص</div><div class="s-vl mono">'+(bal===null?'غير متتبع':fmt(bal))+'</div></div>'
        + '</div>'
        + '<div class="tbl-wrap" style="max-height:220px"><table class="tbl"><thead><tr><th>التاريخ</th><th>الوقت</th><th>ملاحظة</th></tr></thead><tbody>'
        + (att.length ? att.slice(0,60).map(a=>'<tr><td>'+fmtDate(a.date)+'</td><td class="mono">'+esc(a.time||'—')+'</td><td>'+esc(a.note||'')+'</td></tr>').join('') : '<tr><td colspan="3" class="mut">لا يوجد حضور مسجل</td></tr>')
        + '</tbody></table></div>' + (att.length>60?'<div class="small mut" style="margin-top:6px">عرض آخر 60 سجل من '+att.length+'</div>':'');
    })()}

    <h4 style="margin:18px 0 8px">سجل الاشتراكات</h4>
    <div class="tbl-wrap" style="max-height:280px">
      <table class="tbl">
        <thead><tr><th>التاريخ</th><th>الباقة</th><th class="num">المبلغ</th><th class="num">متبقي</th><th>الشهر</th></tr></thead>
        <tbody>${txs.map(t => `<tr>
          <td>${fmtDate(t.date)}</td><td>${esc(t.duration||'—')}</td>
          <td class="num">${fmt(t.amount)}</td><td class="num">${fmt(t.remaining)}</td>
          <td><span class="badge b-mut">${periodBadge(t)}</span></td></tr>`).join('')}
        </tbody>
      </table>
    </div>`;
  openModal('بيانات العضو', body,
    '<button class="btn" onclick="closeModal()">إغلاق</button>' +
    '<button class="btn" id="mvCard">🎫 كارت + باركود</button>' +
    (canEditQ ? '<button class="btn btn-accent" id="mvQuotas">💾 حفظ الحصص</button>' : '') +
    (can('notifications','add') ? '<button class="btn btn-accent" id="mvNotify">📣 إرسال إشعار</button>' : '') +
    (canEditQ ? '<button class="btn btn-accent" id="mvEdit">✏️ تعديل البيانات</button>' : ''));
  /* تحديث المتبقي فورًا أثناء الكتابة */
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
    if (bad){ toast('أرقام غير صحيحة في الحصص', 'err'); return; }
    quotasDB()[key] = rec;
    saveDB(); closeModal(); toast('تم حفظ حصص العضو ✅');
  });
  const b = $('#mvEdit');
  if (b) b.addEventListener('click', () => { closeModal(); editMember(key); });
  const c = $('#mvCard');
  if (c) c.addEventListener('click', () => { closeModal(); showMemberCard(key); });
  const nt = $('#mvNotify');
  if (nt) nt.addEventListener('click', () => { closeModal(); openNotifyModal(key); });
  if (can('users','edit')) addAccountButton(key);
}

/* --- إنشاء حساب عضو لدخول التطبيق --- */
function addAccountButton(key){
  const foot = $('#modalFoot');
  if (!foot) return;
  const btn = document.createElement('button');
  btn.className = 'btn';
  btn.id = 'mvAccount';
  btn.textContent = '🔑 حساب الدخول';
  btn.addEventListener('click', () => { closeModal(); openAccountForm(key); });
  foot.appendChild(btn);
}
function openAccountForm(key){
  const m = findMember(key);
  if (!m) return;
  const existing = m.phone ? findAccountByPhone(m.phone) : null;
  const body = `
    <form id="modalForm" class="form-grid">
      <div class="full notice">سيتمكن العضو من الدخول على التطبيق باستخدام <b>رقم التليفون + كلمة المرور</b>
        ويرى بياناته وإشعاراته فقط.</div>
      <label class="field"><span>رقم التليفون (اسم المستخدم)</span>
        <input name="phone" dir="ltr" value="${esc(m.phone || '')}" placeholder="01xxxxxxxxx" required></label>
      <label class="field"><span>كلمة المرور (4 أرقام على الأقل)</span>
        <input name="pass" dir="ltr" value="${esc(existing ? existing.pass : '1234')}" required></label>
      <label class="field full"><span class="chk" style="width:fit-content">
        <input type="checkbox" name="active" ${(!existing || existing.active) ? 'checked' : ''}> الحساب فعّال</span></label>
      <div class="full small mut">الحساب الحالي: ${existing ? '<b class="mono">' + esc(existing.phone) + '</b> (سيتم تحديث كلمة المرور)' : '<b>لا يوجد</b> — سيتم إنشاؤه'}</div>
    </form>`;
  openModal('🔑 حساب عضو — ' + m.name, body,
    '<button class="btn" onclick="closeModal()">إلغاء</button>' +
    (existing ? '<button class="btn btn-danger" id="delAcc">🗑 إلغاء الحساب</button>' : '') +
    '<button class="btn btn-accent" id="saveAcc">💾 حفظ</button>');
  $('#saveAcc').addEventListener('click', () => {
    const f = $('#modalForm');
    const r = createAccountFor({ phone: f.phone.value, name: m.name, memberId: m.memberNo }, f.pass.value);
    if (!r.ok){ toast(r.msg, 'err'); return; }
    r.acc.active = f.active.checked;
    saveDB(); closeModal(); render(); toast('تم حفظ حساب العضو — الدخول برقم التليفون');
  });
  const d = $('#delAcc');
  if (d) d.addEventListener('click', () => {
    if (!confirm('إلغاء حساب الدخول لهذا العضو؟')) return;
    deleteAccount(existing.phone);
    closeModal(); render(); toast('تم إلغاء الحساب');
  });
}

/* إنشاء حساب عضو مباشرة من شاشة «المستخدمون» */
function openMemberAccPicker(){
  const list = buildMembers().filter(m => m.phone);
  if (!list.length){ toast('لا يوجد أعضاء بأرقام تليفونات', 'err'); return; }
  const opts = list.map((m,i) =>
    '<option value="' + i + '">' + esc(m.name) + ' — ' + esc(m.phone) +
    (m.memberNo ? ' (#' + esc(m.memberNo) + ')' : '') + '</option>').join('');
  const body = `
    <form id="modalForm" class="form-grid">
      <div class="full notice">اختر العضو لإنشاء/تحديث حساب دخول له.
        صلاحيات العضو محدودة: <b>يرى بياناته وإشعاراته وكارته فقط</b> ولا يرى أي قسم إداري.</div>
      <label class="field full"><span>العضو *</span>
        <select name="mem" id="accMemSel">${opts}</select></label>
      <label class="field"><span>رقم التليفون (اسم المستخدم)</span>
        <input name="phone" id="accPhone" dir="ltr" inputmode="numeric" required></label>
      <label class="field"><span>كلمة المرور</span>
        <input name="pass" id="accPass" dir="ltr" value="1234" required></label>
      <div class="full small mut" id="accHint"></div>
    </form>`;
  openModal('➕ إضافة حساب عضو', body,
    '<button class="btn" onclick="closeModal()">إلغاء</button><button class="btn btn-accent" id="saveMemberAcc">💾 حفظ الحساب</button>');
  const sel = $('#accMemSel'), phIn = $('#accPhone'), passIn = $('#accPass'), hint = $('#accHint');
  const sync = () => {
    const m = list[Number(sel.value)];
    if (!m) return;
    phIn.value = m.phone || '';
    const ex = findAccountByPhone(m.phone);
    if (ex){ passIn.value = ex.pass; hint.innerHTML = 'لدى هذا العضو حساب موجود — سيتم <b>تحديث</b> كلمة المرور.'; }
    else { hint.textContent = 'لا يوجد حساب لهذا العضو — سيتم إنشاؤه الآن.'; }
  };
  sel.addEventListener('change', sync);
  sync();
  $('#saveMemberAcc').addEventListener('click', () => {
    const m = list[Number(sel.value)];
    if (!m){ toast('اختر العضو', 'err'); return; }
    const phone = normPhone(phIn.value);
    if (!phone){ toast('أدخل رقم التليفون', 'err'); return; }
    const dup = findAccountByPhone(phone);
    const cur = m.phone ? findAccountByPhone(m.phone) : null;
    if (dup && dup !== cur){ toast('رقم التليفون ده مستخدم لحساب آخر', 'err'); return; }
    const r = createAccountFor({ phone: phone, name: m.name, memberId: m.memberNo }, passIn.value);
    if (!r.ok){ toast(r.msg, 'err'); return; }
    closeModal(); render(); toast('تم حفظ حساب العضو — الدخول برقم التليفون ✅');
  });
}

function editMember(key){
  const m = findMember(key);
  if (!m) return;
  const body = `
    <form id="modalForm" class="form-grid">
      <label class="field"><span>اسم العضو *</span><input name="name" value="${esc(m.name)}" required></label>
      <label class="field"><span>رقم التليفون</span><input name="phone" value="${esc(m.phone)}" inputmode="numeric"></label>
      <label class="field"><span>رقم العضوية</span><input name="memberNo" value="${esc(m.memberNo)}"></label>
      <label class="field"><span>تاريخ الانتهاء</span><input type="date" name="endDate" value="${esc(m.endDate||'')}"></label>
      <div class="full notice">سيتم تحديث بيانات العضو في جميع اشتراكاته (${m.txCount} سجل).</div>
    </form>`;
  openModal('تعديل بيانات العضو', body,
    '<button class="btn" onclick="closeModal()">إلغاء</button><button class="btn btn-accent" id="saveMember">💾 حفظ</button>');
  $('#saveMember').addEventListener('click', () => {
    const f = $('#modalForm');
    if (!f.name.value.trim()){ toast('الاسم مطلوب', 'err'); return; }
    const nn = normName(f.name.value), np = normPhone(f.phone.value), nm = f.memberNo.value.trim();
    const ne = f.endDate.value || null;
    DB.transactions.forEach(t => {
      if (memberKey(t) !== key) return;
      t.name = nn; t.phone = np; if (nm) t.memberId = nm;
      if (ne) t.endDate = ne;
    });
    saveDB(); closeModal(); render(); renderNav();
    toast('تم تحديث بيانات العضو');
  });
}

function delMember(key){
  const m = findMember(key);
  if (!m) return;
  if (!confirm('هل تريد حذف العضو "' + m.name + '" وكل اشتراكاته (' + m.txCount + ')؟')) return;
  DB.transactions = DB.transactions.filter(t => memberKey(t) !== key);
  saveDB(); render(); renderNav();
  toast('تم حذف العضو');
}

/* =========================================================
   الاشتراكات  +  نموذج الإضافة/التعديل
========================================================= */
const PACKAGES = ['12MON+3MONFREE','12MON+1MONFREE+1MONFREZZE','12MONTHS','6MONTHS','3MONTHS',
  '1MONTH','FITNESS','CONDITIONING','PT40SES','PT30SES','PT25SES','PT20SES','PT15SES','PT12SES',
  'GX 1MONTH 12SES','DAYUSE','INBODY','3MON+25SES','6MON+15SES','12MON+40SES'];


/* =========================================================
   الباقات والخطط
========================================================= */
PAGES.plans = function(){
  const list = (DB.plans||[]).slice().sort((a,b)=> (b.active===a.active? (a.name||'').localeCompare(b.name||'', 'ar') : (b.active?1:0)-(a.active?1:0)));
  return `
  <div class="page-head">
    <div>
      <h2>الباقات والخطط</h2>
      <p class="mut">تعريف الباقات (المدة، السعر، عدد الحصص، النوع) لاستخدامها عند تسجيل الاشتراكات.</p>
    </div>
    <div class="page-actions">
      ${can('plans','add') ? '<button class="btn btn-accent" id="addPlanBtn">+ إضافة باقة</button>' : ''}
    </div>
  </div>
  <div class="panel">
    <div class="panel-head"><h3>قائمة الباقات</h3><span class="badge b-acc">${list.length} باقة</span></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>الاسم</th><th>النوع</th><th>المدة</th><th>الحصص</th><th class="num">السعر</th><th>الحالة</th><th>إجراء</th></tr></thead>
        <tbody>
          ${list.length ? list.map(p => `
            <tr>
              <td><b>${esc(p.name||'')}</b><div class="small mut">${esc(p.notes||'')}</div></td>
              <td>${esc(p.type||'-')}</td>
              <td>${p.durationMonths? (p.durationMonths+' شهر') : (p.durationDays? (p.durationDays+' يوم') : '-')}</td>
              <td>${p.sessions? p.sessions : 'مفتوح'}</td>
              <td class="num">${fmt(p.price||0)}</td>
              <td>${p.active!==false ? '<span class="badge b-ok">مفعّلة</span>' : '<span class="badge b-mut">موقوفة</span>'}</td>
              <td class="nowrap">
                ${can('plans','edit') ? `<button class="btn btn-sm" data-edit-plan="${p.id}">تعديل</button>` : ''}
                ${can('plans','delete') ? `<button class="btn btn-sm btn-danger" data-del-plan="${p.id}">حذف</button>` : ''}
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
    if (!confirm('حذف الباقة "' + (p.name||'') + '"؟')) return;
    DB.plans = (DB.plans||[]).filter(x=>String(x.id)!==String(id));
    logAudit('delete','plan',id,p.name||'');
    saveDB(); render(); toast('تم حذف الباقة');
  });
};

function openPlanModal(id){
  const p = id ? (DB.plans||[]).find(x=>String(x.id)===String(id)) : null;
  openModal(p ? 'تعديل باقة' : 'إضافة باقة', `
    <form id="modalForm">
      <div class="form-grid">
        <label class="field"><span>اسم الباقة *</span><input name="name" id="plName" value="${esc(p?.name||'')}" required></label>
        <label class="field"><span>النوع</span><input name="type" id="plType" value="${esc(p?.type||'')}" placeholder="BODYBUILDING / FITNESS / ..."></label>
        <label class="field"><span>المدة (أشهر)</span><input name="durationMonths" id="plMonths" type="number" min="0" value="${p?.durationMonths||''}"></label>
        <label class="field"><span>المدة (أيام) - اختياري</span><input name="durationDays" id="plDays" type="number" min="0" value="${p?.durationDays||''}"></label>
        <label class="field"><span>عدد الحصص (0 = مفتوح)</span><input name="sessions" id="plSessions" type="number" min="0" value="${p?.sessions||''}"></label>
        <label class="field"><span>السعر</span><input name="price" id="plPrice" type="number" min="0" step="0.5" value="${p?.price||''}"></label>
        <label class="field full"><span>ملاحظات</span><input name="notes" id="plNotes" value="${esc(p?.notes||'')}"></label>
        <label class="field"><span>مفعّلة</span><select name="active" id="plActive"><option value="1" ${p?.active!==false?'selected':''}>نعم</option><option value="0" ${p?.active===false?'selected':''}>لا</option></select></label>
      </div>
      <div class="form-actions" style="margin-top:14px;display:flex;gap:8px;justify-content:flex-start;">
        <button type="submit" class="btn btn-accent">حفظ</button>
        <button type="button" class="btn btn-ghost" id="plCancel">إلغاء</button>
      </div>
    </form>`, '', () => {
      const name = $('#plName').value.trim();
      if (!name){ toast('اسم الباقة مطلوب','err'); return; }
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
      saveDB(); closeModal(); render(); toast('تم حفظ الباقة');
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
  ${soon.length ? `<div class="notice warn">⏳ <b>${fmt(soon.length)}</b> عضو اشتراكهم قارب على الانتهاء — راجعهم قبل الفوات:
    ${soon.slice(0,6).map(m => '<span class="chip">' + esc(m.name) + ' · ' + fmtDate(m.endDate) + '</span>').join('')}</div>` : ''}

  <div class="panel">
    <div class="panel-head">
      <h3>🎫 الاشتراكات</h3>
      <div class="toolbar">
        <input class="input search" id="txSearch" placeholder="🔎 بحث..." value="${esc(UI.txQuery)}">
        <select class="select" id="txMonth">${monthOptions(UI.txMonth, true)}</select>
        <span class="sp"></span>
        ${canAdd ? '<button class="btn btn-accent" id="btnAddTx">➕ اشتراك جديد</button>' : ''}
        <button class="btn" id="btnExportTx">📤 تصدير CSV</button>
        <button class="btn btn-accent" id="btnExportTxExcel">📊 تصدير Excel</button>
      </div>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr>
          <th>التاريخ</th><th>العضو</th><th>الباقة</th><th>النوع</th><th>الخصم</th>
          <th class="num">المبلغ</th><th class="num">كاش</th><th class="num">فيزا</th>
          <th class="num">انستا</th><th class="num">فودافون</th><th class="num">متبقي</th>
          <th>الانتهاء</th><th>الشهر</th><th></th>
        </tr></thead>
        <tbody>
        ${shown.length ? shown.map(t => {
          const e = txEnd(t); const st = statusOf(e, t.date);
          return `<tr>
            <td class="nowrap">${fmtDate(t.date)}</td>
            <td><b>${esc(t.name)}</b><div class="small mut">${esc(t.phone||'')}</div></td>
            <td>${esc(t.duration||'—')}</td>
            <td>${typeBadge(t.type)}</td>
            <td class="small">${esc(t.discount||'—')}</td>
            <td class="num"><b>${fmt(t.amount)}</b></td>
            <td class="num">${t.cash ? fmt(t.cash) : '—'}</td>
            <td class="num">${t.visa ? fmt(t.visa) : '—'}</td>
            <td class="num">${t.instapay ? fmt(t.instapay) : '—'}</td>
            <td class="num">${t.vodafone ? fmt(t.vodafone) : '—'}</td>
            <td class="num" style="color:${t.remaining>0?'#ff9d9d':'#8ea0bd'}">${fmt(t.remaining)}</td>
            <td class="nowrap">${e ? fmtDate(e) : '—'}</td>
            <td><span class="badge b-mut">${periodBadge(t)}</span></td>
            <td><div class="row-actions">
              <button class="btn btn-sm" data-print-tx="${t.id}" title="طباعة إيصال حراري">🖨️</button>
              ${canEd ? '<button class="btn btn-sm" data-edit-tx="' + t.id + '">✏️</button>' : ''}
              ${canDel ? '<button class="btn btn-sm btn-danger" data-del-tx="' + t.id + '">🗑</button>' : ''}
            </div></td>
          </tr>`;
        }).join('') : noRow(14)}
        </tbody>
        <tfoot><tr>
          <td colspan="5">الإجمالي (${fmt(list.length)} عملية)</td>
          <td class="num">${fmt(total)}</td>
          <td class="num">${fmt(sum(list,t=>t.cash))}</td>
          <td class="num">${fmt(sum(list,t=>t.visa))}</td>
          <td class="num">${fmt(sum(list,t=>t.instapay))}</td>
          <td class="num">${fmt(sum(list,t=>t.vodafone))}</td>
          <td class="num">${fmt(due)}</td>
          <td colspan="3">مدفوع: ${fmt(paid)}</td>
        </tr></tfoot>
      </table>
    </div>
    ${list.length > shown.length ? `<div class="more-wrap"><button class="btn" id="btnMoreTx">▼ عرض المزيد (${fmt(list.length - shown.length)} متبقي من ${fmt(list.length)})</button></div>` : ''}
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
    if (!confirm('حذف هذا الاشتراك؟')) return;
    DB.transactions = DB.transactions.filter(t => t.id !== id);
    saveDB(); render(); renderNav(); toast('تم الحذف');
  }));
};

function openTxForm(id){
  const t = id ? DB.transactions.find(x => x.id === id) : null;
  const defMonth = t ? (periodOf(t) || '') : (UI.txMonth !== 'all' ? String(UI.txMonth) : (dataPeriods().slice(-1)[0] || ''));
  const v = (k, d) => esc(t && t[k] != null ? t[k] : (d == null ? '' : d));
  const body = `
  <form id="modalForm" class="form-grid">
    <div class="sec-title">بيانات العضو</div>
    <label class="field"><span>اسم العضو *</span><input name="name" list="pkgList" value="${v('name')}" required></label>
    <label class="field"><span>رقم التليفون</span><input name="phone" inputmode="numeric" value="${v('phone')}"></label>
    <label class="field"><span>تاريخ الميلاد</span><input type="date" name="birthDate" value="${v('birthDate')}"></label>
    <label class="field"><span>رقم العضوية (ID)</span><input name="memberId" value="${v('memberId')}"></label>
    <label class="field"><span>القسم</span>
      <select name="type">
        ${(() => { const cur = t ? normType(t.type) : ''; const ts = allTypes().slice();
                   if (cur && ts.indexOf(cur) < 0) ts.push(cur);
                   return ts.map(x => '<option' + (cur === x ? ' selected' : '') + '>' + esc(x) + '</option>').join(''); })()}
      </select></label>

    <div class="sec-title">الاشتراك</div>
    <label class="field"><span>الباقة / مدة الاشتراك *</span><input name="duration" list="pkgList2" value="${v('duration')}" placeholder="12MON+3MONFREE"></label>
    <label class="field"><span>تاريخ الاشتراك *</span><input type="date" name="date" value="${v('date', todayISO())}" required></label>
    <label class="field"><span>تاريخ الانتهاء (اختياري)</span><input type="date" name="endDate" value="${v('endDate')}"></label>
    <label class="field"><span>نوع الخصم</span><input name="discount" value="${v('discount')}" placeholder="BASIC / RENEW / VIP..."></label>
    <label class="field"><span>المبلغ الإجمالي *</span><input type="number" name="amount" min="0" step="1" value="${v('amount', 0)}" required></label>
    <label class="field"><span>الشهر</span>
      <select name="month">${dataPeriods().slice().reverse().map(p => '<option value="' + p + '"' + (String(defMonth)===p ? ' selected' : '') + '>' + periodLabel(p) + '</option>').join('')}</select></label>

    <div class="sec-title">التحصيل</div>
    <label class="field"><span>كاش</span><input type="number" name="cash" min="0" step="1" value="${v('cash',0)}"></label>
    <label class="field"><span>فيزا</span><input type="number" name="visa" min="0" step="1" value="${v('visa',0)}"></label>
    <label class="field"><span>انستا باي</span><input type="number" name="instapay" min="0" step="1" value="${v('instapay',0)}"></label>
    <label class="field"><span>فودافون كاش</span><input type="number" name="vodafone" min="0" step="1" value="${v('vodafone',0)}"></label>
    <label class="field"><span>المتبقي (يُحسب تلقائيًا)</span><input type="number" name="remaining" id="fRemaining" value="${v('remaining',0)}"></label>
    <label class="field"><span>المتبقي التلقائي</span><input type="text" id="fAutoRem" disabled value="—"></label>

    <div class="sec-title">المسؤوليات</div>
    <label class="field"><span>حساب البيع (Account Sales)</span><input name="accountSales" value="${v('accountSales')}"></label>
    <label class="field"><span>كوتش التنفيذ (Done Coach)</span><input name="doneCoach" value="${v('doneCoach')}"></label>
    <label class="field"><span>مع الكوتش (With Coach)</span><input name="withCoach" value="${v('withCoach')}"></label>
    <label class="field"><span>الروتيشن (Rotation)</span><input name="rotation" value="${v('rotation')}"></label>
    <label class="field full"><span>ملاحظات</span><textarea name="note">${v('note')}</textarea></label>
    <datalist id="pkgList">${PACKAGES.map(p => '<option value="' + p + '">').join('')}</datalist>
    <datalist id="pkgList2">${PACKAGES.map(p => '<option value="' + p + '">').join('')}</datalist>
  </form>`;
  openModal(t ? 'تعديل الاشتراك' : 'إضافة عضو / اشتراك جديد', body,
    '<button class="btn" onclick="closeModal()">إلغاء</button>' +
    '<button class="btn btn-accent" id="saveTx">💾 حفظ</button>');

  const f = $('#modalForm');
  const recalc = () => {
    const amt = Number(f.amount.value)||0;
    const paid = (Number(f.cash.value)||0)+(Number(f.visa.value)||0)+(Number(f.instapay.value)||0)+(Number(f.vodafone.value)||0);
    const rem = Math.max(0, amt - paid);
    $('#fAutoRem').value = 'المدفوع ' + fmt(paid) + ' ← المتبقي ' + fmt(rem);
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
    if (sessions > 0 && !f.note.value) f.note.value = 'عدد الحصص: ' + sessions;
    recalc();
  });

  $('#saveTx').addEventListener('click', () => {
    if (!f.name.value.trim()){ toast('اسم العضو مطلوب', 'err'); return; }
    if (!f.date.value){ toast('تاريخ الاشتراك مطلوب', 'err'); return; }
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
    toast(t ? 'تم تعديل الاشتراك' : 'تمت إضافة العضو بنجاح');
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
   الحضور
========================================================= */
/* فهرس الأعضاء بالتليفون والاسم — لعرض حصص العضو في سجل الحضور */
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
/* رقائق الحصص المتبقية (سونا / بخار / InBody / مجاني) */
function quotaChips(qq, key){
  if (!qq || !quotaHasAny(qq)) return '<span class="mut small">—</span>';
  const chips = QUOTA_KINDS.map(k => {
    const r = qq[k.key], left = quotaLeft(r), on = r.total > 0 || r.used > 0;
    return '<span class="chip"' + (on ? '' : ' style="opacity:.45"') +
      ' title="' + esc(k.label) + ' — متبقي ' + left + ' (مستخدم ' + (r.used||0) + ' من ' + (r.total||0) + ')">' +
      k.ico + ' ' + left + '</span>';
  }).join(' ');
  return '<span class="qcell" data-qmem="' + esc(key) + '" title="اضغط لعرض العضو وتعديل الحصص" style="cursor:pointer">' + chips + '</span>';
}

PAGES.attendance = function(){
  const date = UI.attDate || todayISO();
  const list = DB.attendance.filter(a => a.date === date)
    .slice().sort((a,b) => (b.time||'').localeCompare(a.time||''));
  const q = UI.attQuery.trim();
  const filtered = q ? list.filter(a => matchQuery(q, [a.name, a.phone, a.memberNo, a.note])) : list;
  /* الحصص تظهر لمن يملك صلاحية تعديل الحصص (مدير النظام / مدير عام / أمين الصندوق / استقبال) */
  const showQ = can('members','edit');
  const idx = showQ ? memberQuotaIndex() : null;
  const cols = showQ ? 7 : 6;

  return `
  <div class="kpis">
    <div class="kpi k-green"><span class="k-ico">✅</span><div class="k-lb">حضور اليوم</div>
      <div class="k-vl mono">${fmt(list.length)}</div><div class="k-sub">${fmtDate(date)}</div></div>
    <div class="kpi"><span class="k-ico">📅</span><div class="k-lb">إجمالي سجلات الحضور</div>
      <div class="k-vl mono">${fmt(DB.attendance.length)}</div></div>
    <div class="kpi k-blue"><span class="k-ico">👥</span><div class="k-lb">الأعضاء المسجّلون</div>
      <div class="k-vl mono">${fmt(new Set(DB.attendance.map(a => a.name + a.phone)).size)}</div></div>
  </div>

  <div class="panel">
    <div class="panel-head">
      <h3>✅ سجل الحضور</h3>
      <div class="toolbar">
        <input type="date" class="input" id="attDate" value="${date}">
        <input class="input search" id="attSearch" placeholder="🔎 بحث..." value="${esc(UI.attQuery)}">
        <span class="sp"></span>
        ${can('attendance','add') ? '<button class="btn btn-accent" id="btnAttAdd">➕ تسجيل حضور</button>' : ''}
      </div>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>#</th><th>الوقت</th><th>العضو</th><th>التليفون</th>${showQ ? '<th>🧖 الحصص المتبقية</th>' : ''}<th>ملاحظات</th><th></th></tr></thead>
        <tbody>
        ${filtered.length ? filtered.map((a,i) => {
          const mk = idx ? attMemberKey(a, idx) : null;
          const qq = mk ? quotaOf(mk) : null;
          return `<tr>
          <td class="num mut">${i+1}</td>
          <td class="num mono">${esc(a.time)}</td>
          <td><b>${esc(a.name)}</b></td>
          <td class="mono">${esc(a.phone||'—')}</td>
          ${showQ ? '<td class="small nowrap">' + (mk ? quotaChips(qq, mk) : '<span class="mut">—</span>') + '</td>' : ''}
          <td class="small mut">${esc(a.note||'—')}</td>
          <td>${can('attendance','delete') ? '<button class="btn btn-sm btn-danger" data-del-att="' + a.id + '">🗑</button>' : ''}</td>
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
  /* الضغط على رقائق الحصص يفتح كارت العضو (لتعديل الحصص) */
  $$('#view .qcell').forEach(sp => sp.addEventListener('click', () => {
    const k = sp.dataset.qmem;
    if (k && can('members','view')) viewMember(k);
  }));
  $$('[data-del-att]').forEach(b => b.addEventListener('click', () => {
    if (!confirm('حذف سجل الحضور؟')) return;
    DB.attendance = DB.attendance.filter(x => String(x.id) !== b.dataset.delAtt);
    saveDB(); render(); toast('تم الحذف');
  }));
};

function openAttForm(){
  const ms = buildMembers();
  const body = `
  <form id="modalForm" class="form-grid">
    <label class="field full"><span>العضو *</span>
      <input name="name" id="attMember" list="attMembers" placeholder="اكتب اسم العضو أو التليفون" required>
      <datalist id="attMembers">${ms.map(m => '<option value="' + esc(m.name) + '">' + esc(m.phone||'') + '</option>').join('')}</datalist>
    </label>
    <label class="field"><span>التليفون</span><input name="phone" id="attPhone" inputmode="numeric"></label>
    <label class="field"><span>التاريخ</span><input type="date" name="date" value="${UI.attDate || todayISO()}"></label>
    <label class="field full"><span>ملاحظات</span><input name="note" placeholder="حصة صباحية / تجربة / ..."></label>
  </form>`;
  openModal('تسجيل حضور', body,
    '<button class="btn" onclick="closeModal()">إلغاء</button><button class="btn btn-accent" id="saveAtt">✅ تسجيل</button>');

  $('#attMember').addEventListener('change', e => {
    const m = ms.find(x => x.name.toLowerCase() === e.target.value.trim().toLowerCase());
    if (m) $('#attPhone').value = m.phone;
  });

  $('#saveAtt').addEventListener('click', () => {
    const f = $('#modalForm');
    const name = normName(f.name.value);
    if (!name){ toast('اسم العضو مطلوب', 'err'); return; }
    const phone = normPhone(f.phone.value);
    // check member status / sessions
    const m = buildMembers().find(x => (phone && canonPhone(x.phone)===canonPhone(phone)) || normName(x.name).toLowerCase()===name.toLowerCase());
    if (m) {
      const decision = gateAccessDecision(m);
      if (!decision.ok){ toast('لا يمكن تسجيل الحضور: ' + decision.reason, 'err'); return; }
      const cons = consumeSessionForMember(m, 'attendance');
      if (!cons.ok){ toast('لا يمكن تسجيل الحضور: ' + (cons.reason||'لا يوجد رصيد حصص'), 'err'); return; }
    }
    const now = new Date();
    DB.attendance.push({
      id: ++DB.seq.att || uid(), date: f.date.value, time: pad(now.getHours()) + ':' + pad(now.getMinutes()),
      name: name, phone: phone, note: f.note.value.trim()
    });
    saveDB(); closeModal(); render(); toast('تم تسجيل الحضور ✅' + (m && getMemberSessionBalance(m.key)!==null ? (' — الرصيد المتبقي: '+getMemberSessionBalance(m.key)) : ''));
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
  if (!rows.length){ toast('لا توجد بيانات للتصدير','err'); return; }
  const header = ['الاسم','الهاتف','رقم العضوية','الحالة','تاريخ الانتهاء','المتبقي','المدفوع','رسالة واتساب'];
  const lines = [header.join(',')];
  rows.forEach(m => {
    const msg = buildReminderMsg(m).replace(/"/g,'""');
    const vals = [m.name||'', m.phone||'', m.memberNo||'', (STATUS_META[m.status]||{}).label||m.status||'', m.endDate||'', m.due||0, m.paid||0, msg];
    lines.push(vals.map(v => '"'+String(v??'').replace(/"/g,'""')+'"').join(','));
  });
  downloadBlob('dues-reminders-' + todayISO() + '.csv', new Blob(['\uFEFF'+lines.join('\n')], {type:'text/csv;charset=utf-8;'}));
  toast('تم تصدير قائمة المستحقين ('+rows.length+')');
}
async function copyDuesMessages(){
  const rows = getDuesFiltered().filter(m => m.phone);
  if (!rows.length){ toast('لا توجد أرقام للتذكير','err'); return; }
  const text = rows.map(m => (m.name||'') + ' ('+(m.phone||'')+'):\n' + buildReminderMsg(m)).join('\n\n----------------\n\n');
  try { await navigator.clipboard.writeText(text); toast('تم نسخ '+rows.length+' رسالة'); }
  catch(e){ prompt('انسخ الرسائل:', text.slice(0,2000)); }
}

/* --إرسال واتساب جماعي إلى كل الأعضاء (أو المختارة)-- */
function sendBatchWhatsApp(){
  const rows = buildMembers().filter(m => m.phone);
  if (!rows.length){ toast('لا توجد أرقام مسجلة', 'err'); return; }
  const text = rows.map(m => (m.name||'') + ' ('+(m.phone||'')+'):\n' + buildReminderMsg(m)).join('\n\n----------------\n\n');
  try { navigator.clipboard.writeText(text); toast('تم نسخ ' + rows.length + ' رسالة للوحة المقص'); }
  catch(e){ prompt('انسخ الرسائل:', text.slice(0,3000)); }
  toast('تم نسخ ' + rows.length + ' رسالة — يمكنك الآن لصقها في واتساب', 'ok');
}
function buildReminderMsg(m){
  const tmpl = (DB.settings && DB.settings.whatsappTemplate) || 'مرحباً {name}، نود تذكيرك بخصوص اشتراكك في {gym}.';
  const status = m.status==='expired' ? 'منتهي' : (m.status==='soon' ? 'قارب على الانتهاء' : (Number(m.due)>0 ? 'عليه متبقي' : 'نشط'));
  return tmpl
    .replaceAll('{name}', m.name||'')
    .replaceAll('{gym}', (DB.settings&&DB.settings.gymName)||'الجيم')
    .replaceAll('{status}', status)
    .replaceAll('{end}', m.endDate?fmtDate(m.endDate):'-')
    .replaceAll('{due}', String(m.due||0))
    .replaceAll('{currency}', (DB.settings&&DB.settings.currency)||'');
}

/* --صدر قائمة كل الأعضاء لأغراض واتساب الجماعية-- */
function exportAllMembersWhitelist(){
  if (!Array.isArray(DB.members)) DB.members = [];
  const list = DB.members.filter(m => m && m.phone);
  if (!list.length){ toast('لا توجد أرقام تليفونات مسجلة للأعضاء', 'err'); return; }
  const lines = list.map(m => normPhone(m.phone) || '').filter(p => p).join('\n');
  const blob = new Blob(['\uFEFF' + lines], {type:'text/plain;charset=utf-8;'});
  downloadBlob('whatsapp-contacts-' + todayISO() + '.txt', blob);
  toast('تم تصدير ' + list.length + ' رقم للواتساب', 'ok');
  logAudit('export','whatsapp-contacts','','صدرت قائمة contact ل'+list.length+' عضو');
}

/* =========================================================
   سجل التدقيق
========================================================= */
PAGES.audit = function(){
  const q = (UI.auditQuery||'').trim().toLowerCase();
  let rows = (DB.audit||[]).slice();
  if (q) rows = rows.filter(r => [r.user,r.action,r.entity,r.entityId,r.details,r.role].some(v => String(v||'').toLowerCase().includes(q)));
  rows = rows.slice(0, 300);
  return `
  <div class="page-head">
    <div>
      <h2>سجل التدقيق</h2>
      <p class="mut">متابعة من أضاف/عدّل/حذف داخل النظام (آخر 2000 حركة محفوظة).</p>
    </div>
    <div class="page-actions">
      ${can('audit','delete') ? '<button class="btn btn-ghost" id="clearAuditBtn">مسح السجل</button>' : ''}
    </div>
  </div>
  <div class="panel">
    <div class="panel-head">
      <h3>آخر الحركات</h3>
      <input id="auditSearch" class="input" placeholder="بحث..." value="${esc(q)}" style="max-width:260px">
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>الوقت</th><th>المستخدم</th><th>الإجراء</th><th>الكيان</th><th>المعرف</th><th>تفاصيل</th></tr></thead>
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
  const c=$('#clearAuditBtn'); if(c) c.onclick=()=>{ if(!confirm('مسح سجل التدقيق؟')) return; DB.audit=[]; saveDB(); render(); toast('تم مسح السجل'); };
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
      <span class="k-ico">${['💵','💳','📱','📲'][i]}</span>
      <div class="k-lb">${x.label}</div><div class="k-vl mono">${fmt(x.value)}</div>
      <div class="k-sub">${m ? periodLabel(m) : 'كل الشهور'}</div></div>`).join('')}
    <div class="kpi k-red"><span class="k-ico">⏰</span><div class="k-lb">إجمالي المتبقي</div>
      <div class="k-vl mono">${fmt(due)}</div></div>
  </div>

  <div class="panel">
    <div class="panel-head">
      <h3>💳 تحصيل الاشتراكات</h3>
      <div class="toolbar">
        <select class="select" id="payMonth">${monthOptions(UI.payMonth, true)}</select>
        <span class="sp"></span>
        ${canAdd ? '<button class="btn btn-accent" id="btnAddPay">➕ تسجيل دفعة</button>' : ''}
      </div>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>التاريخ</th><th>العضو</th><th>الباقة</th>
          <th class="num">الإجمالي</th><th class="num">كاش</th><th class="num">فيزا</th>
          <th class="num">انستا</th><th class="num">فودافون</th><th class="num">المدفوع</th><th class="num">المتبقي</th></tr></thead>
        <tbody>
        ${shownTx.length ? shownTx.map(t => `<tr>
          <td class="nowrap">${fmtDate(t.date)}</td>
          <td><b>${esc(t.name)}</b><div class="small mut">${esc(t.phone||'')}</div></td>
          <td>${esc(t.duration||'—')}</td>
          <td class="num">${fmt(t.amount)}</td>
          <td class="num">${t.cash?fmt(t.cash):'—'}</td>
          <td class="num">${t.visa?fmt(t.visa):'—'}</td>
          <td class="num">${t.instapay?fmt(t.instapay):'—'}</td>
          <td class="num">${t.vodafone?fmt(t.vodafone):'—'}</td>
          <td class="num" style="color:#7ef0a8"><b>${fmt(txPaid(t))}</b></td>
          <td class="num" style="color:${t.remaining>0?'#ff9d9d':'#8ea0bd'}">${fmt(t.remaining)}</td>
        </tr>`).join('') : noRow(10)}
        </tbody>
        <tfoot><tr>
          <td colspan="3">الإجمالي</td>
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
    ${txs.length > shownTx.length ? `<div class="more-wrap"><button class="btn" id="btnMorePay">▼ عرض المزيد (${fmt(txs.length - shownTx.length)} متبقي من ${fmt(txs.length)})</button></div>` : ''}
  </div>

  <div class="panel">
    <div class="panel-head"><h3>🧾 سجل الدفعات المسجّلة يدويًا</h3></div>
    <div class="tbl-wrap" style="max-height:300px">
      <table class="tbl">
        <thead><tr><th>التاريخ</th><th>العضو</th><th>الطريقة</th><th class="num">المبلغ</th><th>ملاحظات</th><th></th></tr></thead>
        <tbody>
        ${manual.length ? manual.map(p => `<tr>
          <td>${fmtDate(p.date)}</td><td><b>${esc(p.name)}</b></td>
          <td><span class="badge b-blue">${esc(p.methodLabel)}</span></td>
          <td class="num" style="color:#7ef0a8">${fmt(p.amount)}</td>
          <td class="small mut">${esc(p.note||'—')}</td>
          <td>${canDel ? '<button class="btn btn-sm btn-danger" data-del-pay="' + p.id + '">🗑</button>' : ''}</td>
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
    if (!confirm('حذف الدفعة؟')) return;
    DB.payments = DB.payments.filter(x => String(x.id) !== b.dataset.delPay);
    saveDB(); render(); toast('تم الحذف');
  }));
};

function openPayForm(){
  const ms = buildMembers();
  const body = `
  <form id="modalForm" class="form-grid">
    <label class="field full"><span>العضو *</span>
      <input name="member" id="payMember" list="payMembers" placeholder="اكتب اسم العضو" required>
      <datalist id="payMembers">${ms.map(m => '<option value="' + esc(m.name) + '">' + esc(m.phone||'') + '</option>').join('')}</datalist>
    </label>
    <label class="field"><span>طريقة الدفع *</span>
      <select name="method">${PAY_METHODS.map(p => '<option value="' + p.key + '">' + p.label + '</option>').join('')}</select></label>
    <label class="field"><span>المبلغ *</span><input type="number" name="amount" min="1" step="1" required></label>
    <label class="field"><span>التاريخ</span><input type="date" name="date" value="${todayISO()}"></label>
    <label class="field"><span>الشهر</span><select name="month">${dataPeriods().slice().reverse().map(p => '<option value="' + p + '"' + (String(UI.payMonth)===p ? ' selected' : '') + '>' + periodLabel(p) + '</option>').join('')}</select></label>
    <label class="field full"><span>ملاحظات</span><input name="note" placeholder="دفعة مقدمة / سداد متبقي..."></label>
  </form>
  <div class="notice" style="margin-top:12px">سيتم إضافة المبلغ إلى أقرب اشتراك للمعضو لديه متبقي، وتسجيل الدفعة في السجل.</div>`;

  openModal('تسجيل دفعة', body,
    '<button class="btn" onclick="closeModal()">إلغاء</button><button class="btn btn-accent" id="savePay">💾 حفظ</button>');

  $('#savePay').addEventListener('click', () => {
    const f = $('#modalForm');
    const name = normName(f.member.value);
    const amount = Number(f.amount.value)||0;
    if (!name){ toast('اختر العضو', 'err'); return; }
    if (amount <= 0){ toast('أدخل مبلغ صحيح', 'err'); return; }
    const ms = buildMembers();
    const m = ms.find(x => x.name.toLowerCase() === name.toLowerCase()) ||
              ms.find(x => x.name.toLowerCase().indexOf(name.toLowerCase()) === 0);
    if (!m){ toast('لم يتم العثور على العضو', 'err'); return; }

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
    saveDB(); closeModal(); render(); toast('تم تسجيل الدفعة ✅');
  });
}

/* =========================================================
   المصروفات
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
    ${[['cash','💵','مصروفات كاش','k-green'],['visa','💳','مصروفات فيزا','k-blue'],
       ['instapay','📱','انستا باي','k-purple'],['vodafone','📲','فودافون كاش','k-yellow'],
       ['advance','🤝','السلف',''],['salaries','🏦','الرواتب','k-red'],
       ['paidFromRemaining','🔁','مدفوع من المتبقيات','']].map(x => `
      <div class="kpi ${x[3]}"><span class="k-ico">${x[1]}</span>
        <div class="k-lb">${x[2]}</div><div class="k-vl mono">${fmt(t(x[0]))}</div></div>`).join('')}
    <div class="kpi k-red"><span class="k-ico">Σ</span><div class="k-lb">إجمالي المصروفات</div>
      <div class="k-vl mono">${fmt(sum(filtered, exTotal))}</div></div>
  </div>

  <div class="panel">
    <div class="panel-head">
      <h3>🧾 المصروفات</h3>
      <div class="toolbar">
        <input class="input search" id="exSearch" placeholder="🔎 بحث في البيان..." value="${esc(UI.exQuery||'')}">
        <select class="select" id="exMonth">${monthOptions(UI.exMonth, true)}</select>
        <span class="sp"></span>
        ${canAdd ? '<button class="btn btn-accent" id="btnAddEx">➕ إضافة مصروف</button>' : ''}
      </div>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>#</th><th>بيان المصروفات</th>
          <th class="num">كاش</th><th class="num">فيزا</th><th class="num">انستا</th><th class="num">فودافون</th>
          <th class="num">سلف</th><th class="num">رواتب</th><th class="num">من المتبقيات</th>
          <th class="num">الإجمالي</th><th>الشهر</th><th></th></tr></thead>
        <tbody>
        ${shownEx.length ? shownEx.map((e,i) => `<tr>
          <td class="num mut">${i+1}</td>
          <td><b>${esc(e.desc)}</b></td>
          <td class="num">${e.cash?fmt(e.cash):'—'}</td>
          <td class="num">${e.visa?fmt(e.visa):'—'}</td>
          <td class="num">${e.instapay?fmt(e.instapay):'—'}</td>
          <td class="num">${e.vodafone?fmt(e.vodafone):'—'}</td>
          <td class="num">${e.advance?fmt(e.advance):'—'}</td>
          <td class="num">${e.salaries?fmt(e.salaries):'—'}</td>
          <td class="num">${e.paidFromRemaining?fmt(e.paidFromRemaining):'—'}</td>
          <td class="num"><b>${fmt(exTotal(e))}</b></td>
          <td><span class="badge b-mut">${periodBadge(e)}</span></td>
          <td><div class="row-actions">
            ${canEd ? '<button class="btn btn-sm" data-edit-ex="' + e.id + '">✏️</button>' : ''}
            ${canDel ? '<button class="btn btn-sm btn-danger" data-del-ex="' + e.id + '">🗑</button>' : ''}
          </div></td>
        </tr>`).join('') : noRow(12)}
        </tbody>
        <tfoot><tr>
          <td colspan="2">الإجمالي (${fmt(filtered.length)} بند)</td>
          <td class="num">${fmt(t('cash'))}</td><td class="num">${fmt(t('visa'))}</td>
          <td class="num">${fmt(t('instapay'))}</td><td class="num">${fmt(t('vodafone'))}</td>
          <td class="num">${fmt(t('advance'))}</td><td class="num">${fmt(t('salaries'))}</td>
          <td class="num">${fmt(t('paidFromRemaining'))}</td>
          <td class="num">${fmt(sum(filtered, exTotal))}</td><td colspan="2"></td>
        </tr></tfoot>
      </table>
    </div>
    ${filtered.length > shownEx.length ? `<div class="more-wrap"><button class="btn" id="btnMoreEx">▼ عرض المزيد (${fmt(filtered.length - shownEx.length)} متبقي من ${fmt(filtered.length)})</button></div>` : ''}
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
    if (!confirm('حذف هذا المصروف؟')) return;
    DB.expenses = DB.expenses.filter(x => x.id !== Number(b.dataset.delEx));
    saveDB(); render(); toast('تم الحذف');
  }));
};

function openExForm(id){
  const e = id ? DB.expenses.find(x => x.id === id) : null;
  const v = k => esc(e && e[k] != null ? e[k] : 0);
  const body = `
  <form id="modalForm" class="form-grid">
    <label class="field full"><span>بيان المصروفات *</span>
      <input name="desc" value="${e?esc(e.desc):''}" placeholder="إيجار / مياه / كهرباء / صيانة..." required></label>
    <label class="field"><span>كاش</span><input type="number" name="cash" step="1" value="${v('cash')}"></label>
    <label class="field"><span>فيزا</span><input type="number" name="visa" step="1" value="${v('visa')}"></label>
    <label class="field"><span>انستا باي</span><input type="number" name="instapay" step="1" value="${v('instapay')}"></label>
    <label class="field"><span>فودافون كاش</span><input type="number" name="vodafone" step="1" value="${v('vodafone')}"></label>
    <label class="field"><span>السلف</span><input type="number" name="advance" step="1" value="${v('advance')}"></label>
    <label class="field"><span>الرواتب</span><input type="number" name="salaries" step="1" value="${v('salaries')}"></label>
    <label class="field"><span>مدفوع من المتبقيات</span><input type="number" name="paidFromRemaining" step="1" value="${v('paidFromRemaining')}"></label>
    <label class="field"><span>الشهر</span>
      <select name="month">${dataPeriods().slice().reverse().map(p => '<option value="' + p + '"' + ((e && periodOf(e)===p) || (!e && String(UI.exMonth)===p) ? ' selected' : '') + '>' + periodLabel(p) + '</option>').join('')}</select></label>
  </form>`;
  openModal(e ? 'تعديل مصروف' : 'إضافة مصروف', body,
    '<button class="btn" onclick="closeModal()">إلغاء</button><button class="btn btn-accent" id="saveEx">💾 حفظ</button>');
  $('#saveEx').addEventListener('click', () => {
    const f = $('#modalForm');
    const desc = f.desc.value.trim();
    if (!desc){ toast('بيان المصروف مطلوب', 'err'); return; }
    const rec = { desc: desc, month: Number(String(f.month.value).split('-')[1])||0,
                  year: Number(String(f.month.value).split('-')[0])||null };
    ['cash','visa','instapay','vodafone','advance','salaries','paidFromRemaining'].forEach(k => rec[k] = Number(f[k].value)||0);
    if (e) Object.assign(e, rec);
    else { rec.id = uid(); DB.expenses.push(rec); }
    saveDB(); closeModal(); render(); toast('تم الحفظ');
  });
}

/* =========================================================
   المدربون والأقسام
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
    push(t.accountSales, 'حساب البيع', t);
    push(t.doneCoach, 'كوتش التنفيذ', t);
    push(t.withCoach, 'مع الكوتش', t);
    push(t.rotation, 'روتيشن', t);
  });
  const staff = Array.from(staffMap.values()).map(s => ({ name:s.name, roles:Array.from(s.roles),
    count:s.count, value:Math.round(s.value), months:Array.from(s.months).sort() }));
  staff.sort((a,b) => b.value - a.value);

  const roleColor = r => r.indexOf('روتيشن')>=0 ? 'b-purple' : (r.indexOf('حساب البيع')>=0 ? 'b-acc' : 'b-blue');
  const maxVal = Math.max.apply(null, staff.map(s => s.value).concat([1]));

  return `
  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>🏗️ أقسام الجيم</h3></div>
      <div class="panel-body">
        ${depts.map(d => `
          <div style="margin-bottom:16px">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px">
              <b>${esc(d.name)}</b>
              <span class="mut small">${fmt(d.count)} اشتراك · ${fmt(d.members)} عضو</span>
            </div>
            <div class="meter"><i style="width:${Math.max(3, d.value/Math.max.apply(null,depts.map(x=>x.value).concat([1]))*100)}%;background:linear-gradient(90deg,var(--acc),#ff5a00)"></i></div>
            <div class="small mut" style="margin-top:5px">الإيراد: <b style="color:#7ef0a8">${fmt(d.value)}</b> ${DB.settings.currency}</div>
          </div>`).join('')}
        <div style="border-top:1px dashed var(--line);padding-top:10px;display:flex;justify-content:space-between">
          <b>الإجمالي</b>
          <b class="mono" style="color:#7ef0a8">${fmt(deptsTotal)} ${esc(DB.settings.currency)}</b>
        </div>
        <div class="small mut" style="margin-top:6px">
          ${deptsTotal === salesTotal(txs) ? '✅ مطابق لإجمالي المبيعات' : '⚠️ فرق ' + fmt(salesTotal(txs) - deptsTotal) + ' عن إجمالي المبيعات'}
        </div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>📊 الإيراد حسب القسم</h3></div>
      <div class="panel-body">${barChart(depts.map(d => ({ label:d.name, value:d.value })))}</div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>🏋️ المدربون والموظفون</h3>
      <span class="mut small">${fmt(staff.length)} موظف مسجّل في بيانات الاشتراكات</span></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>#</th><th>الاسم</th><th>المسؤوليات</th><th class="num">عدد الاشتراكات</th>
          <th class="num">قيمة الاشتراكات</th><th>الشهور</th><th style="width:180px">الحصة</th></tr></thead>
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
   التقارير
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
  txs.forEach(t => { const k = t.duration || 'غير محدد'; pkgMap.set(k, (pkgMap.get(k)||0) + 1); });
  const topPkg = Array.from(pkgMap.entries()).sort((a,b) => b[1]-a[1]).slice(0,8);
  const maxPkg = Math.max.apply(null, topPkg.map(x=>x[1]).concat([1]));

  const discMap = new Map();
  txs.forEach(t => { const k = t.discount || 'بدون خصم'; discMap.set(k, (discMap.get(k)||0) + (Number(t.amount)||0)); });
  const topDisc = Array.from(discMap.entries()).sort((a,b) => b[1]-a[1]).slice(0,6);

  return `
  <div class="toolbar">
    <select class="select" id="repMonth">${monthOptions(m, false)}</select>
    <span class="sp"></span>
    <button class="btn" id="btnPrint">🖨️ طباعة</button>
    <button class="btn" id="btnExportRep">📤 تصدير CSV</button>
  </div>

  <div class="kpis">
    <div class="kpi k-green"><span class="k-ico">💰</span><div class="k-lb">مبيعات ${periodLabel(m)}</div>
      <div class="k-vl mono">${fmt(sales)}</div><div class="k-sub">${fmt(txs.length)} عملية</div></div>
    <div class="kpi k-red"><span class="k-ico">🧾</span><div class="k-lb">مصروفات ${periodLabel(m)}</div>
      <div class="k-vl mono">${fmt(exp)}</div><div class="k-sub">${fmt(exps.length)} بند</div></div>
    <div class="kpi k-blue"><span class="k-ico">📈</span><div class="k-lb">صافي الربح</div>
      <div class="k-vl mono">${fmt(sales-exp)}</div></div>
    <div class="kpi k-purple"><span class="k-ico">⏰</span><div class="k-lb">المتبقيات</div>
      <div class="k-vl mono">${fmt(due)}</div></div>
    <div class="kpi k-yellow"><span class="k-ico">💵</span><div class="k-lb">نقدية محصّلة</div>
      <div class="k-vl mono">${fmt(sum(txs,txPaid))}</div></div>
  </div>

  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>💳 طرق الدفع — ${periodLabel(m)}</h3></div>
      <div class="panel-body">${donut(mt, 'المحصّل', sum(mt, x=>x.value))}</div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>🎫 أكثر الباقات طلبًا</h3></div>
      <div class="panel-body">
        ${topPkg.length ? topPkg.map(p => `
          <div style="margin-bottom:11px">
            <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px">
              <span>${esc(p[0])}</span><b>${fmt(p[1])}</b></div>
            <div class="meter"><i style="width:${p[1]/maxPkg*100}%;background:linear-gradient(90deg,var(--purple),#c084fc)"></i></div>
          </div>`).join('') : '<div class="empty">لا بيانات</div>'}
      </div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>📊 مقارنة شهرية</h3></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>الشهر</th><th class="num">عمليات</th><th class="num">المبيعات</th>
          <th class="num">كاش</th><th class="num">فيزا</th><th class="num">انستا باي</th>
          <th class="num">فودافون كاش</th><th class="num">المتبقي</th>
          <th class="num">المصروفات</th><th class="num">صافي الربح</th></tr></thead>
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
          <td>الإجمالي</td><td class="num">${fmt(sum(rows,r=>r.txs))}</td>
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
    <div class="panel-head"><h3>🏷️ مبيعات حسب نوع الخصم — ${periodLabel(m)}</h3></div>
    <div class="panel-body">
      <div class="stat-row">
        ${topDisc.map(d => `<div class="stat-box"><div class="s-lb">${esc(d[0])}</div>
          <div class="s-vl mono">${fmt(d[1])}</div></div>`).join('') || '<div class="mut">لا بيانات</div>'}
      </div>
    </div>
  </div>

  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>🏋️ أداء المدربين — ${periodLabel(m)}</h3></div>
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
          if (!rows.length) return '<div class="mut">لا توجد بيانات مدربين لهذا الشهر</div>';
          return '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>المدرب</th><th class="num">اشتراكات</th><th class="num">أعضاء</th><th class="num">إيراد</th></tr></thead><tbody>'
            + rows.map(r=>'<tr><td>'+esc(r.name)+'</td><td class="num">'+fmt(r.count)+'</td><td class="num">'+fmt(r.members.size)+'</td><td class="num">'+fmt(r.revenue)+'</td></tr>').join('') + '</tbody></table></div>';
        })()}
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>🔁 الاحتفاظ / التجديد</h3></div>
      <div class="panel-body">
        ${(() => {
          const all = buildMembers();
          const active = all.filter(x=>x.status==='active').length;
          const soonN = all.filter(x=>x.status==='soon').length;
          const expired = all.filter(x=>x.status==='expired').length;
          const renewed = all.filter(x=>x.txCount>1).length;
          const rate = (active+expired)>0 ? Math.round((active/(active+expired))*100) : 0;
          return '<div class="stat-row">'
            + '<div class="stat-box"><div class="s-lb">نشط</div><div class="s-vl mono">'+fmt(active)+'</div></div>'
            + '<div class="stat-box"><div class="s-lb">قريب الانتهاء</div><div class="s-vl mono">'+fmt(soonN)+'</div></div>'
            + '<div class="stat-box"><div class="s-lb">منتهي</div><div class="s-vl mono">'+fmt(expired)+'</div></div>'
            + '<div class="stat-box"><div class="s-lb">مجددون</div><div class="s-vl mono">'+fmt(renewed)+'</div></div>'
            + '<div class="stat-box"><div class="s-lb">معدل الاحتفاظ</div><div class="s-vl mono">'+rate+'%</div></div>'
            + '</div>';
        })()}
      </div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>🧮 إقفال يومي (Cash Close)</h3></div>
    <div class="panel-body">
      <div class="form-grid" style="margin-bottom:12px">
        <label class="field"><span>تاريخ الإقفال</span><input type="date" id="closeDate" value="${UI.closeDate||todayISO()}"></label>
        <label class="field"><span>النقدي الفعلي في الخزنة</span><input type="number" id="closeActualCash" min="0" step="1" placeholder="0"></label>
        <label class="field full"><span>ملاحظة</span><input id="closeNote" placeholder="ملاحظة اختيارية"></label>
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
          + '<div class="stat-box"><div class="s-lb">صافي كاش اليوم</div><div class="s-vl mono">'+fmt(cashIn)+'</div></div>'
          + '<div class="stat-box"><div class="s-lb">فيزا</div><div class="s-vl mono">'+fmt(visa)+'</div></div>'
          + '<div class="stat-box"><div class="s-lb">انستا</div><div class="s-vl mono">'+fmt(insta)+'</div></div>'
          + '<div class="stat-box"><div class="s-lb">فودافون</div><div class="s-vl mono">'+fmt(voda)+'</div></div>'
          + '<div class="stat-box"><div class="s-lb">الإجمالي الصافي</div><div class="s-vl mono">'+fmt(total)+'</div></div>'
          + '</div><div class="small mut" style="margin-top:8px">يتم الحساب من معاملات/مصروفات نفس التاريخ ('+esc(d)+').</div>';
      })()}
      <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-accent" id="saveCashClose">حفظ الإقفال</button>
      </div>
      <div style="margin-top:14px">
        <h4 style="margin:0 0 8px 0">آخر الإقفالات</h4>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>التاريخ</th><th>المستخدم</th><th class="num">المتوقع (كاش)</th><th class="num">الفعلي</th><th class="num">الفرق</th><th>ملاحظة</th></tr></thead><tbody>
          ${(DB.cashCloses||[]).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,10).map(c=>'<tr><td>'+esc(c.date||'')+'</td><td>'+esc(c.user||'')+'</td><td class="num">'+fmt(c.expectedCash||0)+'</td><td class="num">'+fmt(c.actualCash||0)+'</td><td class="num" style="color:'+((Number(c.diff)||0)===0?'#7ef0a8':'#ff9d9d')+'">'+fmt(c.diff||0)+'</td><td>'+esc(c.note||'')+'</td></tr>').join('') || '<tr><td colspan="6" class="mut">لا توجد إقفالات بعد</td></tr>'}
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
    saveDB(); render(); toast('تم حفظ الإقفال');
  });
}

/* =========================================================
   المستخدمون والصلاحيات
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
  <div class="notice ok">🔐 <b>خصوصيات الإدارة على بقية أقسام الجيم:</b>
    كل دور (مدير / أمين صندوق / مدرب / استقبال) يُسمح له بما يريد فقط من كل قسم.
    دور <b>مدير النظام</b> يمتلك كل الصلاحيات ولا يمكن تعديله.</div>

  <div class="panel">
    <div class="panel-head"><h3>👥 المستخدمون</h3>
      <div class="toolbar"><span class="sp"></span>
      ${canEditUsers ? '<button class="btn btn-accent" id="btnAddUser">➕ إضافة مستخدم</button>' : ''}</div></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>#</th><th>الاسم</th><th>اسم المستخدم</th><th>كلمة المرور</th><th>الدور</th><th>الحالة</th><th></th></tr></thead>
        <tbody>
        ${DB.users.map((u,i) => `<tr>
          <td class="num mut">${i+1}</td>
          <td><b>${esc(u.name)}</b></td>
          <td class="mono">${esc(u.username)}</td>
          <td class="mono mut">${esc(u.pass)}</td>
          <td>${roleTag(u.role)}</td>
          <td>${u.active ? '<span class="badge b-ok">فعّال</span>' : '<span class="badge b-bad">موقوف</span>'}</td>
          <td><div class="row-actions">
            ${canEditUsers && u.id !== USER.id && u.role !== 'admin' ? '<button class="btn btn-sm" data-edit-user="' + u.id + '">✏️</button>' : ''}
            ${canEditUsers && u.id !== USER.id && u.role !== 'admin' ? '<button class="btn btn-sm btn-danger" data-del-user="' + u.id + '">🗑</button>' : ''}
            ${u.id === USER.id ? '<span class="badge b-acc">حسابك الحالي</span>' : ''}
            ${u.role === 'admin' && u.id !== USER.id ? '<span class="badge b-mut">محفوظ</span>' : ''}
          </div></td>
        </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>🧍 حسابات الأعضاء (العملاء — دخول التطبيق)</h3>
      <div class="toolbar"><span class="sp"></span>
      ${canEditUsers ? '<button class="btn btn-accent" id="btnAddMemberAcc">➕ إضافة حساب عضو</button>' : ''}
      <span class="mut small">صلاحية العضو: بياناته وإشعاراته فقط</span></div></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>#</th><th>اسم العضو</th><th>رقم التليفون</th><th>كلمة المرور</th><th>رقم العضوية</th><th>الحالة</th><th></th></tr></thead>
        <tbody>
        ${memberAccounts().length ? memberAccounts().map((a,i) => `
          <tr>
            <td class="num mut">${i+1}</td>
            <td><b>${esc(a.name || '—')}</b></td>
            <td class="mono" dir="ltr">${esc(a.phone)}</td>
            <td class="mono mut">${esc(a.pass)}</td>
            <td class="mono">${esc(a.memberId || '—')}</td>
            <td>${a.active ? '<span class="badge b-ok">فعّال</span>' : '<span class="badge b-bad">موقوف</span>'}</td>
            <td><div class="row-actions">
              <button class="btn btn-sm" data-acc-view="${a.id}" title="عرض بيانات العضو وحصصه">👁</button>
              <button class="btn btn-sm" data-acc-edit="${a.id}">✏️</button>
              <button class="btn btn-sm btn-danger" data-acc-del="${a.id}">🗑</button>
            </div></td>
          </tr>`).join('')
          : '<tr><td colspan="7" class="empty"><div class="e-ico">🧍</div>لا توجد حسابات أعضاء بعد — أنشئ حسابًا من زر «➕ إضافة حساب عضو» أو من زر «حساب الدخول» داخل بيانات أي عضو.</td></tr>'}
        </tbody>
      </table>
    </div>
    <div class="panel-body" style="border-top:1px solid var(--line)">
      <div class="small mut">العضو يدخل برقم التليفون + كلمة المرور، ولا يرى إلا <b>بياناته وإشعاراته وكارته</b> — لا يرى أي قسم إداري.
        للتعديل: زر ✏️ · لعرض بياناته وحصصه: زر 👁.</div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>🧭 مصفوفة الصلاحيات</h3>
      <div class="toolbar"><span class="sp"></span>
        <span class="mut small">التغييرات تُحفظ تلقائيًا</span>
        ${canEditUsers ? '<button class="btn btn-sm" id="btnResetPerms">↺ استعادة الافتراضي</button>' : ''}
      </div></div>
    <div class="tbl-wrap">
      <table class="matrix">
        <thead><tr><th style="text-align:right">القسم / الصلاحية</th>
          ${Object.keys(DB.roles).map(rid => '<th>' + esc(DB.roles[rid].label) + (DB.roles[rid].locked?' 🔒':'') + '</th>').join('')}
        </tr></thead>
        <tbody>${matrix}</tbody>
      </table>
    </div>
    <div class="panel-body" style="border-top:1px solid var(--line)">
      <div class="small mut">ملاحظة: دور مدير النظام (admin) دائماً يملك كل الصلاحيات ولا يمكن تعطيله.
        أي تغيير هنا ينعكس فوراً على قائمة المستخدمين الأقسام المتاحة لهم.</div>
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
    if (!m){ toast('لا يوجد سجل عضو مطابق لهذا الحساب (تليفون/رقم عضوية)', 'err'); return; }
    viewMember(m.key);
  }));
  $$('[data-edit-user]').forEach(b => b.addEventListener('click', () => openUserForm(Number(b.dataset.editUser))));
  $$('[data-del-user]').forEach(b => b.addEventListener('click', () => {
    const id = Number(b.dataset.delUser);
    const u = DB.users.find(x => x.id === id);
    if (!u || !confirm('حذف المستخدم "' + u.name + '"؟')) return;
    DB.users = DB.users.filter(x => x.id !== id);
    saveDB(); render(); toast('تم حذف المستخدم');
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
    toast('تم تحديث صلاحيات ' + rec.label);
  }));

  const r = $('#btnResetPerms'); if (r) r.addEventListener('click', () => {
    if (!confirm('استعادة الصلاحيات الافتراضية؟')) return;
    DB.roles = JSON.parse(JSON.stringify(DEFAULT_ROLES));
    saveDB(); render(); renderNav(); toast('تمت الاستعادة');
  });

  $$('[data-acc-edit]').forEach(b => b.addEventListener('click', () => {
    const acc = memberAccounts().find(a => String(a.id) === String(b.dataset.accEdit));
    if (!acc) return;
    const body = `
      <form id="modalForm" class="form-grid">
        <label class="field"><span>اسم العضو</span><input name="name" value="${esc(acc.name||'')}"></label>
        <label class="field"><span>رقم التليفون</span><input name="phone" dir="ltr" value="${esc(acc.phone)}"></label>
        <label class="field"><span>كلمة المرور</span><input name="pass" dir="ltr" value="${esc(acc.pass)}"></label>
        <label class="field"><span>رقم العضوية</span><input name="memberId" value="${esc(acc.memberId||'')}"></label>
        <label class="field full"><span class="chk" style="width:fit-content">
          <input type="checkbox" name="active" ${acc.active?'checked':''}> الحساب فعّال</span></label>
      </form>`;
    openModal('تعديل حساب عضو', body,
      '<button class="btn" onclick="closeModal()">إلغاء</button><button class="btn btn-accent" id="saveAccEdit">💾 حفظ</button>');
    $('#saveAccEdit').addEventListener('click', () => {
      const f = $('#modalForm');
      if (f.pass.value.length < 4){ toast('كلمة المرور 4 أرقام على الأقل', 'err'); return; }
      acc.name = f.name.value.trim();
      acc.phone = normPhone(f.phone.value);
      acc.pass = f.pass.value;
      acc.memberId = f.memberId.value.trim();
      acc.active = f.active.checked;
      saveDB(); closeModal(); render(); toast('تم تحديث الحساب');
    });
  }));
  $$('[data-acc-del]').forEach(b => b.addEventListener('click', () => {
    const id = String(b.dataset.accDel);
    if (!confirm('حذف حساب العضو؟')) return;
    DB.accounts = memberAccounts().filter(a => String(a.id) !== id);
    saveDB(); render(); toast('تم حذف الحساب');
  }));
};

function openUserForm(id){
  const u = id ? DB.users.find(x => x.id === id) : null;
  const body = `
  <form id="modalForm" class="form-grid">
    <label class="field"><span>الاسم *</span><input name="name" value="${u?esc(u.name):''}" required></label>
    <label class="field"><span>اسم المستخدم *</span><input name="username" dir="ltr" value="${u?esc(u.username):''}" required></label>
    <label class="field"><span>كلمة المرور *</span><input name="pass" dir="ltr" value="${u?esc(u.pass):''}" required></label>
    <label class="field"><span>الدور</span>
      <select name="role">${Object.keys(DB.roles).map(r => '<option value="' + r + '"' + (u && u.role===r?' selected':'') + '>' + esc(DB.roles[r].label) + '</option>').join('')}</select></label>
    <label class="field full"><span class="chk" style="width:fit-content">
      <input type="checkbox" name="active" ${(!u||u.active)?'checked':''}> الحساب فعّال</span></label>
    <div class="full notice">الصلاحية النهائية تُحدَّد من مصفوفة الصلاحيات أعلاه حسب الدور المختار.</div>
  </form>`;
  openModal(u ? 'تعديل مستخدم' : 'إضافة مستخدم', body,
    '<button class="btn" onclick="closeModal()">إلغاء</button><button class="btn btn-accent" id="saveUser">💾 حفظ</button>');
  $('#saveUser').addEventListener('click', () => {
    const f = $('#modalForm');
    const name = f.name.value.trim(), username = f.username.value.trim(), pass = f.pass.value;
    if (!name || !username || !pass){ toast('أكمل الحقول المطلوبة', 'err'); return; }
    const dup = DB.users.find(x => x.username.toLowerCase() === username.toLowerCase() && (!u || x.id !== u.id));
    if (dup){ toast('اسم المستخدم مستخدم بالفعل', 'err'); return; }
    const rec = { name:name, username:username, pass:pass, role:f.role.value, active: f.active.checked };
    if (u) Object.assign(u, rec);
    else { rec.id = ++DB.seq.user || uid(); DB.users.push(rec); }
    saveDB(); closeModal(); render(); toast('تم الحفظ');
  });
}

/* =========================================================
   باركود QR لفتح التطبيق على الموبايل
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

/* توليد باركود QR كـ SVG — forImage=true لإصدار بأبعاد ثابتة للتحميل/الطباعة */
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
             : '<div class="notice warn">تعذّر توليد الباركود — تأكد من تحميل الصفحة كاملة.</div>';
}

/* نافذة عرض الباركود (من شاشة الدخول أو أي مكان) */
function openAppQrModal(){
  const url = appOpenUrl();
  openModal('📱 باركود فتح التطبيق على الموبايل',
    '<div class="qr-modal">' +
      '<div class="notice">📷 افتح كاميرا الموبايل ووجّهها نحو الباركود — سيظهر رابط التطبيق، اضغط عليه ليفتح مباشرة.</div>' +
      qrBoxHtml(url, 250) +
      '<div class="qr-url" dir="ltr">' + esc(url) + '</div>' +
    '</div>',
    '<button class="btn" onclick="closeModal()">إغلاق</button>' +
    '<button class="btn btn-accent" id="btnModalPrintQr">🖨️ طباعة الباركود</button>');
  const p = $('#btnModalPrintQr');
  if (p) p.addEventListener('click', () => printAppQr(appOpenUrl()));
}

/* فتح نافذة طباعة بملصق جاهز (اسم الجيم + الباركود + تعليمات المسح) */
function printAppQr(url){
  const svg = qrSvgMarkup(url, 0, true);
  if (!svg){ toast('تعذّر توليد الباركود', 'err'); return; }
  const gym = (DB.settings && DB.settings.gymName) || 'الجيم';
  const w = window.open('', '_blank');
  if (!w){ toast('المتصفح منع فتح نافذة الطباعة — استخدم زر تحميل PNG', 'warn'); return; }
  const doc =
    '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
    '<title>باركود فتح التطبيق - ' + esc(gym) + '</title><style>' +
    '*{box-sizing:border-box}body{margin:0;font-family:Tahoma,Arial,sans-serif;background:#fff;color:#111;' +
    'display:flex;align-items:center;justify-content:center;min-height:100vh;padding:28px}' +
    '.poster{width:640px;text-align:center;border:3px solid #111;border-radius:26px;padding:34px 30px 30px}' +
    '.poster h1{margin:0 0 6px;font-size:34px}.poster .sub{font-size:18px;color:#444;margin:0 0 18px}' +
    '.qr{display:flex;justify-content:center;margin:10px 0 12px}.qr svg{width:360px;height:360px;max-width:100%;height:auto}' +
    '.cta{font-size:27px;font-weight:800;margin:4px 0 8px}.hint{font-size:16px;color:#333;margin:0 0 14px}' +
    '.url{direction:ltr;font-family:Consolas,monospace;font-size:13px;color:#555;word-break:break-all;margin-top:10px}' +
    '@media print{body{min-height:auto;padding:0}}' +
    '</style></head><body><div class="poster">' +
    '<h1>' + esc(gym) + '</h1><p class="sub">نظام إدارة الجيم</p>' +
    '<div class="qr">' + svg + '</div>' +
    '<div class="cta">امسح الكود لفتح التطبيق</div>' +
    '<p class="hint">وجّه كاميرا الموبايل نحو الباركود ثم اضغط على الرابط الظاهر</p>' +
    '<div class="url">' + esc(url) + '</div>' +
    '</div></body></html>';
  w.document.open();
  w.document.write(doc);
  w.document.close();
  setTimeout(() => { try{ w.focus(); w.print(); }catch(e){} }, 500);
}

/* تحميل الباركود كصورة PNG عالية الجودة */
function downloadAppQrPng(url){
  const svg = qrSvgMarkup(url, 0, true);
  if (!svg){ toast('تعذّر توليد الباركود', 'err'); return; }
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
        if (!b){ toast('تعذّر إنشاء الصورة', 'err'); return; }
        const href = URL.createObjectURL(b);
        const a = document.createElement('a');
        a.href = href; a.download = 'gym-app-qr.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(href), 3000);
        toast('تم تحميل صورة الباركود');
      }, 'image/png');
    }catch(e){ URL.revokeObjectURL(svgUrl); toast('تعذّر إنشاء الصورة', 'err'); }
  };
  img.onerror = () => { URL.revokeObjectURL(svgUrl); toast('تعذّر إنشاء الصورة', 'err'); };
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
      toast(ok ? 'تم نسخ الرابط' : 'تعذّر نسخ الرابط', ok ? 'ok' : 'err');
    }catch(e){ toast('تعذّر نسخ الرابط', 'err'); }
  };
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(() => toast('تم نسخ الرابط'), fallback);
  } else fallback();
}

/* =========================================================
   الإعدادات
========================================================= */
PAGES.settings = function(){
  const s0 = DB.settings;
  return `
  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>⚙️ بيانات الجيم</h3></div>
      <div class="panel-body">
        <form id="settingsForm" class="form-grid">
          <label class="field full"><span>اسم الجيم</span><input name="gymName" value="${esc(s0.gymName)}"></label>
          <label class="field"><span>التليفون</span><input name="phone" value="${esc(s0.phone||'')}" dir="ltr"></label>
          <label class="field"><span>العملة</span><input name="currency" value="${esc(s0.currency)}"></label>
          <label class="field full"><span>العنوان</span><input name="address" value="${esc(s0.address||'')}" dir="rtl"></label>
          <label class="field"><span>مدة باقة الحصص (شهور)</span>
            <input type="number" name="sessionMonths" min="1" max="24" value="${s0.sessionMonths}"></label>
          <label class="field"><span>تنبيه قبل الانتهاء بـ (يوم)</span>
            <input type="number" name="expirySoonDays" min="1" max="120" value="${s0.expirySoonDays}"></label>
          <label class="field"><span>رقم الموسم</span><input type="number" name="seasonYear" value="${s0.seasonYear}"></label>
          <label class="field full"><span>قالب رسالة واتساب (متغيرات: {name} {gym} {status} {end} {due} {currency})</span>
            <textarea name="whatsappTemplate" rows="3">${esc(s0.whatsappTemplate||'')}</textarea></label>
          <label class="field full"><span>تذييل الإيصال</span><input name="receiptFooter" value="${esc(s0.receiptFooter||'')}"></label>
          <div class="full"><button type="button" class="btn btn-accent" id="saveSettings">💾 حفظ الإعدادات</button></div>
        </form>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>💾 النسخ الاحتياطي والاستيراد</h3></div>
      <div class="panel-body" style="display:flex;flex-direction:column;gap:12px">
        <div class="notice">البيانات محفوظة محليًا على هذا الجهاز. خذ نسخة احتياطية بانتظام. يمكنك الاستيراد من Excel/CSV أو من نسخة JSON.</div>
        <button class="btn btn-block btn-accent" id="btnInstallApp">📲 تثبيت التطبيق على الجهاز (هاتف / لابتوب)</button>
        <button class="btn btn-block" id="btnBackup">⬇️ تصدير نسخة احتياطية كاملة (JSON)</button>
        <label class="btn btn-block" style="cursor:pointer">⬆️ استيراد نسخة احتياطية JSON (استبدال)
          <input type="file" id="fileBackupReplace" accept=".json" hidden></label>
        <label class="btn btn-block" style="cursor:pointer">🔀 استيراد نسخة احتياطية JSON (دمج)
          <input type="file" id="fileBackupMerge" accept=".json" hidden></label>
        <hr style="border-color:var(--line)">
        <button class="btn btn-block" id="btnImportExcel">📥 استيراد Excel / CSV (أعضاء / معاملات / مصروفات)</button>
        <div class="small mut">يدعم .xlsx و .csv. سيُطلب منك اختيار نوع البيانات وطريقة التطبيق (دمج/استبدال) ومعاينة قبل الحفظ.</div>
        <hr style="border-color:var(--line)">
        <button class="btn btn-danger btn-block" id="btnReset">⚠️ إعادة تعيين كل البيانات</button>
        <div class="stat-row">
          <div class="stat-box"><div class="s-lb">الأعضاء (ملفات)</div><div class="s-vl mono">${fmt((DB.members||[]).length)}</div></div>
          <div class="stat-box"><div class="s-lb">الاشتراكات</div><div class="s-vl mono">${fmt(DB.transactions.length)}</div></div>
          <div class="stat-box"><div class="s-lb">المصروفات</div><div class="s-vl mono">${fmt(DB.expenses.length)}</div></div>
          <div class="stat-box"><div class="s-lb">الباقات</div><div class="s-vl mono">${fmt((DB.plans||[]).length)}</div></div>
        </div>
      </div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>📱 باركود فتح التطبيق على الموبايل (QR)</h3></div>
    <div class="panel-body qr-panel">
      <div class="qr-view" id="settingsQrBox">${qrBoxHtml(appOpenUrl(), 230)}</div>
      <div class="qr-side">
        <div class="notice">📷 امسح الباركود بكاميرا الموبايل ليفتح التطبيق مباشرة — اطبعه وعلّقه عند الاستقبال أو على كروت الأعضاء.</div>
        <label class="field"><span>رابط التطبيق داخل الباركود</span>
          <input id="settingsQrUrl" dir="ltr" value="${esc(appOpenUrl())}" placeholder="${PUBLIC_APP_URL}"></label>
        <div class="qr-actions">
          <button type="button" class="btn btn-accent" id="btnSettingsPrintQr">🖨️ طباعة الباركود</button>
          <button type="button" class="btn" id="btnSettingsDownloadQr">⬇️ تحميل PNG</button>
          <button type="button" class="btn" id="btnSettingsCopyQr">📋 نسخ الرابط</button>
        </div>
        <div class="small mut">لو التطبيق شغال محليًا على اللاب، الباركود يستخدم رابط النسخة المنشورة تلقائيًا. عدّل الرابط لو عندك رابط آخر.</div>
      </div>
    </div>
  </div>

  <div id="cloudPanelHost">${cloudPanelHtml()}</div>

  <div class="panel">
    <div class="panel-head"><h3>ℹ️ عن النظام</h3></div>
    <div class="panel-body small mut" style="line-height:2">
      نظام إدارة الجيم — نسخة مطوّرة · يشمل: لوحة تحكم، أعضاء، باقات، اشتراكات، حضور، بوابات، مدربين، مستحقات، مدفوعات، مصروفات، تقارير، مستخدمون، سجل تدقيق، إعدادات.<br>
      يدعم النسخ الاحتياطي/الاستعادة (JSON) واستيراد Excel/CSV.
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
    DB.settings.gymName = f.gymName.value.trim() || 'الجيم';
    DB.settings.phone = f.phone.value.trim();
    DB.settings.currency = f.currency.value.trim() || 'ج.م';
    DB.settings.address = f.address.value.trim();
    DB.settings.sessionMonths = Number(f.sessionMonths.value)||3;
    DB.settings.expirySoonDays = Number(f.expirySoonDays.value)||15;
    DB.settings.seasonYear = Number(f.seasonYear.value)||2026;
    DB.settings.whatsappTemplate = f.whatsappTemplate.value.trim();
    DB.settings.receiptFooter = f.receiptFooter.value.trim();
    saveDB();
    $('#gymName').textContent = DB.settings.gymName;
    renderNav(); toast('تم حفظ الإعدادات');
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
      toast('على آيفون: زر المشاركة ← «إضافة إلى الشاشة الرئيسية»', 'warn');
    } else if (location.protocol === 'file:'){
      toast('شغّل التطبيق عبر start-app.bat لتفعيل التثبيت', 'warn');
    } else {
      toast('استخدم قائمة المتصفح ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»', 'warn');
    }
  });

  const wireBackup = (id, mode) => {
    const el = $(id); if (!el) return;
    el.addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      try{
        if (mode === 'replace' && !confirm('استبدال كل البيانات الحالية بالنسخة المستوردة؟')) { e.target.value=''; return; }
        await importFullBackup(f, mode);
        $('#gymName').textContent = DB.settings.gymName;
        renderNav(); render(); toast('تم استيراد النسخة الاحتياطية');
      }catch(err){ console.error(err); toast(err.message || 'ملف غير صالح', 'err'); }
      e.target.value = '';
    });
  };
  wireBackup('#fileBackupReplace','replace');
  wireBackup('#fileBackupMerge','merge');

  const imp = $('#btnImportExcel');
  if (imp) imp.addEventListener('click', openImportWizard);

  $('#btnReset').addEventListener('click', () => {
    if (!confirm('سيتم حذف كل البيانات وإعادة النظام كما كان. متأكد؟')) return;
    if (!confirm('تأكيد نهائي؟ لن يمكن التراجع.')) return;
    resetDB(); $('#gymName').textContent = DB.settings.gymName;
    PAGE = 'dashboard'; renderNav(); render(); toast('تمت إعادة التعيين');
  });
};


function readImageFile(file, maxW = 1400, quality = 0.78){
  return new Promise((res, rej) => {
    const rd = new FileReader();
    rd.onerror = () => rej(new Error('تعذر قراءة الصورة'));
    rd.onload = () => {
      const src = String(rd.result || '');
      const img = new Image();
      img.onerror = () => res(src); // fallback: original data URL
      img.onload = () => {
        try{
          let w = img.width || 1, h = img.height || 1;
          const scale = Math.min(1, maxW / Math.max(w, h));
          w = Math.max(1, Math.round(w * scale));
          h = Math.max(1, Math.round(h * scale));
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          const ctx = cv.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          // JPEG keeps storage small (important for localStorage DB size)
          res(cv.toDataURL('image/jpeg', quality));
        }catch(_){ res(src); }
      };
      img.src = src;
    };
    rd.readAsDataURL(file);
  });
}

function openMemberProfileModal(key){
  const m = key ? buildMembers().find(x=>x.key===key) : null;
  const p = key ? (memberProfile(key) || {}) : {};
  const name = (p.name || m?.name || '');
  const phone = (p.phone || m?.phone || '');
  const cardPhoto = p.cardPhoto || '';
  openModal(key ? 'تعديل ملف العضو' : 'إضافة ملف عضو', `
    <form id="modalForm">
      <div class="form-grid">
        <label class="field"><span>الاسم *</span><input id="mpName" value="${esc(name)}" required></label>
        <label class="field"><span>الهاتف</span><input id="mpPhone" value="${esc(phone)}" dir="ltr"></label>
        <label class="field"><span>رقم العضوية</span><input id="mpNo" value="${esc(p.memberNo||m?.memberNo||'')}"></label>
        <label class="field"><span>الرقم القومي</span><input id="mpNid" value="${esc(p.nationalId||'')}"></label>
        <label class="field"><span>هاتف بديل</span><input id="mpAlt" value="${esc(p.altPhone||'')}"></label>
        <label class="field"><span>جهة الطوارئ</span><input id="mpEmg" value="${esc(p.emergencyContact||'')}"></label>
        <label class="field"><span>تاريخ الميلاد</span><input id="mpBirth" type="date" value="${esc((p.birthDate||'').slice(0,10))}"></label>
        <label class="field"><span>رقم الكارت / البصمة</span><input id="mpCard" value="${esc(p.cardId||'')}"></label>
        <label class="field"><span>رصيد الحصص (فارغ = غير متتبع)</span><input id="mpSessionBalance" type="number" min="0" step="1" value="${p.sessionBalance===undefined||p.sessionBalance===null||p.sessionBalance===''?'':esc(String(p.sessionBalance))}"></label>
        <label class="field full"><span>ملاحظات صحية</span><textarea id="mpHealth" rows="2">${esc(p.healthNotes||'')}</textarea></label>
        <label class="field full"><span>ملاحظات</span><textarea id="mpNotes" rows="2">${esc(p.notes||'')}</textarea></label>
        <label class="field full"><span>صورة العضو (اختياري)</span><input id="mpPhoto" type="file" accept="image/*">
          ${p.photo?'<div class="small mut" style="margin-top:6px">توجد صورة محفوظة (ارفع صورة جديدة للاستبدال)</div>':''}
        </label>
        <label class="field full"><span>صورة البطاقة / الهوية</span><input id="mpCardPhoto" type="file" accept="image/*">
          ${cardPhoto ? `
            <div style="margin-top:8px;display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap">
              <img src="${cardPhoto}" alt="صورة البطاقة" style="max-width:220px;max-height:140px;border-radius:8px;border:1px solid #ddd;object-fit:cover">
              <label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="mpRemoveCardPhoto"> حذف صورة البطاقة</label>
            </div>` : '<div class="small mut" style="margin-top:6px">لم يتم رفع صورة بطاقة بعد</div>'}
        </label>
      </div>
      <div class="form-actions" style="margin-top:14px;display:flex;gap:8px;justify-content:flex-start;">
        <button type="submit" class="btn btn-accent">حفظ</button>
        <button type="button" class="btn btn-ghost" id="mpCancel">إلغاء</button>
      </div>
    </form>`, '', async () => {
      const nm = $('#mpName').value.trim();
      if (!nm){ toast('الاسم مطلوب','err'); return; }
      const ph = $('#mpPhone').value.trim();
      const k = key || (normName(nm).toLowerCase() + '|' + normPhone(ph));
      let photo = p.photo || '';
      let photoIdb = p.photoIdb || 0;
      const file = $('#mpPhoto').files && $('#mpPhoto').files[0];
      if (file){
        photo = await readImageFile(file, 1200, 0.78);
        photoIdb = 1;
        try { await idbPhotoSet(memberPhotoId(k,'photo'), photo); } catch(_){}
      }
      let nextCardPhoto = p.cardPhoto || '';
      let cardPhotoIdb = p.cardPhotoIdb || 0;
      const removeCardPhoto = $('#mpRemoveCardPhoto');
      if (removeCardPhoto && removeCardPhoto.checked) {
        nextCardPhoto = '';
        cardPhotoIdb = 0;
        try { await idbPhotoDel(memberPhotoId(k,'cardPhoto')); } catch(_){}
      }
      const cardFile = $('#mpCardPhoto').files && $('#mpCardPhoto').files[0];
      if (cardFile){
        nextCardPhoto = await readImageFile(cardFile, 1600, 0.8);
        cardPhotoIdb = 1;
        try { await idbPhotoSet(memberPhotoId(k,'cardPhoto'), nextCardPhoto); } catch(_){}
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
        photoIdb: photoIdb ? 1 : 0,
        cardPhoto: nextCardPhoto,
        cardPhotoIdb: cardPhotoIdb ? 1 : 0,
        createdAt: p.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const existing = (DB.members||[]).find(x=>x.key===k);
      if (existing) { Object.assign(existing, rec); logAudit('edit','member',k,nm); }
      else { if(!Array.isArray(DB.members)) DB.members=[]; DB.members.push(rec); logAudit('add','member',k,nm); }
      saveDB(); closeModal(); render(); toast('تم حفظ ملف العضو');
    });
  setTimeout(()=>{ const c=$('#mpCancel'); if(c) c.onclick=closeModal; },0);
}
function openImportWizard(){
  openModal('استيراد Excel / CSV', `
    <form id="modalForm">
      <div class="form-grid">
        <label class="field full"><span>الملف (.xlsx أو .csv)</span><input type="file" id="impFile" accept=".xlsx,.xls,.csv" required></label>
        <label class="field"><span>نوع البيانات</span>
          <select id="impTarget">
            <option value="members">أعضاء (ملفات أعضاء)</option>
            <option value="transactions">معاملات / اشتراكات (transactions)</option>
            <option value="expenses">مصروفات (expenses)</option>
          </select>
        </label>
        <label class="field"><span>طريقة التطبيق</span>
          <select id="impMode">
            <option value="merge">دمج (إضافة/تحديث)</option>
            <option value="replace">استبدال البيانات لهذا النوع</option>
          </select>
        </label>
      </div>
      <div class="notice" style="margin-top:10px">
        <b>الأعمدة المدعومة للأعضاء:</b> name/الاسم، phone/التليفون، memberNo/رقم العضوية، nationalId/الرقم القومي، birthDate/تاريخ الميلاد، cardId/رقم الكارت، altPhone، emergencyContact، healthNotes، notes.<br>
        <b>للمعاملات:</b> name, phone, amount, cash, visa, instapay, vodafone, remaining, date, endDate, type, duration, memberId, sessions, discount, note.<br>
        <b>للمصروفات:</b> desc/الوصف, amount/cash..., date, month, year, note.
      </div>
      <div id="impPreview" class="small mut" style="margin-top:10px"></div>
      <div class="form-actions" style="margin-top:14px;display:flex;gap:8px;justify-content:flex-start;">
        <button type="button" class="btn" id="impPreviewBtn">معاينة</button>
        <button type="submit" class="btn btn-accent">تنفيذ الاستيراد</button>
        <button type="button" class="btn btn-ghost" id="impCancel">إلغاء</button>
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
  catch(e){ throw new Error('مكتبة Excel غير محملة. تأكد من الاتصال بالإنترنت أو استخدم CSV.'); }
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
  if (!f){ toast('اختر ملفًا أولاً','err'); return; }
  const target = $('#impTarget').value;
  const mode = $('#impMode').value;
  try{
    const rows = await readImportRows(f);
    if (!rows.length){ toast('الملف فارغ أو لا يمكن قراءته','err'); return; }
    const normalized = rows.map(r => normalizeImportRow(r, target)).filter(Boolean);
    $('#impPreview').innerHTML = '<div class="notice">تم قراءة <b>'+rows.length+'</b> صف — صالح للاستيراد: <b>'+normalized.length+'</b> ('+esc(target)+')</div>'
      + '<div style="max-height:180px;overflow:auto;margin-top:8px"><table class="tbl"><thead><tr>'
      + Object.keys(normalized[0]||{}).slice(0,8).map(k=>'<th>'+esc(k)+'</th>').join('') + '</tr></thead><tbody>'
      + normalized.slice(0,5).map(r=>'<tr>'+Object.keys(normalized[0]||{}).slice(0,8).map(k=>'<td>'+esc(String(r[k]??''))+'</td>').join('')+'</tr>').join('')
      + '</tbody></table></div>';
    if (previewOnly) return;
    if (!confirm('سيتم استيراد '+normalized.length+' سجل إلى '+target+' ('+(mode==='replace'?'استبدال':'دمج')+'). متابعة؟')) return;
    applyImport(normalized, target, mode);
    closeModal(); render(); toast('تم الاستيراد بنجاح ('+normalized.length+')');
  }catch(err){ console.error(err); toast(err.message||'فشل الاستيراد','err'); }
}

function normalizeImportRow(r, target){
  if (target === 'members'){
    const name = String(pick(r,['name','الاسم','اسم العضو','اسم','memberName'])||'').trim();
    const phone = String(pick(r,['phone','التليفون','الهاتف','موبايل','mobile','رقم الهاتف'])||'').trim();
    if (!name && !phone) return null;
    const key = (normName(name).toLowerCase() + '|' + normPhone(phone));
    return {
      key: key !== '|' ? key : uidp('mem'),
      name, phone,
      memberNo: String(pick(r,['memberNo','رقم العضوية','كود','code','id'])||'').trim(),
      nationalId: String(pick(r,['nationalId','الرقم القومي','قم قومي'])||'').trim(),
      altPhone: String(pick(r,['altPhone','هاتف بديل','تليفون بديل'])||'').trim(),
      emergencyContact: String(pick(r,['emergencyContact','جهة طوارئ','طوارئ'])||'').trim(),
      healthNotes: String(pick(r,['healthNotes','ملاحظات صحية','صحة'])||'').trim(),
      birthDate: toDateStr(pick(r,['birthDate','تاريخ الميلاد','ميلاد'])),
      cardId: String(pick(r,['cardId','رقم الكارت','كارت','fingerprint'])||'').trim(),
      notes: String(pick(r,['notes','ملاحظات','note'])||'').trim(),
      statusManual: String(pick(r,['statusManual','حالة يدوية'])||'').trim(),
      updatedAt: new Date().toISOString()
    };
  }
  if (target === 'transactions'){
    const name = String(pick(r,['name','الاسم','اسم العضو','member','memberName'])||'').trim();
    if (!name) return null;
    return {
      id: pick(r,['id','ID']) || undefined,
      memberId: String(pick(r,['memberId','memberNo','رقم العضوية','كود'])||'').trim(),
      name,
      phone: String(pick(r,['phone','التليفون','الهاتف','mobile'])||'').trim(),
      type: String(pick(r,['type','النوع','نوع الاشتراك'])||'').trim(),
      duration: String(pick(r,['duration','المدة','الباقة'])||'').trim(),
      sessions: toNum(pick(r,['sessions','الحصص','عدد الحصص'])),
      amount: toNum(pick(r,['amount','الإجمالي','السعر','total'])),
      cash: toNum(pick(r,['cash','كاش','نقدي'])),
      visa: toNum(pick(r,['visa','فيزا'])),
      instapay: toNum(pick(r,['instapay','انستا','انستاباي'])),
      vodafone: toNum(pick(r,['vodafone','فودافون','محفظة'])),
      remaining: toNum(pick(r,['remaining','المتبقي','باقي','due'])),
      discount: String(pick(r,['discount','خصم'])||'').trim(),
      date: toDateStr(pick(r,['date','التاريخ','تاريخ البدء','startDate'])),
      endDate: toDateStr(pick(r,['endDate','تاريخ الانتهاء','انتهاء'])),
      note: String(pick(r,['note','ملاحظات','notes'])||'').trim()
    };
  }
  if (target === 'expenses'){
    const desc = String(pick(r,['desc','description','الوصف','بيان','المصروف'])||'').trim();
    if (!desc) return null;
    const date = toDateStr(pick(r,['date','التاريخ']));
    return {
      id: pick(r,['id','ID']) || undefined,
      desc,
      cash: toNum(pick(r,['cash','كاش','amount','المبلغ','قيمة'])),
      visa: toNum(pick(r,['visa','فيزا'])),
      instapay: toNum(pick(r,['instapay','انستا'])),
      vodafone: toNum(pick(r,['vodafone','فودافون'])),
      date,
      month: date ? Number(date.slice(5,7)) : toNum(pick(r,['month','الشهر'])),
      year: date ? Number(date.slice(0,4)) : toNum(pick(r,['year','السنة'])),
      note: String(pick(r,['note','ملاحظات'])||'').trim()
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
    logAudit('import','members','', (mode==='replace'?'استبدال':'دمج') + ' ' + rows.length + ' سجل');
  } else if (target === 'transactions'){
    if (mode === 'replace') DB.transactions = [];
    rows.forEach(r => { if (!r.id) r.id = nextSeq('tx'); DB.transactions.push(r); });
    logAudit('import','transactions','', (mode==='replace'?'استبدال':'دمج') + ' ' + rows.length + ' سجل');
  } else if (target === 'expenses'){
    if (mode === 'replace') DB.expenses = [];
    rows.forEach(r => { if (!r.id) r.id = nextSeq('ex'); DB.expenses.push(r); });
    logAudit('import','expenses','', (mode==='replace'?'استبدال':'دمج') + ' ' + rows.length + ' سجل');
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

  const targetOpts = ['<option value="all">📢 كل الأعضاء</option>'].concat(
    members.filter(m => m.phone).slice(0, 400).map(m =>
      '<option value="' + esc(m.phone) + '">' + esc(m.name) + ' — ' + esc(m.phone) + '</option>')).join('');

  return `
  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>📤 إرسال تنبيه</h3></div>
      <div class="panel-body">
        <form id="notifForm" class="form-grid">
          <label class="field full"><span>المستلم</span>
            <select name="to">${targetOpts}</select></label>
          <label class="field full"><span>عنوان التنبيه *</span>
            <input name="title" placeholder="مثال: اشتراكك قارب على الانتهاء" required></label>
          <label class="field full"><span>نص التنبيه *</span>
            <textarea name="body" rows="4" placeholder="اكتب رسالة التنبيه هنا..." required></textarea></label>
          <div class="full" style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-accent" id="btnSendInternal">💾 حفظ داخل التطبيق</button>
            <button type="button" class="btn btn-wa" id="btnSendWa">💬 واتساب</button>
            <button type="button" class="btn" id="btnSendMail">📧 إيميل</button>
            <button type="button" class="btn" id="btnSendSms">✉️ رسالة نصية</button>
          </div>
          <div class="full small mut">زر «حفظ داخل التطبيق» يضع التنبيه في إشعارات العضو فورًا.
            أزرار واتساب/إيميل/رسالة تفتح رسالة جاهزة للإرسال لتفادي أي رسوم خدمة.</div>
        </form>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>🎂 أعياد ميلاد اليوم (${fmt(birthdays.length)})</h3></div>
      <div class="panel-body" style="padding:0;max-height:200px;overflow:auto">
        ${birthdays.length ? birthdays.map(m => `
          <div class="list-row">
            <div class="avatar" style="width:34px;height:34px;background:#ec4899;font-size:14px">🎂</div>
            <div class="lr-main">
              <div class="lr-title">${esc(m.name)}</div>
              <div class="lr-sub">${esc(m.phone||'بدون تليفون')} · كل سنة وأنت طيب! 🎉</div>
            </div>
            <a class="btn btn-sm btn-wa" target="_blank" rel="noopener" href="${waLink(m.phone,
              'كل سنة وأنت طيب يا ' + m.name + '! 🎉 بمناسبة عيد ميلادك، إدارة ' + DB.settings.gymName + ' بتهنيك ونتمنى لك يوم سعيد وتمرين قوي! 💪') || '#'}">💬 تهنئة</a>
          </div>`).join('')
          : '<div class="empty" style="padding:20px"><div class="e-ico">🎈</div>لا توجد أعياد ميلاد اليوم</div>'}
      </div>
      <div class="panel-head" style="border-top:1px solid var(--border)"><h3>⏳ تنبيهات تجديد جاهزة</h3></div>
      <div class="panel-body" style="padding:0;max-height:220px;overflow:auto">
        ${soon.length ? soon.map(m => `
          <div class="list-row">
            <div class="avatar" style="width:34px;height:34px;font-size:14px">${esc((m.name||'?').charAt(0))}</div>
            <div class="lr-main">
              <div class="lr-title">${esc(m.name)}</div>
              <div class="lr-sub">${esc(m.phone||'بدون تليفون')} · ينتهي ${fmtDate(m.endDate)}</div>
            </div>
            <span class="badge b-warn">${daysBetween(todayISO(), m.endDate)} يوم</span>
            <button class="btn btn-sm" data-notify-member="${esc(m.key)}" title="إرسال إشعار داخل التطبيق">📣</button>
            <a class="btn btn-sm btn-wa" target="_blank" rel="noopener" href="${waLink(m.phone,
              'عزيزنا ' + m.name + '، اشتراكك في ' + DB.settings.gymName + ' ينتهي بتاريخ ' + fmtDate(m.endDate) + ' — نرجو التجديد.') || '#'}">💬</a>
          </div>`).join('')
          : '<div class="empty"><div class="e-ico">🎉</div>لا توجد اشتراكات قاربة على الانتهاء</div>'}
      </div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>🗂 سجل الإشعارات <span class="mut small">(${fmt(list.length)})</span></h3></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>التاريخ</th><th>المستلم</th><th>العنوان</th><th>النص</th><th>إجراءات</th></tr></thead>
        <tbody>
        ${list.length ? list.map(n => {
          const mem = n.to === 'all' ? null : buildMembers().find(m => canonPhone(m.phone) === canonPhone(n.to));
          const target = n.to === 'all' ? '📢 كل الأعضاء' : esc((mem ? mem.name : '') + ' · ' + n.to);
          const seen = n.to === 'all' ? allMembersSeen(n) : 0;
          return `<tr>
            <td class="nowrap small">${new Date(n.at).toLocaleString('en-GB')}</td>
            <td class="nowrap">${target}${n.to !== 'all' ? '<div class="small mut">' + fmt(seen) + ' مشاهدة</div>' : ''}</td>
            <td><b>${esc(n.title)}</b></td>
            <td class="small">${esc(n.body)}</td>
            <td><div class="row-actions">
              ${n.to !== 'all' ? `
                <a class="btn btn-sm btn-wa" target="_blank" rel="noopener" href="${waLink(n.to, n.title + '\n' + n.body) || '#'}">💬</a>
                <a class="btn btn-sm" href="${mailLink((mem && mem.email) || '', n.title, n.body)}">📧</a>
                <a class="btn btn-sm" href="${smsLink(n.to, n.title + '\n' + n.body) || '#'}">✉️</a>` :
                '<span class="badge b-mut">لكل الأعضاء</span>'}
              <button class="btn btn-sm btn-danger" data-del-notif="${n.id}">🗑</button>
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
  const need = d => { if (!d.title || !d.body){ toast('اكتب العنوان والنص', 'err'); return false; } return true; };

  const si = $('#btnSendInternal'); if (si) si.addEventListener('click', () => {
    const d = get(); if (!need(d)) return;
    pushNotification(d.title, d.body, d.to);
    render(); toast('تم حفظ التنبيه داخل التطبيق');
  });
  const sw = $('#btnSendWa'); if (sw) sw.addEventListener('click', () => {
    const d = get(); if (!need(d)) return;
    pushNotification(d.title, d.body, d.to);
    const link = d.to === 'all' ? null : waLink(d.to, d.title + '\n' + d.body);
    if (link) window.open(link, '_blank', 'noopener');
    else toast('تم الحفظ — اختر عضوًا محددًا لإرسال واتساب', 'warn');
    render();
  });
  const sm = $('#btnSendMail'); if (sm) sm.addEventListener('click', () => {
    const d = get(); if (!need(d)) return;
    pushNotification(d.title, d.body, d.to);
    if (d.to !== 'all'){
      const mem = buildMembers().find(m => canonPhone(m.phone) === canonPhone(d.to));
      window.open(mailLink((mem && mem.email) || '', d.title, d.body), '_blank');
    }
    render(); toast('تم الحفظ');
  });
  const ss = $('#btnSendSms'); if (ss) ss.addEventListener('click', () => {
    const d = get(); if (!need(d)) return;
    pushNotification(d.title, d.body, d.to);
    const link = d.to === 'all' ? null : smsLink(d.to, d.title + '\n' + d.body);
    if (link) window.open(link, '_blank');
    else toast('تم الحفظ — اختر عضوًا محددًا لإرسال رسالة', 'warn');
    render();
  });

  $$('[data-del-notif]').forEach(b => b.addEventListener('click', () => {
    DB.notifications = allNotifs().filter(n => String(n.id) !== String(b.dataset.delNotif));
    saveDB(); render(); toast('تم حذف الإشعار');
  }));
  wireNotifyButtons();
};

/* ---------------------------------------------------------
   الإرسال السريع لعضو (زر 📣 في صفوف الأعضاء)
--------------------------------------------------------- */
function wireNotifyButtons(root){
  $$('[data-notify-member]', root).forEach(b => {
    if (b.dataset.wired) return;
    b.dataset.wired = '1';
    b.addEventListener('click', () => openNotifyModal(b.dataset.notifyMember));
  });
}
/* قوالب رسائل جاهزة — النص يُبنى حسب بيانات العضو وقت الفتح */
function notifTemplates(m){
  const gym = DB.settings.gymName;
  const end = m.endDate ? fmtDate(m.endDate) : '—';
  const phone = DB.settings.phone || '';
  const due = m.due > 0 ? fmt(m.due) + ' ' + DB.settings.currency : null;
  const soon = m.endDate ? daysBetween(todayISO(), m.endDate) : null;
  return [
    { label:'⏳ تجديد اشتراك',
      title:'تجديد اشتراكك في ' + gym,
      body:'عزيزنا ' + m.name + '، نذكرك بأن اشتراكك في ' + gym + ' ينتهي بتاريخ ' + end +
           (soon != null && soon >= 0 ? ' (متبقى ' + soon + ' يوم).' : '.') +
           ' نرجو التجديد للحفاظ على استمرار تدريبك. للاستفسار: ' + phone },
    { label:'💰 تذكير بمبلغ متبقي',
      title:'مبلغ متبقي على حسابك',
      body:'عزيزنا ' + m.name + '، يوجد مبلغ متبقي بقيمة ' + (due || '—') +
           ' على حسابك في ' + gym + '. نرجو مراجعة الاستقبال لتسوية المبلغ. للاستفسار: ' + phone },
    { label:'🎉 ترحيب بعميل جديد',
      title:'أهلًا بك في ' + gym,
      body:'مرحبًا ' + m.name + '! يسعدنا انضمامك إلى ' + gym + '. نتمنى لك تدريبًا ممتعًا، ولا تتردد في التواصل معنا لأي استفسار: ' + phone },
    { label:'✅ تأكيد تجديد الاشتراك',
      title:'تم تجديد اشتراكك بنجاح',
      body:'عزيزنا ' + m.name + '، تم تسجيل تجديد اشتراكك في ' + gym +
           ' بتاريخ الانتهاء ' + end + '. شكرًا لثقتك بنا — موعدنا في النادي!' },
    { label:'🏆 تهنئة بالحضور المنتظم',
      title:'تهانينا! حضورك ممتاز',
      body:'أحسنت ' + m.name + '! نبارك لك لحضورك المنتظم في ' + gym + '. استمر بهذا الحماس وستحقق نتائجك المثلى 💪' },
    { label:'📢 إشعار عام',
      title:'إشعار من ' + gym,
      body:'عزيزي العضو ' + m.name + '، ' }
  ];
}
function openNotifyModal(key){
  const m = findMember(key);
  if (!m) return;
  if (!m.phone){ toast('هذا العضو بدون رقم تليفون — أضف التليفون أولًا', 'err'); return; }
  const tpls = notifTemplates(m);
  const body = `
  <div class="notice ok">📣 إرسال إشعار لـ <b>${esc(m.name)}</b>
    (<span class="mono" dir="ltr">${esc(m.phone)}</span>) — يظهر فورًا في «إشعاراتي» داخل التطبيق.</div>
  <form id="modalForm" class="form-grid">
    <label class="field full"><span>قالب جاهز (اختياري)</span>
      <select name="tpl" id="ntpl">
        <option value="">— اكتب يدويًا —</option>
        ${tpls.map((t, i) => '<option value="' + i + '">' + esc(t.label) + '</option>').join('')}
      </select></label>
    <label class="field full"><span>عنوان الإشعار *</span>
      <input name="title" id="nTitle" placeholder="مثال: تجديد اشتراكك" required></label>
    <label class="field full"><span>نص الإشعار *</span>
      <textarea name="body" id="nBody" rows="5" placeholder="اكتب رسالة الإشعار هنا..." required></textarea></label>
  </form>`;
  openModal('📤 إرسال إشعار للعضو', body,
    '<button class="btn" onclick="closeModal()">إلغاء</button>' +
    '<button class="btn btn-accent" id="nSendApp">📣 إرسال داخل التطبيق</button>' +
    '<button class="btn btn-wa" id="nSendWa">💬 واتساب</button>' +
    '<button class="btn" id="nSendMail">📧 إيميل</button>' +
    '<button class="btn" id="nSendSms">✉️ رسالة</button>');

  $('#ntpl').addEventListener('change', e => {
    const i = e.target.value;
    if (i === '') return;
    $('#nTitle').value = tpls[i].title;
    $('#nBody').value = tpls[i].body;
  });
  const read = () => {
    const title = $('#nTitle').value.trim(), text = $('#nBody').value.trim();
    if (!title || !text){ toast('اكتب العنوان والنص', 'err'); return null; }
    return { title, text };
  };
  /* إرسال داخل التطبيق = حفظ الإشعار ليظهر للعضو فورًا */
  $('#nSendApp').addEventListener('click', () => {
    const d = read(); if (!d) return;
    pushNotification(d.title, d.text, m.phone);
    closeModal(); toast('تم إرسال الإشعار داخل التطبيق 📣', 'ok');
    if (PAGE === 'notifications') render();
  });
  $('#nSendWa').addEventListener('click', () => {
    const d = read(); if (!d) return;
    pushNotification(d.title, d.text, m.phone);
    window.open(waLink(m.phone, d.title + '\n' + d.text), '_blank', 'noopener');
    closeModal(); toast('تم الحفظ — افتح واتساب لإتمام الإرسال');
    if (PAGE === 'notifications') render();
  });
  $('#nSendMail').addEventListener('click', () => {
    const d = read(); if (!d) return;
    pushNotification(d.title, d.text, m.phone);
    window.open(mailLink(m.email || '', d.title, d.text), '_blank');
    closeModal(); toast('تم الحفظ — افتح الإيميل لإتمام الإرسال');
    if (PAGE === 'notifications') render();
  });
  $('#nSendSms').addEventListener('click', () => {
    const d = read(); if (!d) return;
    pushNotification(d.title, d.text, m.phone);
    window.open(smsLink(m.phone, d.title + '\n' + d.text), '_blank');
    closeModal(); toast('تم الحفظ — افتح الرسائل لإتمام الإرسال');
    if (PAGE === 'notifications') render();
  });
}

/* =========================================================
   بوابة العضو (حساب العميل)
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
  return '<div class="access-denied"><div class="ad-ico">🧍</div>' +
    '<h3>لم يتم ربط حسابك بسجل عضو</h3>' +
    '<p class="mut">تواصل مع الاستقبال لربط رقم تليفونك ببيانات عضويتك.</p></div>';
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
        <div style="font-size:21px;font-weight:800">أهلاً ${esc(m.name)} 👋</div>
        <div class="mut small">رقم العضوية ${esc(m.memberNo || '—')} · ${esc(m.phone || '')}</div>
      </div>
      <span class="badge ${STATUS_META[m.status].cls}" style="font-size:14px">${STATUS_META[m.status].label}</span>
    </div>
  </div>

  <div class="kpis">
    <div class="kpi"><span class="k-ico">📅</span><div class="k-lb">تاريخ الانتهاء</div>
      <div class="k-vl mono">${m.endDate ? fmtDate(m.endDate) : '—'}</div></div>
    <div class="kpi ${days != null && days <= DB.settings.expirySoonDays ? 'k-yellow' : 'k-green'}">
      <span class="k-ico">⏳</span><div class="k-lb">المتبقي</div>
      <div class="k-vl mono">${days == null ? '—' : (days >= 0 ? days + ' يوم' : 'منتهٍ')}</div></div>
    <div class="kpi k-blue"><span class="k-ico">🎫</span><div class="k-lb">عدد الاشتراكات</div>
      <div class="k-vl mono">${m.txCount}</div></div>
    <div class="kpi k-purple"><span class="k-ico">💰</span><div class="k-lb">إجمالي المدفوع</div>
      <div class="k-vl mono">${fmt(m.paid)}</div></div>
    <div class="kpi ${m.due > 0 ? 'k-red' : ''}"><span class="k-ico">⏰</span><div class="k-lb">المتبقي عليك</div>
      <div class="k-vl mono">${fmt(m.due)}</div></div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>🧖 حصصي المتبقية</h3>
      <span class="mut small">${qHas ? 'يُحدَّث من طرف الإدارة' : ''}</span></div>
    <div class="panel-body">
      ${qHas ? '<div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">' +
        QUOTA_KINDS.map(k => {
          const r = q[k.key], left = quotaLeft(r);
          return `<div class="kpi ${left === 0 && (r.total > 0 || r.used > 0) ? 'k-red' : 'k-green'}">
            <span class="k-ico">${k.ico}</span>
            <div class="k-lb">${esc(k.label)}</div>
            <div class="k-vl mono">${left}</div>
            <div class="k-sub">مستخدم ${r.used} من ${r.total}</div></div>`;
        }).join('') + '</div>'
        : '<div class="empty"><div class="e-ico">🧖</div>لم يتم تخصيص حصص (سونا / بخار / InBody / جلسات مجانية) لحسابك بعد — تواصل مع الاستقبال.</div>'}
    </div>
  </div>

  <div class="grid2">
    <div class="panel">
      <div class="panel-head"><h3>🧾 آخر إشعاراتك</h3>
        <button class="btn btn-sm" data-go="portalNotif">عرض الكل</button></div>
      <div class="panel-body" style="padding:0">
        ${notifs.length ? notifs.slice(0,5).map(n => `
          <div class="list-row">
            <div class="lr-main">
              <div class="lr-title">${n.unread ? '🔵 ' : ''}${esc(n.title)}</div>
              <div class="lr-sub">${esc(n.body)}</div>
            </div>
            <span class="small mut nowrap">${new Date(n.at).toLocaleDateString('en-GB')}</span>
          </div>`).join('')
          : '<div class="empty"><div class="e-ico">📭</div>لا توجد إشعارات بعد</div>'}
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>🏷 باقاتي</h3>
        <button class="btn btn-sm" data-go="portalCard">الكارت</button></div>
      <div class="panel-body">
        ${m.packages.length ? m.packages.map(p => '<span class="chip">' + esc(p) + '</span>').join(' ') : '<span class="mut small">—</span>'}
        <div style="margin-top:10px">${m.types.map(typeBadge).join(' ')}</div>
        ${m.coaches.length ? '<div class="small mut" style="margin-top:10px">كوتشي: ' + esc(m.coaches.join('، ')) + '</div>' : ''}
      </div>
    </div>
  </div>

  <div class="panel">
    <div class="panel-head"><h3>📜 سجل اشتراكاتي</h3></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>التاريخ</th><th>الباقة</th><th class="num">المبلغ</th><th class="num">المدفوع</th><th class="num">المتبقي</th><th>الانتهاء</th></tr></thead>
        <tbody>${txs.length ? txs.map(t => `<tr>
          <td class="nowrap">${fmtDate(t.date)}</td>
          <td>${esc(t.duration || '—')}</td>
          <td class="num">${fmt(t.amount)}</td>
          <td class="num" style="color:#7ef0a8">${fmt(txPaid(t))}</td>
          <td class="num" style="color:${Number(t.remaining) > 0 ? '#ff9d9d' : '#8ea0bd'}">${fmt(t.remaining)}</td>
          <td class="nowrap">${txEnd(t) ? fmtDate(txEnd(t)) : '—'}</td>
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
    <div class="panel-head"><h3>🔔 إشعاراتي</h3>
      <button class="btn btn-sm" id="btnClearNotif">مسح الكل</button></div>
    <div class="panel-body" style="padding:0">
      ${list.length ? list.map(n => `
        <div class="list-row">
          <div class="lr-main">
            <div class="lr-title">${esc(n.title)}</div>
            <div class="lr-sub">${esc(n.body)}</div>
            <div class="small mut" style="margin-top:4px">${new Date(n.at).toLocaleString('en-GB')}</div>
          </div>
          ${n.to !== 'all' ? '<div class="row-actions">' +
            '<a class="btn btn-sm btn-wa" target="_blank" rel="noopener" href="' + (waLink(DB.settings.phone, n.title + '\n' + n.body) || '#') + '">💬 رد</a></div>' : ''}
        </div>`).join('')
        : '<div class="empty"><div class="e-ico">📭</div>لا توجد إشعارات</div>'}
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
    saveDB(); render(); renderNav(); toast('تم مسح إشعاراتك');
  });
};

PAGES.portalCard = function(){
  const m = currentMemberRecord();
  if (!m) return portalNoAccess();
  return `
  <div class="notice">🎫 اعرض هذا الكارت على الاستقبال عند الدخول، أو اطبعه واحمله معك.
    يمكنك أيضاً البحث برقم العضوية في شريط البحث بالتطبيق.</div>
  <div class="card-holder">${memberCardHtml(m)}</div>
  <div style="text-align:center;margin-top:14px">
    <button class="btn btn-accent" id="btnPrintMyCard">🖨 طباعة الكارت</button>
    <button class="btn" id="btnDownloadMyCard">⬇️ تصدير كصورة (طباعة PDF)</button>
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
      <div class="panel-head"><h3>👤 بياناتي</h3></div>
      <div class="panel-body">
        <div class="stat-row">
          <div class="stat-box"><div class="s-lb">الاسم</div><div class="s-vl">${esc(USER.name || '—')}</div></div>
          <div class="stat-box"><div class="s-lb">رقم التليفون</div><div class="s-vl mono" dir="ltr">${esc(USER.phone || '—')}</div></div>
        </div>
        <div class="stat-row" style="margin-top:10px">
          <div class="stat-box"><div class="s-lb">رقم العضوية</div><div class="s-vl mono">${esc((m && m.memberNo) || USER.memberId || '—')}</div></div>
          <div class="stat-box"><div class="s-lb">نوع الحساب</div><div class="s-vl">عضو</div></div>
        </div>
        <div class="notice" style="margin-top:14px">لتعديل بياناتك يرجى التواصل مع الاستقبال.</div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>🔑 تغيير كلمة المرور</h3></div>
      <div class="panel-body">
        <form id="pwForm" class="form-grid">
          <label class="field full"><span>كلمة المرور الحالية</span><input type="password" name="old" dir="ltr" required></label>
          <label class="field full"><span>كلمة المرور الجديدة (4 أرقام على الأقل)</span><input type="password" name="nw" dir="ltr" required></label>
          <label class="field full"><span>تأكيد كلمة المرور الجديدة</span><input type="password" name="nw2" dir="ltr" required></label>
          <div class="full"><button type="button" class="btn btn-accent" id="savePw">💾 حفظ كلمة المرور</button></div>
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
    if (!acc){ toast('الحساب غير موجود', 'err'); return; }
    if (f.old.value !== acc.pass){ toast('كلمة المرور الحالية غير صحيحة', 'err'); return; }
    if (f.nw.value.length < 4){ toast('كلمة المرور 4 أرقام على الأقل', 'err'); return; }
    if (f.nw.value !== f.nw2.value){ toast('كلمتا المرور غير متطابقتين', 'err'); return; }
    acc.pass = f.nw.value;
    saveDB(); toast('تم تغيير كلمة المرور');
    f.reset();
  });
};

/* =========================================================
   مسح الباركود بالكاميرا
========================================================= */
function openScanner(onResult){
  const body = `
    <div class="notice">📷 وجّه الكاميرا نحو باركود الكارت (Code39) — أو اكتب الرقم يدويًا بالأسفل.</div>
    <div id="reader" class="reader-box"></div>
    <div class="form-grid" style="margin-top:12px">
      <label class="field full"><span>إدخال يدوي (رقم العضوية أو التليفون)</span>
        <input id="manualCode" dir="ltr" inputmode="numeric" placeholder="01xxxxxxxxx"></label>
    </div>
    <div id="scanMsg" class="small mut" style="margin-top:8px">جارٍ تشغيل الكاميرا...</div>`;
  openModal('📷 مسح الباركود', body,
    '<button class="btn" onclick="closeModal()">إغلاق</button>' +
    '<button class="btn btn-accent" id="btnManualGo">بحث</button>');

  const msg = $('#scanMsg');
  const done = val => {
    const v = String(val || '').trim();
    if (!v) return;
    closeModal();
    onResult(v);
  };
  $('#btnManualGo').addEventListener('click', () => done($('#manualCode').value));

  /* مكتبة المسح (366 كيلوبايت) لا تُحمَّل إلا عند فتح الماسح أول مرة — أسرع للتطبيق */
  const startCam = () => {
    if (!document.getElementById('reader')) return;   /* اتقفل المودال قبل تحميل المكتبة */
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
        msg.innerHTML = 'لم يتم تشغيل الكاميرا (تأكد من منح الإذن أو من وجود كاميرا). ' +
          'يمكنك استخدام <b>الإدخال اليدوي</b> بالأعلى — البحث يعمل برقم العضوية أو التليفون.';
      }
    }, 7000);
    scanner.start({ facingMode: 'environment' }, cfg,
      decoded => { stop(); closeModal(); onResult(decoded); },
      () => {}
    ).then(() => { if (!stopped) msg.textContent = 'الكاميرا تعمل — وجّهها للباركود.'; })
     .catch(err => {
       if (stopped) return;
       msg.innerHTML = 'تعذّر تشغيل الكاميرا على هذا الجهاز (' + esc(String(err && err.message || err)) +
         '). استخدم الإدخال اليدوي بالأعلى.';
     });
  };
  if (typeof Html5Qrcode !== 'undefined'){ startCam(); return; }
  msg.textContent = 'جارٍ تجهيز الكاميرا...';
  loadScannerLib().then(startCam).catch(() => {
    msg.textContent = 'تعذّر تحميل مكتبة المسح — استخدم الإدخال اليدوي بالأعلى.';
  });
}
/* ---------------------------------------------------------
   مكتبة المسح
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
    else toast('تم العثور على العضو لكن ليس لديك صلاحية عرض البيانات', 'err');
    return;
  }
  toast('لم يتم العثور على عضو بهذا الرقم: ' + v, 'err');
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
    /* 1) مطابقة تامة لرقم العضوية أو الاسم/التليفون → فتح العضو مباشرة */
    const hits = findMembers(q);
    const codeHits = hits.filter(m => sameCode(q, m.memberNo));
    const exact = codeHits.length ? codeHits : hits.filter(m => matchExact(q, [m.name, m.phone, m.memberNo]));
    if (exact.length === 1 && can('members','view')){ viewMember(exact[0].key); return; }
    /* 2) نتائج جزئية → قائمة الأعضاء بالفلتر */
    if (hits.length && can('members','view')){ UI.memberQuery = q; go('members'); return; }
    /* 3) لا يوجد عضو → البحث في الاشتراكات */
    if (can('subscriptions','view')){
      UI.txQuery = q; UI.txMonth = 'all'; go('subscriptions');
      if (!hits.length) toast('نتائج البحث في الاشتراكات', 'ok');
      return;
    }
    if (can('members','view')){ UI.memberQuery = q; go('members'); return; }
    toast('ليس لديك صلاحية للبحث', 'err');
  });

  const sb = $('#scanBtn');
  if (sb) sb.addEventListener('click', () => openScanner(handleScanResult));

  $('#notifBtn').addEventListener('click', e => {
    e.stopPropagation();
    const pop = $('#notifPop');
    if (isMember()){
      const list = memberNotifs();
      $('#notifBody').innerHTML =
        '<div class="pop-head" style="padding:10px 14px;border-bottom:1px solid var(--line)">إشعاراتي</div>' +
        (list.length ? list.slice(0,12).map(n =>
          '<div class="pop-item"><span>' + (n.unread ? '🔵' : '🔔') + '</span><div><b>' + esc(n.title) + '</b>' +
          '<div class="small mut">' + esc(n.body) + '</div></div></div>').join('')
          : '<div class="pop-item mut">لا توجد إشعارات 🎉</div>');
      pop.classList.toggle('hidden');
      return;
    }
    const soon = buildMembers().filter(m => m.status === 'soon')
      .sort((a,b) => (a.endDate||'').localeCompare(b.endDate||''));
    const exp = buildMembers().filter(m => m.status === 'expired').length;
    $('#notifBody').innerHTML =
      '<div class="pop-item"><span>⏳</span><div><b>' + fmt(soon.length) + '</b> اشتراك قارب على الانتهاء' +
      (exp ? '<div class="small mut">' + fmt(exp) + ' عضو منتهي بالفعل</div>' : '') + '</div></div>' +
      (soon.length ? soon.slice(0,10).map(m =>
        '<div class="pop-item"><span>👤</span><div><b>' + esc(m.name) + '</b>' +
        '<div class="small mut">' + fmtDate(m.endDate) + ' · باقي ' + daysBetween(todayISO(), m.endDate) + ' يوم</div></div></div>').join('')
        : '<div class="pop-item mut">لا توجد تنبيهات 🎉</div>');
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
        USER = { kind:'member', username:normPhone(acc.phone), name:acc.name || 'عضو',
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
   دوال مستعادة (كانت محذوفة بالخطأ في commit 13e388f)
   ========================================================= */
/* تنسيق تاريخ ووقت للسجل الزمني */
function fmtDateTime(at){
  if (!at) return '—';
  const d = new Date(at);
  if (isNaN(d.getTime())) return String(at);
  return d.toLocaleDateString('en-GB') + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}

/* --- [مستعاد من baa73c0: GATE_SEEN_KEY] --- */
const GATE_SEEN_KEY = 'gym_gate_seen_v1';

/* --- [مستعاد من baa73c0: GATE] --- */
const GATE = { events:[], eventsRev:null, eventsLoaded:false, status:null, online:false, timer:null, camTimer:null, _seen:null, cfg:null };

/* --- [مستعاد من baa73c0: gateSeen] --- */
function gateSeen(){
  if (!GATE._seen){
    let a = [];
    try{ a = JSON.parse(localStorage.getItem(GATE_SEEN_KEY) || '[]'); }catch(e){}
    GATE._seen = new Set(Array.isArray(a) ? a : []);
  }
  return GATE._seen;
}

/* --- [مستعاد من baa73c0: gateSeenSave] --- */
function gateSeenSave(){
  try{
    const arr = Array.from(gateSeen());
    localStorage.setItem(GATE_SEEN_KEY, JSON.stringify(arr.slice(-800)));
  }catch(e){}
}

/* --- [مستعاد من baa73c0: gateFetch] --- */
async function gateFetch(path){
  try{
    const r = await fetch(path + (path.indexOf('?') >= 0 ? '&' : '?') + 'ts=' + Date.now(), { cache:'no-store' });
    if (!r.ok) return null;
    return await r.json();
  }catch(e){ return null; }
}

/* --- [مستعاد من baa73c0: toMinutes] --- */
function toMinutes(t){
  const m = /(\d{1,2}):(\d{2})/.exec(String(t || ''));
  return m ? (Number(m[1]) * 60 + Number(m[2])) : -9999;
}

/* --- [مستعاد من baa73c0: gateEventDate] --- */
function gateEventDate(ev){ const t = String(ev.t || ''); return /^\d{4}-\d{2}-\d{2}/.test(t) ? t.slice(0,10) : todayISO(); }

/* --- [مستعاد من baa73c0: gateEventTime] --- */
function gateEventTime(ev){
  const t = String(ev.t || '');
  if (t.length >= 16 && t[4] === '-') return t.slice(11,16);
  const now = new Date();
  return pad(now.getHours()) + ':' + pad(now.getMinutes());
}

/* --- [مستعاد من baa73c0: matchGateMember] --- */
function matchGateMember(ev){
  buildMembers();
  const c = _memCache;
  const card = String(ev.card || '').trim();
  const digits = card.replace(/\D/g, '');
  let m = null;
  if (digits) m = c.byPhone.get(canonPhone(digits)) || null;
  if (!m && card) m = c.byNo.get(card.toUpperCase()) || null;
  const nm = normName(ev.name).toLowerCase();
  if (!m && nm && nm !== 'unknown' && nm !== 'غير معروف') m = c.byName.get(nm) || null;
  return m;
}

/* --- [مستعاد من baa73c0: processGateEvents] --- */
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
    /* منع التكرار: نفس العضو في نفس اليوم خلال 10 دقائق */
    const dup = DB.attendance.some(a => a.date === date && a.phone && m.phone &&
      canonPhone(a.phone) === canonPhone(m.phone) &&
      Math.abs(toMinutes(a.time) - toMinutes(time)) <= 10);
    if (dup) return;
    DB.attendance.push({
      id: ++DB.seq.att || uid(), date: date, time: time,
      name: m.name, phone: m.phone,
      note: '🚪 ' + (ev.gate || 'البوابة') + (ev.door ? ' · باب ' + ev.door : '')
    });
    added++;
  });
  if (changed){ gateSeenSave(); }
  if (added){
    saveDB();
    toast('🚪 حضور تلقائي من البوابة: ' + added + ' سجل', 'ok');
    if (PAGE === 'attendance' || PAGE === 'gates') render();
  }
  return added;
}

/* --- [مستعاد من baa73c0: gatePoll] --- */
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

/* --- [مستعاد من baa73c0: gateStartPolling] --- */
function gateStartPolling(){
  if (GATE.timer) return;
  let fails = 0;
  const tick = async () => {
    if (!USER || isMember()){ return; }
    const wasOnline = GATE.online;
    await gatePoll();
    fails = GATE.online ? 0 : fails + 1;
    /* الجسر غير متاح (نسخة الإنترنت مثلاً): نتراجع لدورة كل 60 ثانية */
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

/* --- [مستعاد من baa73c0: renderGatesLive] --- */
function renderGatesLive(refreshEvents){
  if (refreshEvents !== false){
    const body = $('#gateEventsBody');
    if (body) body.innerHTML = gateEventsRows();
  }
  const line = $('#gateStatusLine');
  if (line) line.innerHTML = gateStatusLine();
}

/* --- [مستعاد من baa73c0: gateStatusLine] --- */
function gateStatusLine(){
  if (GATE.online) return '🟢 الجسر متصل — آخر تحديث ' + new Date().toLocaleTimeString('en-GB');
  return '🔴 الجسر غير متاح — شغّل <b>start-gates.bat</b> على جهاز الجيم (أو وضع المحاكاة)';
}

/* --- [مستعاد من baa73c0: gateEventsRows] --- */
function gateEventsRows(){
  if (!GATE.events.length)
    return '<tr><td colspan="7" class="mut center">لا توجد أحداث بعد — البوابة ترسل الأحداث فور حدوثها</td></tr>';
  const today = todayISO();
  return GATE.events.slice(0, 40).map(ev => {
    const m = matchGateMember(ev);
    const d = gateEventDate(ev);
    const okRes = !ev.result || /success|0|valid/i.test(String(ev.result));
    return `<tr>
      <td class="num mono">${esc(d)} ${esc(gateEventTime(ev))}</td>
      <td>${esc(ev.gate || '—')}${ev.door ? ' <span class="small mut">(باب ' + esc(ev.door) + ')</span>' : ''}</td>
      <td><b>${esc(ev.name || '—')}</b></td>
      <td class="mono" dir="ltr">${esc(ev.card || '—')}</td>
      <td>${m ? '✅ ' + esc(m.name) + ' <span class="badge ' + (m.status === 'expired' ? 'b-bad' : (m.status === 'soon' ? 'b-warn' : 'b-ok')) + '">' + esc((STATUS_META[m.status] || {}).label || '') + '</span>'
              : '<span class="badge b-bad">⚠️ غير معروف</span>'}</td>
      <td>${okRes ? '<span class="badge b-ok">دخول</span>' : '<span class="badge b-mut">' + esc(ev.result) + '</span>'}</td>
      <td class="small mut">${d === today ? 'اليوم' : esc(d)}</td>
    </tr>`;
  }).join('');
}

/* --- [مستعاد من baa73c0: PAGES.gates] --- */
PAGES.gates = function(){
  const st = GATE.status;
  const devs = (st && st.devices) || [];
  const cams = (st && st.cameras) || [];
  const today = todayISO();
  const todayEv = GATE.events.filter(e => gateEventDate(e) === today).length;
  const todayAtt = DB.attendance.filter(a => a.date === today && String(a.note || '').indexOf('🚪') === 0).length;
  const unknown = GATE.events.filter(e => !matchGateMember(e)).length;
  const kpi = (cls, ico, lb, vl, sub) =>
    '<div class="kpi ' + cls + '"><span class="k-ico">' + ico + '</span>' +
    '<div class="k-lb">' + lb + '</div><div class="k-vl mono">' + vl + '</div>' +
    (sub ? '<div class="k-sub">' + sub + '</div>' : '') + '</div>';
  const canCfg = can('gates','edit');
  const localHost = (location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].indexOf(location.hostname) >= 0);

  return `
  <div class="notice ${GATE.online ? 'ok' : 'warn'}">🚧 <b>ربط البوابات والكاميرات (Hikvision):</b>
    كل دخول للعضو يُسجَّل <b>حضورًا تلقائيًا</b> في شاشة الحضور فورًا (مع الاسم والباب والوقت).
    ${GATE.online ? 'الجسر يعمل الآن ✅' : 'شغّل الجسر على جهاز الجيم: <b>start-gates.bat</b> — وبدون أجهزة جرّب <b>وضع المحاكاة</b>.'}</div>

  <div class="kpis">
    ${kpi(GATE.online ? 'k-green' : 'k-red', '🔗', 'حالة الجسر', GATE.online ? 'متصل' : 'غير متصل', 'يتجدد كل 5 ثوانٍ')}
    ${kpi('', '🚪', 'أحداث اليوم', fmt(todayEv), 'إجمالي ' + fmt(GATE.events.length))}
    ${kpi('k-blue', '✅', 'حضور تلقائي اليوم', fmt(todayAtt), 'من البوابة')}
    ${kpi(unknown ? 'k-yellow' : '', '⚠️', 'أحداث غير مطابقة', fmt(unknown), 'كارت أو اسم غير معروف')}
    ${kpi('k-purple', '📷', 'الكاميرات', fmt(cams.filter(c => c.ok).length) + '/' + fmt(cams.length), 'لحظية')}
  </div>

  <div class="panel">
    <div class="sec-title">📡 حالة الأجهزة <span class="small mut" id="gateStatusLine">${gateStatusLine()}</span></div>
    ${devs.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>الجهاز</th><th>IP</th><th>الحالة</th><th>آخر اتصال</th><th>آخر حدث</th></tr></thead><tbody>
      ${devs.map(d => `<tr>
        <td><b>${esc(d.name)}</b></td>
        <td class="mono" dir="ltr">${esc(d.ip)}</td>
        <td>${d.ok ? '<span class="badge b-ok">يعمل</span>' : '<span class="badge b-bad">معطل</span>' + (d.error ? ' <span class="small mut">' + esc(d.error) + '</span>' : '')}</td>
        <td class="mono">${esc(d.lastEvent || '—')}</td>
        <td class="mono">${esc(d.lastEvent || '—')}</td>
      </tr>`).join('')}
    </tbody></table></div>` : '<div class="mut">لا يوجد جسر — شغّل start-gates.bat لعرض حالة الأجهزة</div>'}
  </div>

  <div class="panel">
    <div class="sec-title">📷 الكاميرات (لقطة مباشرة)
      <button class="btn btn-sm" id="btnCamRefresh" style="float:left">🔄 تحديث</button></div>
    ${cams.length ? `<div class="gate-cams">${cams.map((c,i) => `
      <figure class="gate-cam ${c.ok ? '' : 'off'}">
        <img src="${esc(c.file)}?ts=${Date.now()}" alt="${esc(c.name)}" loading="lazy"
             onerror="this.parentElement.classList.add('off')">
        <figcaption>${esc(c.name)} ${c.ok ? '' : '· غير متاح'}</figcaption>
      </figure>`).join('')}</div>`
      : '<div class="mut">لا توجد كاميرات مهيأة — أضفها من الإعدادات بالأسفل</div>'}
  </div>

  <div class="panel">
    <div class="sec-title">📜 أحداث البوابة (مباشر)
      <button class="btn btn-sm" id="btnGateSim" style="float:left">🧪 محاكاة حدث بوابة</button></div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>التاريخ والوقت</th><th>البوابة</th><th>الاسم من الجهاز</th><th>الكارت</th><th>مطابق لعضو</th><th>النتيجة</th><th></th></tr></thead>
      <tbody id="gateEventsBody">${gateEventsRows()}</tbody>
    </table></div>
    <div class="small mut" style="margin-top:8px">
      الحضور التلقائي يسجل مرة واحدة لكل حدث، ويتجنّب التكرار خلال 10 دقائق لنفس العضو.
      أحداث اليوم فقط تُرحَّل لشاشة الحضور بحسب تاريخ الحدث من الجهاز.
    </div>
  </div>

  ${canCfg ? `
  <div class="panel">
    <div class="sec-title">⚙️ إعدادات الأجهزة (gate-config.json)</div>
    ${localHost ? '' : '<div class="notice warn">⚠️ تعديل الإعدادات متاح فقط من الجهاز المحلي (localhost) — على النسخة المنشورة على الإنترنت افتح التطبيق من جهاز الجيم.</div>'}
    <label class="field full"><span>ملف الإعدادات (JSON)</span>
      <textarea id="gateCfgText" rows="12" dir="ltr" style="font-family:monospace;font-size:12px"
        ${localHost ? '' : 'disabled'}>${esc(GATE.cfg || '')}</textarea></label>
    <div class="small mut" style="margin-bottom:8px">
      devices = البوابات (ip/user/pass) · cameras = الكاميرات · sim = true لوضع المحاكاة بدون أجهزة.
      بعد الحفظ يعيد الجسر القراءة تلقائيًا خلال ثوانٍ (بدون إعادة تشغيل).
    </div>
    <button class="btn btn-accent" id="btnGateCfgSave" ${localHost ? '' : 'disabled'}>💾 حفظ الإعدادات</button>
    <button class="btn" id="btnGateCfgReload">↻ إعادة تحميل</button>
  </div>` : ''}
  `;
};

/* --- [مستعاد من baa73c0: AFTER.gates] --- */
AFTER.gates = function(){
  /* حالة + أحداث مباشرة */
  gateStartPolling();
  /* تحديث اللقطات كل 8 ثوانٍ (متوقف عند مغادرة الشاشة) */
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
    render(); toast('تم تحديث اللقطات');
  });

  const sim = $('#btnGateSim');
  if (sim) sim.addEventListener('click', () => {
    const ms = buildMembers().filter(m => m.phone);
    const m = ms.length ? ms[Math.floor(Math.random() * ms.length)] : null;
    const now = new Date();
    const ev = {
      id: 'sim-' + uid(), t: isoDate(now) + 'T' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds()),
      gate: 'بوابة تجريبية', ip: 'sim',
      card: m ? (m.memberNo || m.phone) : String(100000000 + Math.floor(Math.random() * 899999999)),
      name: m ? m.name : 'Unknown', pid: '', door: '1', result: 'success'
    };
    GATE.events.unshift(ev);
    processGateEvents([ev]);
    renderGatesLive();
    toast(m ? '🧪 حدث تجريبي — سيتم تسجيل حضور: ' + m.name : '🧪 حدث تجريبي (عضو غير مطابق)');
  });

  /* إعدادات الأجهزة */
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
  if (rl) rl.addEventListener('click', () => { loadCfg(); toast('تمت إعادة التحميل'); });
  const sv = $('#btnGateCfgSave');
  if (sv) sv.addEventListener('click', async () => {
    const txt = (ta && ta.value || '').trim();
    try{ JSON.parse(txt); }
    catch(e){ toast('الصيغة غير صحيحة — تأكد من JSON', 'err'); return; }
    try{
      const r = await fetch('save-config', {
        method:'POST', headers:{ 'Content-Type':'application/json' }, body: txt
      });
      const j = await r.json();
      if (j && j.ok){ GATE.cfg = txt; toast('تم حفظ الإعدادات ✅ الجسر يقرأها تلقائيًا'); }
      else toast('فشل الحفظ: ' + (j && j.error || 'خطأ'), 'err');
    }catch(e){ toast('تعذّر الحفظ — السيرفر المحلي غير متاح', 'err'); }
  });
};

/* --- [مستعاد من baa73c0: download] --- */
function download(filename, text, mime){
  const blob = new Blob(['\ufeff' + text], { type: (mime||'text/plain') + ';charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

/* --- [مستعاد من baa73c0: csvCell] --- */
function csvCell(v){
  const s = String(v == null ? '' : v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g,'""') + '"' : s;
}

/* --- [مستعاد من baa73c0: toCsv] --- */
function toCsv(rows){ return rows.map(r => r.map(csvCell).join(',')).join('\r\n'); }

/* --- [مستعاد من baa73c0: exportMembersExcel] --- */
async function exportMembersExcel(){
  try {
    await ensureXlsx();
    const data = buildMembers().map(m => ({
      'الاسم': m.name,
      'التليفون': m.phone,
      'رقم العضوية': m.memberNo,
      'الأقسام': m.types.join(' | '),
      'عدد الاشتراكات': m.txCount,
      'الإجمالي': m.total,
      'المدفوع': m.paid,
      'المتبقي': m.due,
      'أول اشتراك': m.joinDate,
      'آخر اشتراك': m.lastDate,
      'تاريخ الانتهاء': m.endDate,
      'الحالة': STATUS_META[m.status].label
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "الأعضاء");
    XLSX.writeFile(wb, 'members-' + todayISO() + '.xlsx');
    toast('تم تصدير الأعضاء Excel بنجاح');
  } catch(e){ console.error(e); toast('خطأ في التصدير', 'err'); }
}

/* --- [مستعاد من baa73c0: exportTxExcel] --- */
async function exportTxExcel(){
  try {
    await ensureXlsx();
    const data = monthTx(UI.txMonth === 'all' ? null : UI.txMonth).map(t => ({
      'التاريخ': t.date,
      'الاسم': t.name,
      'التليفون': t.phone,
      'الباقة': t.duration,
      'النوع': t.type,
      'الخصم': t.discount,
      'المبلغ': t.amount,
      'كاش': t.cash,
      'فيزا': t.visa,
      'انستا باي': t.instapay,
      'فودافون كاش': t.vodafone,
      'المتبقي': t.remaining,
      'الانتهاء': txEnd(t),
      'الشهر': periodLabel(periodOf(t)),
      'حساب البيع': t.accountSales,
      'الكوتش': t.doneCoach,
      'ملاحظات': t.note
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "الاشتراكات");
    XLSX.writeFile(wb, 'subscriptions-' + todayISO() + '.xlsx');
    toast('تم تصدير الاشتراكات Excel بنجاح');
  } catch(e){ console.error(e); toast('خطأ في التصدير', 'err'); }
}

/* --- [مستعاد من baa73c0: printReceipt] --- */
function printReceipt(tx){
  const w = window.open('', '_blank', 'width=400,height=600');
  if (!w) { toast('تم حظر النافذة المنبثقة', 'err'); return; }
  w.document.write(`
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="utf-8">
      <title>إيصال استلام - ${esc(DB.settings.gymName || 'GYM')}</title>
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
        <h2>${esc(DB.settings.gymName || 'نظام الجيم')}</h2>
        <div>إيصال سداد اشتراك</div>
      </div>
      <div class="row"><span>التاريخ:</span> <b>${esc(tx.date)}</b></div>
      <div class="row"><span>العضو:</span> <b>${esc(tx.name)}</b></div>
      <div class="row"><span>الباقة:</span> <b>${esc(tx.duration)}</b></div>
      <div class="row"><span>النوع:</span> <b>${esc(tx.type)}</b></div>
      <div class="row"><span>إجمالي المبلغ:</span> <b>${fmt(tx.amount)}</b></div>
      <div class="row"><span>المدفوع:</span> <b>${fmt(txPaid(tx))}</b></div>
      <div class="row"><span>المتبقي:</span> <b>${fmt(tx.remaining)}</b></div>
      <div class="total row"><span>المجموع الصافي:</span> <span>${fmt(txPaid(tx))} ${DB.settings.currency}</span></div>
      <div class="footer">شكراً لانضمامك إلينا!<br>نتمنى لك تمريناً موفقاً 🏋️</div>
      <script>window.print(); setTimeout(() => window.close(), 1000);<\/script>
    </body>
    </html>
  `);
  w.document.close();
}

/* --- [مستعاد من baa73c0: CSV_HEADERS] --- */
const CSV_HEADERS = {
  memberId:0, name:1, amount:2, duration:3, date:4, type:5, phone:6, discount:7, note:8,
  accountSales:9, doneCoach:10, withCoach:11, rotation:12, feedback:13,
  cash:14, visa:15, instapay:16, vodafone:17, remaining:18
};

/* --- [مستعاد من baa73c0: splitCsvLine] --- */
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

/* --- [مستعاد من baa73c0: parseDateLoose] --- */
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

/* --- [مستعاد من baa73c0: importCsv] --- */
function importCsv(){ pickCsvFile(); }

/* --- [مستعاد من baa73c0: pickCsvFile] --- */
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

/* --- [مستعاد من baa73c0: importCsvText] --- */
function importCsvText(text){
  const lines = String(text).replace(/\r/g,'').split('\n').filter(l => l.trim().length);
  if (!lines.length){ toast('الملف فارغ', 'err'); return; }
  let start = 0;
  const first = splitCsvLine(lines[0]);
  if (String(first[0]||'').replace(/\s/g,'').toUpperCase() === 'ID' || String(first[1]||'').indexOf('الاسم') >= 0) start = 1;

  let added = 0;
  for (let i = start; i < lines.length; i++){
    const c = splitCsvLine(lines[i]);
    const name = String(c[CSV_HEADERS.name]||'').trim();
    const dateRaw = String(c[CSV_HEADERS.date]||'').trim();
    if (!name || !dateRaw) continue;
    if (name === 'الاسم') continue;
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
    toast('تم استيراد ' + fmt(added) + ' سجل بنجاح');
  } else {
    toast('لم يتم العثور على سجلات جديدة', 'warn');
  }
}

/* --- [مستعاد من baa73c0: CODE39] --- */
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

/* --- [مستعاد من baa73c0: barcodeSvg] --- */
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
    if (i < data.length - 1) x += unit; /* فاصل بين الحروف */
  }
  const w = x + unit;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" ' +
         'width="' + Math.min(w, opt.maxW || 420) + '" height="' + h + '" ' +
         'preserveAspectRatio="xMidYMid meet" role="img" aria-label="barcode">' + rects + '</svg>';
}

/* --- [مستعاد من baa73c0: memberBarcodeValue] --- */
function memberBarcodeValue(m){
  return String(m.memberNo || m.phone || m.name || '').trim().toUpperCase();
}

/* --- [مستعاد من baa73c0: memberCardHtml] --- */
function memberCardHtml(m){
  const s = DB.settings;
  return `
  <div class="mcard">
    <div class="mc-head">
      <div>
        <div class="mc-gym">${esc(s.gymName)}</div>
        <div class="mc-sub">كارت عضوية · Member Card</div>
      </div>
      <div class="mc-logo">🏋️</div>
    </div>
    <div class="mc-body">
      <div class="mc-avatar">${esc((m.name||'?').charAt(0))}</div>
      <div class="mc-info">
        <div class="mc-name">${esc(m.name)}</div>
        <div class="mc-line"><span>رقم العضوية</span><b class="mono">${esc(m.memberNo || '—')}</b></div>
        <div class="mc-line"><span>التليفون</span><b class="mono" dir="ltr">${esc(m.phone || '—')}</b></div>
        <div class="mc-line"><span>تاريخ الانتهاء</span><b>${m.endDate ? fmtDate(m.endDate) : '—'}</b></div>
        <div class="mc-line"><span>الحالة</span><span class="badge ${STATUS_META[m.status].cls}">${STATUS_META[m.status].label}</span></div>
      </div>
    </div>
    <div class="mc-bar">${barcodeSvg(memberBarcodeValue(m))}</div>
    <div class="mc-code mono" dir="ltr">${esc(memberBarcodeValue(m))}</div>
    <div class="mc-foot">${esc(s.phone ? '📞 ' + s.phone : '')} ${s.address ? ' · 📍 ' + esc(s.address) : ''}</div>
  </div>`;
}

/* --- [مستعاد من baa73c0: showMemberCard] --- */
function showMemberCard(key){
  const m = findMember(key);
  if (!m) return;
  openModal('🎫 كارت العضوية — ' + m.name, memberCardHtml(m),
    '<button class="btn" onclick="closeModal()">إغلاق</button>' +
    '<button class="btn btn-accent" id="printCard">🖨 طباعة الكارت</button>');
  const p = $('#printCard');
  if (p) p.addEventListener('click', () => printMemberCard(m));
}

/* --- [مستعاد من baa73c0: printMemberCard] --- */
function printMemberCard(m){
  const w = window.open('', '_blank');
  if (!w){ toast('اسمح بالنافذة المنبثقة للطباعة', 'err'); return; }
  w.document.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>كارت ' +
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

/* --- [مستعاد من baa73c0: allNotifs] --- */
function allNotifs(){ return DB.notifications || (DB.notifications = []); }

/* --- [مستعاد من baa73c0: pushNotification] --- */
function pushNotification(title, body, to){
  allNotifs().push({ id: uid(), title: String(title||'').trim(), body: String(body||'').trim(),
    to: to || 'all', at: new Date().toISOString(), seenBy: [] });
  saveDB();
}

/* --- [مستعاد من baa73c0: intlPhone] --- */
function intlPhone(p){
  p = normPhone(p);
  if (!p) return null;
  if (p[0] === '0') return '2' + p;                 /* 010... -> 2010... */
  if (p.length === 10 && p[0] === '1') return '20' + p; /* 100... -> 20100... */
  if (p[0] !== '2') return '20' + p;
  return p;
}

/* --- [مستعاد من baa73c0: smsLink] --- */
function smsLink(phone, text){
  let p = normPhone(phone);
  if (!p) return null;
  if (p.length === 10 && p[0] === '1') p = '0' + p;
  return 'sms:' + p + (text ? '?body=' + encodeURIComponent(text) : '');
}

/* --- [مستعاد من baa73c0: mailLink] --- */
function mailLink(to, subject, body){
  return 'mailto:' + encodeURIComponent(to || '') +
    '?subject=' + encodeURIComponent(subject || '') + '&body=' + encodeURIComponent(body || '');
}

/* ---------------------------------------------------------
   تصدير CSV (كانت دوال مفقودة — أُعيد تعريفها)
--------------------------------------------------------- */
/* تصدير كشف الأعضاء CSV */
function exportMembersCsv(){
  const rows = [['الاسم','الهاتف','رقم العضوية','الأقسام','عدد الاشتراكات','الإجمالي','المدفوع','المتبقي','أول اشتراك','آخر اشتراك','تاريخ الانتهاء','الحالة']];
  buildMembers().forEach(m => rows.push([m.name, m.phone, m.memberNo, m.types.join(' | '), m.txCount,
    m.total, m.paid, m.due, m.joinDate, m.lastDate, m.endDate, (STATUS_META[m.status] || {}).label || m.status]));
  download('members-' + todayISO() + '.csv', toCsv(rows), 'text/csv');
  toast('تم تصدير ' + (rows.length - 1) + ' عضو');
}
function exportTxCsv(){
  const rows = [['التاريخ','العضو','الهاتف','الباقة','النوع','الخصم','المبلغ','كاش','فيزا','انستا','فودافون','المتبقي','تاريخ الانتهاء','الشهر','حساب البيع','المدرب','ملاحظات']];
  let list = monthTx(UI.txMonth === 'all' ? null : UI.txMonth);
  const q = (UI.txQuery || '').trim();
  if (q) list = list.filter(t => matchQuery(q, [t.name, t.phone, t.memberId, t.duration, t.type,
                                                t.discount, t.note, t.accountSales, t.doneCoach,
                                                t.withCoach, t.date]));
  list.slice().sort((a,b) => (b.date||'').localeCompare(a.date||'')).forEach(t => rows.push([
    t.date, t.name, t.phone, t.duration, t.type, t.discount, t.amount, t.cash, t.visa, t.instapay,
    t.vodafone, t.remaining, txEnd(t), periodBadge(t), t.accountSales, t.doneCoach, t.note]));
  download('subscriptions-' + todayISO() + '.csv', toCsv(rows), 'text/csv');
  toast('تم تصدير ' + (rows.length - 1) + ' عملية');
}
function exportReportCsv(){
  const rows = [['الشهر','عدد العمليات','المبيعات','كاش','فيزا','انستا','فودافون','المتبقي','المصروفات','الصافي']];
  const per = (UI.reportMonth && UI.reportMonth !== 'all') ? [UI.reportMonth] : dataPeriods();
  per.forEach(p => {
    const t = monthTx(p), e = monthEx(p);
    const s = salesTotal(t), x = expensesTotal(e);
    rows.push([periodLabel(p), t.length, s, sum(t, r => r.cash), sum(t, r => r.visa),
               sum(t, r => r.instapay), sum(t, r => r.vodafone),
               sum(t, r => Number(r.remaining) || 0), x, s - x]);
  });
  download('report-' + todayISO() + '.csv', toCsv(rows), 'text/csv');
  toast('تم تصدير التقرير');
}

/* ---------------------------------------------------------
   صفحة المستحقات والتحصيل
--------------------------------------------------------- */
PAGES.dues = function(){
  const rows = getDuesFiltered();
  const q = (UI.duesQuery || '').trim();
  const filter = UI.duesFilter || 'all';
  const totalDue = sum(rows, m => Number(m.due) || 0);
  const limit = pageLimit('duesLimit');
  const shown = rows.length > limit ? rows.slice(0, limit) : rows;
  const filters = [['all','الكل'], ['due','عليه متبقي'], ['expired','منتهي'], ['soon','قارب الانتهاء'], ['active','نشط']];
  const canMembers = can('members','view');

  return `
  <div class="panel">
    <div class="panel-head">
      <h3>💰 المستحقات والتحصيل</h3>
      <div class="toolbar">
        <input class="input search" id="duesSearch" placeholder="🔎 بحث بالاسم أو الهاتف..." value="${esc(q)}">
        <span class="sp"></span>
        <button class="btn" id="btnDuesExport">📤 تصدير CSV</button>
        <button class="btn" id="btnDuesCopy">📋 نسخ رسائل التذكير</button>
        <button class="btn btn-accent" id="btnDuesWa">🟢 واتساب جماعي</button>
      </div>
    </div>
    <div class="toolbar" style="padding:0 14px 10px;border-bottom:1px solid var(--line)">
      ${filters.map(f => `<button class="btn btn-sm ${filter === f[0] ? 'btn-accent' : ''}" data-dues-filter="${f[0]}">${f[1]}</button>`).join('')}
      <span class="sp"></span>
      <span class="small mut">إجمالي المتبقي: <b>${fmt(totalDue)} ${esc(DB.settings.currency || '')}</b> · ${fmt(rows.length)} عضو</span>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr>
          <th>العضو</th><th>الهاتف</th><th>الحالة</th><th>تاريخ الانتهاء</th>
          <th class="num">المتبقي</th><th class="num">المدفوع</th><th class="num">باقي الأيام</th><th></th>
        </tr></thead>
        <tbody>
        ${shown.length ? shown.map(m => {
          const sm = STATUS_META[m.status] || { label: m.status || '', cls: 'b-mut' };
          const dl = (m.daysLeft === null || m.daysLeft === undefined) ? '—' : m.daysLeft;
          const dlColor = (typeof dl === 'number' && dl < 0) ? '#ff9d9d' : (typeof dl === 'number' && dl <= 15 ? '#ffd479' : '#8ea0bd');
          return `<tr>
            <td><b>${esc(m.name)}</b><div class="small mut">${esc(m.memberNo || '')}</div></td>
            <td class="nowrap" dir="ltr">${esc(m.phone || '—')}</td>
            <td><span class="badge ${sm.cls}">${esc(sm.label)}</span></td>
            <td class="nowrap">${m.endDate ? fmtDate(m.endDate) : '—'}</td>
            <td class="num" style="color:${(Number(m.due)||0) > 0 ? '#ff9d9d' : '#8ea0bd'}"><b>${fmt(m.due)}</b></td>
            <td class="num">${fmt(m.paid)}</td>
            <td class="num" style="color:${dlColor}">${dl}</td>
            <td><div class="row-actions">
              ${m.phone ? `<a class="btn btn-sm" href="${waLink(m.phone, buildReminderMsg(m))}" target="_blank" rel="noopener" title="واتساب">🟢</a>` : ''}
              ${canMembers ? `<button class="btn btn-sm" data-view-member="${esc(m.key)}" title="ملف العضو">👤</button>` : ''}
            </div></td>
          </tr>`;
        }).join('') : noRow(8)}
        </tbody>
        <tfoot><tr>
          <td colspan="4">الإجمالي (${fmt(rows.length)} عضو)</td>
          <td class="num">${fmt(totalDue)}</td>
          <td class="num">${fmt(sum(rows, m => Number(m.paid) || 0))}</td>
          <td colspan="2"></td>
        </tr></tfoot>
      </table>
    </div>
    ${rows.length > shown.length ? `<div class="more-wrap"><button class="btn" id="btnMoreDues">▼ عرض المزيد (${fmt(rows.length - shown.length)} متبقي من ${fmt(rows.length)})</button></div>` : ''}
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

/* إقلاع المزامنة السحابية (بدون تأخير فتح التطبيق) */
function localSeedPath(){
  const h = location.hostname;
  return (location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || h === '[::1]')
    ? 'seed-data.json' : null;
}
/* عند غياب البيانات (جهاز جديد) نحاول تحميل البذرة المحلية قبل المزامنة */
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
    toast('تم تحميل البيانات المحلية', 'ok');
    return true;
  }catch(e){ return false; }
}

const deferBoot = (fn, ms) => {
  const run = () => { try { fn(); } catch(e) { console.warn('boot', e); } };
  if (typeof requestIdleCallback === 'function') setTimeout(() => requestIdleCallback(run, { timeout: ms }), ms);
  else setTimeout(run, ms);
};
deferBoot(() => { if (typeof tryLocalSeed === 'function') tryLocalSeed(); }, 1500);
deferBoot(() => { if (typeof hydrateMemberPhotos === 'function') hydrateMemberPhotos(); }, 1800);
deferBoot(() => { if (typeof cloudInit === 'function') cloudInit(); }, 2500);

init();

