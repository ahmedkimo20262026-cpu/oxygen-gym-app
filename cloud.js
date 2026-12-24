/* =========================================================
   المزامنة السحابية — Supabase
   البيانات بتتخزن في جدول واحد (gym_state) وبتتزامن بين كل الأجهزة
   ========================================================= */
'use strict';

const CLOUD_CFG = Object.assign({ url: '', anonKey: '' }, window.CLOUD || {});
const SYNC_KEY = 'gym_sync_v1';
const CLOUD_CFG_KEY = 'gym_cloud_cfg_v1';

/* إعدادات مدخلة من داخل التطبيق (تحفظ على هذا الجهاز) — بتسبق config.js */
try{
  const saved = JSON.parse(localStorage.getItem(CLOUD_CFG_KEY) || 'null');
  if (saved && saved.url) CLOUD_CFG.url = String(saved.url).trim();
  if (saved && saved.anonKey) CLOUD_CFG.anonKey = String(saved.anonKey).trim();
}catch(e){}

/* حفظ المفاتيح من واجهة الإعدادات */
function cloudCfgSave(url, key){
  CLOUD_CFG.url = String(url || '').trim().replace(/\/+$/, '');
  CLOUD_CFG.anonKey = String(key || '').trim();
  try{
    localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify({ url: CLOUD_CFG.url, anonKey: CLOUD_CFG.anonKey }));
  }catch(e){}
}
function cloudCfgForget(){
  CLOUD_CFG.url = (window.CLOUD && window.CLOUD.url) || '';
  CLOUD_CFG.anonKey = (window.CLOUD && window.CLOUD.anonKey) || '';
  try{ localStorage.removeItem(CLOUD_CFG_KEY); }catch(e){}
}
/* اختبار الاتصال الفعلي بالمشروع (قراءة صف واحد) */
async function cloudTest(){
  if (!cloudConfigured()) throw new Error('الرابط أو المفتاح غير مدخلين');
  let res;
  try{
    res = await fetch(CLOUD_CFG.url + '/rest/v1/' + CLOUD_TABLE + '?id=eq.' + CLOUD_ROW + '&select=id&limit=1',
      { headers: { 'apikey': CLOUD_CFG.anonKey, 'Content-Type': 'application/json' } });
  }catch(e){
    throw new Error('تعذّر الوصول للرابط — تأكد من Project URL ومن اتصال الإنترنت');
  }
  if (res.status === 401 || res.status === 403)
    throw new Error('المفتاح غير صحيح أو الجدول غير موجود — راجع خطوة SQL');
  if (res.status === 404)
    throw new Error('الرابط غير صحيح (404) — تأكد من Project URL');
  if (!res.ok) throw new Error('خطأ ' + res.status + ' — راجع خطوة SQL (جدول gym_state)');
  return true;
}
const CLOUD_TABLE = 'gym_state';
const CLOUD_ROW = 'main';

let SYNC = {
  enabled: false,
  email: '',
  accessToken: '',
  refreshToken: '',
  expiresAt: 0,
  lastSeen: '',
  lastPush: '',
  deviceId: '',
  status: 'off',      /* off | connecting | ok | error */
  message: ''
};
let syncBusy = false;
let syncDirty = false;
let syncTimer = null;
let syncSuppress = false;
let syncPollTimer = null;
let syncPollBound = false;
let lastAutoSync = 0;
function cloudAutoSync(){
  if (!cloudOnline()) return;
  if (Date.now() - lastAutoSync < 5000) return;
  cloudSync(true);
}

/* ---------- تخزين محلي لإعدادات المزامنة ---------- */
function syncLoad(){
  try{
    const raw = localStorage.getItem(SYNC_KEY);
    if (raw){
      const o = JSON.parse(raw);
      ['enabled','email','accessToken','refreshToken','expiresAt','lastSeen','lastPush','deviceId']
        .forEach(k => { if (o[k] !== undefined) SYNC[k] = o[k]; });
    }
  }catch(e){}
  if (!SYNC.deviceId) SYNC.deviceId = 'dev-' + Math.random().toString(36).slice(2, 10);
}
function syncPersist(){
  try{
    localStorage.setItem(SYNC_KEY, JSON.stringify({
      enabled: SYNC.enabled, email: SYNC.email,
      accessToken: SYNC.accessToken, refreshToken: SYNC.refreshToken,
      expiresAt: SYNC.expiresAt, lastSeen: SYNC.lastSeen, lastPush: SYNC.lastPush,
      deviceId: SYNC.deviceId
    }));
  }catch(e){}
}
function syncForget(){
  SYNC.enabled = false; SYNC.email = ''; SYNC.accessToken = ''; SYNC.refreshToken = '';
  SYNC.expiresAt = 0; SYNC.lastSeen = ''; SYNC.lastPush = ''; SYNC.status = 'off'; SYNC.message = '';
  syncDirty = false;
  try{ localStorage.removeItem(SYNC_KEY); }catch(e){}
}

