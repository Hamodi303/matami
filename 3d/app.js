/* ================= كشري — إدارة مطعم ================= */
(function () {
  'use strict';

  const DISHES = [
    { id: 'koshary',  name: 'كشري',        cost: 12, rep: 0,  price: 32 },
    { id: 'foul',     name: 'فول وطعمية',  cost: 8,  rep: 0,  price: 22 },
    { id: 'drink',    name: 'مشروب',       cost: 4,  rep: 10, price: 12 },
    { id: 'molokhia', name: 'ملوخية',      cost: 14, rep: 15, price: 38 },
    { id: 'hawawshi', name: 'حواوشي',      cost: 16, rep: 30, price: 45 },
    { id: 'ricepud',  name: 'رز بلبن',     cost: 9,  rep: 40, price: 26 },
    { id: 'basbousa', name: 'بسبوسة',      cost: 10, rep: 50, price: 30 }
  ];
  const DISH_BY = {};
  DISHES.forEach((d) => { DISH_BY[d.id] = d; });

  const EQUIP = [
    { id: 'grill',   name: 'شواية',   desc: 'الخدمة تبقى أسرع ٨٪ لكل مستوى', max: 3, cost: [120, 260, 450] },
    { id: 'pots',    name: 'حلل',     desc: 'الخدمة تبقى أسرع ٨٪ لكل مستوى', max: 3, cost: [100, 220, 400] },
    { id: 'tables',  name: 'طاولات',  desc: 'طاولة زيادة = مكان لزبون أكتر', max: 3, cost: [150, 320, 600] },
    { id: 'cashier', name: 'كاشير',   desc: 'الزباين تيجي أسرع ٦٪ لكل مستوى', max: 3, cost: [130, 280, 500] },
    { id: 'decor',   name: 'ديكور',   desc: 'سمعة زيادة كل يوم', max: 3, cost: [110, 240, 420] }
  ];
  const EQ_BY = {};
  EQUIP.forEach((e) => { EQ_BY[e.id] = e; });

  const SPOTS = [
    { id: 'lentil', name: 'عدس',   x: 52,  y: 160, cost: 180, max: 3, eff: 'الخدمة أسرع ٦٪ لكل مستوى' },
    { id: 'grill',  name: 'شواية', x: 112, y: 160, cost: 220, max: 3, eff: 'الخدمة أسرع ٦٪ لكل مستوى' },
    { id: 'pots',   name: 'حلة',   x: 172, y: 160, cost: 200, max: 3, eff: 'الخدمة أسرع ٦٪ لكل مستوى' },
    { id: 'kettle', name: 'غلاية', x: 232, y: 160, cost: 150, max: 3, eff: 'الزباين تيجي أسرع' },
    { id: 'cashier', name: 'كاشير', x: 292, y: 160, cost: 250, max: 3, eff: 'الخدمة أسرع ٨٪ لكل مستوى' },
    { id: 'tables', name: 'طاولات', x: 62, y: 252, cost: 200, max: 3, eff: 'مكان لزبون زيادة' },
    { id: 'staff',  name: 'المساعدين', x: 150, y: 250, cost: 0, max: 3, kind: 'staff' }
  ];
  const SPOT_BY = {};
  SPOTS.forEach((s2) => { SPOT_BY[s2.id] = s2; });

  const STAFF = [
    { id: 'chef',    name: 'شيف',    wage: 25, icon: '👨🏽‍🍳', desc: 'بيطبخ — مكان خدمة زيادة' },
    { id: 'waiter',  name: 'ويتر',   wage: 20, icon: '🧑🏽‍🍳', desc: 'بيخدم — مكان خدمة زيادة' },
    { id: 'cashier', name: 'كاشير',  wage: 15, icon: '🧾',    desc: 'الخدمة تبقى أسرع ١٠٪' },
    { id: 'accountant', name: 'محاسب', wage: 30, icon: '🧮',  desc: 'بيلم الإيراد، بيدفع المصاريف، وبيقلل الهدر' }
  ];
  const ST_BY = {};
  STAFF.forEach((s) => { ST_BY[s.id] = s; });


  const GOVS = [
    { id: 'alex', name: 'الإسكندرية', col: 1, row: 1, cost: 900, days: 3, price: 1.15, cust: 1.15 },
    { id: 'beheira', name: 'البحيرة', col: 2, row: 1, cost: 500, days: 2, price: 1.02, cust: 1.0 },
    { id: 'kafr', name: 'كفر الشيخ', col: 3, row: 1, cost: 520, days: 2, price: 1.02, cust: 1.0 },
    { id: 'dakahlia', name: 'الدقهلية', col: 4, row: 1, cost: 560, days: 2, price: 1.05, cust: 1.05 },
    { id: 'damietta', name: 'دمياط', col: 5, row: 1, cost: 600, days: 2, price: 1.05, cust: 1.02 },
    { id: 'portsaid', name: 'بورسعيد', col: 6, row: 1, cost: 650, days: 2, price: 1.1, cust: 1.05 },
    { id: 'matrouh', name: 'مطروح', col: 0, row: 2, cost: 700, days: 3, price: 1.08, cust: 0.9 },
    { id: 'gharbia', name: 'الغربية', col: 3, row: 2, cost: 540, days: 2, price: 1.05, cust: 1.02 },
    { id: 'monufia', name: 'المنوفية', col: 4, row: 2, cost: 520, days: 2, price: 1.05, cust: 1.02 },
    { id: 'sharkia', name: 'الشرقية', col: 5, row: 2, cost: 560, days: 2, price: 1.05, cust: 1.05 },
    { id: 'nsinai', name: 'شمال سيناء', col: 7, row: 2, cost: 750, days: 3, price: 1.1, cust: 0.85 },
    { id: 'giza', name: 'الجيزة', col: 2, row: 3, cost: 600, days: 3, price: 1.12, cust: 1.12 },
    { id: 'cairo', name: 'القاهرة', col: 3, row: 3, cost: 0, days: 3, price: 1.2, cust: 1.25 },
    { id: 'qalyubia', name: 'القليوبية', col: 4, row: 3, cost: 540, days: 2, price: 1.05, cust: 1.05 },
    { id: 'ismailia', name: 'الإسماعيلية', col: 6, row: 3, cost: 620, days: 2, price: 1.05, cust: 0.95 },
    { id: 'ssinai', name: 'جنوب سيناء', col: 7, row: 3, cost: 850, days: 3, price: 1.15, cust: 0.85 },
    { id: 'fayoum', name: 'الفيوم', col: 2, row: 4, cost: 480, days: 2, price: 1.0, cust: 0.95 },
    { id: 'benisuef', name: 'بني سويف', col: 3, row: 4, cost: 500, days: 2, price: 1.0, cust: 0.95 },
    { id: 'suez', name: 'السويس', col: 5, row: 4, cost: 600, days: 2, price: 1.05, cust: 0.95 },
    { id: 'minya', name: 'المنيا', col: 3, row: 5, cost: 480, days: 2, price: 0.98, cust: 0.95 },
    { id: 'asyut', name: 'أسيوط', col: 3, row: 6, cost: 460, days: 2, price: 0.98, cust: 0.9 },
    { id: 'redsea', name: 'البحر الأحمر', col: 6, row: 5, cost: 800, days: 3, price: 1.15, cust: 0.85 },
    { id: 'sohag', name: 'سوهاج', col: 4, row: 6, cost: 440, days: 2, price: 0.96, cust: 0.9 },
    { id: 'qena', name: 'قنا', col: 5, row: 7, cost: 420, days: 2, price: 0.95, cust: 0.85 },
    { id: 'luxor', name: 'الأقصر', col: 4, row: 7, cost: 440, days: 2, price: 0.98, cust: 0.85 },
    { id: 'aswan', name: 'أسوان', col: 4, row: 8, cost: 420, days: 2, price: 0.95, cust: 0.8 },
    { id: 'newvalley', name: 'الوادي الجديد', col: 1, row: 6, cost: 380, days: 2, price: 0.9, cust: 0.7 }
  ];
  const GOV_BY = {};
  GOVS.forEach((g) => { GOV_BY[g.id] = g; });
  const ROUTE = ['cairo', 'giza', 'qalyubia', 'gharbia', 'monufia', 'dakahlia', 'alex', 'beheira', 'kafr', 'damietta', 'portsaid', 'sharkia', 'ismailia', 'suez', 'fayoum', 'benisuef', 'minya', 'asyut', 'sohag', 'qena', 'luxor', 'aswan', 'redsea', 'ssinai', 'nsinai', 'matrouh', 'newvalley'];

  const DAY_SECONDS = 50;
  const SAVE_KEY = 'koshary.save.v3';

  const DEFAULT_STATE = {
    coins: 350, rep: 20, day: 1, sound: false, gfx: 'high',
    dishes: {
      koshary: { on: true, price: 32 }, foul: { on: true, price: 22 }, drink: { on: true, price: 12 },
      molokhia: { on: false, price: 38 }, hawawshi: { on: false, price: 45 },
      ricepud: { on: false, price: 26 }, basbousa: { on: false, price: 30 }
    },
    equip: { grill: 0, pots: 0, tables: 0, cashier: 0, decor: 0 },
    staff: { chef: false, waiter: false, cashier: false },
    branch: 'cairo', unlocked: ['cairo'], days: { cairo: 0 },
    vaults: { cairo: 0 }, branchLvl: { cairo: 1 }, fin: { ledger: [] },
    setups: {}
  };
  const STARTER = { grill: 1, pots: 0, tables: 1, cashier: 1, decor: 0 };

  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (n) => String(Math.round(n));

  let S = load();
  function normalizeState(p) {
    const base = JSON.parse(JSON.stringify(DEFAULT_STATE));
    const st = Object.assign(base, p, {
      dishes: Object.assign({}, base.dishes, p.dishes || {}),
      days: Object.assign({}, base.days, p.days || {}),
      unlocked: Array.isArray(p.unlocked) && p.unlocked.length ? p.unlocked : base.unlocked,
      vaults: Object.assign({}, base.vaults, p.vaults || {}),
      branchLvl: Object.assign({}, base.branchLvl, p.branchLvl || {}),
      setups: Object.assign({}, p.setups || {})
    });
    if (!st.setups || !Object.keys(st.setups).length) {
      st.setups = {};
      if (p.equip || p.staff) {
        st.setups.cairo = {
          equip: Object.assign({ grill: 0, pots: 0, tables: 0, cashier: 0, decor: 0 }, p.equip || {}),
          staff: Object.assign({ chef: false, waiter: false, cashier: false }, p.staff || {})
        };
      }
    }
    return st;
  }
  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      return normalizeState(JSON.parse(raw));
    } catch (e) { return JSON.parse(JSON.stringify(DEFAULT_STATE)); }
  }
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- كود التقدم (نقل الحفظ بين الأجهزة) ---------- */
  const CODE_PREFIX = 'KSH1';
  function b64e(str) { return btoa(unescape(encodeURIComponent(str))).replace(/=+$/, ''); }
  function b64d(str) {
    let v = String(str || '').replace(/\s+/g, '');
    while (v.length % 4) v += '=';
    return decodeURIComponent(escape(atob(v)));
  }
  function hash32(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  }
  function progressCode() {
    const json = JSON.stringify(S);
    return CODE_PREFIX + '.' + hash32(json) + '.' + b64e(json);
  }
  function parseProgressCode(code) {
    const raw = String(code || '').trim().replace(/\s+/g, '');
    if (!raw) throw new Error('empty');
    const parts = raw.split('.');
    if (parts.length !== 3 || parts[0] !== CODE_PREFIX) throw new Error('format');
    const json = b64d(parts[2]);
    if (hash32(json) !== parts[1]) throw new Error('checksum');
    const p = JSON.parse(json);
    if (!p || typeof p !== 'object' || Array.isArray(p)) throw new Error('data');
    if (typeof p.coins !== 'number' || typeof p.day !== 'number' || typeof p.rep !== 'number') throw new Error('data');
    return p;
  }

  /* ---------- صوت ---------- */
  const Sound = {
    ctx: null,
    ensure() {
      if (!S.sound) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { this.ctx = new AC(); } catch (e) { return null; }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    },
    tone(f, d, t, v, delay) {
      const ctx = this.ensure(); if (!ctx) return;
      const t0 = ctx.currentTime + (delay || 0);
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = t || 'sine'; o.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(v || 0.06, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + d + 0.02);
    },
    tap() { this.tone(520, 0.06, 'triangle', 0.05); },
    coin() { this.tone(880, 0.08, 'sine', 0.06); this.tone(1180, 0.1, 'sine', 0.05, 0.06); },
    win() { this.tone(660, 0.1, 'sine', 0.07); this.tone(880, 0.1, 'sine', 0.07, 0.1); this.tone(1100, 0.16, 'sine', 0.06, 0.2); },
    bad() { this.tone(180, 0.16, 'sawtooth', 0.05); }
  };

  /* ---------- حسابات ---------- */
  function setupOf(id) {
    const bid = id || S.branch;
    if (!S.setups[bid]) {
      S.setups[bid] = {
        equip: bid === 'cairo' ? { grill: 0, pots: 0, tables: 0, cashier: 0, decor: 0 } : Object.assign({}, STARTER),
        staff: { chef: false, waiter: false, cashier: false }
      };
    }
    if (!S.setups[bid].equip) S.setups[bid].equip = { grill: 0, pots: 0, tables: 0, cashier: 0, decor: 0 };
    if (!S.setups[bid].staff) S.setups[bid].staff = { chef: false, waiter: false, cashier: false };
    return S.setups[bid];
  }
  const eqLvl = (id) => setupOf()[ 'equip' ][id] || 0;
  const seats = () => 2 + eqLvl('tables');
  const slots = () => 1 + (setupOf().staff.chef ? 1 : 0) + (setupOf().staff.waiter ? 1 : 0);
  const serviceTime = () => Math.max(1.4, 5.0 * (1 - 0.06 * (eqLvl('grill') + eqLvl('pots') + eqLvl('lentil'))) * (1 - 0.08 * eqLvl('cashier')) * (1 - (setupOf().staff.cashier ? 0.1 : 0)));
  const arrivalGap = () => clamp((3.2 - S.rep * 0.012 - 0.06 * eqLvl('kettle')) / avgDemand(), 0.8, 3.6);
  const wages = () => STAFF.reduce((sum, s) => sum + (setupOf().staff[s.id] ? s.wage : 0), 0);
  const menu = () => DISHES.filter((d) => S.dishes[d.id].on && S.rep >= d.rep);

  /* ---------- اقتصاد ---------- */
  const EXPECTED_DISHES = 16;
  const acctLvl = () => (setupOf().staff.accountant ? (setupOf().acctLvl || 1) : 0);
  const wasteRate = () => (acctLvl() ? [0, 0.06, 0.04, 0.02][acctLvl()] : 0.09);
  const overBase = () => {
    const f = branch().price || 1;
    return { elec: Math.round(26 * f), water: Math.round(10 * f), rent: Math.round(60 * f) };
  };
  const overhead = () => {
    const b = overBase();
    const d = 1 - 0.05 * acctLvl();
    return { elec: Math.round(b.elec * d), water: Math.round(b.water * d), rent: b.rent };
  };
  const overTotal = () => { const o = overhead(); return o.elec + o.water + o.rent; };
  const fairPrice = (d) => Math.round(d.cost * 2.6);
  const priceRatio = (d) => S.dishes[d.id].price / fairPrice(d);
  const demandFactor = (d) => clamp(1.35 - 0.35 * priceRatio(d), 0.55, 1.25);
  const avgDemand = () => { const m = menu(); return m.length ? m.reduce((a, d) => a + demandFactor(d), 0) / m.length : 1; };
  const netPerDish = (d) => Math.round(S.dishes[d.id].price - d.cost - (wages() + overTotal()) / EXPECTED_DISHES);
  const priceTag = (d) => (priceRatio(d) > 1.15 ? 'سعر عالي · زباين أقل' : priceRatio(d) < 0.85 ? 'سعر منخفض · زباين أكتر' : 'سعر متوازن');

  /* ---------- عناصر ---------- */
  const el = {
    screens: { start: $('#screen-start'), rest: $('#screen-rest'), day: $('#screen-day'), map: $('#screen-map'), settings: $('#screen-settings') },
    mapCoins: $('#map-coins'), mapGrid: $('#map-grid'), restBranch: $('#rest-branch'), vaultList: $('#vault-list'),
    startCoins: $('#start-coins'), startRep: $('#start-rep'), startDay: $('#start-day'),
    restCoins: $('#rest-coins'), sceneCap: $('#scene-cap'),
    panes: { menu: $('#pane-menu'), staff: $('#pane-staff'), accounts: $('#pane-accounts') },
    dayClock: $('#day-clock'), dayIncome: $('#day-income'), dayProgress: $('#day-progress'),
    dayServed: $('#day-served'), dayWalk: $('#day-walk'), dayRep: $('#day-rep'), dayFloor: $('#day-floor'),
    ovlReport: $('#ovl-report'), reportEmoji: $('#report-emoji'), reportDay: $('#report-day'),
    reportServed: $('#report-served'), reportIncome: $('#report-income'), reportCost: $('#report-cost'),
    reportWages: $('#report-wages'), reportProfit: $('#report-profit'), reportRep: $('#report-rep'),
    reportWaste: $('#report-waste'), reportOver: $('#report-over'),
    ovlDialog: $('#ovl-dialog'), dlgTitle: $('#dlg-title'), dlgText: $('#dlg-text'), dlgOk: $('#dlg-ok'), dlgCancel: $('#dlg-cancel'),
    toast: $('#toast'), switchSound: $('#switch-sound')
  };

  let current = 'start';
  function showScreen(name) {
    if (window.Scene3D && window.Scene3D.setActive) { try { window.Scene3D.setActive(name === 'rest' || (name === 'day' && document.body.classList.contains('is-3d'))); } catch (e) {} }
    Object.keys(el.screens).forEach((k) => el.screens[k].classList.toggle('is-active', k === name));
    current = name;
    if (name === 'start') renderStart();
    if (name === 'rest') renderRest();
    if (name === 'map') renderMap();
    if (name === 'settings') renderSettings();
  }

  /* ---------- الفروع ---------- */
  const branch = () => GOV_BY[S.branch] || GOV_BY.cairo;
  const isDone = (id) => (S.days[id] || 0) >= (GOV_BY[id] ? GOV_BY[id].days : 2);
  const prevOf = (id) => { const i = ROUTE.indexOf(id); return i > 0 ? ROUTE[i - 1] : null; };
  const isUnlocked = (id) => S.unlocked.indexOf(id) !== -1;
  const vaultCap = (id) => 150 + 120 * (S.branchLvl[id] || 1);
  const branchIncome = (id) => Math.round(45 * (GOV_BY[id] ? GOV_BY[id].price : 1) * (0.8 + 0.2 * (S.branchLvl[id] || 1)));
  const vaultOf = (id) => S.vaults[id] || 0;

  function accrueBranches() {
    const gained = [];
    S.unlocked.forEach((id) => {
      if (id === S.branch) return;          // الفرع اللي بتلعبه مش بيورّد تلقائي
      if (!isDone(id)) return;              // لازم يتختّم الأول
      const before = vaultOf(id);
      const cap = vaultCap(id);
      if (before >= cap) return;
      const add = Math.min(cap - before, branchIncome(id));
      S.vaults[id] = before + add;
      if (add > 0) gained.push({ id, add });
    });
    return gained;
  }

  function collectBranch(id) {
    const v = vaultOf(id);
    if (v <= 0) { toast('مفيش حاجة تتجمع هنا'); return; }
    S.coins += v;
    S.vaults[id] = 0;
    save(); Sound.coin();
    toast('اتجمع ' + fmt(v) + ' جنيه من ' + GOV_BY[id].name);
    renderMap(); renderStart();
  }

  function collectAll() {
    let total = 0;
    S.unlocked.forEach((id) => { total += vaultOf(id); S.vaults[id] = 0; });
    if (!total) { toast('مفيش حاجة تتجمع'); return; }
    S.coins += total;
    save(); Sound.coin();
    toast('اتجمع ' + fmt(total) + ' جنيه من الفروع 💰');
    renderMap(); renderStart();
  }

  function upgradeBranch(id) {
    const lvl = S.branchLvl[id] || 1;
    if (lvl >= 3) { toast('الفرع في أعلى مستوى'); return; }
    const cost = 300 * lvl;
    if (S.coins < cost) { toast('محتاج ' + (cost - S.coins) + ' جنيه كمان'); Sound.bad(); return; }
    S.coins -= cost;
    S.branchLvl[id] = lvl + 1;
    save(); Sound.win();
    toast(GOV_BY[id].name + ' اترقّى — سقف أعلى وتوريد أكتر');
    renderMap();
  }

  const canUnlock = (id) => {
    const g = GOV_BY[id];
    const prev = prevOf(id);
    return !!g && !isUnlocked(id) && !!prev && isDone(prev) && S.coins >= g.cost;
  };

  function renderMap() {
    el.mapCoins.textContent = fmt(S.coins);
    el.mapGrid.innerHTML = '';
    GOVS.forEach((g) => {
      const unlocked = isUnlocked(g.id);
      const done = isDone(g.id);
      const cur = S.branch === g.id;
      const prev = prevOf(g.id);
      const prevDone = !prev || isDone(prev);
      const card = document.createElement('button');
      card.className = 'gov' + (cur ? ' is-cur' : '') + (done ? ' is-done' : '') +
        (unlocked ? ' is-open' : ' is-locked') + (canUnlock(g.id) ? ' can-unlock' : '');
      card.style.gridColumn = (g.col + 1);
      card.style.gridRow = (g.row + 1);
      let sub;
      if (cur) sub = 'الفرع الحالي · ' + (S.days[g.id] || 0) + '/' + g.days + ' أيام';
      else if (done) sub = 'خلصت ✓';
      else if (unlocked) sub = 'بتلعبه بإيدك · ' + (S.days[g.id] || 0) + '/' + g.days;
      else if (!prevDone) sub = 'محتاج تخلّص ' + GOV_BY[prev].name;
      else if (S.coins < g.cost) sub = 'محتاج ' + (g.cost - S.coins) + ' جنيه كمان';
      else sub = 'جاهز يفتح · ' + g.cost + ' جنيه (شامل البدلة)';
      card.innerHTML = '<b>' + g.name + '</b><small>' + sub + '</small>';
      card.addEventListener('click', () => {
        if (unlocked) { S.branch = g.id; save(); renderMap(); toast('بقيت في ' + g.name); return; }
        if (!prevDone) { toast('لازم تخلّص ' + GOV_BY[prev].name + ' الأول'); return; }
        if (S.coins < g.cost) { toast('محتاج ' + (g.cost - S.coins) + ' جنيه كمان'); return; }
        S.coins -= g.cost; S.unlocked.push(g.id); S.branch = g.id; S.days[g.id] = 0;
        S.vaults[g.id] = S.vaults[g.id] || 0;
        S.branchLvl[g.id] = S.branchLvl[g.id] || 1;
        S.setups[g.id] = { equip: Object.assign({}, STARTER), staff: { chef: false, waiter: false, cashier: false } };
        save(); Sound.win(); renderMap(); renderStart();
        toast('فتحت فرع ' + g.name + ' 🎉');
      });
      el.mapGrid.appendChild(card);
    });
    renderVaults();
  }

  function renderVaults() {
    if (!el.vaultList) return;
    el.vaultList.innerHTML = '';
    const ids = S.unlocked.slice().sort((a, b) => (isDone(b) ? 1 : 0) - (isDone(a) ? 1 : 0));
    ids.forEach((id) => {
      const g = GOV_BY[id];
      const done = isDone(id);
      const cur = S.branch === id;
      const cap = vaultCap(id);
      const v = vaultOf(id);
      const pct = Math.round((v / cap) * 100);
      const row = document.createElement('div');
      row.className = 'vault' + (done ? ' is-auto' : '');
      let state;
      if (done) state = 'بيورّد لوحده · +' + branchIncome(id) + ' كل يوم';
      else if (cur) state = 'بتلعبه بنفسك دلوقتي';
      else state = 'مفتوح — بيتلعب بإيدك، مش بيورّد';
      row.innerHTML =
        '<div class="vault__top"><b>' + g.name + (cur ? ' · الحالي' : '') + '</b>' +
        '<span class="vault__amount">' + fmt(v) + ' / ' + cap + '</span></div>' +
        '<small>' + state + '</small>' +
        '<div class="vault__bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="vault__actions"></div>';
      const acts = row.querySelector('.vault__actions');
      const collect = document.createElement('button');
      collect.className = 'vault__btn';
      collect.textContent = 'اجمع' + (v ? ' ' + fmt(v) : '');
      collect.disabled = v <= 0;
      collect.addEventListener('click', () => collectBranch(id));
      acts.appendChild(collect);
      if (done) {
        const up = document.createElement('button');
        up.className = 'vault__btn vault__btn--ghost';
        up.textContent = (S.branchLvl[id] || 1) >= 3 ? 'أعلى مستوى' : 'ترقية · ' + (300 * (S.branchLvl[id] || 1));
        up.disabled = (S.branchLvl[id] || 1) >= 3;
        up.addEventListener('click', () => upgradeBranch(id));
        acts.appendChild(up);
      }
      el.vaultList.appendChild(row);
    });
  }

  function renderStart() {
    el.startCoins.textContent = fmt(S.coins);
    el.startRep.textContent = Math.round(S.rep);
    el.startDay.textContent = S.day;
  }

  let toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('is-on'), 1800);
  }
  let dlgResolve = null;
  function confirmDialog(t, m) {
    el.dlgTitle.textContent = t; el.dlgText.textContent = m;
    el.ovlDialog.classList.add('is-open');
    return new Promise((r) => { dlgResolve = r; });
  }
  function closeDialog(v) {
    el.ovlDialog.classList.remove('is-open');
    if (dlgResolve) { dlgResolve(v); dlgResolve = null; }
  }

  /* ---------- المشهد والأماكن ---------- */
  function deviceSvg(id) {
    const sh = '<ellipse cx="0" cy="12" rx="16" ry="3.6" fill="rgba(60,35,15,.30)"/>';
    const hl = '<path d="M-11 -6q11 -5 22 0" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
    if (id === 'lentil') return sh +
      '<rect x="-19" y="-7" width="6" height="8" rx="3" fill="url(#gSteelDk)"/>' +
      '<rect x="13" y="-7" width="6" height="8" rx="3" fill="url(#gSteelDk)"/>' +
      '<path d="M-14 -9h28a4 4 0 0 1 4 4v9a6 6 0 0 1-6 6h-24a6 6 0 0 1-6-6v-9a4 4 0 0 1 4-4z" fill="url(#gSteel)"/>' +
      '<ellipse cx="0" cy="-9" rx="15" ry="4.4" fill="#E7EDF3"/>' +
      '<ellipse cx="0" cy="-9" rx="15" ry="4.4" fill="url(#gGlass)"/>' +
      '<rect x="-5" y="-15" width="10" height="5" rx="2.5" fill="url(#gSteelDk)"/>' +
      '<circle cx="0" cy="-16" r="2.2" fill="#5A4634"/>' + hl;
    if (id === 'grill') return sh +
      '<rect x="-17" y="-10" width="34" height="18" rx="5" fill="url(#gSteelDk)"/>' +
      '<rect x="-15" y="-8" width="30" height="5" rx="2.5" fill="#20262B"/>' +
      '<g stroke="#E0A526" stroke-width="1.5" stroke-linecap="round" opacity=".95">' +
      '<line x1="-11" y1="-6" x2="11" y2="-6"/><line x1="-11" y1="-3.2" x2="11" y2="-3.2"/></g>' +
      '<rect x="-13" y="3" width="26" height="4.5" rx="2.2" fill="url(#gEmber)" filter="url(#fGlow)"/>' +
      '<circle cx="-15.5" cy="10" r="2.2" fill="#3B2E24"/><circle cx="15.5" cy="10" r="2.2" fill="#3B2E24"/>' +
      '<path d="M-12 -9h24" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="1.4"/>';
    if (id === 'pots') return sh +
      '<rect x="-20" y="-6" width="6" height="7" rx="3" fill="#B9702F"/>' +
      '<rect x="14" y="-6" width="6" height="7" rx="3" fill="#B9702F"/>' +
      '<path d="M-15 -8h30a4 4 0 0 1 4 4v8a7 7 0 0 1-7 7h-24a7 7 0 0 1-7-7v-8a4 4 0 0 1 4-4z" fill="url(#gSteel)"/>' +
      '<ellipse cx="0" cy="-8" rx="16" ry="4.8" fill="#E7EDF3"/>' +
      '<ellipse cx="0" cy="-8" rx="16" ry="4.8" fill="url(#gGlass)"/>' +
      '<rect x="-2.4" y="-14" width="4.8" height="5" rx="2.2" fill="url(#gSteelDk)"/>' +
      '<circle cx="0" cy="-15" r="2.4" fill="#8E9AA6"/>' + hl;
    if (id === 'kettle') return sh +
      '<path d="M-9 -16h18a3 3 0 0 1 3 3v16a5 5 0 0 1-5 5h-14a5 5 0 0 1-5-5v-16a3 3 0 0 1 3-3z" fill="url(#gSteel)"/>' +
      '<rect x="-6.5" y="-8" width="13" height="11" rx="3" fill="url(#gGlass)" opacity=".9"/>' +
      '<rect x="-6.5" y="-1" width="13" height="4" rx="2" fill="#8B4A1E" opacity=".55"/>' +
      '<rect x="-8" y="-19" width="16" height="4" rx="2" fill="url(#gSteelDk)"/>' +
      '<path d="M9 -9h5a2.5 2.5 0 0 1 0 5h-2" stroke="#8E9AA6" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<rect x="-9.5" y="6" width="19" height="3" rx="1.5" fill="#4A5259"/>';
    if (id === 'tables') return sh +
      '<ellipse cx="-13" cy="9" rx="7" ry="2.6" fill="rgba(60,35,15,.22)"/><ellipse cx="13" cy="9" rx="7" ry="2.6" fill="rgba(60,35,15,.22)"/>' +
      '<rect x="-17" y="-4" width="4" height="12" rx="2" fill="url(#gSteelDk)"/><rect x="13" y="-4" width="4" height="12" rx="2" fill="url(#gSteelDk)"/>' +
      '<ellipse cx="-15" cy="-4" rx="6" ry="2.4" fill="#8B5A2B"/><ellipse cx="15" cy="-4" rx="6" ry="2.4" fill="#8B5A2B"/>' +
      '<ellipse cx="0" cy="-8" rx="17" ry="6" fill="url(#gWood)"/>' +
      '<ellipse cx="0" cy="-9.6" rx="17" ry="5.4" fill="#D79B5C" opacity=".55"/>' +
      '<rect x="-2" y="-8" width="4" height="18" rx="2" fill="url(#gSteelDk)"/>' +
      '<ellipse cx="0" cy="11" rx="8" ry="2.6" fill="url(#gSteelDk)"/>';
    if (id === 'cashier') return sh +
      '<rect x="-13" y="-18" width="26" height="17" rx="4" fill="url(#gSteelDk)"/>' +
      '<rect x="-10.5" y="-15.5" width="21" height="11" rx="2.4" fill="url(#gScreen)"/>' +
      '<g stroke="#FFFFFF" stroke-opacity=".55" stroke-width="1.2"><line x1="-8" y1="-12.4" x2="1" y2="-12.4"/><line x1="-8" y1="-9.6" x2="5" y2="-9.6"/></g>' +
      '<rect x="-3" y="-1" width="6" height="7" rx="2" fill="#8E9AA6"/>' +
      '<rect x="-12" y="6" width="24" height="4.5" rx="2.2" fill="url(#gSteelDk)"/>' +
      '<rect x="12" y="-4" width="7" height="10" rx="2.4" fill="url(#gSteel)"/>' +
      '<circle cx="15.5" cy="0" r="1.4" fill="#1F5E4A"/>';
    return '';
  }

  function personSvg(role) {
    const coat = 'url(#gWhite)';
    const apron = role === 'chef' ? '#A63A1B' : role === 'waiter' ? 'url(#gGreen)' : '#2F6F8F';
    const hat = role === 'chef'
      ? '<path d="M-10 -73h20a4 4 0 0 1 4 4v5h-28v-5a4 4 0 0 1 4-4z" fill="' + coat + '"/>' +
        '<rect x="-13" y="-65.5" width="26" height="4.6" rx="2.3" fill="#F3E8D4"/>' +
        '<circle cx="-6.5" cy="-76" r="4.4" fill="#FFFFFF"/><circle cx="1" cy="-79" r="4.8" fill="#FFFFFF"/><circle cx="7.5" cy="-75" r="4.1" fill="#FFFFFF"/>'
      : role === 'waiter'
        ? '<path d="M-11 -68h22a3 3 0 0 1 3 3v4h-28v-4a3 3 0 0 1 3-3z" fill="' + 'url(#gGreen)' + '"/>' +
          '<rect x="-14" y="-62" width="15" height="3.4" rx="1.7" fill="#134536"/>'
        : '<path d="M-11 -68h22a3 3 0 0 1 3 3v4h-28v-4a3 3 0 0 1 3-3z" fill="#2F6F8F"/>' +
          '<rect x="-14" y="-62" width="15" height="3.4" rx="1.7" fill="#1E4C63"/>';
    return '<ellipse cx="0" cy="1" rx="17" ry="4.6" fill="rgba(60,30,10,.32)"/>' +
      '<rect x="-9" y="-19" width="7.5" height="18" rx="3.4" fill="#3A2E26"/><rect x="1.5" y="-19" width="7.5" height="18" rx="3.4" fill="#3A2E26"/>' +
      '<rect x="-10.5" y="-4" width="9.5" height="5" rx="2.4" fill="#221A14"/><rect x="1" y="-4" width="9.5" height="5" rx="2.4" fill="#221A14"/>' +
      '<path d="M-15 -46h30a6 6 0 0 1 6 6v18a5 5 0 0 1-5 5h-32a5 5 0 0 1-5-5v-18a6 6 0 0 1 6-6z" fill="' + coat + '"/>' +
      '<path d="M-16 -45h32" stroke="#E2D4BE" stroke-width="1.6"/>' +
      '<path d="M-10 -40h20v18a5 5 0 0 1-5 5h-10a5 5 0 0 1-5-5z" fill="' + apron + '"/>' +
      '<path d="M-15 -33h30" stroke="' + apron + '" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="-7" y="-35" width="14" height="2.2" rx="1.1" fill="#FFFFFF" opacity=".3"/>' +
      '<path d="M-6 -46l6 8 6-8z" fill="url(#gSkin)"/>' +
      '<rect x="-4.5" y="-52" width="9" height="7" rx="3" fill="url(#gSkin)"/>' +
      '<ellipse cx="0" cy="-58" rx="10.5" ry="11" fill="url(#gSkin)"/>' +
      '<circle cx="-4.2" cy="-58.5" r="1.7" fill="#2B2118"/><circle cx="4.2" cy="-58.5" r="1.7" fill="#2B2118"/>' +
      '<circle cx="-3.6" cy="-59.2" r=".6" fill="#FFFFFF"/><circle cx="4.8" cy="-59.2" r=".6" fill="#FFFFFF"/>' +
      '<path d="M-7 -63.5q3 -2 6 -.6" stroke="#3A2E26" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M1 -64q3 -1.4 6 .6" stroke="#3A2E26" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M-3.4 -53.6q3.4 2.6 6.8 0" stroke="#8A4B33" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
      '<path d="M-15 -42q-4 8-2 16" stroke="' + coat + '" stroke-width="7" stroke-linecap="round" fill="none"/>' +
      '<path d="M15 -42q4 8 2 16" stroke="' + coat + '" stroke-width="7" stroke-linecap="round" fill="none"/>' +
      '<circle cx="-17" cy="-25" r="4" fill="url(#gSkin)"/><circle cx="17" cy="-25" r="4" fill="url(#gSkin)"/>' +
      hat +
      '<path d="M-13 -44a15 15 0 0 0-2 20" stroke="#FFFFFF" stroke-opacity=".4" stroke-width="2" fill="none" stroke-linecap="round"/>';
  }

  function staffRoleNext() {
    const st = setupOf().staff;
    if (!st.chef) return 'chef';
    if (!st.waiter) return 'waiter';
    if (!st.cashier) return 'cashier';
    return null;
  }
  function staffCount() {
    const st = setupOf().staff;
    return (st.chef ? 1 : 0) + (st.waiter ? 1 : 0) + (st.cashier ? 1 : 0);
  }
  const upCost = (sp, lvl) => Math.round(sp.cost * Math.pow(1.7, lvl));

  function renderScene() {
    const g = document.getElementById('spots');
    if (!g) return;
    const T = (x, y, txt, size, fill, stroke) =>
      '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Cairo, sans-serif" font-size="' + size +
      '" font-weight="800" fill="' + fill + '" stroke="' + (stroke || '#FFF7E8') + '" stroke-width="2.6" paint-order="stroke" stroke-linejoin="round">' + txt + '</text>';
    let html = '';
    SPOTS.forEach((sp) => {
      const isStaff = sp.kind === 'staff';
      const lvl = isStaff ? staffCount() : eqLvl(sp.id);
      const maxed = !isStaff && lvl >= sp.max;
      const role = isStaff ? staffRoleNext() : null;
      const price = isStaff ? (role ? ST_BY[role].wage * 2 : 0) : (lvl ? upCost(sp, lvl) : sp.cost);
      const canAfford = isStaff ? (role ? S.coins >= price : false) : S.coins >= price;
      html += '<g class="spot' + (lvl ? ' is-built' : ' is-empty') + (canAfford && !maxed ? ' can-buy' : '') +
        '" data-spot="' + sp.id + '" transform="translate(' + sp.x + ',' + sp.y + ')">' +
        '<circle class="spot__hit" r="24" fill="transparent"/>';

      if (isStaff) {
        if (lvl) {
          let fig = '';
          const roles = ['waiter', 'cashier', 'chef'];
          for (let i = 0; i < lvl; i++) {
            const dx = (i - (lvl - 1) / 2) * 16;
            fig += '<g transform="translate(' + dx + ',2) scale(.42)"><g class="fx-helper" style="animation-delay:' + (i * 0.7) + 's">' + personSvg(roles[i % roles.length]) + '</g></g>';
          }
          html += fig + T(0, 28, lvl + ' مساعد', 9, '#14513D');
        } else if (role) {
          html += '<circle r="15" fill="rgba(255,253,247,.72)" stroke="#C9A98A" stroke-width="1.5" stroke-dasharray="4 3"/>' +
            T(0, 4, '+', 14, '#B39C88') +
            T(0, 28, ST_BY[role].name, 9, '#14513D') +
            T(0, 39, price + '+', 9.5, '#A8710F');
        } else {
          html += '<circle r="15" fill="rgba(255,253,247,.72)" stroke="#C9A98A" stroke-width="1.5" stroke-dasharray="4 3"/>' +
            T(0, 4, '✓', 13, '#1F5E4A') + T(0, 28, 'الفريق كامل', 9, '#14513D');
        }
      } else if (lvl) {
        const steamy = (sp.id === 'pots' || sp.id === 'kettle' || sp.id === 'lentil' || sp.id === 'grill');
        html += '<g class="spot__dev" filter="url(#fSoft)">' + deviceSvg(sp.id) + '</g>';
        if (sp.id === 'cashier') html += '<rect class="fx-shine" x="-14" y="-1" width="11" height="7" rx="3" fill="url(#gSpec)"/>';
        if (steamy) {
          html += '<g class="fx-steam" pointer-events="none">' +
            '<ellipse cx="-5" cy="-12" rx="4" ry="5"/><ellipse cx="0" cy="-18" rx="3.4" ry="4.4"/><ellipse cx="5" cy="-24" rx="2.6" ry="3.6"/></g>';
        }
        let pips = '';
        for (let i = 0; i < sp.max; i++) pips += '<circle cx="' + (-10 + i * 10) + '" cy="20" r="2.6" fill="' + (i < lvl ? '#A63A1B' : '#E0D0BB') + '"/>';
        html += pips + (sp.y < 200 ? T(0, 32, sp.name, 9, '#FFE7C0', '#4A2710') : T(0, 34, sp.name, 9, '#4A3626'));
      } else {
        html += '<circle r="15" fill="rgba(255,253,247,.72)" stroke="#C9A98A" stroke-width="1.5" stroke-dasharray="4 3"/>' +
          T(0, 4, '+', 14, '#B39C88') + (sp.y < 200 ? T(0, 30, price + '+', 9.5, '#FFE7C0', '#4A2710') : T(0, 30, price + '+', 9.5, '#4A3626'));
      }
      html += '</g>';
    });
    g.innerHTML = html;
    g.querySelectorAll('.spot').forEach((node) => {
      node.addEventListener('click', () => tapSpot(node.dataset.spot));
    });
    const info = seats() + ' كرسي · ' + slots() + ' خدمة · ' + staffCount() + ' مساعد';
    const capEl = el.sceneCap || document.getElementById('scene-info');
    if (capEl) capEl.textContent = info;
    sync3d();
  }

  function sync3d() {
    if (!window.Scene3D || !window.Scene3D.sync) return;
    try {
      window.Scene3D.sync({
        spots: SPOTS.map((sp) => ({
          id: sp.id,
          lvl: sp.kind === 'staff' ? 0 : eqLvl(sp.id),
          isStaff: sp.kind === 'staff',
          staffCount: sp.kind === 'staff' ? staffCount() : 0
        }))
      });
    } catch (e) {}
  }

  function init3d() {
    const cv = document.getElementById('scene3d');
    if (!cv || !window.Scene3D || !window.Scene3D.init) return;
    try {
      window.Scene3D.init(cv);
      window.Scene3D.setTapHandler(tapSpot);
      if (window.Scene3D.setServeHandler) {
        window.Scene3D.setServeHandler((i) => {
          const c = D.active[i];
          if (!c) return;
          serve(c);
          try { syncBubbles(); } catch (e) {}
        });
      }
      window.Scene3D.setGfx(S.gfx !== 'normal');
      const sc = document.getElementById('scene');
      if (sc) sc.classList.add('is-3d');
      sync3d();
      window.Scene3D.setActive(current === 'rest');
    } catch (e) {
      console.error('3d init failed:', e && e.message, e && e.stack);
      const sc = document.getElementById('scene');
      if (sc) sc.classList.remove('is-3d');
    }
  }
  window.addEventListener('scene3d-ready', init3d);
  window.addEventListener('resize', () => { if (window.Scene3D && window.Scene3D.sync) sync3d(); });

  function tapSpot(id) {
    const sp = SPOT_BY[id];
    if (!sp) return;
    if (sp.kind === 'staff') {
      const role = staffRoleNext();
      if (!role) { toast('الفريق كامل — تقدر تسرّح من تاب الفريق'); return; }
      const cost = ST_BY[role].wage * 2;
      if (S.coins < cost) { toast('محتاج ' + (cost - S.coins) + ' جنيه كمان'); Sound.bad(); return; }
      S.coins -= cost;
      setupOf().staff[role] = true;
      save(); Sound.win();
      toast(ST_BY[role].name + ' جه ووقف جنبك 🤝');
      renderRest();
      return;
    }
    const lvl = eqLvl(id);
    if (lvl >= sp.max) { toast(sp.name + ' في أعلى مستوى'); return; }
    const price = lvl ? upCost(sp, lvl) : sp.cost;
    if (S.coins < price) { toast('محتاج ' + (price - S.coins) + ' جنيه كمان'); Sound.bad(); return; }
    S.coins -= price;
    setupOf().equip[id] = lvl + 1;
    save(); Sound.coin();
    toast(lvl ? sp.name + ' اتطوّر ⬆️' : sp.name + ' اتولد في المطعم ✨');
    renderRest();
  }

  function renderEquip() { /* اتشال: البناء بقى في المشهد */ }

  /* ---------- تبويبات ---------- */
  function setTab(tab) {
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('is-on', b.dataset.tab === tab));
    Object.keys(el.panes).forEach((k) => el.panes[k].classList.toggle('is-on', k === tab));
  }

  function renderRest() {
    el.restCoins.textContent = fmt(S.coins);
    if (el.restBranch) el.restBranch.textContent = branch().name + ' · ' + (S.days[S.branch] || 0) + '/' + branch().days;
    renderScene();
    renderMenu();
    renderStaff();
    renderAccounts();
    $('#btn-day').textContent = 'شغّل اليوم ' + S.day;
  }

  function renderMenu() {
    const wrap = el.panes.menu;
    wrap.innerHTML = '';
    DISHES.forEach((d) => {
      const st = S.dishes[d.id];
      const locked = S.rep < d.rep;
      const card = document.createElement('div');
      card.className = 'mcard mcard--menu' + (locked ? ' is-locked' : '');
      card.innerHTML =
        '<div class="mcard__body"><div class="mcard__top"><b>' + d.name + '</b>' +
        '<span class="mcard__lvl">' + (locked ? 'سمعة ' + d.rep : 'صافي ' + netPerDish(d) + ' جنيه') + '</span></div>' +
        '<small>تكلفة ' + d.cost + ' · بيع ' + st.price + ' · ' + (locked ? 'لسه مقفول' : priceTag(d)) + '</small>' +
        (locked ? '<small class="mcard__lock">يفتح لما السمعة توصل ' + d.rep + '</small>' :
          '<div class="price"><button class="step" data-d="-1">−</button><b>' + st.price + ' جنيه</b><button class="step" data-d="1">+</button></div>') +
        '</div>' +
        (locked ? '' : '<button class="toggle' + (st.on ? ' is-on' : '') + '">' + (st.on ? 'بيتباع' : 'مقفول') + '</button>');
      if (!locked) {
        card.querySelectorAll('.step').forEach((b) => b.addEventListener('click', () => {
          const delta = Number(b.dataset.d) * 2;
          st.price = clamp(st.price + delta, d.cost + 2, d.cost + 40);
          save(); renderMenu(); renderRest();
        }));
        card.querySelector('.toggle').addEventListener('click', () => {
          if (!st.on && menu().length >= 4) { toast('خلي ٤ أطباق بالكتير شغالة'); return; }
          st.on = !st.on; save(); renderMenu(); Sound.tap();
        });
      }
      wrap.appendChild(card);
    });
  }

  function renderStaff() {
    const wrap = el.panes.staff;
    if (!wrap) return;
    wrap.innerHTML = '';
    STAFF.forEach((s) => {
      const hired = !!setupOf().staff[s.id];
      const isAcct = s.id === 'accountant';
      const lvl = isAcct ? (setupOf().acctLvl || 1) : 0;
      const upCost = isAcct ? 90 * lvl : 0;
      const card = document.createElement('div');
      card.className = 'mcard' + (hired ? ' is-hired' : '');
      const extra = isAcct && hired
        ? '<small>مستوى ' + lvl + ' · هدر ' + Math.round(wasteRate() * 100) + '% · مصاريف أقل ' + (lvl * 5) + '%</small>'
        : '<small>' + s.desc + '</small>';
      card.innerHTML =
        '<div class="mcard__body"><div class="mcard__top"><b>' + s.icon + ' ' + s.name + '</b>' +
        '<span class="mcard__lvl">أجر ' + s.wage + ' / يوم</span></div>' + extra + '</div>' +
        '<div class="mcard__acts">' +
        (isAcct && hired && lvl < 3 ? '<button class="buy buy--up">طوّر · ' + upCost + '</button>' : '') +
        '<button class="buy' + (hired ? ' is-hired' : '') + '">' + (hired ? 'مسرّح' : 'وظّف') + '</button></div>';
      card.querySelector('.buy:not(.buy--up)').addEventListener('click', () => {
        if (!hired && S.coins < s.wage * 2) { toast('محتاج على الأقل ' + (s.wage * 2) + ' جنيه في الخزنة'); Sound.bad(); return; }
        setupOf().staff[s.id] = !hired;
        if (s.id === 'accountant' && !hired) setupOf().acctLvl = setupOf().acctLvl || 1;
        save(); Sound.tap();
        toast(hired ? s.name + ' اتسرّح' : s.name + ' اتوظّف 🤝');
        renderRest();
      });
      const up = card.querySelector('.buy--up');
      if (up) up.addEventListener('click', () => {
        if (S.coins < upCost) { toast('محتاج ' + upCost + ' جنيه لتطوير المحاسب'); Sound.bad(); return; }
        S.coins -= upCost;
        setupOf().acctLvl = Math.min(3, lvl + 1);
        save(); Sound.tap();
        toast('المحاسب بقى مستوى ' + setupOf().acctLvl + ' 🧮');
        renderRest();
      });
      wrap.appendChild(card);
    });
  }

  function renderAccounts() {
    const wrap = el.panes.accounts;
    if (!wrap) return;
    const lv = acctLvl();
    const o = overhead();
    const last = (S.fin && S.fin.ledger && S.fin.ledger[0]) || null;
    const rows = last
      ? [['دخل اليوم', last.income, 'up'], ['تكلفة مكونات', -last.cost], ['هدر', -last.waste], ['أجور', -last.wages],
         ['كهربا ومايه وإيجار', -last.over]]
      : [];
    const rowHtml = rows.map((r) => '<div class="fin-row"><span>' + r[0] + '</span><b class="' + (r[1] >= 0 ? 'is-up' : '') + '">' + (r[1] >= 0 ? '+' : '−') + fmt(Math.abs(r[1])) + '</b></div>').join('');
    const hist = (S.fin && S.fin.ledger ? S.fin.ledger.slice(0, 7) : []).map((x) =>
      '<div class="fin-row fin-row--hist"><span>يوم ' + x.day + '</span><b class="' + (x.profit >= 0 ? 'is-up' : 'is-down') + '">' + (x.profit >= 0 ? '+' : '−') + fmt(Math.abs(x.profit)) + '</b></div>').join('');
    wrap.innerHTML =
      '<div class="fin-hero">' +
        '<div><small>خزنة السلسلة</small><b>' + fmt(S.coins) + ' جنيه</b></div>' +
        '<div><small>صافي آخر يوم</small><b class="' + (last && last.profit >= 0 ? 'is-up' : 'is-down') + '">' +
          (last ? (last.profit >= 0 ? '+' : '−') + fmt(Math.abs(last.profit)) : '—') + '</b></div>' +
      '</div>' +
      '<div class="fin-acct' + (lv ? ' is-on' : '') + '">' +
        '<b>🧮 المحاسب</b>' +
        '<small>' + (lv ? 'مستوى ' + lv + ' · هدر ' + Math.round(wasteRate() * 100) + '% · بيوفر ' + (lv * 5) + '% من الكهربا والمايه' : 'مش متعيّن — الهدر ٩٪ والأرقام تقديرية') + '</small>' +
      '</div>' +
      '<div class="fin-block"><h4>كشف حساب ' + (last ? 'يوم ' + last.day : 'لسه مفيش يوم') + '</h4>' +
        (last ? rowHtml + '<div class="fin-row fin-row--net"><span>صافي الربح</span><b class="' + (last.profit >= 0 ? 'is-up' : 'is-down') + '">' + (last.profit >= 0 ? '+' : '−') + fmt(Math.abs(last.profit)) + '</b></div>'
              : '<p class="fin-empty">شغّل يوم واحد وهتلاقي الكشف هنا.</p>') +
      '</div>' +
      '<div class="fin-block"><h4>مصاريف ثابتة كل يوم</h4>' +
        '<div class="fin-row"><span>كهربا</span><b>−' + o.elec + '</b></div>' +
        '<div class="fin-row"><span>مايه</span><b>−' + o.water + '</b></div>' +
        '<div class="fin-row"><span>إيجار</span><b>−' + o.rent + '</b></div>' +
        '<div class="fin-row fin-row--net"><span>الإجمالي</span><b>−' + overTotal() + '</b></div>' +
      '</div>' +
      (hist ? '<div class="fin-block"><h4>آخر الأيام</h4>' + hist + '</div>' : '');
  }

  function renderSettings() {
    el.switchSound.classList.toggle('is-on', !!S.sound);
    const sw = $('#switch-gfx');
    if (sw) sw.classList.toggle('is-on', S.gfx !== 'normal');
    const sw2 = $('#switch-gfx2');
    if (sw2) sw2.classList.toggle('is-on', S.gfx !== 'normal');
    const so2 = $('#switch-sound2');
    if (so2) so2.classList.toggle('is-on', !!S.sound);
  }

  function applyGfx() {
    const high = S.gfx !== 'normal';
    document.body.classList.toggle('gfx-high', high);
    document.body.classList.toggle('gfx-normal', !high);
    if (window.Scene3D && window.Scene3D.setGfx) { try { window.Scene3D.setGfx(high); } catch (e) {} }
  }

  /* ---------- اليوم ---------- */
  const D = { t: 0, active: [], queue: [], arrivals: 0, served: 0, walk: 0, income: 0, cost: 0, repStart: 0, running: false, timer: 0, last: 0 };

  function is3D() {
    const sc = document.getElementById('scene');
    return !!(sc && sc.classList.contains('is-3d') && window.Scene3D && window.Scene3D.setDay);
  }

  function takeCanvasToDay() {
    const cv = document.getElementById('scene3d');
    const holder = document.getElementById('day-scene');
    if (!cv || !holder || cv.parentElement === holder) return;
    holder.appendChild(cv);
    document.body.classList.add('is-day3d');
    try { window.Scene3D.resize(); } catch (e) {}
  }

  function returnCanvasFromDay() {
    const cv = document.getElementById('scene3d');
    const sc = document.getElementById('scene');
    if (!cv || !sc || cv.parentElement === sc) { document.body.classList.remove('is-day3d'); return; }
    sc.insertBefore(cv, sc.firstChild);
    document.body.classList.remove('is-day3d');
    try { window.Scene3D.resize(); } catch (e) {}
  }

  function syncBubbles() {
    const layer = document.getElementById('day-bubbles');
    if (!layer || !window.Scene3D || !window.Scene3D.dayAnchors) return;
    const anchorsAll = window.Scene3D.dayAnchors() || [];
    const anchors = [];
    anchorsAll.forEach((a) => { if (typeof a.i === 'number') anchors[a.i] = a; });
    const want = D.active.map((c) => ({ txt: c.dish.name, q: false }))
      .concat(D.queue.map((c) => ({ txt: 'مستني · ' + c.dish.name, q: true })));
    while (layer.children.length < want.length) {
      const d = document.createElement('div');
      d.className = 'dbub';
      layer.appendChild(d);
    }
    Array.prototype.forEach.call(layer.children, (el, i) => {
      const a = anchors[i], w = want[i];
      if (!a || !w || !a.seated && w.q === false) { el.style.display = 'none'; return; }
      const p = window.Scene3D.project(a.x, a.y, a.z);
      if (!p || !p.visible) { el.style.display = 'none'; return; }
      el.style.display = 'block';
      el.style.transform = 'translate(-50%,-100%) translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)';
      if (el.dataset.txt !== w.txt) { el.dataset.txt = w.txt; el.textContent = w.txt; }
      el.classList.toggle('is-q', w.q);
    });
  }

  function startDay() {
    if (!menu().length) { toast('شغّل طبق واحد على الأقل في المنيو'); return; }
    D.t = 0; D.active = []; D.queue = []; D.arrivals = 0; D.served = 0; D.walk = 0; D.income = 0; D.cost = 0;
    D.repStart = S.rep; D.running = true; D.timer = 0.6; D.last = 0;
    el.dayServed.textContent = '0'; el.dayWalk.textContent = '0'; el.dayIncome.textContent = '0';
    el.dayRep.textContent = Math.round(S.rep);
    el.dayProgress.style.width = '0%';
    el.dayClock.textContent = '9:00';
    el.dayFloor.innerHTML = '';
    showScreen('day');
    if (is3D()) { takeCanvasToDay(); try { window.Scene3D.setActive(true); window.Scene3D.setDay(D); } catch (e) {} }
    requestAnimationFrame(dayTick);
  }

  function dayTick(ts) {
    if (!D.running) return;
    const dt = D.last ? Math.min(0.1, (ts - D.last) / 1000) : 0;
    D.last = ts;
    D.t += dt;
    const p = clamp(D.t / DAY_SECONDS, 0, 1);
    el.dayProgress.style.width = (p * 100).toFixed(1) + '%';
    const mins = Math.floor(9 * 60 + p * 240);
    el.dayClock.textContent = Math.floor(mins / 60) + ':' + String(mins % 60).padStart(2, '0');

    D.timer -= dt;
    if (D.timer <= 0) {
      D.timer = (arrivalGap() / branch().cust) * (0.75 + Math.random() * 0.5);
      arrival();
    }
    for (const c of D.active.slice()) {
      c.left -= dt;
      if (c.left <= 0) serve(c);
    }
    if (is3D()) { try { window.Scene3D.setDay(D); syncBubbles(); } catch (e) {} }
    if (D.t >= DAY_SECONDS) { endDay(); return; }
    requestAnimationFrame(dayTick);
  }

  function arrival() {
    const m = menu();
    const dish = m[Math.floor(Math.random() * m.length)];
    const inShop = D.active.length + D.queue.length;
    if (D.active.length < slots()) {
      D.active.push({ dish, left: serviceTime(), max: serviceTime() });
      renderDayFloor();
      return;
    }
    if (inShop < seats()) {
      D.queue.push({ dish, left: serviceTime(), max: serviceTime() });
      renderDayFloor();
      return;
    }
    D.walk++;
    if (is3D()) { try { if (window.Scene3D && window.Scene3D.sadVisitor) window.Scene3D.sadVisitor(); } catch (e) {} }
    S.rep = clamp(S.rep - 0.5, 0, 100);
    el.dayWalk.textContent = D.walk;
    el.dayRep.textContent = Math.round(S.rep);
    flash('😠', 'مفيش مكان');
  }

  function serve(c) {
    if (is3D()) {
      try {
        const idx = D.active.indexOf(c);
        if (idx >= 0 && window.Scene3D && window.Scene3D.customerLeft) window.Scene3D.customerLeft(idx, 'happy');
      } catch (e) {}
    }
    D.active = D.active.filter((x) => x !== c);
    if (D.queue.length && D.active.length < slots()) {
      const next = D.queue.shift();
      next.left = next.max = serviceTime();
      D.active.push(next);
    }
    D.served++;
    D.income += Math.round(S.dishes[c.dish.id].price * branch().price);
    D.cost += c.dish.cost;
    const pr = priceRatio(c.dish);
    S.rep = clamp(S.rep + (pr > 1.2 ? 0.25 : pr < 0.85 ? 0.85 : 0.6), 0, 100);
    el.dayServed.textContent = D.served;
    el.dayIncome.textContent = fmt(D.income);
    el.dayRep.textContent = Math.round(S.rep);
    renderDayFloor();
    Sound.coin();
  }

  function renderDayFloor() {
    if (is3D()) return;
    el.dayFloor.innerHTML = '';
    D.active.forEach((c) => {
      const d = document.createElement('div');
      d.className = 'cust';
      const pct = Math.round((c.left / c.max) * 100);
      d.innerHTML = '<span>🧑🏽</span><small>' + c.dish.name + '</small><i style="width:' + pct + '%"></i>';
      el.dayFloor.appendChild(d);
    });
    D.queue.forEach((c) => {
      const d = document.createElement('div');
      d.className = 'cust is-queue';
      d.innerHTML = '<span>🧍</span><small>مستني · ' + c.dish.name + '</small>';
      el.dayFloor.appendChild(d);
    });
  }

  function flash(emoji, label) {
    const d = document.createElement('div');
    d.className = 'cust';
    d.innerHTML = '<span>' + emoji + '</span><small>' + label + '</small>';
    el.dayFloor.appendChild(d);
    while (el.dayFloor.children.length > 8) el.dayFloor.removeChild(el.dayFloor.firstChild);
    setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 2600);
  }

  function endDay() {
    if (!D.running) return;
    D.running = false;
    if (is3D()) { try { window.Scene3D.setDay(null); } catch (e) {} const lb = document.getElementById('day-bubbles'); if (lb) lb.innerHTML = ''; returnCanvasFromDay(); }
    const w = wages();
    const waste = D.cost > 0 ? Math.max(1, Math.round(D.cost * wasteRate())) : 0;
    const over = overTotal();
    const profit = D.income - D.cost - waste - w - over;
    S.coins += profit;
    if (!S.fin || !Array.isArray(S.fin.ledger)) S.fin = { ledger: [] };
    S.fin.ledger.unshift({ day: S.day - 1, branch: S.branch, income: D.income, cost: D.cost, waste: waste, wages: w, over: over, profit: profit });
    S.fin.ledger = S.fin.ledger.slice(0, 21);
    const decorBonus = eqLvl('decor');
    S.rep = clamp(S.rep + decorBonus, 0, 100);
    S.day += 1;
    S.days[S.branch] = (S.days[S.branch] || 0) + 1;
    const gained = accrueBranches();
    save();
    el.reportDay.textContent = S.day - 1;
    el.reportServed.textContent = D.served;
    el.reportIncome.textContent = fmt(D.income);
    el.reportCost.textContent = fmt(D.cost);
    el.reportWages.textContent = fmt(w);
    if (el.reportWaste) el.reportWaste.textContent = fmt(waste);
    if (el.reportOver) el.reportOver.textContent = fmt(over);
    el.reportProfit.textContent = (profit >= 0 ? '+' : '') + fmt(profit) + ' جنيه';
    el.reportProfit.style.color = profit >= 0 ? 'var(--mint)' : 'var(--danger)';
    el.reportRep.textContent = (Math.round(S.rep - D.repStart) >= 0 ? '+' : '') + Math.round(S.rep - D.repStart);
    el.reportEmoji.textContent = profit >= 0 ? '🎉' : '😬';
    const remit = (typeof gained !== 'undefined' && gained && gained.length)
      ? 'توريد الفروع: ' + gained.map((x) => GOV_BY[x.id].name + ' +' + x.add).join(' · ')
      : '';
    const rl = $('#report-remit');
    if (rl) { rl.textContent = remit; rl.hidden = !remit; }
    el.ovlReport.classList.add('is-open');
    Sound.win();
  }

  /* ---------- أحداث ---------- */
  function bind() {
    $('#btn-open').addEventListener('click', () => { Sound.ensure(); showScreen('rest'); });
    document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => showScreen('start')));
    document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => showScreen(b.dataset.open)));
    document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));
    $('#btn-day').addEventListener('click', startDay);
    const ca = $('#btn-collect-all');
    if (ca) ca.addEventListener('click', collectAll);
    $('#btn-end-day').addEventListener('click', endDay);
    $('#btn-report-ok').addEventListener('click', () => { el.ovlReport.classList.remove('is-open'); showScreen('rest'); });
    el.dlgOk.addEventListener('click', () => closeDialog(true));
    el.dlgCancel.addEventListener('click', () => closeDialog(false));
    $('#set-sound').addEventListener('click', () => {
      S.sound = !S.sound; save(); renderSettings();
      if (S.sound) Sound.tap();
    });
    /* --- لوحة تحكم المشهد --- */
    const menuBtn = $('#scene-menu'), panel = $('#scene-panel');
    const BASE = { theta: 0.72, phi: 0.62, radius: 12.4 };
    const camSync = (patch) => { if (window.Scene3D && window.Scene3D.setCamera) window.Scene3D.setCamera(patch); };
    const setSliderVals = (theta, phi, radius) => {
      const rot = $('#cam-rot'), zoom = $('#cam-zoom'), hh = $('#cam-h');
      if (rot) { rot.value = Math.round((theta - BASE.theta) * 180 / Math.PI); $('#cam-rot-v').textContent = rot.value + '°'; }
      if (zoom) { zoom.value = Math.round(BASE.radius / radius * 100); $('#cam-zoom-v').textContent = zoom.value + '%'; }
      if (hh) { hh.value = Math.round((1.15 - phi) / 0.95 * 100); $('#cam-h-v').textContent = hh.value + '%'; }
    };
    if (menuBtn && panel) {
      menuBtn.addEventListener('click', () => {
        panel.hidden = !panel.hidden;
        if (!panel.hidden && window.Scene3D && window.Scene3D.getCamera) {
          const c = window.Scene3D.getCamera();
          setSliderVals(c.theta, c.phi, c.radius);
          $('#cam-lock').classList.toggle('is-on', !!c.locked);
        }
      });
      $('#scene-panel-x').addEventListener('click', () => { panel.hidden = true; });
      const rot = $('#cam-rot'), zoom = $('#cam-zoom'), hh = $('#cam-h');
      const applySliders = () => {
        const theta = BASE.theta + Number(rot.value) * Math.PI / 180;
        const radius = BASE.radius * (100 / Math.max(60, Number(zoom.value)));
        const phi = 1.15 - (Number(hh.value) / 100) * 0.95;
        $('#cam-rot-v').textContent = rot.value + '°';
        $('#cam-zoom-v').textContent = zoom.value + '%';
        $('#cam-h-v').textContent = hh.value + '%';
        camSync({ theta: theta, phi: phi, radius: radius });
      };
      [rot, zoom, hh].forEach((r) => { if (r) r.addEventListener('input', applySliders); });
      document.querySelectorAll('[data-cam]').forEach((b) => b.addEventListener('click', () => {
        if (window.Scene3D && window.Scene3D.setPreset) window.Scene3D.setPreset(b.dataset.cam);
        if (window.Scene3D && window.Scene3D.getCamera) {
          const c = window.Scene3D.getCamera();
          setSliderVals(c.theta, c.phi, c.radius);
        }
      }));
      $('#cam-reset').addEventListener('click', () => {
        if (window.Scene3D && window.Scene3D.setPreset) window.Scene3D.setPreset('play');
        setSliderVals(BASE.theta, BASE.phi, BASE.radius);
      });
      $('#cam-lock').addEventListener('click', () => {
        const btn = $('#cam-lock');
        const on = !btn.classList.contains('is-on');
        btn.classList.toggle('is-on', on);
        if (window.Scene3D && window.Scene3D.setLock) window.Scene3D.setLock(on);
        toast(on ? 'الكاميرا اتقفلت على زاوية اللعب' : 'الكاميرا حرة — اسحب عشان تلف');
      });
      const pg = $('#panel-gfx');
      if (pg) pg.addEventListener('click', () => {
        S.gfx = S.gfx === 'normal' ? 'high' : 'normal';
        save(); applyGfx(); renderSettings();
      });
      const ps = $('#panel-sound');
      if (ps) ps.addEventListener('click', () => {
        S.sound = !S.sound; save(); renderSettings();
        if (S.sound) Sound.tap();
      });
    }

    const gfxBtn = $('#set-gfx');
    if (gfxBtn) gfxBtn.addEventListener('click', () => {
      S.gfx = S.gfx === 'normal' ? 'high' : 'normal';
      save(); applyGfx(); renderSettings();
      toast(S.gfx === 'normal' ? 'الجرافيك اتحوّل لعادي' : 'الجرافيك العالي شغال ✨');
    });
    $('#set-reset').addEventListener('click', () => {
      confirmDialog('تصفير التقدم', 'هتخسر الفلوس والسمعة والتطويرات. متأكد؟').then((ok) => {
        if (!ok) return;
        const sound = S.sound, gfx = S.gfx;
        S = JSON.parse(JSON.stringify(DEFAULT_STATE));
        S.sound = sound; S.gfx = gfx;
        save(); applyGfx();
        renderStart(); showScreen('start');
        toast('التقدم اتصفّر');
      });
    });
    const codeBox = $('#code-box');
    const codeTitle = $('#code-title');
    const codeHint = $('#code-hint');
    const btnCopy = $('#btn-code-copy');
    const btnRestore = $('#btn-code-restore');
    const ovlCode = $('#ovl-code');
    function openCode() {
      if (!ovlCode) return;
      ovlCode.classList.add('is-open');
      ovlCode.setAttribute('aria-hidden', 'false');
    }
    function closeCode() {
      if (!ovlCode) return;
      ovlCode.classList.remove('is-open');
      ovlCode.setAttribute('aria-hidden', 'true');
    }
    function copyCode(text) {
      let settled = false;
      const manual = () => {
        if (settled) return;
        settled = true;
        try { codeBox.focus(); codeBox.select(); document.execCommand('copy'); } catch (e) {}
        toast('الكود في الصندوق — انسخه بإيدك');
      };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => {
            if (settled) return;
            settled = true;
            toast('الكود اتنسخ \u2705');
          }).catch(manual);
          setTimeout(manual, 900);
          return;
        }
      } catch (e) {}
      try {
        codeBox.focus(); codeBox.select();
        document.execCommand('copy');
        settled = true;
        toast('الكود اتنسخ \u2705');
      } catch (e) {}
    }
    if ($('#set-export')) $('#set-export').addEventListener('click', () => {
      const code = progressCode();
      codeBox.value = code;
      codeBox.readOnly = true;
      codeTitle.textContent = 'كود التقدم';
      codeHint.textContent = 'الكود ده فيه كل تقدمك. انسخه واحفظه، وعلى أي موبايل تاني: الإعدادات ← استرجع بكود.';
      btnCopy.hidden = false; btnRestore.hidden = true;
      openCode();
      copyCode(code);
    });
    if ($('#set-import')) $('#set-import').addEventListener('click', () => {
      codeBox.value = '';
      codeBox.readOnly = false;
      codeTitle.textContent = 'استرجع بكود';
      codeHint.textContent = 'الصق كود التقدم هنا واضغط استرجع. تقدمك الحالي هيتستبدل بالكود.';
      btnCopy.hidden = true; btnRestore.hidden = false;
      openCode();
      try { codeBox.focus(); } catch (e) {}
    });
    if (btnCopy) btnCopy.addEventListener('click', () => { if (codeBox.value) copyCode(codeBox.value); });
    if ($('#btn-code-close')) $('#btn-code-close').addEventListener('click', closeCode);
    if (btnRestore) btnRestore.addEventListener('click', () => {
      let parsed = null;
      try { parsed = parseProgressCode(codeBox.value); } catch (e) {
        toast('الكود مش صحيح — اتأكد إنك نسخته كله');
        return;
      }
      confirmDialog('استرجاع التقدم', 'هيتم استبدال تقدمك الحالي بالتقدم اللي في الكود. متأكد؟').then((ok) => {
        if (!ok) return;
        try {
          S = normalizeState(parsed);
          save();
          closeCode();
          toast('رجّعنا تقدمك \u2705');
          setTimeout(() => { location.reload(); }, 700);
        } catch (e) {
          toast('مش قادر أرجّع الكود ده');
        }
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && D.running) endDay();
    });
  }

  function renderChef() {
    const g = document.getElementById('chef');
    if (g) g.innerHTML = '<g class="fx-bob">' + personSvg('chef') + '</g>';
  }

  function boot() {
    applyGfx();
    renderChef();
    bind();
    renderStart();
    renderSettings();
    renderScene();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
    }
  }

  boot();
})();
