/* ================= مطعمي — game logic ================= */
(function () {
  'use strict';

  /* ---------------- data ---------------- */
  const DISHES = [
    { id: 'fries',    name: 'بطاطس',  emoji: '🍟', price: 14, day: 1, taps: 3, cookSpeed: 0.70, zone: 0.34 },
    { id: 'burger',   name: 'برجر',   emoji: '🍔', price: 24, day: 1, taps: 4, cookSpeed: 0.85, zone: 0.30 },
    { id: 'shawarma', name: 'شاورما', emoji: '🌯', price: 34, day: 2, taps: 4, cookSpeed: 0.95, zone: 0.28 },
    { id: 'pizza',    name: 'بيتزا',  emoji: '🍕', price: 44, day: 3, taps: 5, cookSpeed: 1.05, zone: 0.26 },
    { id: 'koshary',  name: 'كشري',   emoji: '🍛', price: 56, day: 4, taps: 5, cookSpeed: 1.15, zone: 0.24 },
    { id: 'grill',    name: 'مشويات', emoji: '🍢', price: 72, day: 5, taps: 6, cookSpeed: 1.25, zone: 0.22 },
    { id: 'dessert',  name: 'حلويات', emoji: '🍰', price: 90, day: 6, taps: 6, cookSpeed: 1.35, zone: 0.20 }
  ];

  const UPGRADES = [
    { id: 'speed',    icon: '🔪', name: 'سرعة الإيد',    desc: 'تقطيع أقل ومؤشر طبخ أهدى', max: 4, cost: [120, 260, 480, 820] },
    { id: 'patience', icon: '😌', name: 'صبر الزباين',   desc: 'الزبون يستنى وقت أطول',    max: 4, cost: [140, 300, 540, 880] },
    { id: 'tables',   icon: '🪑', name: 'طاولات زيادة',  desc: 'زبون إضافي في نفس الوقت',  max: 3, cost: [220, 520, 980] },
    { id: 'tip',      icon: '💵', name: 'بقشيش أعلى',    desc: 'بقشيش أكتر على كل طلب',    max: 4, cost: [160, 340, 620, 960] }
  ];

  const FACES = ['🧑🏽', '👩🏻', '👨🏾', '🧕', '👩🏽‍🦱', '👨🏻‍🦰', '🧔🏽', '👩🏼', '👳🏽', '👦🏽', '👧🏾', '🧓🏽'];

  const SAVE_KEY = 'matami.save.v1';
  const DEFAULT_STATE = {
    coins: 0, day: 1, totalServed: 0, bestTip: 0,
    upgrades: { speed: 0, patience: 0, tables: 0, tip: 0 },
    sound: false, adsRemoved: false
  };

  /* ---------------- helpers ---------------- */
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (n) => String(Math.round(n));

  /* ---------------- state ---------------- */
  let S = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return Object.assign(structuredClone(DEFAULT_STATE), parsed, {
        upgrades: Object.assign({}, DEFAULT_STATE.upgrades, parsed.upgrades || {})
      });
    } catch (e) {
      return structuredClone(DEFAULT_STATE);
    }
  }

  let saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
    }, 250);
  }

  /* ---------------- sound (off by default) ---------------- */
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

  function buzz(ms) {
    if (!S.sound) return;
    if (navigator.vibrate) { try { navigator.vibrate(ms || 10); } catch (e) {} }
  }

  /* ---------------- runtime ---------------- */
  const G = {
    tables: [], customers: [], running: false, paused: false,
    spawnTimer: 0, active: null, hearts: 3,
    servedToday: 0, coinsToday: 0, bestTipToday: 0, doubled: false,
    stepIndex: 0, tapsDone: 0, marker: 0.5, dir: 1, cooking: false, adBusy: false
  };

  const prep = { dish: null, cust: null, step: 0, tapsDone: 0 };

  /* ---------------- dom ---------------- */
  const el = {
    screens: {
      start: $('#screen-start'), game: $('#screen-game'),
      upgrades: $('#screen-upgrades'), shop: $('#screen-shop'), settings: $('#screen-settings')
    },
    startCoins: $('#start-coins'), startDay: $('#start-day'), startServed: $('#start-served'),
    hudCoins: $('#hud-coins'), hudHearts: $('#hud-hearts'), hudHeartsWrap: $('#hud-hearts-wrap'),
    hudDay: $('#hud-day'), hudProgress: $('#hud-progress'), hudGoal: $('#hud-goal'),
    floorGrid: $('#floor-grid'), floorHint: $('#floor-hint'), tray: $('#tray'), menuWall: $('#menu-wall'),
    sheet: $('#prep'), prepFace: $('#prep-face'), prepDish: $('#prep-dish'), prepStepLabel: $('#prep-step-label'),
    prepMood: $('#prep-mood'), prepPatience: $('#prep-patience'), prepSteps: $('#prep-steps'),
    prepAction: $('#prep-action'), prepIcon: $('#prep-icon'), prepTrack: $('#prep-track'),
    prepFill: $('#prep-fill'), prepZone: $('#prep-zone'), prepMarker: $('#prep-marker'), prepHint: $('#prep-hint'),
    prepClose: $('#prep-close'),
    upCoins: $('#up-coins'), upgradeList: $('#upgrade-list'), dishList: $('#dish-list'),
    shopCoins: $('#shop-coins'), shopList: $('#shop-list'),
    switchSound: $('#switch-sound'),
    ovlAd: $('#ovl-ad'), adTitle: $('#ad-title'), adText: $('#ad-text'), adTimer: $('#ad-timer'),
    adClaim: $('#ad-claim'), adCancel: $('#ad-cancel'), adArt: $('#ad-art'),
    ovlDay: $('#ovl-day'), dayNum: $('#day-num'), dayServed: $('#day-served'), dayCoins: $('#day-coins'),
    dayBest: $('#day-best'), btnDouble: $('#btn-double'), btnNextDay: $('#btn-next-day'),
    ovlFail: $('#ovl-fail'), btnHeart: $('#btn-heart'), btnRestartDay: $('#btn-restart-day'),
    ovlDialog: $('#ovl-dialog'), dlgTitle: $('#dlg-title'), dlgText: $('#dlg-text'), dlgOk: $('#dlg-ok'), dlgCancel: $('#dlg-cancel'),
    toast: $('#toast'), coinsFly: $('#coins-fly'), btnSound: $('#btn-sound')
  };

  /* ---------------- navigation ---------------- */
  let currentScreen = 'start';

  function showScreen(name) {
    Object.keys(el.screens).forEach((k) => {
      el.screens[k].classList.toggle('is-active', k === name);
    });
    currentScreen = name;
    if (name !== 'game') { closeSheet(); }
    if (name === 'upgrades') renderUpgrades();
    if (name === 'shop') renderShop();
    if (name === 'settings') renderSettings();
    if (name === 'start') renderStart();
  }

  function renderStart() {
    el.startCoins.textContent = fmt(S.coins);
    el.startDay.textContent = S.day;
    el.startServed.textContent = S.totalServed;
  }

  /* ---------------- toast ---------------- */
  let toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('is-on'), 1900);
  }

  /* ---------------- dialog ---------------- */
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

  /* ---------------- ads (placeholders) ---------------- */
  const Ads = {
    // كل الإعلانات دلوقتي بلاسهولدر. لما يتحط AdMob بيتغيّر جسم الدالتين دول بس.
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
      if (S.adsRemoved) { onDone(); return; }
      if (G.adBusy) { onDone(); return; }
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

  /* ---------------- economy ---------------- */
  function tableCount() { return 2 + (S.upgrades.tables || 0); }
  function goalFor(day) { return 4 + Math.floor((day - 1) * 1.5); }
  function patienceFor() {
    const base = 18 - Math.min(6, (S.day - 1) * 0.6);
    return base * (1 + 0.22 * (S.upgrades.patience || 0));
  }
  function spawnGap() { return Math.max(2.7, 7.0 - (S.day - 1) * 0.45); }
  function tapsFor(dish) { return Math.max(2, dish.taps - (S.upgrades.speed || 0)); }
  function cookSpeedFor(dish) { return dish.cookSpeed * (1 - 0.09 * (S.upgrades.speed || 0)); }
  function zoneFor(dish) { return Math.min(0.5, dish.zone * (1 + 0.08 * (S.upgrades.speed || 0))); }
  function unlockedDishes() { return DISHES.filter((d) => d.day <= S.day); }

  /* ---------------- floor ---------------- */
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
      chip.innerHTML = '<em>' + (open ? d.emoji : '🔒') + '</em>' + (open ? d.name : 'اليوم ' + d.day) +
        (open ? '<b>' + d.price + '</b>' : '');
      el.menuWall.appendChild(chip);
    });
  }

  function spawnCustomer() {
    const free = G.tables.filter((t) => !t.customer);
    if (!free.length) return;
    const table = free[Math.floor(Math.random() * free.length)];
    const pool = unlockedDishes();
    const dish = pool[Math.floor(Math.random() * pool.length)];
    const max = patienceFor();
    const cust = {
      id: 'c' + Date.now() + Math.random().toString(16).slice(2, 6),
      table, dish, patience: max, max,
      face: FACES[Math.floor(Math.random() * FACES.length)],
      state: 'waiting'
    };
    table.customer = cust;
    G.customers.push(cust);

    const node = document.createElement('div');
    node.className = 'table table--busy';
    node.innerHTML =
      '<div class="table__bubble"><span class="dish">' + dish.emoji + '</span>' + dish.name + '</div>' +
      '<div class="table__face">' + cust.face + '</div>' +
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

  /* ---------------- loop ---------------- */
  let lastTs = 0;
  function tick(ts) {
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
    lastTs = ts;
    if (G.running && !G.paused && dt > 0) update(dt);
    if (G.running && !G.paused && prep.stepType === 'cook') updateMarker(dt);
    requestAnimationFrame(tick);
  }

  function update(dt) {
    // spawn
    G.spawnTimer -= dt;
    if (G.spawnTimer <= 0) {
      if (G.customers.length < G.tables.length) spawnCustomer();
      G.spawnTimer = spawnGap();
    }
    // patience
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
    // active customer bar in sheet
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
      f.style.color = '#D64545';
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

  /* ---------------- prep ---------------- */
  const STEP_DEFS = [
    { type: 'cut', icon: '🔪', label: 'تقطيع' },
    { type: 'cook', icon: '🍳', label: 'طبخ' },
    { type: 'serve', icon: '🍽️', label: 'تقديم' }
  ];

  function openPrep(cust) {
    if (!G.running || cust.state === 'angry' || cust.state === 'served') return;
    if (G.active && G.active !== cust) {
      G.active.state = 'waiting';
    }
    G.active = cust;
    cust.state = 'preparing';
    prep.dish = cust.dish;
    prep.cust = cust;
    prep.step = 0;
    prep.tapsDone = 0;

    el.prepFace.textContent = cust.face;
    el.prepDish.textContent = cust.dish.name + ' ' + cust.dish.emoji;
    el.sheet.classList.add('is-open');
    el.tray.classList.add('is-hidden');
    renderSteps();
    renderStep();
    Sound.tap();
  }

  function closeSheet() {
    if (prep.cust && prep.cust.state === 'preparing') prep.cust.state = 'waiting';
    el.sheet.classList.remove('is-open');
    el.tray.classList.remove('is-hidden');
    G.active = null;
    prep.cust = null;
    prep.stepType = null;
    G.cooking = false;
  }

  function renderSteps() {
    el.prepSteps.innerHTML = '';
    STEP_DEFS.forEach((s, i) => {
      const d = document.createElement('div');
      d.className = 'step' + (i === prep.step ? ' is-active' : '') + (i < prep.step ? ' is-done' : '');
      d.innerHTML = '<span>' + (i < prep.step ? '✓' : s.icon) + '</span>' + s.label;
      el.prepSteps.appendChild(d);
    });
  }

  function renderStep() {
    const def = STEP_DEFS[prep.step];
    prep.stepType = def.type;
    el.prepStepLabel.textContent = 'خطوة ' + (prep.step + 1) + ' من 3 · ' + def.label;
    el.prepIcon.textContent = def.icon;
    el.prepTrack.classList.toggle('is-cook', def.type === 'cook');
    el.prepFill.style.width = '0%';
    el.prepZone.style.display = def.type === 'cook' ? 'block' : 'none';
    el.prepMarker.style.display = def.type === 'cook' ? 'block' : 'none';
    renderSteps();

    if (def.type === 'cut') {
      const need = tapsFor(prep.dish);
      el.prepHint.textContent = 'دوس ' + need + ' مرات عشان تقطّع';
      el.prepFill.style.width = '0%';
    } else if (def.type === 'cook') {
      const z = zoneFor(prep.dish);
      el.prepZone.style.width = (z * 100) + '%';
      el.prepZone.style.left = ((0.5 - z / 2) * 100) + '%';
      el.prepMarker.style.left = '0%';
      G.marker = 0; G.dir = 1;
      el.prepHint.textContent = 'دوس لما المؤشر يبقى في النص الأخضر';
    } else {
      el.prepHint.textContent = 'دوس وقدّم الطبق للزبون';
    }
  }

  function updateMarker(dt) {
    if (prep.stepType !== 'cook') return;
    G.marker += G.dir * cookSpeedFor(prep.dish) * dt;
    if (G.marker >= 1) { G.marker = 1; G.dir = -1; }
    if (G.marker <= 0) { G.marker = 0; G.dir = 1; }
    el.prepMarker.style.left = (G.marker * 100).toFixed(1) + '%';
  }

  function onAction() {
    if (!G.running || !prep.cust) return;
    const def = STEP_DEFS[prep.step];

    if (def.type === 'cut') {
      const need = tapsFor(prep.dish);
      prep.tapsDone += 1;
      el.prepFill.style.width = Math.min(100, (prep.tapsDone / need) * 100) + '%';
      Sound.tap();
      buzz(6);
      if (prep.tapsDone >= need) { nextStep(); }
      return;
    }

    if (def.type === 'cook') {
      const z = zoneFor(prep.dish);
      const dist = Math.abs(G.marker - 0.5);
      if (dist <= z / 2) {
        const perfect = dist <= z * 0.18;
        el.prepTrack.classList.add('is-cook');
        Sound.step();
        buzz(10);
        if (perfect) toast('طبخ مثالي 👌');
        nextStep();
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

    // serve
    finishOrder(prep.cust);
  }

  function nextStep() {
    prep.step += 1;
    prep.tapsDone = 0;
    if (prep.step >= STEP_DEFS.length) { finishOrder(prep.cust); return; }
    renderStep();
  }

  function finishOrder(cust) {
    if (!cust || cust.state === 'served' || cust.state === 'angry') return;
    cust.state = 'served';
    const frac = clamp(cust.patience / cust.max, 0, 1);
    const price = cust.dish.price;
    const tipMult = 1 + 0.25 * (S.upgrades.tip || 0);
    const tip = Math.round(price * 0.55 * frac * tipMult);
    const total = price + tip;

    S.coins += total;
    S.totalServed += 1;
    S.bestTip = Math.max(S.bestTip, tip);
    G.coinsToday += total;
    G.bestTipToday = Math.max(G.bestTipToday, tip);
    G.servedToday += 1;
    save();

    Sound.coin();
    buzz(14);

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
    if (G.servedToday >= goalFor(S.day)) {
      setTimeout(endDay, 700);
    }
  }

  /* ---------------- hud ---------------- */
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
    const soundOn = S.sound;
    el.btnSound.textContent = soundOn ? '🔊' : '🔇';
    el.btnSound.setAttribute('aria-label', soundOn ? 'الصوت مفتوح' : 'الصوت مقفول');
  }

  /* ---------------- day flow ---------------- */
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
    closeSheet();
    buildTables();
    renderMenuWall();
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
    el.dayNum.textContent = S.day;
    el.dayServed.textContent = G.servedToday;
    el.dayCoins.textContent = fmt(G.coinsToday);
    el.dayBest.textContent = fmt(G.bestTipToday);
    el.btnDouble.disabled = G.doubled;
    el.btnDouble.textContent = G.doubled ? '✅ اتاخد المضاعف' : '🎬 شاهد إعلان وخد مضاعف الأرباح';
    el.ovlDay.classList.add('is-open');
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

  /* ---------------- panels ---------------- */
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
        btn.style.opacity = S.coins < price ? '0.6' : '1';
        btn.addEventListener('click', () => buyUpgrade(u));
      }
      el.upgradeList.appendChild(card);
    });

    el.dishList.innerHTML = '';
    DISHES.forEach((d) => {
      const open = d.day <= S.day;
      const div = document.createElement('div');
      div.className = 'dish' + (open ? '' : ' dish--locked');
      div.innerHTML = '<span>' + (open ? d.emoji : '🔒') + '</span><div><b>' + d.name + '</b><small>' +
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
      {
        id: 'noads', icon: '🚫', name: 'شيل الإعلانات',
        desc: S.adsRemoved ? 'مفعّل — مفيش إعلانات بين المراحل' : 'مفيش إعلانات بين المراحل للأبد',
        price: S.adsRemoved ? 'مفعّل' : '49 جنيه', disabled: S.adsRemoved
      },
      {
        id: 'double', icon: '🎬', name: 'مضاعف أرباح اليوم',
        desc: 'شاهد إعلان وخد مضاعف فلوس النهاردة',
        price: 'مجانًا', disabled: false
      }
    ];
    items.forEach((it) => {
      const card = document.createElement('div');
      card.className = 'card-up';
      card.innerHTML =
        '<div class="card-up__icon">' + it.icon + '</div>' +
        '<div class="card-up__body"><b>' + it.name + '</b><small>' + it.desc + '</small></div>' +
        '<button class="buy' + (it.disabled ? ' is-locked' : '') + '">' + it.price + '</button>';
      const btn = card.querySelector('.buy');
      btn.addEventListener('click', () => onShopItem(it.id));
      el.shopList.appendChild(card);
    });
  }

  function onShopItem(id) {
    if (id === 'noads') {
      if (S.adsRemoved) { toast('الإعلانات متشالة بالفعل'); return; }
      confirmDialog('شيل الإعلانات', 'الشراء الداخلي لسه مش متوصل. لما يتربط بـGoogle Play Billing، الزرار ده هيفتح صفحة الدفع وده هيشيل الإعلانات بين المراحل.')
        .then(() => {});
      return;
    }
    if (id === 'double') {
      if (!G.running) { toast('ابدأ يوم الأول وبعدين شغّل المضاعف'); return; }
      if (G.doubled) { toast('خدت مضاعف النهاردة خلاص'); return; }
      Ads.showRewarded(
        { art: '🎬', title: 'مضاعف الأرباح', text: 'إعلان مكافأة — هيضاعف فلوس اليوم الحالي.' },
        () => {
          S.coins += G.coinsToday;
          G.doubled = true;
          save();
          updateHud();
          toast('اتضاعفت فلوس النهاردة 💰');
        }
      );
    }
  }

  function renderSettings() {
    el.switchSound.classList.toggle('is-on', !!S.sound);
  }

  /* ---------------- events ---------------- */
  function bind() {
    $('#btn-start').addEventListener('click', () => {
      Sound.ensure();
      startDay(S.day);
    });

    document.querySelectorAll('[data-open]').forEach((b) => {
      b.addEventListener('click', () => showScreen(b.dataset.open));
    });
    document.querySelectorAll('[data-back]').forEach((b) => {
      b.addEventListener('click', () => showScreen(G.running ? 'game' : 'start'));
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
      Ads.showRewarded(
        { art: '🎬', title: 'مضاعف الأرباح', text: 'إعلان مكافأة — هيضاعف فلوس اليوم اللي خلص.' },
        () => {
          S.coins += G.coinsToday;
          G.doubled = true;
          save();
          updateHud();
          el.dayCoins.textContent = fmt(G.coinsToday * 2);
          el.btnDouble.disabled = true;
          el.btnDouble.textContent = '✅ اتاخد المضاعف';
          toast('اتضاعفت فلوس النهاردة 💰');
        }
      );
    });

    el.btnNextDay.addEventListener('click', () => {
      el.ovlDay.classList.remove('is-open');
      Ads.showInterstitial(() => startDay(S.day + 1));
    });

    el.btnHeart.addEventListener('click', () => {
      Ads.showRewarded(
        { art: '❤️', title: 'قلب زيادة', text: 'إعلان مكافأة — هيرجّعلك قلب وتكمل اليوم.' },
        () => {
          G.hearts = Math.max(1, G.hearts + 1);
          el.ovlFail.classList.remove('is-open');
          G.running = true;
          updateHud();
          toast('خدت قلب ❤️ كمّل');
        }
      );
    });

    el.btnRestartDay.addEventListener('click', () => {
      el.ovlFail.classList.remove('is-open');
      startDay(S.day);
    });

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
      confirmDialog('تصفير التقدم', 'هتخسر الفلوس والتطويرات وترجع من اليوم الأول. متأكد؟').then((ok) => {
        if (!ok) return;
        const sound = S.sound;
        S = structuredClone(DEFAULT_STATE);
        S.sound = sound;
        save();
        G.running = false;
        updateHud();
        renderStart();
        showScreen('start');
        toast('التقدم اتصفّر');
      });
    });

    document.addEventListener('visibilitychange', () => {
      G.paused = document.hidden;
      lastTs = 0;
    });

    window.addEventListener('beforeunload', () => {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
    });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    bind();
    updateHud();
    renderStart();
    renderSettings();
    renderMenuWall();
    el.btnSound.textContent = S.sound ? '🔊' : '🔇';
    buildTables();
    requestAnimationFrame(tick);

    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  boot();
})();