function cloudConfigured(){ return !!(CLOUD_CFG.url && CLOUD_CFG.anonKey); }
function cloudOnline(){ return SYNC.enabled && cloudConfigured(); }

/* ---------- طلبات Supabase ---------- */
async function cloudReq(path, opts){
  opts = opts || {};
  const headers = Object.assign({ 'apikey': CLOUD_CFG.anonKey, 'Content-Type': 'application/json' }, opts.headers || {});
  if (SYNC.accessToken) headers['Authorization'] = 'Bearer ' + SYNC.accessToken;
  const res = await fetch(CLOUD_CFG.url + path, Object.assign({}, opts, { headers: headers }));
  if (!res.ok){
    let detail = '';
    try{ detail = (await res.text()).slice(0, 300); }catch(e){}
    throw new Error('HTTP ' + res.status + ' ' + detail);
  }
  return res;
}

async function cloudLogin(email, pass){
  if (!cloudConfigured()) throw new Error('لم يتم إعداد الاتصال بعد (config.js)');
  const res = await fetch(CLOUD_CFG.url + '/auth/v1/token?grant_type=password', {
    method: 'POST',
    headers: { 'apikey': CLOUD_CFG.anonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email, password: pass })
  });
  if (!res.ok) throw new Error('بيانات دخول المزامنة غير صحيحة (' + res.status + ')');
  const j = await res.json();
  SYNC.email = email;
  SYNC.accessToken = j.access_token || '';
  SYNC.refreshToken = j.refresh_token || '';
  SYNC.expiresAt = Date.now() + (Number(j.expires_in) || 3600) * 1000;
  SYNC.enabled = true;
  SYNC.status = 'ok';
  SYNC.message = 'متصل';
  syncPersist();
  return true;
}

async function cloudEnsure(){
  if (!cloudOnline()) return false;
  if (SYNC.expiresAt && Date.now() < SYNC.expiresAt - 90000) return true;
  if (!SYNC.refreshToken) return false;
  try{
    const res = await fetch(CLOUD_CFG.url + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { 'apikey': CLOUD_CFG.anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: SYNC.refreshToken })
    });
    if (!res.ok) { syncForget(); return false; }
    const j = await res.json();
    SYNC.accessToken = j.access_token || '';
    SYNC.refreshToken = j.refresh_token || SYNC.refreshToken;
    SYNC.expiresAt = Date.now() + (Number(j.expires_in) || 3600) * 1000;
    syncPersist();
    return true;
  }catch(e){ return false; }
}

/* ---------- قراءة / كتابة ---------- */
/* هل القاعدة محلية فاضية تمامًا (جهاز جديد)؟ */
function dbLooksEmpty(){
  return !DB || (!DB.transactions || !DB.transactions.length) &&
                (!DB.expenses || !DB.expenses.length);
}
/* هل صف السحابة فيه بيانات فعلًا؟ */
function rowHasData(row){
  if (!row || !row.data) return false;
  const d = row.data;
  return !!((d.transactions && d.transactions.length) || (d.expenses && d.expenses.length));
}
async function cloudRead(){
  if (!(await cloudEnsure())) return null;
  const res = await cloudReq('/rest/v1/' + CLOUD_TABLE + '?id=eq.' + CLOUD_ROW + '&select=data,updated_at,device_id');
  const rows = await res.json();
  if (!rows || !rows.length) return null;
  return rows[0];
}
/* قراءة خفيفة جدًا: تاريخ آخر تحديث فقط (بدون تنزيل البيانات) — لمعرفة هل فيه جديد */
async function cloudPeek(){
  if (!(await cloudEnsure())) return null;
  const res = await cloudReq('/rest/v1/' + CLOUD_TABLE + '?id=eq.' + CLOUD_ROW + '&select=updated_at,device_id');
  const rows = await res.json();
  if (!rows || !rows.length) return null;
  return rows[0];
}

