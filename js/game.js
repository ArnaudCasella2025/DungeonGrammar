/* Grimoria — moteur du donjon, système adaptatif, interface. */
(function () {
  const { ART, CONTENT, AUDIO } = window;
  const { CARDS, SKILL_NAMES } = CONTENT;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const W = 13, H = 9;
  const DEBUG = /debug/.test(location.search + location.hash);

  /* ================= Sauvegarde ================= */
  const KEY = 'grimoria_save_v1';
  const ALL_SKILLS = ['nom_def', 'nom_type', 'majuscule', 'nom_phrase', 'temps_def', 'temps_mots', 'temps_phrase', 'temps_verbe', 'sujet', 'verbe', 'infinitif'];
  const LAST = 4; // dernier étage avant Zarbor
  function fresh() {
    const m = {}, st = {};
    ALL_SKILLS.forEach((s) => { m[s] = 0.25; st[s] = { ok: 0, ko: 0, rooms: 0 }; });
    return { v: 2, started: false, name: '', avatar: 'knightF', gender: 'f', gems: 0, xp: 0, level: 1, mastery: m, stats: st,
      mistakes: [], seen: [], cards: [], hist: [], remed: null, floor: 1, roomInFloor: 0, totalRooms: 0, stars: 0,
      streak: 0, bestStreak: 0, owned: [], hat: null, acc: null, bossWon: false, arenaBest: 0, time: 0, sfx: true, voice: true, introDone: {} };
  }
  function normalize(o) {
    const sv = Object.assign(fresh(), o || {});
    if ((sv.v || 1) < 2) { // ajout de la Forge des Verbes (étage 3) : l'ancien étage 3 devient le 4
      if (sv.floor >= 3) {
        if (sv.bossWon) sv.floor = 5;
        else { sv.floor = 3; sv.roomInFloor = 0; sv.remed = null; } // passer d'abord par la nouvelle Forge des Verbes
        if (sv.introDone) { if (sv.introDone.f3) sv.introDone.f4 = true; delete sv.introDone.f3; }
      }
      sv.v = 2;
    }
    if (!sv.mastery || typeof sv.mastery !== 'object') sv.mastery = {};
    if (!sv.stats || typeof sv.stats !== 'object') sv.stats = {};
    ['mistakes', 'seen', 'cards', 'hist', 'owned'].forEach((k) => { if (!Array.isArray(sv[k])) sv[k] = []; });
    if (!sv.introDone || typeof sv.introDone !== 'object') sv.introDone = {};
    sv.floor = clamp(Math.floor(+sv.floor) || 1, 1, 5); sv.roomInFloor = Math.max(0, Math.floor(+sv.roomInFloor) || 0);
    ALL_SKILLS.forEach((s) => { if (typeof sv.mastery[s] !== 'number') sv.mastery[s] = 0.25; if (!sv.stats[s]) sv.stats[s] = { ok: 0, ko: 0, rooms: 0 }; });
    return sv;
  }
  let SV = fresh();
  try { const raw = localStorage.getItem(KEY); if (raw) SV = normalize(JSON.parse(raw)); } catch (e) {}
  // Sauvegarde dans le nuage (stockage Claude, privé et lié au compte) : survit aux mises à jour et au cache du navigateur
  const CLOUD = { db: null, path: null, last: '', lastT: 0, timer: 0, busy: false };
  const score = (sv) => (sv && sv.started ? 1e8 : 0) + (sv && sv.bossWon ? 1e7 : 0) + ((sv && sv.floor) || 0) * 1e5 + ((sv && sv.totalRooms) || 0) * 10 + ((sv && sv.roomInFloor) || 0);
  function cloudPush(force) {
    if (!CLOUD.db) return;
    clearTimeout(CLOUD.timer);
    CLOUD.timer = setTimeout(async () => {
      const body = JSON.stringify(Object.assign({}, SV, { time: 0 }));
      if (!force && body === CLOUD.last && Date.now() - CLOUD.lastT < 60000) return;
      if (CLOUD.busy) { cloudPush(force); return; }
      CLOUD.busy = true;
      try { await CLOUD.db.doc(CLOUD.path).set({ sv: JSON.stringify(SV), t: Date.now() }); CLOUD.last = body; CLOUD.lastT = Date.now(); } catch (e) {}
      CLOUD.busy = false;
    }, force ? 50 : 2500);
  }
  async function cloudInit() {
    try {
      if (!window.claude || typeof window.claude.use !== 'function') return;
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      CLOUD.path = 'data/users/' + id + '/grimoria';
      const snap = await db.doc(CLOUD.path).get();
      CLOUD.db = db;
      let remote = null;
      if (snap && snap.exists) { try { remote = normalize(JSON.parse(snap.data().sv)); } catch (e) {} }
      if (remote && score(remote) > score(SV)) {
        SV = remote; try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) {}
        AUDIO.sfx = SV.sfx; AUDIO.voice = SV.voice;
        if (screen === 'title') titleScreen();
      } else if (SV.started && !(snap && snap.metadata && snap.metadata.fromCache)) cloudPush(true);
    } catch (e) {}
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) {} cloudPush(false); };
  AUDIO.sfx = SV.sfx; AUDIO.voice = SV.voice;
  const G = (f, m) => (SV.gender === 'f' ? f : m);

  const FLOORS = {
    1: { skills: ['nom_def', 'nom_type', 'majuscule', 'nom_phrase'], min: 5, max: 10, need: 0.6, minTier: 1 },
    2: { skills: ['temps_def', 'temps_mots', 'temps_phrase'], min: 5, max: 9, need: 0.6, minTier: 1 },
    3: { skills: ['sujet', 'verbe', 'infinitif'], min: 5, max: 9, need: 0.6, minTier: 1 },
    4: { skills: ALL_SKILLS, min: 5, max: 12, need: 0.7, minTier: 2 },
  };

  /* ================= Écrans & overlays ================= */
  let screen = 'title';
  function show(id) {
    screen = id;
    $$('.scr').forEach((s) => s.classList.toggle('on', s.id === 'scr-' + id));
    AUDIO.hush();
  }
  let dlg = null; // dialogue bloquant en cours
  function dialog(lines, done) {
    lines = lines.filter(Boolean);
    let i = 0;
    const box = $('#dialog');
    const step = () => {
      if (i >= lines.length) { box.hidden = true; dlg = null; AUDIO.hush(); done && done(); return; }
      const L = lines[i++];
      const who = L.who || 'plume';
      const portrait = who === 'plume' ? ART.plume(SV.acc, L.mood) : who === 'zarbor' ? ART.zarbor(L.mood) : who === 'champi' ? ART.champi() : who === 'hero' ? ART.hero(SV.avatar, SV.hat) : ART.icon('book');
      const name = { plume: 'Plume', zarbor: 'Zarbor', champi: 'Marchand Champi', hero: esc(SV.name || 'Toi'), narr: 'Le Grand Grimoire' }[who];
      box.className = 'who-' + who;
      $('#dlgPortrait').innerHTML = portrait;
      $('#dlgName').textContent = name;
      $('#dlgText').innerHTML = L.text + (L.card ? cardHTML(L.card, true) : '');
      $('#dlgNext').textContent = i >= lines.length ? (L.end || 'Allons-y !') : 'Suite';
      box.hidden = false;
      AUDIO.speak((L.card ? L.text + '. ' + CARDS[L.card].title + '. ' + CARDS[L.card].text : L.text));
    };
    dlg = { next: () => { AUDIO.S.page(); step(); } };
    hideBubble();
    step();
  }
  $('#dlgNext').addEventListener('click', () => dlg && dlg.next());

  let bubbleT = 0;
  function bubble(html, mood, ms) {
    const b = $('#bubble');
    $('#bubPortrait').innerHTML = ART.plume(SV.acc, mood);
    $('#bubText').innerHTML = html;
    b.hidden = false; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    clearTimeout(bubbleT);
    const txt = html.replace(/<[^>]+>/g, '');
    bubbleT = setTimeout(hideBubble, ms || Math.max(4500, txt.length * 75));
    AUDIO.speak(html);
  }
  function hideBubble() { $('#bubble').hidden = true; }
  $('#bubble').addEventListener('click', hideBubble);

  function modal(html, cls = '') {
    const m = $('#modal');
    $('#mbox').className = 'mbox ' + cls;
    $('#mbox').innerHTML = '<button class="mclose" aria-label="Fermer">✕</button>' + html;
    m.hidden = false;
    $('.mclose', m).onclick = closeModal;
  }
  function closeModal() { $('#modal').hidden = true; AUDIO.hush(); if (onModalClose) { const f = onModalClose; onModalClose = null; f(); } }
  let onModalClose = null;
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });

  function toast(html, ms = 2200) {
    const t = document.createElement('div');
    t.className = 'toast'; t.innerHTML = html;
    $('#toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), ms);
    setTimeout(() => t.remove(), ms + 500);
  }

  function cardHTML(id, inline) {
    const c = CARDS[id];
    return `<div class="card ${inline ? 'inline' : ''}"><div class="cardhead">${ART.icon(c.icon)}<b>${c.title}</b></div><p>${c.text}</p><p class="ex">${c.ex}</p></div>`;
  }

  /* ================= HUD ================= */
  const xpNeed = (lvl) => 40 + 20 * lvl;
  function floorProgress() {
    const F = FLOORS[SV.floor]; if (!F) return 1;
    const sk = F.skills.reduce((a, s) => a + Math.min(1, SV.mastery[s] / F.need), 0) / F.skills.length;
    return clamp(sk * 0.8 + Math.min(1, SV.roomInFloor / F.min) * 0.2, 0, 1);
  }
  function hud() {
    const th = ART.THEMES[SV.floor] || ART.THEMES[1];
    $('#hudFloor').textContent = 'Étage ' + SV.floor + ' · ' + th.name;
    $('#hudRoom').textContent = 'Salle ' + (SV.roomInFloor + 1);
    $('#sealFill').style.width = Math.round(floorProgress() * 100) + '%';
    $('#hudGems').textContent = SV.gems;
    $('#hudLvl').textContent = SV.level;
    $('#xpFill').style.width = Math.round((SV.xp / xpNeed(SV.level)) * 100) + '%';
    $('#hudStreak').textContent = SV.streak;
    $('#hudStreakBox').classList.toggle('hot', SV.streak >= 3);
    $('#btnSfx').classList.toggle('off', !SV.sfx);
    $('#btnVoice').classList.toggle('off', !SV.voice);
  }

  /* ================= Salle ================= */
  let R = null; // salle courante
  let busy = false; // transition en cours
  let T = 48, TY = 48;
  const room = $('#room');

  function layoutXs(k) { return ({ 1: [6], 2: [4, 8], 3: [3, 6, 9], 4: [2, 5, 8, 11], 5: [2, 4, 6, 8, 10], 6: [1, 3, 5, 7, 9, 11] })[k]; }

  function buildRoom(p) {
    R = { p, ents: [], px: 6, py: 7, petx: 5, pety: 7, carry: null, errors: 0, hints: 0, hintLvl: 0, solved: false, seqNext: 0, facing: 1, idle: 0, idleWarned: false, queue: [] };
    let id = 0;
    const add = (e) => { e.id = id++; e.solid = e.solid !== false; R.ents.push(e); return e; };
    const items = p.items;
    if (p.mech === 'choose') {
      const xs = { 2: [4, 8], 3: [3, 6, 9], 4: [2, 5, 8, 11] }[items.length];
      items.forEach((it, i) => add({ kind: 'door', x: xs[i], y: 0, item: it }));
    } else {
      add({ kind: 'exit', x: 6, y: 0 });
    }
    if (p.mech === 'select') {
      if (p.layout === 'quad') {
        [[3, 3], [9, 3], [3, 6], [9, 6]].forEach(([x, y], i) => items[i] && add({ kind: p.skin, x, y, item: items[i], idx: i, wide: true }));
      } else if (p.layout === 'sentence') {
        const n = items.length, top = n <= 6 ? n : Math.ceil(n / 2);
        const rows = n <= 6 ? [[4, items.slice(0)]] : [[3, items.slice(0, top)], [6, items.slice(top)]];
        rows.forEach(([y, arr]) => { const start = 6 - (arr.length - 1); arr.forEach((it, i) => add({ kind: p.skin, x: start + 2 * i, y, item: it, idx: i })); });
      } else {
        const n = items.length;
        const rows = n <= 5 ? [[4, items]] : [[3, items.slice(0, Math.ceil(n / 2))], [6, items.slice(Math.ceil(n / 2))]];
        let k = 0;
        rows.forEach(([y, arr]) => layoutXs(arr.length).forEach((x, i) => add({ kind: p.skin, x, y, item: arr[i], idx: k++ })));
      }
    } else if (p.mech === 'sort') {
      const bx = p.bins.length === 2 ? [4, 8] : [3, 6, 9];
      p.bins.forEach((b, i) => add({ kind: 'altar', x: bx[i], y: 2, bin: b }));
      const n = items.length;
      const rows = n <= 5 ? [[5, items]] : [[4, items.slice(0, Math.ceil(n / 2))], [6, items.slice(Math.ceil(n / 2))]];
      let k = 0;
      rows.forEach(([y, arr]) => {
        let xs = layoutXs(arr.length);
        if (y === 6 && arr.length === 4) xs = [3, 5, 8, 10];
        xs.forEach((x, i) => add({ kind: 'orb', x, y, item: arr[i], idx: k++ }));
      });
    } else if (p.mech === 'seq') {
      const n = items.length;
      const xs = p.long ? [2, 6, 10] : layoutXs(n);
      items.forEach((it, i) => add({ kind: 'bell', x: xs[i], y: p.long ? 5 : 4, item: it, wide: p.long }));
    }
    // décor au sol (coins libres)
    [[1, 1], [11, 1], [1, 7], [11, 7]].forEach(([x, y], i) => {
      if (!entAt(x, y) && !(y === 1 && entAt(x, 0)) && Math.random() < 0.7) add({ kind: 'deco', x, y, deco: ['mushroom', 'crystal', 'barrel', 'plant'][(i + SV.totalRooms) % 4] });
    });
  }
  const entAt = (x, y) => R.ents.find((e) => e.x === x && e.y === y && !e.gone);
  const walkable = (x, y) => x >= 1 && x <= W - 2 && y >= 1 && y <= H - 2 && !(entAt(x, y) && entAt(x, y).solid);

  function entSVG(e) {
    switch (e.kind) {
      case 'vase': return ART.vase(e.idx || 0, e.done);
      case 'torch': return ART.torch(e.done);
      case 'statue': return ART.statue(e.done);
      case 'orb': return ART.orb(e.idx || 0);
      case 'altar': return ART.altar(e.bin.icon);
      case 'bell': return ART.bell(e.done, e.num);
      case 'door': return ART.door(e.wrong ? 'wrong' : 'closed', e.item.icon);
      case 'exit': return ART.door(R.solved ? 'open' : 'locked');
      case 'deco': return ART.DECO[e.deco]();
    }
    return '';
  }
  function entLabel(e) {
    if (e.kind === 'altar') return `<div class="lab altarlab">${e.bin.label}</div>`;
    if (!e.item) return '';
    let txt = e.item.label;
    if (e.kind === 'statue' && e.done && e.item.fixed) txt = e.item.fixed;
    const cls = ['lab', e.wide ? 'wide' : '', e.kind === 'door' ? 'doorlab' : '', e.done ? 'done' : '', e.kind === 'statue' && e.done ? 'gold' : ''].join(' ');
    return `<div class="${cls}">${esc(txt)}</div>`;
  }
  function drawEnt(e) {
    if (!e.el) { e.el = document.createElement('div'); room.appendChild(e.el); e.el.dataset.id = e.id; }
    e.el.className = 'ent k-' + e.kind + (e.glow ? ' glow' : '') + (e.y === 0 ? ' inwall' : '');
    e.el.style.left = 'calc(var(--t) * ' + e.x + ')';
    e.el.style.top = 'calc(var(--ty) * ' + e.y + ')';
    e.el.style.display = e.gone ? 'none' : '';
    e.el.innerHTML = entSVG(e) + entLabel(e);
  }

  function renderRoom() {
    const th = ART.THEMES[SV.floor] || ART.THEMES[1];
    room.innerHTML = '';
    room.style.setProperty('--floor', ART.floorPattern(th));
    room.style.setProperty('--wall', ART.wallPattern(th));
    room.innerHTML = `<div class="floor"></div><div class="wall wt"></div><div class="wall wb"></div><div class="wall wl"></div><div class="wall wr"></div>
      <div class="entry"></div><div id="fx"></div>`;
    // décor mural
    const used = new Set(R.ents.filter((e) => e.y === 0).map((e) => e.x));
    [1, 2, 4, 8, 10, 11].forEach((x, i) => {
      if (used.has(x)) return;
      const d = document.createElement('div');
      d.className = 'wdeco';
      d.style.left = 'calc(var(--t) * ' + x + ')';
      d.innerHTML = i % 3 === 1 ? ART.WALLDECO.banner(th.banner) : i % 3 === 0 ? ART.WALLDECO.sconce() : ART.WALLDECO.window();
      room.appendChild(d);
    });
    R.ents.forEach((e) => { e.el = null; drawEnt(e); });
    const pet = document.createElement('div'); pet.id = 'pet'; pet.className = 'actor'; room.appendChild(pet);
    const pl = document.createElement('div'); pl.id = 'player'; pl.className = 'actor'; room.appendChild(pl);
    drawActors(true);
    resize();
  }
  function drawActors(full) {
    const pl = $('#player'), pet = $('#pet');
    if (!pl) return;
    if (full || pl.dataset.hat !== String(SV.hat)) { pl.innerHTML = '<div class="body">' + ART.hero(SV.avatar, SV.hat) + '</div><div class="carry"></div>'; pl.dataset.hat = String(SV.hat); }
    if (full || pet.dataset.acc !== String(SV.acc)) { pet.innerHTML = '<div class="body">' + ART.plume(SV.acc) + '</div>'; pet.dataset.acc = String(SV.acc); }
    pl.style.left = 'calc(var(--t) * ' + R.px + ')'; pl.style.top = 'calc(var(--ty) * ' + R.py + ')';
    pet.style.left = 'calc(var(--t) * ' + R.petx + ')'; pet.style.top = 'calc(var(--ty) * ' + R.pety + ')';
    pl.classList.toggle('left', R.facing < 0);
    const c = $('.carry', pl);
    c.innerHTML = R.carry ? ART.orb(R.carry.idx) + `<div class="lab">${esc(R.carry.item.label)}</div>` : '';
    nearInfo();
  }
  function resize() {
    const st = $('#stage'); if (!st || screen !== 'game') return;
    const aw = st.clientWidth - 12, ah = st.clientHeight - 12;
    T = Math.max(20, Math.floor(Math.min(aw / W, ah / H)));
    // en portrait, il reste de la hauteur : on étire les rangées pour que les étiquettes respirent
    TY = Math.max(T, Math.min(Math.floor(ah / H), Math.floor(T * 1.7)));
    room.style.setProperty('--t', T + 'px'); room.style.setProperty('--ty', TY + 'px');
    room.style.width = T * W + 'px'; room.style.height = TY * H + 'px';
  }
  window.addEventListener('resize', () => { resize(); if (window.BOSS) window.BOSS.resize && window.BOSS.resize(); });

  function nearInfo() {
    const near = $('#near'); if (!R) return;
    if (R.solved && R.ents.some((x) => x.kind === 'exit')) { near.innerHTML = '<button class="gobtn" data-go="exit">Sortir de la salle →</button>'; return; }
    const n = [[0, -1], [1, 0], [-1, 0], [0, 1]].map(([dx, dy]) => entAt(R.px + dx, R.py + dy)).find((e) => e && (e.item || e.bin));
    if (n && n.item && n.kind !== 'deco') near.innerHTML = '<span>' + (n.kind === 'altar' ? '' : '') + esc(n.kind === 'statue' && n.done && n.item.fixed ? n.item.fixed : n.item.label) + '</span>';
    else if (n && n.bin) near.innerHTML = '<span>Autel : ' + esc(n.bin.label) + '</span>';
    else if (R.carry) near.innerHTML = '<span>Tu portes : <b>' + esc(R.carry.item.label) + '</b></span>';
    else near.innerHTML = '<span class="dim">Approche-toi d\'un objet pour lire son texte en grand.</span>';
  }

  /* ---------- Effets ---------- */
  function burst(x, y, colors, n = 14, glyph) {
    const fx = $('#fx'); if (!fx) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'pt' + (glyph ? ' glyph' : '');
      if (glyph) s.textContent = glyph;
      const a = Math.random() * Math.PI * 2, d = 0.6 + Math.random() * 1.1;
      s.style.left = 'calc(var(--t) * ' + (x + 0.5) + ')'; s.style.top = 'calc(var(--ty) * ' + (y + 0.4) + ')';
      s.style.setProperty('--dx', 'calc(var(--t) * ' + (Math.cos(a) * d).toFixed(2) + ')');
      s.style.setProperty('--dy', 'calc(var(--t) * ' + (Math.sin(a) * d - 0.4).toFixed(2) + ')');
      s.style.background = glyph ? 'none' : colors[i % colors.length];
      s.style.color = colors[i % colors.length];
      fx.appendChild(s);
      setTimeout(() => s.remove(), 900);
    }
  }
  function floatText(x, y, txt, cls = '') {
    const fx = $('#fx'); if (!fx) return;
    const s = document.createElement('span'); s.className = 'ftxt ' + cls; s.innerHTML = txt;
    s.style.left = 'calc(var(--t) * ' + (x + 0.5) + ')'; s.style.top = 'calc(var(--ty) * ' + y + ')';
    fx.appendChild(s); setTimeout(() => s.remove(), 1200);
  }
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

  /* ---------- Déplacement ---------- */
  function tryMove(dx, dy) {
    if (!R || busy || dlg || screen !== 'game' || !$('#modal').hidden) return;
    if (dx) R.facing = dx;
    const nx = R.px + dx, ny = R.py + dy;
    const e = entAt(nx, ny);
    if (e) { if (e.kind === 'deco') { AUDIO.S.bump(); drawActors(); return; } interact(e); drawActors(); return; }
    if (!walkable(nx, ny)) { AUDIO.S.bump(); drawActors(); return; }
    R.petx = R.px; R.pety = R.py; R.px = nx; R.py = ny;
    AUDIO.S.step();
    drawActors();
  }
  function pathTo(tx, ty) {
    // BFS jusqu'à (tx,ty) si marchable, sinon jusqu'à une case voisine puis « cogne »
    const target = entAt(tx, ty);
    const goals = [];
    if (!target && walkable(tx, ty)) goals.push([tx, ty, null]);
    else [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dx, dy]) => { const gx = tx + dx, gy = ty + dy; if ((walkable(gx, gy) || (gx === R.px && gy === R.py))) goals.push([gx, gy, [-dx, -dy]]); });
    if (!goals.length) return null;
    const key = (x, y) => x + ',' + y;
    const prev = new Map([[key(R.px, R.py), null]]);
    const qd = [[R.px, R.py]];
    let found = null;
    while (qd.length) {
      const [x, y] = qd.shift();
      const g = goals.find((g) => g[0] === x && g[1] === y);
      if (g) { found = g; break; }
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (!prev.has(k) && walkable(nx, ny)) { prev.set(k, [x, y]); qd.push([nx, ny]); }
      }
    }
    if (!found) return null;
    const steps = [];
    let cur = [found[0], found[1]];
    while (prev.get(key(cur[0], cur[1]))) { const p = prev.get(key(cur[0], cur[1])); steps.unshift([cur[0] - p[0], cur[1] - p[1]]); cur = p; }
    if (found[2]) steps.push(found[2]);
    return steps;
  }
  let walkTimer = 0;
  function walk(steps) {
    clearInterval(walkTimer);
    if (!steps || !steps.length) return;
    let i = 0;
    const tick = () => { if (i >= steps.length || busy || dlg) { clearInterval(walkTimer); return; } const [dx, dy] = steps[i++]; tryMove(dx, dy); };
    tick();
    walkTimer = setInterval(tick, 150);
  }
  room.addEventListener('pointerdown', (ev) => {
    if (!R || busy || dlg) return;
    AUDIO.unlock();
    const r = room.getBoundingClientRect();
    let tx = Math.floor((ev.clientX - r.left) / T), ty = Math.floor((ev.clientY - r.top) / TY);
    // tap près du mur du haut : on vise la porte la plus proche (les doigts sont gros, les cases petites)
    if (ty <= 0 || (R.solved && ty === 1)) {
      const doors = R.ents.filter((e) => e.y === 0 && (e.kind === 'exit' ? R.solved || ty <= 0 : e.kind === 'door' && ty <= 0));
      let best = null, bd = 9;
      doors.forEach((e) => { const d = Math.abs(e.x - tx); if (d < bd) { bd = d; best = e; } });
      if (best && bd <= (best.kind === 'exit' && R.solved ? 3 : 1)) { tx = best.x; ty = 0; }
    }
    if (tx === R.px && ty === R.py) return;
    walk(pathTo(tx, ty));
  });

  /* ---------- Interactions ---------- */
  function progress() { R.idle = 0; }
  function interact(e) {
    if (R.solved) {
      if (e.kind === 'exit') { AUDIO.S.door(); leaveRoom(); }
      return;
    }
    const p = R.p;
    if (e.kind === 'exit') { AUDIO.S.bump(); shake(e.el); bubble('La porte est scellée. Résous d\'abord l\'énigme de la salle !', null, 3500); return; }
    if (p.mech === 'select' && ['vase', 'torch', 'statue'].includes(e.kind)) {
      if (e.done) return;
      if (e.item.correct) {
        e.done = true; e.glow = false; progress();
        if (e.kind === 'vase') { AUDIO.S.break(); burst(e.x, e.y, ['#ff9ec7', '#ffd166', '#9ad7ff', '#fff'], 16); }
        if (e.kind === 'torch') { AUDIO.S.fire(); burst(e.x, e.y, ['#ff8a3d', '#ffd166'], 12); }
        if (e.kind === 'statue') { AUDIO.S.crown(); burst(e.x, e.y, ['#ffd166', '#fff3a8'], 14, '✦'); }
        reward(e, 1);
        drawEnt(e);
        if (p.items.every((it) => !it.correct || R.ents.find((x) => x.item === it).done)) solve();
      } else mistake(e, e.item.why);
      return;
    }
    if (p.mech === 'choose' && e.kind === 'door') {
      if (e.wrong) { AUDIO.S.bump(); bubble('Cette porte est déjà bloquée. Essaie une autre !', 'sad', 3000); return; }
      if (e.item.correct) { progress(); AUDIO.S.door(); e.el.innerHTML = ART.door('open') + entLabel(e); burst(e.x, 0.6, ['#ffd166', '#7fe0c3', '#fff'], 18, '✦'); solve(true); }
      else { e.wrong = true; mistake(e, e.item.why); drawEnt(e); }
      return;
    }
    if (p.mech === 'sort') {
      if (e.kind === 'orb') {
        if (R.carry) { AUDIO.S.bump(); bubble('Tu portes déjà une orbe ! Pose-la d\'abord sur un autel.', null, 3000); return; }
        R.carry = e; e.gone = true; drawEnt(e); AUDIO.S.pick(); progress(); return;
      }
      if (e.kind === 'altar') {
        if (!R.carry) { bubble('Ramasse d\'abord une orbe, puis apporte-la ici.', null, 3000); return; }
        const o = R.carry;
        if (o.item.cat === e.bin.cat) {
          o.done = true; R.carry = null; progress(); AUDIO.S.drop();
          burst(e.x, e.y, ['#ffd166', '#7fe0c3', '#ff9ec7'], 14, '✦'); reward(e, 1);
          e.el.classList.add('absorb'); setTimeout(() => e.el && e.el.classList.remove('absorb'), 500);
          R.ents.forEach((x) => (x.glow = false)); R.ents.forEach(drawEnt);
          if (R.ents.filter((x) => x.kind === 'orb').every((x) => x.done)) solve();
        } else mistake(e, o.item.why + ' Ce n\'est pas l\'autel « ' + e.bin.label + ' ».');
        return;
      }
    }
    if (p.mech === 'seq' && e.kind === 'bell') {
      if (e.done) return;
      if (e.item.order === R.seqNext) {
        e.done = true; e.num = ++R.seqNext; e.glow = false; progress(); AUDIO.S.bell(R.seqNext - 1);
        burst(e.x, e.y, ['#ffd166', '#fff'], 10, '♪'); drawEnt(e); reward(e, 1);
        if (R.seqNext >= p.items.length) solve();
      } else {
        const expected = p.items.find((it) => it.order === R.seqNext);
        mistake(e, (R.seqNext === 0 ? 'Ce n\'est pas la première ! ' : 'Pas encore celle-ci ! ') + e.item.why + ' On recommence l\'ordre depuis le début.');
        R.seqNext = 0; R.ents.filter((x) => x.kind === 'bell').forEach((x) => { x.done = false; x.num = 0; drawEnt(x); });
        void expected;
      }
    }
  }
  function reward(e, n) {
    SV.gems += n; floatText(e.x, e.y - 0.2, '+' + n + ' ' + ART.icon('gem', 'mini'), 'gem'); AUDIO.S.gem(); hud();
  }
  const OOPS = ['Oups !', 'Presque !', 'Pas de panique, on réfléchit ensemble !', 'Hmm, pas tout à fait…', 'Ce n\'est pas grave, on apprend !'];
  function mistake(e, why) {
    R.errors++; SV.streak = 0; progress();
    SV.stats[R.p.skill].ko++;
    SV.mistakes.unshift({ skill: R.p.skill, item: e.item ? e.item.label : (R.carry ? R.carry.item.label : ''), why: why.replace(/<[^>]+>/g, ''), t: Date.now() });
    SV.mistakes = SV.mistakes.slice(0, 40);
    AUDIO.S.bad(); shake(e.el); shake(room.parentElement);
    bubble('<b>' + CONTENT.util.pick(OOPS) + '</b> ' + why, 'sad');
    if (R.errors >= 2 && R.hintLvl < 2) setTimeout(() => { if (R && !R.solved) glowNext(); }, 600);
    hud(); save();
  }

  /* ---------- Aide de Plume ---------- */
  function glowNext() {
    const p = R.p; let t = null;
    R.ents.forEach((x) => (x.glow = false));
    if (p.mech === 'select') t = R.ents.find((x) => x.item && x.item.correct && !x.done);
    if (p.mech === 'choose') t = R.ents.find((x) => x.kind === 'door' && x.item.correct);
    if (p.mech === 'seq') t = R.ents.find((x) => x.kind === 'bell' && x.item.order === R.seqNext);
    if (p.mech === 'sort') t = R.carry ? R.ents.find((x) => x.kind === 'altar' && x.bin.cat === R.carry.item.cat) : R.ents.find((x) => x.kind === 'orb' && !x.done && !x.gone);
    if (t) { t.glow = true; }
    R.ents.forEach(drawEnt);
    return t;
  }
  function help() {
    if (!R || R.solved || dlg || screen !== 'game') { if (R && R.solved) bubble('Bravo, la salle est résolue ! Va vers la porte ouverte.'); return; }
    R.hints++; AUDIO.S.hint();
    const c = CARDS[R.p.skill];
    if (R.hintLvl === 0) {
      bubble('<b>Rappel de la leçon :</b> ' + c.text.replace(/<br>/g, ' '), null, 12000);
    } else {
      const t = glowNext();
      let extra = '';
      if (R.p.mech === 'sort' && R.carry) extra = ' Tu portes « ' + esc(R.carry.item.label) + ' » : regarde l\'autel qui brille !';
      else if (t && t.item && R.p.mech !== 'choose') extra = ' Regarde ce qui brille…';
      else if (R.p.mech === 'choose') extra = ' Une porte s\'est mise à briller !';
      bubble('<b>Je sens un indice qui chatouille…</b> ' + R.p.hint + extra, null, 9000);
    }
    R.hintLvl++;
  }

  /* ---------- Résolution ---------- */
  function solve(viaDoor) {
    R.solved = true;
    const p = R.p, sk = p.skill;
    const stars = R.errors === 0 && R.hints === 0 ? 3 : R.errors + R.hints <= 1 ? 2 : 1;
    // maîtrise
    let m = SV.mastery[sk], d;
    if (R.errors === 0 && R.hints === 0) d = 0.2 + 0.05 * (p.tier - 1);
    else if (R.errors === 0) d = 0.08;
    else if (R.errors === 1) d = 0.04;
    else d = -Math.min(0.25, 0.08 * (R.errors - 1));
    d -= 0.03 * R.hints;
    SV.mastery[sk] = clamp(m + d, 0, 1);
    SV.stats[sk].ok++; SV.stats[sk].rooms++;
    SV.remed = R.errors >= 2 ? sk : (SV.remed === sk ? null : SV.remed);
    if (stars === 3) { SV.streak++; SV.bestStreak = Math.max(SV.bestStreak, SV.streak); } else SV.streak = 0;
    const gems = stars * 5 + (SV.streak >= 2 ? Math.min(SV.streak, 5) * 2 : 0);
    SV.gems += gems; SV.stars += stars;
    SV.hist.push(sk); SV.hist = SV.hist.slice(-6);
    SV.roomInFloor++; SV.totalRooms++;
    gainXp(stars * 10);
    save();
    AUDIO.S.solve();
    const exit = R.ents.find((x) => x.kind === 'exit');
    if (exit) { drawEnt(exit); burst(6, 0.6, ['#ffd166', '#7fe0c3', '#fff'], 20, '✦'); }
    R.ents.forEach((x) => { x.glow = false; });
    const starRow = [1, 2, 3].map((i) => ART.icon(i <= stars ? 'star' : 'starEmpty', 'st')).join('');
    toast(`<div class="stars">${starRow}</div><div>+${gems} ${ART.icon('gem', 'mini')} ${SV.streak >= 2 ? '· série ×' + SV.streak : ''}</div>`, 2600);
    const lines = stars === 3 ? ['Plume de plume ! Parfait !', 'Wouah, sans aucune erreur !', G('Tu es une vraie Gardienne des mots !', 'Tu es un vrai Gardien des mots !')]
      : stars === 2 ? ['Bien joué !', 'Bravo, tu as trouvé !', 'Super, on avance !'] : ['Ouf, réussi ! On retiendra la leçon.', 'C\'était difficile, mais tu as réussi !'];
    hud();
    if (viaDoor) {
      bubble(CONTENT.util.pick(lines), null, 2500);
      busy = true; setTimeout(() => { busy = false; leaveRoom(); }, 1500);
    } else { bubble(CONTENT.util.pick(lines) + ' La porte est ouverte !<button class="gobtn" data-go="exit">Sortir de la salle →</button>', null, 6000); nearInfo(); }
  }
  // sortie garantie : marche jusqu'à la porte, ou sort directement si le chemin est introuvable
  function goExit() {
    if (!R || !R.solved || busy || dlg || screen !== 'game') return;
    const ex = R.ents.find((x) => x.kind === 'exit'); if (!ex) return;
    const steps = pathTo(ex.x, ex.y);
    if (!steps) { AUDIO.S.door(); leaveRoom(); return; }
    walk(steps);
    // filet de sécurité : si on n'est pas sorti après la marche, on sort quand même
    const r0 = R;
    setTimeout(() => { if (R === r0 && R.solved && !busy && screen === 'game') { AUDIO.S.door(); leaveRoom(); } }, 150 * steps.length + 400);
  }
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest && ev.target.closest('[data-go="exit"]'); if (!b) return;
    ev.stopPropagation(); hideBubble(); goExit();
  }, true);
  function gainXp(n) {
    SV.xp += n;
    while (SV.xp >= xpNeed(SV.level)) {
      SV.xp -= xpNeed(SV.level); SV.level++;
      setTimeout(() => { AUDIO.S.level(); toast('<b>Niveau ' + SV.level + ' !</b><div>Tu deviens plus fort' + G('e', '') + ' !</div>', 2600); }, 900);
    }
  }
  function leaveRoom() {
    if (busy && !R.solved) return;
    busy = true; clearInterval(walkTimer);
    hideBubble();
    $('#stage').classList.add('fade');
    setTimeout(() => { $('#stage').classList.remove('fade'); busy = false; nextRoom(); }, 450);
  }

  /* ---------- Choix adaptatif de la prochaine salle ---------- */
  function floorDone() {
    const F = FLOORS[SV.floor];
    if (SV.roomInFloor >= F.max) return true;
    return SV.roomInFloor >= F.min && !SV.remed && F.skills.every((s) => SV.mastery[s] >= F.need);
  }
  function pickSkill() {
    const F = FLOORS[SV.floor];
    if (SV.remed && F.skills.includes(SV.remed)) return { skill: SV.remed, remed: true };
    const unseen = F.skills.find((s) => !SV.seen.includes(s));
    if (unseen) return { skill: unseen, first: true };
    let c = F.skills.filter((s) => SV.mastery[s] < F.need);
    if (!c.length) c = F.skills.slice();
    const h = SV.hist;
    if (h.length >= 2 && h[h.length - 1] === h[h.length - 2]) c = c.filter((s) => s !== h[h.length - 1]);
    const last = h[h.length - 1];
    if (Math.random() < 0.75) {
      const pool = c.filter((s) => s !== last).length ? c.filter((s) => s !== last) : c;
      const lo = Math.min(...pool.map((s) => SV.mastery[s]));
      const lows = pool.filter((s) => SV.mastery[s] - lo < 0.05);
      return { skill: lows[Math.floor(Math.random() * lows.length)] };
    }
    const w = c.map((s) => ((1 - SV.mastery[s]) ** 2 + 0.05) * (s === last ? 0.5 : 1));
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < c.length; i++) { r -= w[i]; if (r <= 0) return { skill: c[i] }; }
    return { skill: c[c.length - 1] };
  }
  function tierFor(skill, remed) {
    if (remed) return 1;
    const m = SV.mastery[skill];
    let t = m < 0.45 ? 1 : m < 0.75 ? 2 : 3;
    return Math.max(t, FLOORS[SV.floor].minTier);
  }

  function nextRoom() {
    if (SV.floor > LAST) return bossGate();
    if (floorDone()) return endFloor();
    const pk = pickSkill();
    const tier = tierFor(pk.skill, pk.remed);
    const p = CONTENT.makePuzzle(pk.skill, tier);
    buildRoom(p);
    show('game');
    renderRoom(); hud();
    $('#promptText').textContent = p.prompt;
    const intro = [];
    if (SV.roomInFloor === 0 && !SV.introDone['f' + SV.floor]) {
      SV.introDone['f' + SV.floor] = true;
      intro.push(...FLOOR_INTRO[SV.floor]());
    }
    if (pk.first) {
      SV.seen.push(pk.skill);
      if (!SV.cards.includes(pk.skill)) SV.cards.push(pk.skill);
      AUDIO.S.page();
      intro.push({ who: 'plume', text: '<b>Nouvelle page du Grimoire !</b> Lis-la bien, elle va t\'aider :', card: pk.skill, end: 'J\'ai compris !' });
    } else if (pk.remed) {
      intro.push({ who: 'plume', text: 'La salle d\'avant était coriace… On relit la page ensemble, et on recommence plus doucement !', card: pk.skill, end: 'C\'est reparti !' });
    }
    intro.push({ who: 'plume', text: p.say + (tier === 3 ? ' <i>(Niveau expert !)</i>' : '') });
    save();
    dialog(intro, () => { R.idle = 0; });
  }

  const FLOOR_INTRO = {
    1: () => [{ who: 'plume', text: 'Bienvenue dans <b>les Catacombes des Noms</b> ! Ici dorment les noms qui ont oublié qui ils sont. On va les aider à se souvenir !' }],
    2: () => [{ who: 'plume', text: 'Voici <b>la Tour du Sablier</b> ! Les éclats du Sablier sont partout : passé, présent, futur… tout est mélangé. On remet de l\'ordre ?' }],
    3: () => [{ who: 'plume', text: 'Ça chauffe ! Voici <b>la Forge des Verbes</b>. Ici, on forge les phrases : chaque phrase a un <b>sujet</b> (qui fait l\'action) et un <b>verbe</b> (l\'action).' },
      { who: 'plume', text: 'Et chaque verbe a un nom de famille : son <b>infinitif</b>. Je pars → partir !' }],
    4: () => [{ who: 'plume', text: 'Le <b>Labyrinthe Mêle-Tout</b> ! Zarbor a tout mélangé ici : les noms, les temps, les sujets ET les verbes. Les énigmes seront plus difficiles…' }, { who: 'plume', text: 'Mais je crois en toi ! Remplis le Sceau et la porte de Zarbor s\'ouvrira.', mood: null }],
  };

  /* ---------- Fin d'étage : camp de repos ---------- */
  function endFloor() {
    const done = SV.floor;
    SV.floor++; SV.roomInFloor = 0; SV.remed = null;
    save();
    if (done >= LAST) return bossGate();
    camp(done);
  }
  function camp(doneFloor) {
    show('camp');
    const next = ART.THEMES[SV.floor];
    $('#scr-camp').innerHTML = `
      <div class="campbox">
        <h2>Camp de repos</h2>
        <p class="sub">Étage ${doneFloor} terminé ! Le Sceau brille de mille feux.</p>
        <div class="campscene">
          <div class="campfire">${ART.icon('flame')}</div>
          <div class="cs-hero">${ART.hero(SV.avatar, SV.hat)}</div>
          <div class="cs-pet">${ART.plume(SV.acc)}</div>
          <div class="cs-champi">${ART.champi()}</div>
        </div>
        <div class="camprow">
          <button class="big" id="kShop">${ART.icon('gem', 'mini')} Boutique de Champi</button>
          <button class="big" id="kBook">${ART.icon('book', 'mini')} Grimoire</button>
        </div>
        <button class="big primary" id="kGo">Descendre : ${next.name}</button>
      </div>`;
    $('#kShop').onclick = shop;
    $('#kBook').onclick = grimoire;
    $('#kGo').onclick = () => nextRoom();
    dialog([
      { who: 'plume', text: 'Ouf ! Une pause bien méritée au coin du feu. Tu as gagné <b>' + SV.gems + ' gemmes</b> en tout !' },
      { who: 'champi', text: 'Bienvenue, bienvenue ! Un chapeau ? Un chapeau, c\'est un nom commun… mais <b>ton</b> chapeau, il sera unique !' },
    ]);
  }
  function bossGate() {
    show('camp');
    $('#scr-camp').innerHTML = `<div class="campbox gate">
        <h2>La Porte du Sceau</h2>
        <p class="sub">Le Sceau est complet. Derrière cette porte : le Trône de Zarbor.</p>
        <div class="campscene"><div class="cs-hero">${ART.hero(SV.avatar, SV.hat)}</div><div class="cs-pet">${ART.plume(SV.acc)}</div><div class="cs-door">${ART.door('open')}</div></div>
        <div class="camprow"><button class="big" id="kShop">${ART.icon('gem', 'mini')} Boutique</button><button class="big" id="kBook">${ART.icon('book', 'mini')} Réviser le Grimoire</button></div>
        <button class="big primary" id="kGo">Affronter Zarbor !</button></div>`;
    $('#kShop').onclick = shop; $('#kBook').onclick = grimoire;
    $('#kGo').onclick = () => window.BOSS.start('boss');
    dialog([{ who: 'plume', text: 'Le Sceau brille… ' + G('tu es prête', 'tu es prêt') + ' ! Pour battre Zarbor, il faudra utiliser <b>le bon pouvoir</b>, et vite !' },
      { who: 'plume', text: '<b>Couronne</b> pour un nom propre, <b>Bouclier</b> pour un nom commun. <b>Pierre</b> pour le passé, <b>Vent</b> pour le présent, <b>Flamme</b> pour le futur. Et pour les sujets, les verbes et les infinitifs, touche directement le bon mot !' },
      { who: 'plume', text: 'Tu peux relire le Grimoire avant d\'y aller !' }]);
  }

  /* ================= Modales : Grimoire, boutique, parent, menu ================= */
  function grimoire() {
    const ids = Object.keys(CARDS);
    modal(`<h2>${ART.icon('book', 'mini')} Le Grimoire</h2><p class="sub">Tes pages de leçon. Relis-les avant le contrôle !</p>
      <div class="cards">${ids.map((id) => SV.cards.includes(id) || DEBUG ? `<button class="cardbtn" data-id="${id}">${ART.icon(CARDS[id].icon)}<span>${CARDS[id].title}</span></button>` : `<div class="cardbtn locked">${ART.icon('lock')}<span>Page mystère</span></div>`).join('')}</div>
      <div id="cardView"></div>`, 'wide');
    $$('.cardbtn[data-id]').forEach((b) => b.onclick = () => {
      $('#cardView').innerHTML = cardHTML(b.dataset.id) + `<button class="small" id="cardRead">${ART.icon('speaker', 'mini')} Lire à voix haute</button>`;
      $('#cardRead').onclick = () => { const c = CARDS[b.dataset.id]; const v = AUDIO.voice; AUDIO.voice = true; AUDIO.speak(c.title + '. ' + c.text + '. Exemples : ' + c.ex); AUDIO.voice = v; };
    });
  }
  function shop() {
    const row = (kind, id, it) => {
      const owned = SV.owned.includes(id), worn = (kind === 'hat' ? SV.hat : SV.acc) === id;
      return `<div class="shopitem ${worn ? 'worn' : ''}"><div class="sprev">${kind === 'hat' ? ART.hero(SV.avatar, id) : ART.plume(id)}</div><b>${it.name}</b>
        <button class="small ${owned ? '' : 'buy'}" data-k="${kind}" data-id="${id}" ${!owned && SV.gems < it.price ? 'disabled' : ''}>${owned ? (worn ? 'Retirer' : 'Porter') : it.price + ' ' + ART.icon('gem', 'mini')}</button></div>`;
    };
    modal(`<h2>${ART.champi()} Boutique du Marchand Champi</h2><p class="sub">Tu as <b>${SV.gems}</b> ${ART.icon('gem', 'mini')}. Chaque salle parfaite rapporte plus de gemmes !</p>
      <h3>Pour toi</h3><div class="shop">${Object.entries(ART.HATS).map(([id, it]) => row('hat', id, it)).join('')}</div>
      <h3>Pour Plume</h3><div class="shop">${Object.entries(ART.PET_ACC).map(([id, it]) => row('acc', id, it)).join('')}</div>`, 'wide shopm');
    $$('#mbox [data-id]').forEach((b) => b.onclick = () => {
      const id = b.dataset.id, kind = b.dataset.k, it = (kind === 'hat' ? ART.HATS : ART.PET_ACC)[id];
      if (!SV.owned.includes(id)) { if (SV.gems < it.price) return; SV.gems -= it.price; SV.owned.push(id); AUDIO.S.crown(); }
      else AUDIO.S.pick();
      if (kind === 'hat') SV.hat = SV.hat === id ? null : id; else SV.acc = SV.acc === id ? null : id;
      save(); shop(); refreshScenes();
    });
  }
  function refreshScenes() {
    if (screen === 'game' && R) drawActors(true);
    $$('.cs-hero').forEach((e) => e.innerHTML = ART.hero(SV.avatar, SV.hat));
    $$('.cs-pet').forEach((e) => e.innerHTML = ART.plume(SV.acc));
    hud();
  }
  function parent() {
    const rows = ALL_SKILLS.map((s) => {
      const m = Math.round(SV.mastery[s] * 100), st = SV.stats[s];
      return `<div class="prow"><span>${SKILL_NAMES[s]}</span><div class="pbar"><i style="width:${m}%;background:${m >= 70 ? '#4fbf9a' : m >= 45 ? '#f0b44c' : '#ef6f8f'}"></i></div><b>${m} %</b><small>${st.rooms} salle${st.rooms > 1 ? 's' : ''} · ${st.ko} erreur${st.ko > 1 ? 's' : ''}</small></div>`;
    }).join('');
    const mins = Math.round(SV.time / 60);
    const mist = SV.mistakes.slice(0, 15).map((x) => `<li><b>${SKILL_NAMES[x.skill]}</b> — « ${esc(x.item)} » → <span>${esc(x.why)}</span></li>`).join('') || '<li>Aucune erreur pour l\'instant.</li>';
    modal(`<h2>Espace parent</h2>
      <p class="sub">Joueur : <b>${esc(SV.name || '—')}</b> · ${SV.totalRooms} salles · ${SV.stars} étoiles · ${mins} min de jeu · meilleure série ${SV.bestStreak}${SV.bossWon ? ' · Zarbor vaincu' : ''}</p>
      <h3>Maîtrise par notion</h3><div class="prows">${rows}</div>
      <p class="note">Vert : acquis · orange : en cours · rose : à revoir. Les notions faibles reviennent plus souvent en jeu.</p>
      <h3>Dernières erreurs (avec l'explication donnée)</h3><ul class="mist">${mist}</ul>
      <h3>Reprendre à un étage</h3><p class="note">Si la progression a été perdue (autre appareil, cache effacé…), choisis l'étage où reprendre.</p>
      <div class="trow">${[1, 2, 3, 4].map((f) => `<button class="small" data-floor="${f}">Étage ${f}</button>`).join('')}<button class="small" data-floor="5">Zarbor</button></div>
      <div class="danger"><button class="small" id="pReset">Effacer la sauvegarde</button><span id="pConfirm"></span></div>`, 'wide');
    $$('[data-floor]').forEach((b) => b.onclick = () => {
      const f = +b.dataset.floor;
      SV.floor = f; SV.roomInFloor = 0; SV.remed = null; SV.hist = [];
      // les étages déjà passés : intro vue, notions vues et considérées comme en bonne voie
      for (let i = 1; i < Math.min(f, 5); i++) {
        SV.introDone['f' + i] = true;
        FLOORS[i].skills.forEach((sk) => { if (!SV.seen.includes(sk)) SV.seen.push(sk); if (!SV.cards.includes(sk)) SV.cards.push(sk); if (SV.mastery[sk] < 0.6) SV.mastery[sk] = 0.6; });
      }
      save(); closeModal();
      if (!SV.started) createScreen(); // sauvegarde vide : on recrée le personnage, puis direction l'étage choisi
      else continueGame();
    });
    $('#pReset').onclick = () => {
      $('#pConfirm').innerHTML = ' Sûr ? <button class="small" id="pYes">Oui, tout effacer</button>';
      $('#pYes').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} SV = fresh(); save(); closeModal(); titleScreen(); };
    };
  }
  function menu() {
    if (dlg) return;
    modal(`<h2>Pause</h2><div class="menucol">
      <button class="big" id="mRes">Reprendre</button>
      <button class="big" id="mBook">${ART.icon('book', 'mini')} Grimoire</button>
      <button class="big" id="mShop">${ART.icon('gem', 'mini')} Boutique</button>
      <button class="big" id="mPar">Espace parent</button>
      <button class="big" id="mTitle">Retour au titre</button></div>
      <p class="note">Ta progression est sauvegardée automatiquement.</p>`);
    $('#mRes').onclick = closeModal; $('#mBook').onclick = grimoire; $('#mShop').onclick = shop; $('#mPar').onclick = parent;
    $('#mTitle').onclick = () => { closeModal(); if (window.BOSS) window.BOSS.stop(); titleScreen(); };
  }

  /* ================= Titre, création, prologue ================= */
  function titleScreen() {
    show('title');
    const can = SV.started;
    $('#scr-title').innerHTML = `
      <div class="sky"><div class="moon"></div>${Array.from({ length: 40 }, (_, i) => `<i class="star" style="left:${(i * 37) % 100}%;top:${(i * 53) % 60}%;animation-delay:${(i % 7) * 0.4}s"></i>`).join('')}</div>
      <div class="castle">${ART.castle()}</div>
      <div class="titlebox">
        <h1>Grimoria</h1>
        <p class="tag">Le Donjon des Mots Perdus</p>
        <div class="tscene"><div class="t-hero">${ART.hero(SV.avatar, SV.hat)}</div><div class="t-pet">${ART.plume(SV.acc)}</div><div class="t-zar">${ART.zarbor()}</div></div>
        <div class="tbtns">
          ${can ? `<button class="big primary" id="tCont">Continuer l'aventure</button>` : ''}
          <button class="big ${can ? '' : 'primary'}" id="tNew">Nouvelle aventure</button>
          ${SV.bossWon ? `<button class="big" id="tArena">${ART.icon('flame', 'mini')} Arène de Zarbor</button>` : ''}
          <div class="trow"><button class="small" id="tBook">Grimoire</button><button class="small" id="tPar">Espace parent</button></div>
        </div>
        <p class="lessons">Révisions : nom commun et nom propre · passé, présent, futur · sujet, verbe et infinitif</p>
      </div>`;
    if (can) $('#tCont').onclick = () => { AUDIO.unlock(); continueGame(); };
    $('#tNew').onclick = () => { AUDIO.unlock(); if (can) confirmNew(); else createScreen(); };
    if (SV.bossWon) $('#tArena').onclick = () => { AUDIO.unlock(); window.BOSS.start('arena'); };
    $('#tBook').onclick = grimoire; $('#tPar').onclick = parent;
  }
  function confirmNew() {
    modal(`<h2>Nouvelle aventure ?</h2><p>La progression actuelle sera effacée (les gemmes et les chapeaux aussi).</p><div class="menucol"><button class="big primary" id="nYes">Oui, recommencer</button><button class="big" id="nNo">Non, garder ma partie</button></div>`);
    $('#nYes').onclick = () => { SV = fresh(); save(); closeModal(); createScreen(); };
    $('#nNo').onclick = closeModal;
  }
  function continueGame() {
    try {
      if (SV.floor > LAST) return bossGate();
      busy = false; dlg = null; $('#dialog').hidden = true; R = null;
      nextRoom();
    } catch (e) {
      // ne jamais rester bloqué sur l'écran titre : on répare la position et on réessaie
      try { SV.remed = null; SV.roomInFloor = Math.min(SV.roomInFloor, 3); SV.hist = []; save(); nextRoom(); return; } catch (e2) {}
      modal(`<h2>Oups !</h2><p>Plume n'arrive pas à rouvrir la salle. Va dans <b>Espace parent → Reprendre à un étage</b>.</p><p class="note">${esc(String((e && e.message) || e))}</p><button class="big primary" id="oOk">D'accord</button>`);
      $('#oOk').onclick = closeModal;
    }
  }
  function createScreen() {
    show('create');
    let av = SV.avatar || 'knightF';
    const draw = () => {
      $('#scr-create').innerHTML = `<div class="createbox"><h2>Qui es-tu, ${G('jeune Gardienne', 'jeune Gardien')} ?</h2>
        <label class="namel">Ton prénom <input id="cName" maxlength="14" value="${esc(SV.name)}" placeholder="Écris ton prénom" autocomplete="off"></label>
        <div class="avatars">${Object.entries(ART.AVATARS).map(([id, a]) => `<button class="avbtn ${id === av ? 'sel' : ''}" data-id="${id}">${ART.hero(id)}<span>${a.name}</span></button>`).join('')}</div>
        <button class="big primary" id="cGo">C'est parti !</button></div>`;
      $$('.avbtn').forEach((b) => b.onclick = () => { SV.name = $('#cName').value; av = b.dataset.id; SV.avatar = av; SV.gender = ART.AVATARS[av].g; AUDIO.S.pick(); draw(); });
      $('#cGo').onclick = () => {
        const n = $('#cName').value.trim();
        if (!n) { $('#cName').focus(); $('#cName').classList.add('need'); return; }
        SV.name = n; SV.avatar = av; SV.gender = ART.AVATARS[av].g; SV.started = true; save(); prologue();
      };
    };
    draw();
  }
  function prologue() {
    show('story');
    const N = esc(SV.name);
    const panels = [
      { art: `<div class="p-scene">${ART.icon('crown', 'pbig')}${ART.icon('hourglass', 'pbig')}</div>`, text: 'Au royaume de Grimoria, les mots vivaient heureux. Les noms propres portaient fièrement leur couronne : <b>la majuscule</b>. Et le Grand Sablier rangeait chaque action à sa place : <b>passé, présent, futur</b>.' },
      { art: `<div class="p-scene">${ART.zarbor()}</div>`, text: 'Mais Zarbor le Mage-Mélangeur brisa le Sablier et vola les couronnes ! « Hé hé hé ! Plus personne ne saura qui est qui… ni quand se passent les choses ! »' },
      { art: `<div class="p-scene mess"><span>lisa ?</span><span>Demain, je mangeais hier…</span><span>paris</span></div>`, text: 'Depuis, c\'est la pagaille : on dit « Demain, je mangeais hier » et la petite lisa a perdu sa majuscule !' },
      { art: `<div class="p-scene">${ART.hero(SV.avatar, SV.hat)}${ART.plume(SV.acc)}</div>`, text: 'Le Grand Grimoire t\'a ' + G('choisie', 'choisi') + ', <b>' + N + '</b>. Avec Plume, le bébé dragon né d\'une goutte d\'encre, descends dans le Donjon des Mots Perdus et rends au royaume ses couronnes et son Sablier !' },
    ];
    let i = 0;
    const draw = () => {
      const p = panels[i];
      $('#scr-story').innerHTML = `<div class="storybox"><div class="panel">${p.art}</div><p>${p.text}</p>
        <div class="srow"><button class="small" id="sSkip">Passer</button><span class="dots">${panels.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</span><button class="big primary" id="sNext">${i === panels.length - 1 ? 'Entrer dans le donjon' : 'Suite'}</button></div></div>`;
      AUDIO.speak(p.text);
      $('#sNext').onclick = () => { AUDIO.S.page(); i++; if (i >= panels.length) start(); else draw(); };
      $('#sSkip').onclick = start;
    };
    const start = () => {
      AUDIO.hush();
      dialog([{ who: 'plume', text: 'Coucou ' + N + ' ! Moi, c\'est <b>Plume</b> ! Je vais t\'accompagner tout au long de l\'aventure.' },
        { who: 'plume', text: 'Pour te déplacer, <b>touche une case</b> ou utilise les <b>flèches</b> du clavier. Pour agir sur un objet, avance dessus !' },
        { who: 'plume', text: 'Si tu bloques, appuie sur <b>mon bouton</b> en haut (ou la touche H) : je te donnerai un indice. Prêt' + G('e', '') + ' ?', end: 'Prêt' + G('e', '') + ' !' }], () => nextRoom());
    };
    draw();
  }

  /* ================= Clavier ================= */
  const KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], z: [0, -1], w: [0, -1], s: [0, 1], q: [-1, 0], a: [-1, 0], d: [1, 0] };
  document.addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    AUDIO.unlock();
    if (dlg && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); dlg.next(); return; }
    if (!$('#modal').hidden) { if (e.key === 'Escape') closeModal(); return; }
    if (screen === 'boss' && window.BOSS) { window.BOSS.key(e); return; }
    if (screen !== 'game') return;
    const k = KEYS[e.key] || KEYS[e.key.toLowerCase()];
    if (k) { e.preventDefault(); clearInterval(walkTimer); tryMove(k[0], k[1]); return; }
    if (e.key === 'h' || e.key === 'H') help();
    if (e.key === 'Escape') menu();
    if (DEBUG && e.key === 'n' && R && !R.solved) { R.ents.forEach((x) => { if (x.item && x.item.correct) x.done = true; if (x.kind === 'orb') x.done = true; }); solve(R.p.mech === 'choose'); }
    if (DEBUG && e.key === 'b') { SV.floor = LAST + 1; window.BOSS.start('boss'); }
  });

  /* ================= Boutons HUD ================= */
  $('#btnHelp').onclick = help;
  $('#btnBook').onclick = grimoire;
  $('#btnMenu').onclick = menu;
  $('#btnSfx').onclick = () => { SV.sfx = AUDIO.sfx = !SV.sfx; save(); hud(); };
  $('#btnVoice').onclick = () => { SV.voice = AUDIO.voice = !SV.voice; if (!SV.voice) AUDIO.hush(); save(); hud(); };
  $('#readBtn').onclick = () => { if (!R) return; const v = AUDIO.voice; AUDIO.voice = true; AUDIO.speak(R.p.prompt); AUDIO.voice = v; };
  $('#btnHelp').innerHTML = ART.plume(SV.acc) + '<span>Aide</span>';

  /* ================= Boucle : inactivité & temps ================= */
  setInterval(() => {
    if (document.hidden) return;
    if (['game', 'boss', 'camp'].includes(screen)) SV.time += 1;
    if (screen === 'game' && R && !R.solved && !dlg && $('#modal').hidden) {
      R.idle++;
      if (R.idle === 25 && !R.idleWarned) { R.idleWarned = true; bubble('Besoin d\'un coup de patte ? Appuie sur mon bouton <b>Aide</b> (ou la touche H) !', null, 6000); }
    }
    if (SV.time % 10 === 0) save();
  }, 1000);

  /* ================= API partagée avec le duel ================= */
  window.G = {
    get SV() { return SV; }, save, show, dialog, bubble, toast, modal, closeModal, esc, G, titleScreen, grimoire, menu,
    gainXp, cardHTML, hud, isDialog: () => !!dlg,
    victory() { SV.bossWon = true; save(); },
  };
  if (DEBUG) window.__dbg = { room: () => R, T: () => T, setSV: (f) => { f(SV); save(); } };
  titleScreen();
  cloudInit();
})();
