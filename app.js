/* ================= كشري — ألغاز المطعم ================= */
(function () {
  'use strict';

  /* ---------------- البلاطات ---------------- */
  const TILES = [
    { id: 'rice', name: 'رز', color: '#F2E2BE', svg: '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="30" rx="16" ry="11" fill="#EFDCB4"/><path d="M14 26c2-6 6-9 10-9s8 3 10 9" fill="#F8EED8"/><path d="M20 24l3 5M26 22l3 6M32 25l2 4" stroke="#D8BF8E" stroke-width="2" stroke-linecap="round"/></svg>' },
    { id: 'lentils', name: 'عدس', color: '#B98A5E', svg: '<svg viewBox="0 0 48 48"><circle cx="19" cy="24" r="7" fill="#8B5E3C"/><circle cx="30" cy="21" r="6" fill="#A4713F"/><circle cx="27" cy="31" r="6" fill="#7A4E30"/><circle cx="18" cy="23" r="2" fill="#6B4527" opacity=".5"/></svg>' },
    { id: 'pasta', name: 'مكرونة', color: '#F0CE7A', svg: '<svg viewBox="0 0 48 48"><path d="M12 30c4-10 10-10 12 0s8 10 12 0" stroke="#D9A441" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M14 20c4-8 8-8 10 0s8 8 12 0" stroke="#E8BE63" stroke-width="4" fill="none" stroke-linecap="round"/></svg>' },
    { id: 'chickpeas', name: 'حمص', color: '#E3C68F', svg: '<svg viewBox="0 0 48 48"><circle cx="20" cy="24" r="8" fill="#D9B87A"/><circle cx="31" cy="27" r="7" fill="#C9A468"/><circle cx="28" cy="18" r="5" fill="#E3C68F"/><circle cx="19" cy="23" r="2" fill="#B08E56"/></svg>' },
    { id: 'onion', name: 'بصل', color: '#C9A6C8', svg: '<svg viewBox="0 0 48 48"><circle cx="24" cy="27" r="11" fill="#B98BB8"/><path d="M24 16c-3-4-1-7 0-8 1 1 3 4 0 8z" fill="#6E8B3D"/><path d="M19 22c-2 4-2 9 1 12M29 22c2 4 2 9-1 12" stroke="#A4729F" stroke-width="2" fill="none" stroke-linecap="round"/></svg>' },
    { id: 'tomato', name: 'طماطم', color: '#E0755F', svg: '<svg viewBox="0 0 48 48"><circle cx="24" cy="27" r="12" fill="#C0392B"/><circle cx="20" cy="23" r="3" fill="#D9634F" opacity=".6"/><path d="M24 15c-3-3-7-2-8 0 3 0 5 1 6 3 1-2 3-3 6-3-1-2-3-2-4 0z" fill="#4C7A3A"/></svg>' },
    { id: 'sauce', name: 'صلصة', color: '#C0392B', svg: '<svg viewBox="0 0 48 48"><path d="M12 26h24c0 8-5 13-12 13S12 34 12 26z" fill="#B23A1E"/><ellipse cx="24" cy="26" rx="12" ry="4" fill="#D9634F"/><path d="M20 20c1-3 3-5 4-8 2 3 4 5 4 8" fill="#E0755F" opacity=".85"/></svg>' }
  ];
  const TYPES = TILES.length;
  const SIZE = 7;

  const RENO = [
    { id: 'kitchen', name: 'المطبخ', price: 180, desc: 'حلل جديدة وشواية تظبط الطعم', layer: 'l-kitchen' },
    { id: 'hall', name: 'الصالة', price: 320, desc: 'طرابيزات وكراسي للزباين', layer: 'l-hall' },
    { id: 'front', name: 'الواجهة', price: 480, desc: 'لافتة ودهان يشدّ الناس', layer: 'l-front' }
  ];

  const STORY = {
    kitchen: [
      { who: 'الشيف', text: 'أهو الحلل الجديدة وصلت. بصراحة الطعم بقى حاجة تانية خالص.' },
      { who: 'أم محمد', text: 'حاسب على الفلوس يا واد، إحنا لسه بنبدأ!' },
      { who: 'عم صابر', text: 'أنا جاي كل يوم بس عشان الدقة. سيبتولي حتة؟' }
    ],
    hall: [
      { who: 'الشيف', text: 'الطرابيزات وصلت. بقى في مكان يقعد فيه الناس بدل ما ياكلوا واقفين.' },
      { who: 'أم محمد', text: 'وأنا اللي هعلّق الصور؟ لا طبعًا، ده شغلك.' },
      { who: 'عم صابر', text: 'الكرسي ده مش مريح. بس هقعد عليه عشان خاطرك.' }
    ],
    front: [
      { who: 'الشيف', text: 'اللافتة اتركبت. الناس بقت توقف وتصوّر قبل ما تدخل.' },
      { who: 'أم محمد', text: 'شكلنا بقى مطعم بجد. ربنا يكمّلها على خير.' },
      { who: 'عم صابر', text: 'أنا عارف المطعم ده من قبل ما يكون مطعم. مبروك يا ابني.' }
    ]
  };

  const SAVE_KEY = 'koshary.save.v2';
  const DEFAULT_STATE = {
    coins: 120, level: 1, stars: 0, sound: false,
    reno: { kitchen: false, hall: false, front: false }
  };

  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const fmt = (n) => String(Math.round(n));

  let S = load();
  function load() {
    const base = JSON.parse(JSON.stringify(DEFAULT_STATE));
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return base;
      const p = JSON.parse(raw);
      return Object.assign(base, p, { reno: Object.assign({}, base.reno, p.reno || {}) });
    } catch (e) { return base; }
  }
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
  }

  /* ---------------- صوت (مقفول افتراضيًا) ---------------- */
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
    pop() { this.tone(760, 0.09, 'sine', 0.06); },
    win() { this.tone(660, 0.1, 'sine', 0.07); this.tone(880, 0.1, 'sine', 0.07, 0.1); this.tone(1100, 0.16, 'sine', 0.06, 0.2); },
    bad() { this.tone(180, 0.16, 'sawtooth', 0.05); }
  };

  /* ---------------- الحالة ---------------- */
  let grid = [];
  let sel = null;
  let busy = false;
  let moves = 0, movesStart = 0;
  let goalType = 0, goalNeed = 0, goalGot = 0;
  let score = 0;
  let playing = false;

  const el = {
    screens: { start: $('#screen-start'), level: $('#screen-level'), reno: $('#screen-reno'), settings: $('#screen-settings') },
    startCoins: $('#start-coins'), startLevel: $('#start-level'), startStars: $('#start-stars'),
    hudMoves: $('#hud-moves'), hudCoins: $('#hud-coins'), btnSound: $('#btn-sound'),
    goalIcon: $('#goal-icon'), goalCount: $('#goal-count'), goalBar: $('#goal-bar'),
    board: $('#board'), hint: $('#board-hint'),
    renoCoins: $('#reno-coins'), renoList: $('#reno-list'), scene: $('#scene'),
    ovlWin: $('#ovl-win'), winStars: $('#win-stars'), winCoins: $('#win-coins'), winScore: $('#win-score'),
    ovlLose: $('#ovl-lose'), loseLeft: $('#lose-left'),
    ovlStory: $('#ovl-story'), storyWho: $('#story-who'), storyText: $('#story-text'), storyNext: $('#story-next'),
    ovlDialog: $('#ovl-dialog'), dlgTitle: $('#dlg-title'), dlgText: $('#dlg-text'), dlgOk: $('#dlg-ok'), dlgCancel: $('#dlg-cancel'),
    toast: $('#toast'), switchSound: $('#switch-sound')
  };

  /* ---------------- تنقل ---------------- */
  function showScreen(name) {
    Object.keys(el.screens).forEach((k) => el.screens[k].classList.toggle('is-active', k === name));
    if (name === 'start') renderStart();
    if (name === 'reno') renderReno();
    if (name === 'settings') renderSettings();
  }

  function renderStart() {
    el.startCoins.textContent = fmt(S.coins);
    el.startLevel.textContent = S.level;
    el.startStars.textContent = S.stars;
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

  /* ---------------- اللوح ---------------- */
  function randType() { return Math.floor(Math.random() * TYPES); }

  function initGrid() {
    grid = [];
    for (let r = 0; r < SIZE; r++) {
      grid.push([]);
      for (let c = 0; c < SIZE; c++) {
        let t = randType();
        let guard = 0;
        while (guard++ < 30 && (
          (c >= 2 && grid[r][c - 1] === t && grid[r][c - 2] === t) ||
          (r >= 2 && grid[r - 1][c] === t && grid[r - 2][c] === t)
        )) t = randType();
        grid[r].push(t);
      }
    }
    if (!hasMove()) initGrid();
  }

  function findMatches(g) {
    const set = new Set();
    for (let r = 0; r < SIZE; r++) {
      let run = 1;
      for (let c = 1; c <= SIZE; c++) {
        const same = c < SIZE && g[r][c] !== null && g[r][c] === g[r][c - 1];
        if (same) run++;
        else {
          if (run >= 3) for (let k = c - run; k < c; k++) set.add(r + ',' + k);
          run = 1;
        }
      }
    }
    for (let c = 0; c < SIZE; c++) {
      let run = 1;
      for (let r = 1; r <= SIZE; r++) {
        const same = r < SIZE && g[r][c] !== null && g[r][c] === g[r - 1][c];
        if (same) run++;
        else {
          if (run >= 3) for (let k = r - run; k < r; k++) set.add(k + ',' + c);
          run = 1;
        }
      }
    }
    return set;
  }

  function swapCells(a, b) {
    const t = grid[a.r][a.c];
    grid[a.r][a.c] = grid[b.r][b.c];
    grid[b.r][b.c] = t;
  }

  function hasMove() {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (c + 1 < SIZE) {
          swapCells({ r, c }, { r, c: c + 1 });
          const ok = findMatches(grid).size > 0;
          swapCells({ r, c }, { r, c: c + 1 });
          if (ok) return true;
        }
        if (r + 1 < SIZE) {
          swapCells({ r, c }, { r: r + 1, c });
          const ok = findMatches(grid).size > 0;
          swapCells({ r, c }, { r: r + 1, c });
          if (ok) return true;
        }
      }
    }
    return false;
  }

  function renderBoard() {
    const frag = document.createDocumentFragment();
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const t = grid[r][c];
        const d = document.createElement('div');
        d.className = 'tile' + (sel && sel.r === r && sel.c === c ? ' is-sel' : '') + (t === null ? ' is-empty' : '');
        d.dataset.r = r; d.dataset.c = c; d.dataset.t = t === null ? '' : t;
        if (t !== null && TILES[t]) d.innerHTML = TILES[t].svg;
        frag.appendChild(d);
      }
    }
    el.board.innerHTML = '';
    el.board.appendChild(frag);
  }

  function markPop(coords) {
    coords.forEach((k) => {
      const [r, c] = k.split(',').map(Number);
      const node = el.board.querySelector('.tile[data-r="' + r + '"][data-c="' + c + '"]');
      if (node) node.classList.add('is-pop');
    });
  }

  function collapse() {
    for (let c = 0; c < SIZE; c++) {
      const col = [];
      for (let r = SIZE - 1; r >= 0; r--) if (grid[r][c] !== null) col.push(grid[r][c]);
      for (let r = SIZE - 1; r >= 0; r--) {
        const idx = SIZE - 1 - r;
        grid[r][c] = idx < col.length ? col[idx] : randType();
      }
    }
  }

  async function resolveAll() {
    let combo = 0;
    while (true) {
      const m = findMatches(grid);
      if (!m.size) break;
      combo++;
      m.forEach((k) => {
        const [r, c] = k.split(',').map(Number);
        if (grid[r][c] === goalType) goalGot++;
      });
      score += m.size * 10 * combo;
      Sound.pop();
      markPop(m);
      updateHud();
      await sleep(190);
      m.forEach((k) => { const [r, c] = k.split(',').map(Number); grid[r][c] = null; });
      renderBoard();
      await sleep(90);
      collapse();
      renderBoard();
      await sleep(110);
    }
  }

  function updateHud() {
    el.hudMoves.textContent = moves;
    el.hudCoins.textContent = fmt(S.coins);
    el.goalCount.textContent = Math.min(goalGot, goalNeed) + '/' + goalNeed;
    el.goalBar.style.width = Math.min(100, (goalGot / goalNeed) * 100) + '%';
  }

  async function onTileClick(r, c) {
    if (busy || !playing) return;
    if (!sel) { sel = { r, c }; renderBoard(); Sound.tap(); return; }
    if (sel.r === r && sel.c === c) { sel = null; renderBoard(); return; }
    const dist = Math.abs(sel.r - r) + Math.abs(sel.c - c);
    if (dist !== 1) { sel = { r, c }; renderBoard(); Sound.tap(); return; }

    const a = sel, b = { r, c };
    sel = null;
    busy = true;
    swapCells(a, b);
    renderBoard();
    await sleep(110);
    if (!findMatches(grid).size) {
      swapCells(a, b);
      renderBoard();
      Sound.bad();
      el.board.classList.add('is-shake');
      setTimeout(() => el.board.classList.remove('is-shake'), 320);
      busy = false;
      return;
    }
    moves--;
    updateHud();
    await resolveAll();
    if (!hasMove()) { initGrid(); renderBoard(); toast('مفيش حركات — اللوح اتغيّر'); }
    busy = false;
    checkEnd();
  }

  function checkEnd() {
    if (goalGot >= goalNeed) { playing = false; winLevel(); return; }
    if (moves <= 0) { playing = false; loseLevel(); }
  }

  function startLevel() {
    const lvl = S.level;
    movesStart = Math.max(14, 22 - Math.floor(lvl / 2));
    moves = movesStart;
    goalNeed = 6 + lvl * 2;
    goalGot = 0;
    score = 0;
    goalType = Math.floor(Math.random() * TYPES);
    sel = null;
    busy = false;
    playing = true;
    initGrid();
    el.goalIcon.innerHTML = TILES[goalType].svg;
    el.goalIcon.setAttribute('title', TILES[goalType].name);
    updateHud();
    renderBoard();
    showScreen('level');
    el.hint.classList.add('is-on');
    setTimeout(() => el.hint.classList.remove('is-on'), 2800);
  }

  function winLevel() {
    const movesLeft = moves;
    const stars = movesLeft >= movesStart * 0.4 ? 3 : movesLeft >= movesStart * 0.15 ? 2 : 1;
    const reward = 40 + S.level * 10 + stars * 20 + Math.floor(score / 60);
    S.coins += reward;
    S.stars += stars;
    S.level += 1;
    save();
    el.winStars.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const sp = document.createElement('span');
      sp.textContent = '★';
      if (i < stars) sp.className = 'on';
      el.winStars.appendChild(sp);
    }
    el.winCoins.textContent = '+' + fmt(reward);
    el.winScore.textContent = fmt(score);
    el.ovlWin.classList.add('is-open');
    Sound.win();
  }

  function loseLevel() {
    el.loseLeft.textContent = Math.max(0, goalNeed - goalGot);
    el.ovlLose.classList.add('is-open');
    Sound.bad();
  }

  /* ---------------- الترميم ---------------- */
  function renoUnlocked(id) {
    const i = RENO.findIndex((r) => r.id === id);
    if (i <= 0) return true;
    return !!S.reno[RENO[i - 1].id];
  }

  function renderReno() {
    el.renoCoins.textContent = fmt(S.coins);
    el.renoList.innerHTML = '';
    RENO.forEach((r) => {
      const done = !!S.reno[r.id];
      const unlocked = renoUnlocked(r.id);
      const card = document.createElement('div');
      card.className = 'reno' + (done ? ' is-done' : '') + (!unlocked ? ' is-locked' : '');
      card.innerHTML =
        '<div class="reno__head"><b>' + r.name + '</b>' +
        '<span class="reno__state">' + (done ? '✅ خلص' : unlocked ? 'جاهز' : 'بعد اللي قبله') + '</span></div>' +
        '<small>' + r.desc + '</small>' +
        (done ? '' : '<button class="reno__buy"' + (!unlocked || S.coins < r.price ? ' disabled' : '') + '>' +
          (unlocked ? 'رمّم بـ ' + r.price + ' جنيه' : 'مقفول') + '</button>');
      const btn = card.querySelector('.reno__buy');
      if (btn) btn.addEventListener('click', () => doReno(r));
      el.renoList.appendChild(card);
    });
    RENO.forEach((r) => {
      const layer = document.getElementById(r.layer);
      if (layer) layer.classList.toggle('on', !!S.reno[r.id]);
    });
    const doneCount = RENO.filter((r) => S.reno[r.id]).length;
    el.scene.classList.toggle('is-complete', doneCount === RENO.length);
  }

  function doReno(r) {
    if (S.reno[r.id]) return;
    if (!renoUnlocked(r.id)) { toast('لسه محتاج تخلّص اللي قبله'); return; }
    if (S.coins < r.price) { toast('محتاج ' + (r.price - S.coins) + ' جنيه كمان'); Sound.bad(); return; }
    S.coins -= r.price;
    S.reno[r.id] = true;
    save();
    Sound.win();
    renderReno();
    playStory(STORY[r.id] || []);
  }

  let storyQueue = [];
  function playStory(lines) {
    storyQueue = lines.slice();
    nextStoryLine();
  }
  function nextStoryLine() {
    if (!storyQueue.length) { el.ovlStory.classList.remove('is-open'); return; }
    const line = storyQueue.shift();
    el.storyWho.textContent = line.who;
    el.storyText.textContent = line.text;
    el.ovlStory.classList.add('is-open');
  }

  function renderSettings() {
    el.switchSound.classList.toggle('is-on', !!S.sound);
  }

  /* ---------------- الأحداث ---------------- */
  function bind() {
    $('#btn-play').addEventListener('click', () => { Sound.ensure(); startLevel(); });
    $('#btn-reno').addEventListener('click', () => showScreen('reno'));
    document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => showScreen(b.dataset.open)));
    document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => showScreen('start')));

    el.board.addEventListener('click', (e) => {
      const t = e.target.closest('.tile');
      if (!t) return;
      onTileClick(Number(t.dataset.r), Number(t.dataset.c));
    });

    $('#btn-win-reno').addEventListener('click', () => { el.ovlWin.classList.remove('is-open'); showScreen('reno'); });
    $('#btn-win-next').addEventListener('click', () => { el.ovlWin.classList.remove('is-open'); startLevel(); });
    $('#btn-retry').addEventListener('click', () => { el.ovlLose.classList.remove('is-open'); startLevel(); });
    $('#btn-lose-home').addEventListener('click', () => { el.ovlLose.classList.remove('is-open'); showScreen('start'); });
    el.storyNext.addEventListener('click', nextStoryLine);

    $('#btn-home').addEventListener('click', () => {
      if (!playing) { showScreen('start'); return; }
      confirmDialog('تطلع للرئيسية؟', 'المستوى هيتلغي ومش هتاخد فلوسه.').then((ok) => {
        if (!ok) return;
        playing = false;
        showScreen('start');
      });
    });

    el.btnSound.addEventListener('click', () => {
      S.sound = !S.sound; save(); renderSettings();
      el.btnSound.textContent = S.sound ? '🔊' : '🔇';
      if (S.sound) Sound.tap();
      toast(S.sound ? 'الصوت مفتوح 🔊' : 'الصوت مقفول 🔇');
    });
    $('#set-sound').addEventListener('click', () => {
      S.sound = !S.sound; save(); renderSettings();
      el.btnSound.textContent = S.sound ? '🔊' : '🔇';
      if (S.sound) Sound.tap();
    });
    $('#set-reset').addEventListener('click', () => {
      confirmDialog('تصفير التقدم', 'هتخسر الفلوس والمستويات والترميم. متأكد؟').then((ok) => {
        if (!ok) return;
        const sound = S.sound;
        S = JSON.parse(JSON.stringify(DEFAULT_STATE));
        S.sound = sound;
        save();
        renderStart();
        showScreen('start');
        toast('التقدم اتصفّر');
      });
    });
    el.dlgOk.addEventListener('click', () => closeDialog(true));
    el.dlgCancel.addEventListener('click', () => closeDialog(false));
  }

  function boot() {
    bind();
    el.btnSound.textContent = S.sound ? '🔊' : '🔇';
    renderStart();
    renderSettings();
    initGrid();
    renderBoard();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
    }
  }

  boot();
})();