async function cloudWrite(){
  if (!(await cloudEnsure())) return false;
  const stamp = new Date().toISOString();
  const payload = { id: CLOUD_ROW, data: DB, updated_at: stamp, device_id: SYNC.deviceId };
  const res = await cloudReq('/rest/v1/' + CLOUD_TABLE, {
    method: 'POST',
    headers: { 'Prefer': 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify(payload)
  });
  const rows = await res.json();
  SYNC.lastPush = (rows && rows[0] && rows[0].updated_at) || stamp;
  SYNC.lastSeen = SYNC.lastPush;
  SYNC.status = 'ok';
  SYNC.message = 'آخر مزامنة: ' + new Date().toLocaleTimeString('en-GB');
  syncDirty = false;
  syncPersist();
  return true;
}

/* ---------- تطبيق بيانات الخادم محليًا ---------- */
function cloudApply(row){
  if (!row || !row.data) return false;
  syncSuppress = true;
  try{
    const fresh = JSON.parse(JSON.stringify(row.data));
    DB = migrateDB(fresh);
    saveDB();
  }catch(e){ console.warn('cloudApply', e); syncSuppress = false; return false; }
  syncSuppress = false;
  SYNC.lastSeen = row.updated_at;
  syncDirty = false;
  syncPersist();
  if (USER){
    if (!can(PAGE, 'view')){
      const first = modulesForUser().find(m => can(m.id, 'view'));
      PAGE = first ? first.id : 'dashboard';
    }
    renderNav();
    render();
  }
  return true;
}

/* ---------- الدفع (عند أي تعديل) ---------- */
function cloudMarkDirty(){
  if (syncSuppress || !cloudOnline()) return;
  syncDirty = true;
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { syncTimer = null; cloudPush(); }, 2500);
}
async function cloudPush(){
  if (!cloudOnline() || syncBusy) return false;
  syncBusy = true;
  try{
    /* حماية: جهاز فاضي ما يرفعش فوق بيانات موجودة في السحابة */
    if (dbLooksEmpty()){
      const row = await cloudRead();
      if (rowHasData(row)){ cloudApply(row); return true; }
      return false;
    }
    await cloudWrite();
    updateCloudUI();
    return true;
  }catch(e){
    console.warn('cloudPush', e);
    SYNC.status = 'error'; SYNC.message = 'تعذّر الرفع: ' + e.message;
    updateCloudUI();
    return false;
  }finally{ syncBusy = false; }
}

