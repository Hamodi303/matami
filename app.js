/* ================= كشري — لعبة مطعم مصري ================= */
(function () {
  'use strict';

  /* ---------------- البيانات ---------------- */
  const INGREDIENTS = [
    { id: 'rice',      name: 'رز',      boil: true,  pack: 6, price: 12 },
    { id: 'pasta',     name: 'مكرونة',  boil: true,  pack: 6, price: 10 },
    { id: 'lentils',   name: 'عدس',     boil: true,  pack: 6, price: 10 },
    { id: 'chickpeas', name: 'حمص',     boil: true,  pack: 6, price: 12 },
    { id: 'foul',      name: 'فول',     boil: true,  pack: 6, price: 10 },
    { id: 'molokhia',  name: 'ملوخية',  boil: false, pack: 6, price: 8 },
    { id: 'onion',     name: 'بصل',     boil: false, pack: 8, price: 8 },
    { id: 'tomato',    name: 'طماطم',   boil: false, pack: 8, price: 8 },
    { id: 'bread',     name: 'خبز',     boil: false, pack: 6, price: 8 },
    { id: 'milk',      name: 'لبن',     boil: false, pack: 6, price: 10 },
    { id: 'semolina',  name: 'سميد',    boil: false, pack: 6, price: 9 }
  ];
  const ING = {};
  INGREDIENTS.forEach((i) => { ING[i.id] = i; });

  const DISHES = [
    { id: 'koshary',   name: 'كشري',        price: 26, day: 1, taps: 3, cookSpeed: 0.70, zone: 0.34, recipe: { rice: 1, lentils: 1, pasta: 1 } },
    { id: 'foul',      name: 'فول وطعمية',  price: 16, day: 1, taps: 4, cookSpeed: 0.85, zone: 0.30, recipe: { foul: 1, chickpeas: 1 } },
    { id: 'molokhia',  name: 'ملوخية',      price: 36, day: 2, taps: 4, cookSpeed: 0.95, zone: 0.28, recipe: { molokhia: 1, rice: 1 } },
    { id: 'hawawshi',  name: 'حواوشي',      price: 46, day: 3, taps: 5, cookSpeed: 1.05, zone: 0.26, recipe: { bread: 1, onion: 1, tomato: 1 } },
    { id: 'ricepud',   name: 'رز بلبن',     price: 24, day: 4, taps: 5, cookSpeed: 1.15, zone: 0.24, recipe: { rice: 1, milk: 1 } },
    { id: 'basbousa',  name: 'بسبوسة',      price: 30, day: 5, taps: 6, cookSpeed: 1.25, zone: 0.22, recipe: { semolina: 1, milk: 1 } },
    { id: 'drink',     name: 'مشروب',       price: 12, day: 6, taps: 6, cookSpeed: 1.35, zone: 0.20, recipe: {} }
  ];

  const TOPPINGS = [
    { id: 'sauce',  name: 'صلصة', color: '#B23A1E', fromDay: 1 },
    { id: 'dakka',  name: 'دقة',  color: '#2F6B4F', fromDay: 3 },
    { id: 'shatta', name: 'شطة',  color: '#C0392B', fromDay: 5 }
  ];

  const NAMES = ['أحمد', 'منى', 'سيد', 'هالة', 'عم صابر', 'كريم', 'نادية', 'مصطفى', 'سلمى', 'حسن',
    'أمينة', 'شعبان', 'هدى', 'رمضان', 'فاطمة', 'إبراهيم', 'عصام', 'سناء', 'مدحت', 'سوسن'];
  const FACES = ['🧑🏽', '👩🏻', '👨🏾', '🧕', '👩🏽‍🦱', '👨🏻‍🦰', '🧔🏽', '👩🏼', '👳🏽', '👦🏽', '👧🏾', '🧓🏽'];

  const UPGRADES = [
    { id: 'speed',    icon: '🔪', name: 'سرعة الإيد',   desc: 'تقطيع أقل ومؤشر طبخ أهدى', max: 4, cost: [120, 260, 480, 820] },
    { id: 'patience', icon: '😌', name: 'صبر الزباين',  desc: 'الزبون يستنى وقت أطول',    max: 4, cost: [140, 300, 540, 880] },
    { id: 'tables',   icon: '🪑', name: 'طاولات زيادة', desc: 'زبون إضافي في نفس الوقت',  max: 3, cost: [220, 520, 980] },
    { id: 'tip',      icon: '💵', name: 'بقشيش أعلى',   desc: 'بقشيش أكتر على كل طلب',    max: 4, cost: [160, 340, 620, 960] }
  ];

  const ICONS = {
    koshary: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 34c0-8 8-13 18-13s18 5 18 13z" fill="#F2E2BE"/><circle cx="26" cy="27" r="5" fill="#D9A441"/><circle cx="38" cy="26" r="5.5" fill="#C98A3F"/><circle cx="32" cy="22" r="4.5" fill="#B23A1E"/><path d="M9 34h46c0 13-10.3 23-23 23S9 47 9 34z" fill="#FFF8EA" stroke="#E2CBA6" stroke-width="2"/><ellipse cx="32" cy="34" rx="23" ry="4" fill="#F1DFC0"/></svg>',
    foul: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="24" cy="28" r="8" fill="#7A5236"/><circle cx="41" cy="26" r="7.5" fill="#6E8B3D"/><circle cx="41" cy="26" r="7.5" fill="none" stroke="#9C6B2F" stroke-width="2.5"/><circle cx="31" cy="23" r="3" fill="#8B5E3C"/><path d="M9 34h46c0 13-10.3 23-23 23S9 47 9 34z" fill="#FFF8EA" stroke="#E2CBA6" stroke-width="2"/><ellipse cx="32" cy="34" rx="23" ry="4" fill="#F1DFC0"/></svg>',
    molokhia: '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="30" rx="19" ry="7" fill="#2F6B4F"/><path d="M19 29c4-3 8 2 13-1s9 1 13-1" stroke="#3E8663" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="45" cy="22" r="5.5" fill="#FFFDF7" stroke="#E2CBA6" stroke-width="1.5"/><path d="M9 34h46c0 13-10.3 23-23 23S9 47 9 34z" fill="#FFF8EA" stroke="#E2CBA6" stroke-width="2"/><ellipse cx="32" cy="34" rx="23" ry="4" fill="#F1DFC0"/></svg>',
    hawawshi: '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="50" rx="22" ry="4" fill="#F1DFC0"/><circle cx="32" cy="28" r="18" fill="#E3A961" stroke="#C98A3F" stroke-width="2"/><path d="M19 23c8-2 18-2 26 0" stroke="#C98A3F" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M17 31c10 5 20 5 30 0" stroke="#B23A1E" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="26" cy="19" r="1.6" fill="#A9713F"/><circle cx="38" cy="18" r="1.6" fill="#A9713F"/></svg>',
    ricepud: '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="30" rx="19" ry="7" fill="#FFFDF7"/><circle cx="26" cy="29" r="1.5" fill="#6E8B3D"/><circle cx="34" cy="27" r="1.5" fill="#6E8B3D"/><circle cx="39" cy="30" r="1.5" fill="#6E8B3D"/><path d="M22 31c6 2 14 2 20 0" stroke="#A9713F" stroke-width="1.6" fill="none"/><path d="M9 34h46c0 13-10.3 23-23 23S9 47 9 34z" fill="#FFF8EA" stroke="#E2CBA6" stroke-width="2"/><ellipse cx="32" cy="34" rx="23" ry="4" fill="#F1DFC0"/></svg>',
    basbousa: '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="50" rx="22" ry="4" fill="#F1DFC0"/><rect x="14" y="18" width="36" height="28" rx="5" fill="#D9A441" stroke="#B9832C" stroke-width="2"/><path d="M20 24l24 16M44 24L20 40" stroke="#C08A2E" stroke-width="1.5"/><circle cx="32" cy="32" r="4.5" fill="#F3E3C6"/></svg>',
    drink: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 16h16l-3 32a6 6 0 0 1-10 0z" fill="#8E2B2B"/><rect x="21" y="12" width="22" height="5" rx="2.5" fill="#F1DFC0"/><path d="M26 24h12" stroke="#B23A1E" stroke-width="2" stroke-linecap="round"/><rect x="29" y="30" width="7" height="7" rx="2" fill="#D9776A" opacity=".7"/></svg>'
  };
  const dishIcon = (d) => ICONS[d.id] || '';

  const SAVE_KEY = 'koshary.save.v1';
  const START_STOCK = {
    rice: { raw: 6, ready: 0 }, pasta: { raw: 6, ready: 0 }, lentils: { raw: 6, ready: 0 },
    chickpeas: { raw: 6, ready: 0 }, foul: { raw: 6, ready: 0 },
    molokhia: { raw: 0, ready: 4 }, onion: { raw: 0, ready: 8 }, tomato: { raw: 0, ready: 8 },
    bread: { raw: 0, ready: 6 }, milk: { raw: 0, ready: 6 }, semolina: { raw: 0, ready: 4 }
  };
  const DEFAULT_STATE = {
    coins: 0, day: 1, totalServed: 0, bestTip: 0,
    upgrades: { speed: 0, patience: 0, tables: 0, tip: 0 },
    sound: false, adsRemoved: false, stock: null
  };

  /* ---------------- مساعدات ---------------- */
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (n) => String(Math.round(n));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------------- الحالة ---------------- */
  let S = loadState();

  function freshStock() {
    const st = {};
    Object.keys(START_STOCK).forEach((k) => { st[k] = { raw: START_STOCK[k].raw, ready: START_STOCK[k].ready }; });
    return st;
  }

  function loadState() {
    let base = JSON.parse(JSON.stringify(DEFAULT_STATE));
    base.stock = freshStock();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return base;
      const p = JSON.parse(raw);
      const st = Object.assign(base, p, {
        upgrades: Object.assign({}, DEFAULT_STATE.upgrades, p.upgrades || {})
      });
      st.stock = freshStock();
      if (p.stock) Object.keys(p.stock).forEach((k) => {
        if (!st.stock[k]) st.stock[k] = { raw: 0, ready: 0 };
        st.stock[k].raw = Number(p.stock[k].raw) || 0;
        st.stock[k].ready = Number(p.stock[k].ready) || 0;
      });
      return st;
    } catch (e) { return base; }
  }

  let saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 200);
  }
  function saveNow() { Storage.save(S); }

  /* نقطة واحدة للحفظ والتحميل.
     دلوقتي: التخزين المحلي على الجهاز (وضع الضيف).
     لما السيرفر يتوصل (Firebase مثلًا): يتظبط SYNC.enabled + الدالتين، وباقي اللعبة مش بتتغير. */
  const SYNC = {
    enabled: false,
    provider: null,
    push(state) { /* TODO: ارفع التقدم للسيرفر */ },
    pull() { return null; /* TODO: نزّل التقدم من السيرفر */ },
    signIn(provider) { return Promise.reject(new Error('sync_not_connected')); }
  };

  const Storage = {
    save(state) {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
      if (SYNC.enabled) SYNC.push(state);
    },
    load() {
      if (SYNC.enabled) {
        const remote = SYNC.pull();
        if (remote) return remote;
      }
      try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; }
    }
  };

  /* ---------------- الصوت (مقفول افتراضيًا) ---------------- */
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
    tone(freq, dur, type, vol, delay) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol || 0.07, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    },
    tap() { this.tone(520, 0.06, 'triangle', 0.05); },
    step() { this.tone(700, 0.09, 'sine', 0.07); },
    coin() { this.tone(880, 0.09, 'sine', 0.07); this.tone(1180, 0.12, 'sine', 0.06, 0.07); },
    bad() { this.tone(190, 0.18, 'sawtooth', 0.05); },
    win() { this.tone(660, 0.1, 'sine', 0.07); this.tone(880, 0.1, 'sine', 0.07, 0.1); this.tone(1100, 0.16, 'sine', 0.06, 0.2); }
  };
  function buzz(ms) { if (S.sound && navigator.vibrate) { try { navigator.vibrate(ms || 10); } catch (e) {} } }

  /* ---------------- وقت التشغيل ---------------- */
  const G = {
    tables: [], customers: [], running: false, paused: false,
    spawnTimer: 0, active: null, hearts: 3,
    servedToday: 0, coinsToday: 0, bestTipToday: 0, doubled: false,
    marker: 0, dir: 1, adBusy: false
  };
  const prep = { dish: null, cust: null, step: 0, tapsDone: 0, stepType: null, toppings: new Set(), quick: null };
  const B = { pots: [], screen: false };

  /* ---------------- عناصر ---------------- */
  const el = {
    screens: {
      start: $('#screen-start'), boil: $('#screen-boil'), game: $('#screen-game'),
      market: $('#screen-market'), staff: $('#screen-staff'), account: $('#screen-account'), upgrades: $('#screen-upgrades'),
      shop: $('#screen-shop'), settings: $('#screen-settings')
    },
    startCoins: $('#start-coins'), startDay: $('#start-day'), startServed: $('#start-served'),
    boilDay: $('#boil-day'), boilCoins: $('#boil-coins'), pots: $('#pots'), potCount: $('#pot-count'), btnDayStart: $('#btn-day-start'),
    hudCoins: $('#hud-coins'), hudHearts: $('#hud-hearts'), hudHeartsWrap: $('#hud-hearts-wrap'),
    hudDay: $('#hud-day'), hudProgress: $('#hud-progress'), hudGoal: $('#hud-goal'),
    floorGrid: $('#floor-grid'), floorHint: $('#floor-hint'), tray: $('#tray'), menuWall: $('#menu-wall'), trayDot: $('#tray-dot'),
    sheet: $('#prep'), prepFace: $('#prep-face'), prepDish: $('#prep-dish'), prepStepLabel: $('#prep-step-label'),
    prepOrder: $('#prep-order'), prepMood: $('#prep-mood'), prepPatience: $('#prep-patience'),
    prepSteps: $('#prep-steps'), prepToppings: $('#prep-toppings'),
    prepAction: $('#prep-action'), prepIcon: $('#prep-icon'), prepTrack: $('#prep-track'),
    prepFill: $('#prep-fill'), prepZone: $('#prep-zone'), prepMarker: $('#prep-marker'), prepHint: $('#prep-hint'),
    prepClose: $('#prep-close'),
    marketCoins: $('#market-coins'), marketList: $('#market-list'),
    upCoins: $('#up-coins'), upgradeList: $('#upgrade-list'), dishList: $('#dish-list'),
    shopCoins: $('#shop-coins'), shopList: $('#shop-list'),
    switchSound: $('#switch-sound'),
    ovlAd: $('#ovl-ad'), adTitle: $('#ad-title'), adText: $('#ad-text'), adTimer: $('#ad-timer'),
    adClaim: $('#ad-claim'), adCancel: $('#ad-cancel'), adArt: $('#ad-art'),
    ovlDay: $('#ovl-day'), dayNum: $('#day-num'), dayServed: $('#day-served'), dayCoins: $('#day-coins'),
    dayBest: $('#day-best'), btnDouble: $('#btn-double'), btnNextDay: $('#btn-next-day'),
    ovlFail: $('#ovl-fail'), btnHeart: $('#btn-heart'), btnRestartDay: $('#btn-restart-day'),
    ovlDialog: $('#ovl-dialog'), dlgTitle: $('#dlg-title'), dlgText: $('#dlg-text'), dlgOk: $('#dlg-ok'), dlgCancel: $('#dlg-cancel'),
    toast: $('#toast'), btnSound: $('#btn-sound')
  };

  /* ---------------- التنقل ---------------- */
  let currentScreen = 'start';

  function showScreen(name) {
    Object.keys(el.screens).forEach((k) => el.screens[k].classList.toggle('is-active', k === name));
    currentScreen = name;
    if (name !== 'game') closeSheet();
    G.paused = name !== 'game';
    if (name === 'upgrades') renderUpgrades();
    if (name === 'shop') renderShop();
    if (name === 'market') renderMarket();
    if (name === 'staff') renderStaff();
    if (name === 'account') renderAccount();
    if (name === 'settings') renderSettings();
    if (name === 'start') renderStart();
    if (name === 'boil') renderBoil();
    updateHud();
  }

  function renderStart() {
    el.startCoins.textContent = fmt(S.coins);
    el.startDay.textContent = S.day;
    el.startServed.textContent = S.totalServed;
  }

  /* ---------------- توست + ديالوج ---------------- */
  let toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('is-on'), 1900);
  }

  let dialogResolve = null;
  function confirmDialog(title, text) {
    el.dlgTitle.textContent = title;
    el.dlgText.textContent = text;
    el.ovlDialog.classList.add('is-open');
    return new Promise((res) => { dialogResolve = res; });
  }
  function closeDialog(v) {
    el.ovlDialog.classList.remove('is-open');
    if (dialogResolve) { dialogResolve(v); dialogResolve = null; }
  }

  /* ---------------- الإعلانات (بلاسهولدر) ---------------- */
  const Ads = {
    showRewarded(opts, onReward) {
      if (G.adBusy) return;
      G.adBusy = true;
      el.adArt.textContent = opts.art || '📺';
      el.adTitle.textContent = opts.title || 'مكان إعلان مكافأة';
      el.adText.textContent = opts.text || 'هنا هيظهر إعلان AdMob المكافئ. لسه بلاسهولدر في النسخة الأولى.';
      el.adClaim.textContent = opts.claim || 'استلم المكافأة';
      el.adClaim.disabled = true;
      el.adCancel.style.display = '';
      el.adTimer.textContent = '3';
      el.adTimer.classList.remove('is-ready');
      el.ovlAd.classList.add('is-open');
      let left = 3;
      clearInterval(this._t);
      this._t = setInterval(() => {
        left -= 1;
        if (left > 0) { el.adTimer.textContent = String(left); return; }
        clearInterval(this._t);
        el.adTimer.textContent = 'الإعلان خلص ✅';
        el.adTimer.classList.add('is-ready');
        el.adClaim.disabled = false;
      }, 1000);
      this._done = () => {
        clearInterval(this._t);
        el.ovlAd.classList.remove('is-open');
        G.adBusy = false;
        Sound.win();
        onReward();
      };
      this._cancel = () => {
        clearInterval(this._t);
        el.ovlAd.classList.remove('is-open');
        G.adBusy = false;
        toast('الإعلان اتلغى');
      };
      el.adClaim.onclick = () => { const f = this._done; this._done = this._cancel = null; f && f(); };
      el.adCancel.onclick = () => { const f = this._cancel; this._done = this._cancel = null; f && f(); };
    },
    showInterstitial(onDone) {
      if (S.adsRemoved || G.adBusy) { onDone(); return; }
      G.adBusy = true;
      el.adArt.textContent = '🎬';
      el.adTitle.textContent = 'إعلان بين المراحل';
      el.adText.textContent = 'هنا هيظهر إعلان AdMob البيني. لسه بلاسهولدر في النسخة الأولى.';
      el.adClaim.textContent = 'كمّل';
      el.adClaim.disabled = true;
      el.adCancel.style.display = 'none';
      el.adTimer.textContent = '3';
      el.adTimer.classList.remove('is-ready');
      el.ovlAd.classList.add('is-open');
      let left = 3;
      clearInterval(this._t);
      this._t = setInterval(() => {
        left -= 1;
        if (left > 0) { el.adTimer.textContent = String(left); return; }
        clearInterval(this._t);
        el.adTimer.textContent = 'تقدر تكمل';
        el.adTimer.classList.add('is-ready');
        el.adClaim.disabled = false;
      }, 1000);
      el.adClaim.onclick = () => {
        clearInterval(this._t);
        el.ovlAd.classList.remove('is-open');
        G.adBusy = false;
        onDone();
      };
    }
  };

  /* ---------------- الاقتصاد والمخزن ---------------- */
  function tableCount() { return 2 + (S.upgrades.tables || 0); }
  function goalFor(day) { return 4 + Math.floor((day - 1) * 1.5); }
  function patienceFor() { return (18 - Math.min(6, (S.day - 1) * 0.6)) * (1 + 0.22 * (S.upgrades.patience || 0)); }
  function spawnGap() { return Math.max(2.7, 7.0 - (S.day - 1) * 0.45); }
  function tapsFor(dish) { return Math.max(2, dish.taps - (S.upgrades.speed || 0)); }
  function cookSpeedFor(dish) { return dish.cookSpeed * (1 - 0.09 * (S.upgrades.speed || 0)); }
  function zoneFor(dish) { return Math.min(0.5, dish.zone * (1 + 0.08 * (S.upgrades.speed || 0))); }
  function unlockedDishes() { return DISHES.filter((d) => d.day <= S.day); }
  function availableToppings() { return TOPPINGS.filter((t) => t.fromDay <= S.day); }

  function stockOf(id) {
    if (!S.stock[id]) S.stock[id] = { raw: 0, ready: 0 };
    return S.stock[id];
  }
  function canServe(dish) {
    return Object.keys(dish.recipe).every((k) => stockOf(k).ready >= dish.recipe[k]);
  }
  function missingOf(dish) {
    return Object.keys(dish.recipe).filter((k) => stockOf(k).ready < dish.recipe[k]).map((k) => ING[k].name);
  }
  function consume(dish) {
    Object.keys(dish.recipe).forEach((k) => { stockOf(k).ready = Math.max(0, stockOf(k).ready - dish.recipe[k]); });
  }
  function lowStockIds() {
    return INGREDIENTS.filter((i) => (i.boil ? stockOf(i.id).ready < 2 : stockOf(i.id).ready < 2)).map((i) => i.id);
  }
  function buyPack(id) {
    const ing = ING[id];
    if (S.coins < ing.price) { toast('محتاج ' + (ing.price - S.coins) + ' جنيه كمان'); Sound.bad(); return; }
    S.coins -= ing.price;
    const st = stockOf(id);
    if (ing.boil) st.raw += ing.pack; else st.ready += ing.pack;
    save();
    Sound.coin();
    toast('+' + ing.pack + ' ' + ing.name + ' في المخزن');
    renderMarket();
    updateHud();
  }

  /* ---------------- شاشة التحضير (السلق) ---------------- */
  const POT_ING = ['rice', 'pasta', 'lentils', 'chickpeas'];
  function potCount() { return S.day <= 2 ? 2 : S.day <= 4 ? 3 : 4; }

  function initPots() {
    B.pots = POT_ING.slice(0, potCount()).map((id) => ({ id, status: 'idle', pos: 0, dir: 1, sweeps: 0 }));
  }

  function renderBoil() {
    el.boilDay.textContent = S.day;
    el.boilCoins.textContent = fmt(S.coins);
    el.potCount.textContent = potCount();
    if (B.pots.length !== potCount()) initPots();
    el.pots.innerHTML = '';
    B.pots.forEach((p, i) => {
      const ing = ING[p.id];
      const st = stockOf(p.id);
      const node = document.createElement('div');
      node.className = 'pot' + (p.status === 'boiling' ? ' is-boiling' : '') +
        (p.status === 'done' ? ' is-done' : '') + (p.status === 'burnt' ? ' is-burnt' : '');
      const stateTxt = p.status === 'boiling' ? 'بيغلي… وقّفه في النص الأخضر'
        : p.status === 'done' ? '✅ جاهز — ' + st.ready + ' في المخزن'
        : p.status === 'burnt' ? '🔥 اتحرق — خسرت شوية'
        : 'جاهز ' + st.ready + ' · خام ' + st.raw;
      node.innerHTML =
        '<div class="pot__top">' +
          '<div class="pot__icon">🍲</div>' +
          '<div class="pot__body"><b>' + ing.name + '</b><small>' + stateTxt + '</small></div>' +
          '<button class="pot__btn">' + (p.status === 'boiling' ? 'وقّف' : 'اسلق') + '</button>' +
        '</div>' +
        '<div class="pot__track"><div class="pot__zone"></div><div class="pot__marker"></div></div>';
      const zone = node.querySelector('.pot__zone');
      zone.style.width = '26%';
      zone.style.left = '37%';
      const marker = node.querySelector('.pot__marker');
      marker.style.left = (p.pos * 100) + '%';
      const btn = node.querySelector('.pot__btn');
      btn.disabled = p.status !== 'boiling' && st.raw < 1;
      btn.addEventListener('click', () => potTap(i));
      p.node = node;
      p.marker = marker;
      p.btn = btn;
      el.pots.appendChild(node);
    });
  }

  function potTap(i) {
    const p = B.pots[i];
    if (!p) return;
    if (p.status === 'boiling') {
      const dist = Math.abs(p.pos - 0.5);
      if (dist <= 0.13) {
        const st = stockOf(p.id);
        const n = Math.min(3, st.raw);
        st.raw -= n;
        st.ready += n;
        p.status = 'done';
        save();
        Sound.win();
        toast('+' + n + ' ' + ING[p.id].name + ' جاهز 🍲');
      } else {
        burnPot(p);
      }
      renderBoil();
      return;
    }
    const st = stockOf(p.id);
    if (st.raw < 1) { toast('مفيش ' + ING[p.id].name + ' خام — اشتري من السوق'); Sound.bad(); return; }
    p.status = 'boiling';
    p.pos = 0;
    p.dir = 1;
    p.sweeps = 0;
    Sound.tap();
    renderBoil();
  }

  function burnPot(p) {
    const st = stockOf(p.id);
    const lost = Math.min(2, st.raw);
    st.raw -= lost;
    p.status = 'burnt';
    save();
    Sound.bad();
    toast('اتحرقت! خسرت ' + lost + ' ' + ING[p.id].name + ' 🔥');
  }

  function updateBoil(dt) {
    B.pots.forEach((p) => {
      if (p.status !== 'boiling') return;
      p.pos += p.dir * 0.45 * dt;
      if (p.pos >= 1) { p.pos = 1; p.dir = -1; p.sweeps++; }
      if (p.pos <= 0) { p.pos = 0; p.dir = 1; p.sweeps++; }
      if (p.marker) p.marker.style.left = (p.pos * 100).toFixed(1) + '%';
      if (p.sweeps >= 4) { burnPot(p); renderBoil(); }
    });
  }

  /* ---------------- الأرضية ---------------- */
  function buildTables() {
    const n = tableCount();
    el.floorGrid.innerHTML = '';
    el.floorGrid.classList.toggle('floor__grid--dense', n >= 5);
    G.tables = [];
    G.customers = [];
    for (let i = 0; i < n; i++) {
      const node = document.createElement('div');
      node.className = 'table table--empty';
      node.innerHTML = '<span class="empty__plate">🍽️</span><span>طاولة فاضية</span>';
      el.floorGrid.appendChild(node);
      G.tables.push({ el: node, customer: null });
    }
  }

  function renderMenuWall() {
    el.menuWall.innerHTML = '';
    DISHES.forEach((d) => {
      const open = d.day <= S.day;
      const chip = document.createElement('div');
      chip.className = 'dish-chip' + (open ? '' : ' dish-chip--locked');
      chip.innerHTML = '<em>' + (open ? dishIcon(d) : '🔒') + '</em>' + (open ? d.name : 'اليوم ' + d.day) +
        (open ? '<b>' + d.price + '</b>' : '');
      el.menuWall.appendChild(chip);
    });
  }

  function orderText(want) {
    if (!want.length) return 'من غير توابل';
    return want.map((id) => (TOPPINGS.find((t) => t.id === id) || {}).name).join(' + ');
  }

  function spawnCustomer() {
    const free = G.tables.filter((t) => !t.customer);
    if (!free.length) return;
    const table = pick(free);
    const dish = pick(unlockedDishes());
    const max = patienceFor();
    const avail = availableToppings().map((t) => t.id);
    let want = [];
    if (avail.length === 1) { if (Math.random() < 0.75) want = [avail[0]]; }
    else { want = avail.filter(() => Math.random() < 0.62); }
    const cust = {
      id: 'c' + Date.now() + Math.random().toString(16).slice(2, 6),
      table, dish, patience: max, max, want,
      face: pick(FACES), name: pick(NAMES), state: 'waiting'
    };
    table.customer = cust;
    G.customers.push(cust);

    const node = document.createElement('div');
    node.className = 'table table--busy';
    node.innerHTML =
      '<div class="table__bubble">' +
        '<div class="table__dish">' + dishIcon(dish) + '<span>' + dish.name + '</span></div>' +
        '<div class="table__order">' + orderText(want) + '</div>' +
      '</div>' +
      '<div class="table__face">' + cust.face + '</div>' +
      '<div class="table__name">' + cust.name + '</div>' +
      '<div class="table__pat"><i></i></div>';
    table.el.replaceWith(node);
    table.el = node;
    cust.node = node;
    node.addEventListener('click', () => openPrep(cust));
    el.floorHint.classList.remove('is-on');
  }

  function freeTable(cust) {
    if (cust.node && cust.node.parentNode) {
      const empty = document.createElement('div');
      empty.className = 'table table--empty';
      empty.innerHTML = '<span class="empty__plate">🍽️</span><span>طاولة فاضية</span>';
      cust.node.replaceWith(empty);
      cust.table.el = empty;
    }
    cust.table.customer = null;
    G.customers = G.customers.filter((c) => c !== cust);
    if (G.active === cust) { G.active = null; closeSheet(); }
  }

  /* ---------------- الحلقة ---------------- */
  let lastTs = 0;
  function tick(ts) {
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
    lastTs = ts;
    if (dt > 0) {
      if (currentScreen === 'boil') updateBoil(dt);
      if (G.running && !G.paused) update(dt);
      if (G.running && !G.paused && prep.stepType === 'cook') updateMarker(dt);
      if (G.running && !G.paused && prep.quick && prep.quick.active) updateQuick(dt);
    }
    requestAnimationFrame(tick);
  }

  function update(dt) {
    G.spawnTimer -= dt;
    if (G.spawnTimer <= 0) {
      if (G.customers.length < G.tables.length) spawnCustomer();
      G.spawnTimer = spawnGap();
    }
    for (const c of G.customers.slice()) {
      if (c.state === 'served' || c.state === 'angry') continue;
      c.patience -= dt;
      const frac = clamp(c.patience / c.max, 0, 1);
      const bar = c.node ? c.node.querySelector('.table__pat') : null;
      const fill = bar ? bar.querySelector('i') : null;
      if (fill) fill.style.width = (frac * 100).toFixed(1) + '%';
      if (bar) {
        bar.classList.toggle('is-warn', frac <= 0.5 && frac > 0.22);
        bar.classList.toggle('is-bad', frac <= 0.22);
      }
      if (c.patience <= 0) loseCustomer(c);
    }
    staffTick(dt);
    if (G.active && G.active.state === 'preparing') {
      const frac = clamp(G.active.patience / G.active.max, 0, 1);
      el.prepPatience.style.width = (frac * 100).toFixed(1) + '%';
      el.prepPatience.style.background = frac > 0.5 ? 'var(--mint)' : frac > 0.25 ? 'var(--brand-2)' : 'var(--danger)';
      const mood = frac > 0.66 ? 'مستني براحته' : frac > 0.33 ? 'مستعجل شوية' : 'زهق خلاص!';
      if (el.prepMood.textContent !== mood) el.prepMood.textContent = mood;
    }
  }

  function loseCustomer(c) {
    if (c.state === 'angry' || c.state === 'served') return;
    c.state = 'angry';
    c.patience = 0;
    if (c.node) {
      c.node.classList.add('table--angry');
      const f = document.createElement('div');
      f.className = 'table__float';
      f.style.color = '#C0392B';
      f.textContent = 'مشي زعلان 😠';
      c.node.appendChild(f);
    }
    Sound.bad();
    if (G.active === c) closeSheet();
    G.hearts = Math.max(0, G.hearts - 1);
    updateHud();
    setTimeout(() => {
      freeTable(c);
      if (G.hearts <= 0 && G.running) failDay();
    }, 800);
  }

  /* ---------------- التحضير ---------------- */
  function stepsFor(dish) {
    const s = [{ type: 'cut', icon: '🔪', label: 'تقطيع' }, { type: 'cook', icon: '🍳', label: 'طبخ' }];
    if (availableToppings().length) s.push({ type: 'toppings', icon: '🧂', label: 'توابل' });
    s.push({ type: 'serve', icon: '🍽️', label: 'تقديم' });
    return s;
  }

  function openPrep(cust) {
    if (!G.running || cust.state === 'angry' || cust.state === 'served') return;
    if (G.active && G.active !== cust) G.active.state = 'waiting';
    G.active = cust;
    cust.state = 'preparing';
    prep.dish = cust.dish;
    prep.cust = cust;
    prep.step = 0;
    prep.tapsDone = 0;
    prep.toppings = new Set();
    prep.quick = null;
    el.prepFace.textContent = cust.face;
    el.prepDish.innerHTML = dishIcon(cust.dish) + '<span>' + cust.dish.name + '</span>';
    el.prepOrder.textContent = 'الطلب: ' + orderText(cust.want);
    el.sheet.classList.add('is-open');
    el.tray.classList.add('is-hidden');
    renderStep();
    Sound.tap();
  }

  function closeSheet() {
    if (prep.cust && prep.cust.state === 'preparing') prep.cust.state = 'waiting';
    el.sheet.classList.remove('is-open');
    el.tray.classList.remove('is-hidden');
    el.prepToppings.classList.remove('is-on');
    G.active = null;
    prep.cust = null;
    prep.stepType = null;
    prep.quick = null;
  }

  function renderSteps(list) {
    el.prepSteps.innerHTML = '';
    list.forEach((s, i) => {
      const d = document.createElement('div');
      d.className = 'step' + (i === prep.step ? ' is-active' : '') + (i < prep.step ? ' is-done' : '');
      d.innerHTML = '<span>' + (i < prep.step ? '✓' : s.icon) + '</span>' + s.label;
      el.prepSteps.appendChild(d);
    });
  }

  function renderStep() {
    const list = stepsFor(prep.dish);
    const def = list[prep.step];
    if (!def) { finishOrder(prep.cust); return; }
    prep.stepType = def.type;
    el.prepStepLabel.textContent = 'خطوة ' + (prep.step + 1) + ' من ' + list.length + ' · ' + def.label;
    el.prepIcon.textContent = def.icon;
    el.prepTrack.classList.toggle('is-cook', def.type === 'cook');
    el.prepFill.style.width = '0%';
    el.prepZone.style.display = def.type === 'cook' ? 'block' : 'none';
    el.prepMarker.style.display = def.type === 'cook' ? 'block' : 'none';
    el.prepToppings.classList.toggle('is-on', def.type === 'toppings');
    renderSteps(list);

    if (def.type === 'toppings') {
      renderToppings();
      el.prepHint.textContent = 'اختار التوابل اللي في الطلب وبعدين قدّم';
      return;
    }
    if (def.type === 'cut') {
      el.prepHint.textContent = 'دوس ' + tapsFor(prep.dish) + ' مرات عشان تقطّع';
      return;
    }
    if (def.type === 'cook') {
      const z = zoneFor(prep.dish);
      el.prepZone.style.width = (z * 100) + '%';
      el.prepZone.style.left = ((0.5 - z / 2) * 100) + '%';
      el.prepMarker.style.left = '0%';
      G.marker = 0; G.dir = 1;
      el.prepHint.textContent = 'دوس لما المؤشر يبقى في النص الأخضر';
      return;
    }
    // serve
    const missing = missingOf(prep.dish);
    if (missing.length) {
      const boilable = Object.keys(prep.dish.recipe).filter((k) => stockOf(k).ready < prep.dish.recipe[k] && ING[k].boil);
      if (boilable.length && stockOf(boilable[0]).raw > 0) {
        prep.quick = { id: boilable[0], t: 0, dur: 4, active: false };
        el.prepHint.textContent = 'مفيش ' + ING[boilable[0]].name + ' جاهز — دوس عشان تسلقه على السريع (٤ ثواني)';
        el.prepIcon.textContent = '🍲';
      } else {
        prep.quick = { id: null, active: false, blocked: true };
        el.prepHint.textContent = 'ناقص: ' + missing.join(' و ') + ' — اشتري من السوق';
        el.prepIcon.textContent = '🧺';
      }
      return;
    }
    prep.quick = null;
    el.prepHint.textContent = 'دوس وقدّم الطبق للزبون';
  }

  function renderToppings() {
    el.prepToppings.innerHTML = '';
    availableToppings().forEach((t) => {
      const b = document.createElement('button');
      b.className = 'topping' + (prep.toppings.has(t.id) ? ' is-on' : '');
      b.innerHTML = '<i style="background:' + t.color + '"></i>' + t.name;
      b.addEventListener('click', () => {
        if (prep.toppings.has(t.id)) prep.toppings.delete(t.id); else prep.toppings.add(t.id);
        Sound.tap();
        renderToppings();
      });
      el.prepToppings.appendChild(b);
    });
  }

  function updateMarker(dt) {
    if (prep.stepType !== 'cook') return;
    G.marker += G.dir * cookSpeedFor(prep.dish) * dt;
    if (G.marker >= 1) { G.marker = 1; G.dir = -1; }
    if (G.marker <= 0) { G.marker = 0; G.dir = 1; }
    el.prepMarker.style.left = (G.marker * 100).toFixed(1) + '%';
  }

  function updateQuick(dt) {
    const q = prep.quick;
    if (!q || !q.active) return;
    q.t += dt;
    el.prepFill.style.width = Math.min(100, (q.t / q.dur) * 100) + '%';
    if (q.t >= q.dur) {
      const st = stockOf(q.id);
      if (st.raw > 0) { st.raw -= 1; st.ready += 1; save(); Sound.win(); toast('+1 ' + ING[q.id].name + ' جاهز'); }
      prep.quick = null;
      renderStep();
    }
  }

  function onAction() {
    if (!G.running || !prep.cust) return;
    const list = stepsFor(prep.dish);
    const def = list[prep.step];
    if (!def) return;

    if (def.type === 'cut') {
      const need = tapsFor(prep.dish);
      prep.tapsDone += 1;
      el.prepFill.style.width = Math.min(100, (prep.tapsDone / need) * 100) + '%';
      Sound.tap();
      buzz(6);
      if (prep.tapsDone >= need) nextStep(list);
      return;
    }
    if (def.type === 'cook') {
      const z = zoneFor(prep.dish);
      const dist = Math.abs(G.marker - 0.5);
      if (dist <= z / 2) {
        Sound.step();
        buzz(10);
        if (dist <= z * 0.18) toast('طبخ مثالي 👌');
        nextStep(list);
      } else {
        Sound.bad();
        buzz(25);
        prep.cust.patience = Math.max(0.1, prep.cust.patience - 1.2);
        el.prepTrack.animate(
          [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }],
          { duration: 220 }
        );
        el.prepHint.textContent = 'فات الوقت! جرّب تاني بسرعة';
      }
      return;
    }
    if (def.type === 'toppings') { nextStep(list); return; }

    // serve
    if (prep.quick) {
      if (prep.quick.blocked) { showScreen('market'); return; }
      if (!prep.quick.active) { prep.quick.active = true; Sound.tap(); el.prepHint.textContent = 'بيتسلق على السريع… استنى شوية'; }
      return;
    }
    finishOrder(prep.cust);
  }

  function nextStep(list) {
    prep.step += 1;
    prep.tapsDone = 0;
    if (prep.step >= list.length) { finishOrder(prep.cust); return; }
    renderStep();
  }

  function finishOrder(cust) {
    if (!cust || cust.state === 'served' || cust.state === 'angry') return;
    if (!canServe(cust.dish)) { renderStep(); return; }
    cust.state = 'served';
    const frac = clamp(cust.patience / cust.max, 0, 1);
    const price = cust.dish.price;
    const tipMult = 1 + 0.25 * (S.upgrades.tip || 0);

    let errors = 0;
    TOPPINGS.forEach((t) => {
      const wanted = cust.want.indexOf(t.id) !== -1;
      const got = prep.toppings.has(t.id);
      if (wanted !== got) errors += 1;
    });
    const accuracy = Math.max(0.35, 1 - 0.4 * errors);
    const tip = Math.round(price * 0.55 * frac * tipMult * accuracy);
    const total = Math.round((price + tip) * (1 + cashBonus()));

    consume(cust.dish);
    S.coins += total;
    S.totalServed += 1;
    S.bestTip = Math.max(S.bestTip, tip);
    G.coinsToday += total;
    G.bestTipToday = Math.max(G.bestTipToday, tip);
    G.servedToday += 1;
    save();

    Sound.coin();
    buzz(14);
    if (errors === 0) toast('الطلب مظبوط زي ما طلب ✓');
    else {
      const missing = TOPPINGS.filter((t) => cust.want.indexOf(t.id) !== -1 && !prep.toppings.has(t.id)).map((t) => t.name);
      const extra = TOPPINGS.filter((t) => cust.want.indexOf(t.id) === -1 && prep.toppings.has(t.id)).map((t) => t.name);
      toast((missing.length ? 'ناقص: ' + missing.join(' و ') + ' · ' : '') + (extra.length ? 'زيادة: ' + extra.join(' و ') : '') + ' → بقشيش أقل');
    }

    if (cust.node) {
      const f = document.createElement('div');
      f.className = 'table__float';
      f.textContent = '+' + fmt(total);
      cust.node.appendChild(f);
      cust.node.classList.add('table--served');
    }
    closeSheet();
    updateHud();
    setTimeout(() => freeTable(cust), 550);
    if (G.servedToday >= goalFor(S.day)) setTimeout(endDay, 700);
  }

  /* ---------------- الفريق ---------------- */
  const STAFF = [
    { id: 'prep',  name: 'مساعد تحضير', icon: '🧑🏽‍🍳', salary: 18, hire: 120, upCost: [180, 320],
      desc: 'بيسلق مكوّن من نفسه كل شوية', eff: (lvl) => 'كل ' + (14 - 3 * lvl) + ' ثانية يسلق مكوّن' },
    { id: 'serve', name: 'مساعد خدمة', icon: '🧑🏽‍🍳', salary: 22, hire: 160, upCost: [200, 360],
      desc: 'بيهدّي الزبون المستعجل', eff: (lvl) => 'كل ' + (16 - 3 * lvl) + ' ثانية يزوّد صبر زبون' },
    { id: 'cash',  name: 'كاشير', icon: '🧾', salary: 15, hire: 140, upCost: [180, 340],
      desc: 'بيزوّد تحصيل كل طلب', eff: (lvl) => '+' + (6 + 4 * lvl) + '% على فلوس كل طلب' }
  ];
  const STAFF_BY_ID = {};
  STAFF.forEach((s) => { STAFF_BY_ID[s.id] = s; });
  const staffTimers = { prep: 0, serve: 0 };

  function staffLevel(id) { return (S.staff && S.staff[id] && S.staff[id].hired) ? (S.staff[id].lvl || 1) : 0; }
  function salaryTotal() {
    return STAFF.reduce((sum, s) => sum + (staffLevel(s.id) ? s.salary : 0), 0);
  }
  function cashBonus() { const l = staffLevel('cash'); return l ? (0.06 + 0.04 * l) : 0; }

  function hireStaff(id) {
    const s = STAFF_BY_ID[id];
    if (staffLevel(id)) return;
    if (S.coins < s.hire) { toast('محتاج ' + (s.hire - S.coins) + ' جنيه كمان'); Sound.bad(); return; }
    S.coins -= s.hire;
    S.staff[id] = { hired: true, lvl: 1 };
    save();
    Sound.win();
    toast(s.name + ' اتوظّف 🤝');
    renderStaff();
    updateHud();
  }
  function upgradeStaff(id) {
    const s = STAFF_BY_ID[id];
    const lvl = staffLevel(id);
    if (!lvl || lvl >= 3) return;
    const cost = s.upCost[lvl - 1];
    if (S.coins < cost) { toast('محتاج ' + (cost - S.coins) + ' جنيه كمان'); Sound.bad(); return; }
    S.coins -= cost;
    S.staff[id].lvl = lvl + 1;
    save();
    Sound.win();
    toast(s.name + ' اترقّى ⬆️');
    renderStaff();
    updateHud();
  }
  function fireStaff(id) {
    const s = STAFF_BY_ID[id];
    confirmDialog('تسريح ' + s.name, 'هيوصل من غير أجر، بس مش هيساعدك تاني. متأكد؟').then((ok) => {
      if (!ok) return;
      S.staff[id] = { hired: false, lvl: 0 };
      save();
      renderStaff();
      toast('اتسرّح');
    });
  }

  function staffTick(dt) {
    const p = staffLevel('prep');
    if (p) {
      staffTimers.prep -= dt;
      if (staffTimers.prep <= 0) {
        staffTimers.prep = 14 - 3 * p;
        const cands = INGREDIENTS.filter((i) => i.boil && stockOf(i.id).raw > 0 && stockOf(i.id).ready < 8);
        if (cands.length) {
          const ing = pick(cands);
          stockOf(ing.id).raw -= 1;
          stockOf(ing.id).ready += 1;
          save();
          flashStaff('prep');
        }
      }
    }
    const sv = staffLevel('serve');
    if (sv) {
      staffTimers.serve -= dt;
      if (staffTimers.serve <= 0) {
        staffTimers.serve = 16 - 3 * sv;
        const waiting = G.customers.filter((c) => c.state === 'waiting' || c.state === 'preparing');
        if (waiting.length) {
          const worst = waiting.reduce((a, b) => (a.patience / a.max < b.patience / b.max ? a : b));
          worst.patience = Math.min(worst.max, worst.patience + 3);
          flashStaff('serve');
        }
      }
    }
  }

  function flashStaff(id) {
    const node = document.querySelector('.staff-chip[data-id="' + id + '"]');
    if (!node) return;
    node.classList.add('is-working');
    setTimeout(() => node.classList.remove('is-working'), 700);
  }

  function renderStaffRow() {
    const row = $('#staff-row');
    if (!row) return;
    row.innerHTML = '';
    STAFF.forEach((s) => {
      if (!staffLevel(s.id)) return;
      const chip = document.createElement('div');
      chip.className = 'staff-chip';
      chip.dataset.id = s.id;
      chip.innerHTML = '<span class="staff-ava">' + s.icon + '</span><span class="staff-name">' + s.name + '</span>';
      row.appendChild(chip);
    });
  }

  function renderStaff() {
    const list = $('#staff-list');
    if (!list) return;
    $('#staff-coins').textContent = fmt(S.coins);
    $('#staff-salary').textContent = fmt(salaryTotal());
    list.innerHTML = '';
    STAFF.forEach((s) => {
      const lvl = staffLevel(s.id);
      const card = document.createElement('div');
      card.className = 'card-up card-staff';
      let dots = '';
      for (let i = 0; i < 3; i++) dots += '<i class="' + (i < lvl ? 'on' : '') + '"></i>';
      const action = lvl
        ? (lvl >= 3 ? '<button class="buy is-max">الأعلى</button>'
          : '<button class="buy" data-act="up" data-id="' + s.id + '">💰 ' + s.upCost[lvl - 1] + '</button>')
        : '<button class="buy" data-act="hire" data-id="' + s.id + '">وظّف · 💰 ' + s.hire + '</button>';
      card.innerHTML =
        '<div class="card-up__icon">' + s.icon + '</div>' +
        '<div class="card-up__body"><b>' + s.name + (lvl ? ' · مستوى ' + lvl : '') + '</b>' +
        '<small>' + (lvl ? s.eff(lvl) : s.desc) + '</small>' +
        '<div class="dots">' + dots + '</div>' +
        '<small class="staff-salary">أجر يومي: ' + s.salary + ' جنيه</small></div>' +
        action;
      list.appendChild(card);
      const btn = card.querySelector('button[data-act]');
      if (btn) {
        btn.disabled = S.coins < (btn.dataset.act === 'hire' ? s.hire : s.upCost[lvl - 1]);
        btn.addEventListener('click', () => { btn.dataset.act === 'hire' ? hireStaff(s.id) : upgradeStaff(s.id); });
      }
      if (lvl) {
        const fire = document.createElement('button');
        fire.className = 'link-btn link-btn--muted';
        fire.textContent = 'تسريح';
        fire.addEventListener('click', () => fireStaff(s.id));
        card.querySelector('.card-up__body').appendChild(fire);
      }
    });
    renderStaffRow();
  }

  /* ---------------- HUD ---------------- */
  function updateHud() {
    el.hudCoins.textContent = fmt(S.coins);
    el.hudHearts.textContent = G.hearts;
    el.hudHeartsWrap.classList.toggle('is-low', G.hearts <= 1);
    el.hudDay.textContent = S.day;
    const goal = goalFor(S.day);
    el.hudGoal.textContent = Math.min(G.servedToday, goal) + '/' + goal;
    el.hudProgress.style.width = Math.min(100, (G.servedToday / goal) * 100) + '%';
    el.upCoins.textContent = fmt(S.coins);
    el.shopCoins.textContent = fmt(S.coins);
    el.marketCoins.textContent = fmt(S.coins);
    el.btnSound.textContent = S.sound ? '🔊' : '🔇';
    if (el.trayDot) el.trayDot.hidden = lowStockIds().length === 0;
  }

  /* ---------------- اليوم ---------------- */
  function startDay(day) {
    S.day = day;
    save();
    G.servedToday = 0;
    G.coinsToday = 0;
    G.bestTipToday = 0;
    G.hearts = 3;
    G.doubled = false;
    G.running = true;
    G.paused = false;
    G.spawnTimer = 0.7;
    G.active = null;
    G.adBusy = false;
    staffTimers.prep = 6;
    staffTimers.serve = 8;
    closeSheet();
    buildTables();
    renderMenuWall();
    renderStaffRow();
    updateHud();
    closeAllOverlays();
    showScreen('game');
    el.floorHint.classList.add('is-on');
    setTimeout(() => el.floorHint.classList.remove('is-on'), 3200);
  }

  function endDay() {
    if (!G.running) return;
    G.running = false;
    closeSheet();
    const salary = salaryTotal();
    if (salary > 0) {
      const paid = Math.min(S.coins, salary);
      S.coins -= paid;
      G.salaryPaid = paid;
      save();
    } else G.salaryPaid = 0;
    el.dayNum.textContent = S.day;
    el.dayServed.textContent = G.servedToday;
    el.dayCoins.textContent = fmt(G.coinsToday);
    el.dayBest.textContent = fmt(G.bestTipToday);
    const salEl = $('#day-salary-row');
    if (salEl) {
      salEl.hidden = !salary;
      $('#day-salary').textContent = '−' + fmt(salary);
    }
    el.btnDouble.disabled = G.doubled;
    el.btnDouble.textContent = G.doubled ? '✅ اتاخد المضاعف' : '🎬 شاهد إعلان وخد مضاعف الأرباح';
    el.ovlDay.classList.add('is-open');
    updateHud();
    Sound.win();
  }

  function failDay() {
    G.running = false;
    closeSheet();
    el.ovlFail.classList.add('is-open');
  }

  function closeAllOverlays() {
    [el.ovlAd, el.ovlDay, el.ovlFail, el.ovlDialog].forEach((o) => o.classList.remove('is-open'));
  }

  /* ---------------- الشاشات ---------------- */
  function renderMarket() {
    el.marketCoins.textContent = fmt(S.coins);
    el.marketList.innerHTML = '';
    INGREDIENTS.forEach((ing) => {
      const st = stockOf(ing.id);
      const count = ing.boil ? st.ready : st.ready;
      const cls = count < 2 ? 'low' : count < 4 ? 'warn' : '';
      const card = document.createElement('div');
      card.className = 'ing';
      card.innerHTML =
        '<div class="ing__top"><span class="ing__name">' + ing.name + '</span>' +
        '<span class="ing__count ' + cls + '">' + count + '</span></div>' +
        '<span class="ing__sub">' + (ing.boil ? 'خام: ' + st.raw + ' · جاهز: ' + st.ready : 'جاهز في المخزن') + '</span>' +
        '<button class="ing__buy">' + ing.pack + ' بـ ' + ing.price + ' جنيه</button>';
      const btn = card.querySelector('.ing__buy');
      btn.disabled = S.coins < ing.price;
      btn.addEventListener('click', () => buyPack(ing.id));
      el.marketList.appendChild(card);
    });
  }

  function renderUpgrades() {
    el.upCoins.textContent = fmt(S.coins);
    el.upgradeList.innerHTML = '';
    UPGRADES.forEach((u) => {
      const lvl = S.upgrades[u.id] || 0;
      const maxed = lvl >= u.max;
      const price = maxed ? 0 : u.cost[lvl];
      const card = document.createElement('div');
      card.className = 'card-up';
      let dots = '';
      for (let i = 0; i < u.max; i++) dots += '<i class="' + (i < lvl ? 'on' : '') + '"></i>';
      card.innerHTML =
        '<div class="card-up__icon">' + u.icon + '</div>' +
        '<div class="card-up__body"><b>' + u.name + '</b><small>' + u.desc + '</small><div class="dots">' + dots + '</div></div>' +
        '<button class="buy' + (maxed ? ' is-max' : '') + '">' + (maxed ? 'الأعلى' : '💰 ' + price) + '</button>';
      const btn = card.querySelector('.buy');
      if (!maxed) {
        btn.disabled = S.coins < price;
        btn.addEventListener('click', () => buyUpgrade(u));
      }
      el.upgradeList.appendChild(card);
    });

    el.dishList.innerHTML = '';
    DISHES.forEach((d) => {
      const open = d.day <= S.day;
      const div = document.createElement('div');
      div.className = 'dish' + (open ? '' : ' dish--locked');
      div.innerHTML = '<span>' + (open ? dishIcon(d) : '🔒') + '</span><div><b>' + d.name + '</b><small>' +
        (open ? 'سعر ' + d.price + ' جنيه' : 'بعد اليوم ' + d.day) + '</small></div>';
      el.dishList.appendChild(div);
    });
  }

  function buyUpgrade(u) {
    const lvl = S.upgrades[u.id] || 0;
    if (lvl >= u.max) return;
    const price = u.cost[lvl];
    if (S.coins < price) { toast('محتاج ' + (price - S.coins) + ' جنيه كمان'); Sound.bad(); return; }
    S.coins -= price;
    S.upgrades[u.id] = lvl + 1;
    save();
    Sound.win();
    toast(u.name + ' اتطوّر ⬆️');
    renderUpgrades();
    updateHud();
    if (u.id === 'tables' && G.running) {
      const alive = G.customers.filter((c) => c.state === 'waiting' || c.state === 'preparing');
      buildTables();
      alive.forEach((c) => {
        const t = G.tables.find((x) => !x.customer);
        if (!t) return;
        c.table = t;
        t.customer = c;
        t.el.replaceWith(c.node);
        t.el = c.node;
        G.customers.push(c);
      });
    }
  }

  function renderShop() {
    el.shopCoins.textContent = fmt(S.coins);
    el.shopList.innerHTML = '';
    const items = [
      { id: 'noads', icon: '🚫', name: 'شيل الإعلانات', desc: S.adsRemoved ? 'مفعّل — مفيش إعلانات بين المراحل' : 'مفيش إعلانات بين المراحل للأبد', price: S.adsRemoved ? 'مفعّل' : '49 جنيه', disabled: S.adsRemoved },
      { id: 'double', icon: '🎬', name: 'مضاعف أرباح اليوم', desc: 'شاهد إعلان وخد مضاعف فلوس النهاردة', price: 'مجانًا', disabled: false }
    ];
    items.forEach((it) => {
      const card = document.createElement('div');
      card.className = 'card-up';
      card.innerHTML =
        '<div class="card-up__icon">' + it.icon + '</div>' +
        '<div class="card-up__body"><b>' + it.name + '</b><small>' + it.desc + '</small></div>' +
        '<button class="buy' + (it.disabled ? ' is-locked' : '') + '">' + it.price + '</button>';
      card.querySelector('.buy').addEventListener('click', () => onShopItem(it.id));
      el.shopList.appendChild(card);
    });
  }

  function onShopItem(id) {
    if (id === 'noads') {
      if (S.adsRemoved) { toast('الإعلانات متشالة بالفعل'); return; }
      confirmDialog('شيل الإعلانات', 'الشراء الداخلي لسه مش متوصل. لما يتربط بـGoogle Play Billing، الزرار ده هيفتح صفحة الدفع وده هيشيل الإعلانات بين المراحل.').then(() => {});
      return;
    }
    if (id === 'double') {
      if (!G.running) { toast('ابدأ يوم الأول وبعدين شغّل المضاعف'); return; }
      if (G.doubled) { toast('خدت مضاعف النهاردة خلاص'); return; }
      Ads.showRewarded({ art: '🎬', title: 'مضاعف الأرباح', text: 'إعلان مكافأة — هيضاعف فلوس اليوم الحالي.' }, () => {
        S.coins += G.coinsToday;
        G.doubled = true;
        save();
        updateHud();
        toast('اتضاعفت فلوس النهاردة 💰');
      });
    }
  }

  function renderAccount() {
    $('#account-coins').textContent = fmt(S.coins);
    $('#account-day').textContent = S.day;
    $('#account-served').textContent = S.totalServed;
  }

  function renderSettings() {
    el.switchSound.classList.toggle('is-on', !!S.sound);
  }

  /* ---------------- الأحداث ---------------- */
  function bind() {
    $('#btn-start').addEventListener('click', () => {
      Sound.ensure();
      initPots();
      showScreen('boil');
    });
    el.btnDayStart.addEventListener('click', () => startDay(S.day));

    document.querySelectorAll('[data-open]').forEach((b) => {
      b.addEventListener('click', () => showScreen(b.dataset.open));
    });
    document.querySelectorAll('[data-back]').forEach((b) => {
      b.addEventListener('click', () => {
        if (currentScreen === 'boil') showScreen('start');
        else showScreen(G.running ? 'game' : 'start');
      });
    });

    el.prepAction.addEventListener('pointerdown', (e) => { e.preventDefault(); onAction(); });
    el.prepClose.addEventListener('click', closeSheet);

    el.btnSound.addEventListener('click', () => {
      S.sound = !S.sound;
      save();
      updateHud();
      renderSettings();
      if (S.sound) Sound.tap();
      toast(S.sound ? 'الصوت مفتوح 🔊' : 'الصوت مقفول 🔇');
    });

    el.btnDouble.addEventListener('click', () => {
      if (G.doubled) return;
      Ads.showRewarded({ art: '🎬', title: 'مضاعف الأرباح', text: 'إعلان مكافأة — هيضاعف فلوس اليوم اللي خلص.' }, () => {
        S.coins += G.coinsToday;
        G.doubled = true;
        save();
        updateHud();
        el.dayCoins.textContent = fmt(G.coinsToday * 2);
        el.btnDouble.disabled = true;
        el.btnDouble.textContent = '✅ اتاخد المضاعف';
        toast('اتضاعفت فلوس النهاردة 💰');
      });
    });

    el.btnNextDay.addEventListener('click', () => {
      el.ovlDay.classList.remove('is-open');
      Ads.showInterstitial(() => {
        S.day += 1;
        save();
        initPots();
        showScreen('boil');
      });
    });

    el.btnHeart.addEventListener('click', () => {
      Ads.showRewarded({ art: '❤️', title: 'قلب زيادة', text: 'إعلان مكافأة — هيرجّعلك قلب وتكمل اليوم.' }, () => {
        G.hearts = Math.max(1, G.hearts + 1);
        el.ovlFail.classList.remove('is-open');
        G.running = true;
        updateHud();
        toast('خدت قلب ❤️ كمّل');
      });
    });

    el.btnRestartDay.addEventListener('click', () => {
      el.ovlFail.classList.remove('is-open');
      startDay(S.day);
    });

    $('#btn-google').addEventListener('click', () => {
      // مفيش تسجيل وهمي: الزرار بيوضّح الحالة الحقيقية بس
      confirmDialog('سجّل بجوجل', 'التسجيل لسه مش متوصل. تقدمك دلوقتي محفوظ على الجهاز، وأول ما التسجيل يتوصل هتقدر تربط الحساب وتلاقي تقدمك على أي تليفون.').then(() => {});
    });
    $('#btn-guest').addEventListener('click', () => showScreen(G.running ? 'game' : 'start'));

    el.dlgOk.addEventListener('click', () => closeDialog(true));
    el.dlgCancel.addEventListener('click', () => closeDialog(false));

    $('#set-sound').addEventListener('click', () => {
      S.sound = !S.sound;
      save();
      renderSettings();
      updateHud();
      if (S.sound) Sound.tap();
    });

    $('#set-reset').addEventListener('click', () => {
      confirmDialog('تصفير التقدم', 'هتخسر الفلوس والتطويرات والمخزن وترجع من اليوم الأول. متأكد؟').then((ok) => {
        if (!ok) return;
        const sound = S.sound;
        S = JSON.parse(JSON.stringify(DEFAULT_STATE));
        S.sound = sound;
        S.stock = freshStock();
        S.staff = { prep: { hired: false, lvl: 0 }, serve: { hired: false, lvl: 0 }, cash: { hired: false, lvl: 0 } };
        saveNow();
        G.running = false;
        initPots();
        updateHud();
        renderStart();
        showScreen('start');
        toast('التقدم اتصفّر');
      });
    });

    document.addEventListener('visibilitychange', () => {
      G.paused = document.hidden || currentScreen !== 'game';
      lastTs = 0;
      if (document.hidden) saveNow();
    });
    window.addEventListener('pagehide', saveNow);
  }

  /* ---------------- التشغيل ---------------- */
  function boot() {
    if (!S.staff) S.staff = { prep: { hired: false, lvl: 0 }, serve: { hired: false, lvl: 0 }, cash: { hired: false, lvl: 0 } };
    STAFF.forEach((s) => { if (!S.staff[s.id]) S.staff[s.id] = { hired: false, lvl: 0 }; });
    bind();
    initPots();
    updateHud();
    renderStart();
    renderSettings();
    renderStaffRow();
    buildTables();
    renderMenuWall();
    requestAnimationFrame(tick);

    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  boot();
})();