/* ---------- السحب والمزامنة الدورية ---------- */
async function cloudSync(silent){
  if (!cloudOnline() || syncBusy) return false;
  syncBusy = true;
  lastAutoSync = Date.now();
  if (!silent){ SYNC.status = 'connecting'; SYNC.message = 'جارٍ المزامنة...'; updateCloudUI(); }
  try{
    /* حماية: جهاز فاضي ما يرفعش قاعدة فاضية فوق بيانات السحابة */
    if (syncDirty && !dbLooksEmpty()) await cloudWrite();
    /* فحص خفيف أولًا (حجم صغير جدًا): لو مفيش جديد في السحابة والمحلي فيه بيانات → لا ننزّل شيئًا */
    const meta = await cloudPeek();
    if (meta && !dbLooksEmpty() && meta.updated_at === SYNC.lastSeen){
      SYNC.status = 'ok';
      SYNC.message = 'آخر مزامنة: ' + new Date().toLocaleTimeString('en-GB');
      updateCloudUI();
      return true;
    }
    const row = meta ? await cloudRead() : null;
    if (!row){
      /* السحابة فاضية: ارفع بياناتك — ما ترفعش قاعدة فاضية على جهاز جديد */
      if (dbLooksEmpty()){
        SYNC.status = 'ok';
        SYNC.message = 'جهاز جديد — رفعت بياناتك أول مرة عند أول تعديل';
        updateCloudUI();
        return true;
      }
      await cloudWrite();
      if (!silent) toast('تم رفع البيانات إلى السحابة');
      updateCloudUI();
      return true;
    }
    /* السحابة فاضية ومحلي فيه بيانات → ارفع المحلي (الحماية من فقدان البيانات) */
    if (!rowHasData(row) && !dbLooksEmpty()){
      await cloudWrite();
      if (!silent) toast('تم رفع البيانات إلى السحابة', 'ok');
      updateCloudUI();
      return true;
    }
    /* محلي فاضي وفي السحابة بيانات → اسحب السحابة دائمًا (جهاز جديد) */
    if (dbLooksEmpty() && rowHasData(row)){
      const ok = cloudApply(row);
      if (ok && !silent) toast('تم جلب البيانات من السحابة', 'ok');
      SYNC.status = 'ok';
      SYNC.message = 'آخر مزامنة: ' + new Date().toLocaleTimeString('en-GB');
      syncPersist();
      updateCloudUI();
      return ok;
    }
    if (row.updated_at === SYNC.lastSeen){
      SYNC.status = 'ok';
      SYNC.message = 'آخر مزامنة: ' + new Date().toLocaleTimeString('en-GB');
      updateCloudUI();
      return true;
    }
    /* أيهما الأحدث؟ (آخر من كتب يفوز) */
    if (SYNC.lastPush && SYNC.lastPush > row.updated_at){
      await cloudWrite();
      if (!silent) toast('تم رفع تعديلاتك إلى السحابة');
      updateCloudUI();
      return true;
    }
    const ok = cloudApply(row);
    if (ok && !silent) toast('تم تحديث البيانات من السحابة', 'ok');
    SYNC.status = 'ok';
    SYNC.message = 'آخر مزامنة: ' + new Date().toLocaleTimeString('en-GB');
    syncPersist();
    updateCloudUI();
    return ok;
  }catch(e){
    console.warn('cloudSync', e);
    SYNC.status = 'error';
    SYNC.message = 'خطأ في المزامنة: ' + e.message;
    updateCloudUI();
    if (!silent) toast('تعذّرت المزامنة — ' + e.message, 'err');
    return false;
  }finally{ syncBusy = false; }
}

function cloudStartPolling(){
  if (syncPollTimer) clearInterval(syncPollTimer);
  syncPollTimer = setInterval(cloudAutoSync, 45000);
  if (!syncPollBound){
    syncPollBound = true;
    document.addEventListener('visibilitychange', () => { if (!document.hidden) cloudAutoSync(); });
    window.addEventListener('focus', cloudAutoSync);
  }
}

async function cloudInit(){
  syncLoad();
  if (window._seedReloaded){
    window._seedReloaded = false;
    if (cloudOnline()) syncDirty = true;
  }
  if (!cloudConfigured()){
    SYNC.status = 'off';
    SYNC.message = 'المزامنة غير مهيأة';
    return;
  }
  if (SYNC.enabled){
    const ok = await cloudSync(true);
    if (ok) cloudStartPolling();
  }
}

/* ---------- واجهة الإعدادات ---------- */
function cloudStateLabel(){
  if (!cloudConfigured()) return { cls: 'b-mut', txt: 'غير مهيأة' };
  if (SYNC.status === 'connecting') return { cls: 'b-warn', txt: 'جارٍ الاتصال...' };
  if (SYNC.status === 'error') return { cls: 'b-bad', txt: 'خطأ' };
  if (SYNC.enabled) return { cls: 'b-ok', txt: 'متصلة' };
  return { cls: 'b-mut', txt: 'غير متصلة' };
}

function cloudPanelHtml(){
  const st = cloudStateLabel();
  let inner = '';
  if (!cloudConfigured()){
    inner = `
      <div class="notice warn">محتاجين Project URL + anon key من مشروع Supabase —
        خطواتهم في <b>README.txt</b> (تاسعاً). تقدر تدخلهم هنا مباشرة على أي جهاز.</div>
      <form id="cloudCfgForm" class="form-grid">
        <label class="field full"><span>Project URL</span>
          <input name="url" dir="ltr" placeholder="https://xxxx.supabase.co" value="${esc(CLOUD_CFG.url)}" required></label>
        <label class="field full"><span>anon public key</span>
          <input name="key" dir="ltr" placeholder="eyJhbGciOi..." value="${esc(CLOUD_CFG.anonKey)}" required></label>
        <div class="full" style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-accent" id="btnCloudCfgSave">💾 حفظ واختبار الاتصال</button>
        </div>
        <div class="full small mut">قبل الحفظ لازم يكون الجدول <b>gym_state</b> معمول في SQL Editor
          (الأكواد في README.txt — خطوة 2) ويكون فيه مستخدم مزامنة (خطوة 3).</div>
      </form>`;
  } else if (!SYNC.enabled){
    inner = `
      <form id="cloudForm" class="form-grid">
        <label class="field"><span>إيميل المزامنة</span><input name="email" type="email" dir="ltr" value="${esc(SYNC.email)}" required></label>
        <label class="field"><span>كلمة المرور</span><input name="pass" type="password" dir="ltr" required></label>
        <div class="full" style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-accent" id="btnCloudLogin">🔗 اتصال وبدء المزامنة</button>
        </div>
        <div class="full small mut">سجّل الدخول مرة واحدة على كل جهاز، وبعدها هتفضل البيانات
          متزامنة تلقائيًا (كل 45 ثانية + عند أي تعديل).</div>
      </form>`;
  } else {
    inner = `
      <div class="stat-row">
        <div class="stat-box"><div class="s-lb">الحساب</div><div class="s-vl small">${esc(SYNC.email || '—')}</div></div>
        <div class="stat-box"><div class="s-lb">آخر رفع</div><div class="s-vl small">${SYNC.lastPush ? new Date(SYNC.lastPush).toLocaleString('en-GB') : '—'}</div></div>
        <div class="stat-box"><div class="s-lb">آخر استلام</div><div class="s-vl small">${SYNC.lastSeen ? new Date(SYNC.lastSeen).toLocaleString('en-GB') : '—'}</div></div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button class="btn btn-accent" id="btnCloudSync">🔄 مزامنة الآن</button>
        <button class="btn" id="btnCloudLogout">🔌 فصل المزامنة عن هذا الجهاز</button>
      </div>`;
  }
  return `
    <div class="panel">
      <div class="panel-head"><h3>☁️ المزامنة السحابية (كل الأجهزة)</h3>
        <span class="badge ${st.cls}">${st.txt}</span></div>
      <div class="panel-body">
        <div class="notice">لوحة التحكم والموظفون بيشوفوا نفس البيانات من الموبايل واللابتوب
          بعد تفعيل المزامنة — أي تعديل بيتسجل فورًا عند الجميع.</div>
        <div class="small mut" style="margin:8px 0">${esc(SYNC.message || '')}</div>
        ${inner}
      </div>
    </div>`;
}

function wireCloudPanel(){
  const cf = $('#btnCloudCfgSave');
  if (cf) cf.addEventListener('click', async () => {
    const f = $('#cloudCfgForm');
    cf.disabled = true; cf.textContent = 'جارٍ الاختبار...';
    try{
      cloudCfgSave(f.url.value, f.key.value);
      await cloudTest();
      toast('✅ الاتصال نجح — دلوقتي سجّل الدخول للمزامنة', 'ok');
      render();
    }catch(e){
      toast(e.message, 'err');
      cf.disabled = false; cf.textContent = '💾 حفظ واختبار الاتصال';
    }
  });
  const lf = $('#btnCloudLogin');
  if (lf) lf.addEventListener('click', async () => {
    const f = $('#cloudForm');
    lf.disabled = true; lf.textContent = 'جارٍ الاتصال...';
    try{
      await cloudLogin(f.email.value.trim(), f.pass.value);
      toast('تم الاتصال بالمزامنة', 'ok');
      await cloudSync(false);
      cloudStartPolling();
      render();
    }catch(e){
      toast(e.message, 'err');
      lf.disabled = false; lf.textContent = '🔗 اتصال وبدء المزامنة';
    }
  });
  const s = $('#btnCloudSync');
  if (s) s.addEventListener('click', async () => {
    s.disabled = true;
    await cloudSync(false);
    s.disabled = false;
    render();
  });
  const lo = $('#btnCloudLogout');
  if (lo) lo.addEventListener('click', () => {
    if (!confirm('فصل المزامنة عن هذا الجهاز فقط؟ البيانات على باقي الأجهزة تبقى كما هي.')) return;
    syncForget();
    if (syncPollTimer){ clearInterval(syncPollTimer); syncPollTimer = null; }
    render();
    toast('تم فصل المزامنة');
  });
}

function updateCloudUI(){
  if (PAGE !== 'settings') return;
  const head = document.querySelector('#cloudPanelHost .panel-head .badge');
  if (head){
    const st = cloudStateLabel();
    head.className = 'badge ' + st.cls;
    head.textContent = st.txt;
  }
}
