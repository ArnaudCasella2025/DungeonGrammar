/* Grimoria — duel final contre Zarbor et Arène (mode infini). */
(function () {
  const { ART, CONTENT, AUDIO } = window;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const POWERS = {
    propre: { name: 'Couronne d\'or', sub: 'Nom propre', icon: 'crown', col: '#ffd166', key: '1' },
    commun: { name: 'Bouclier d\'argent', sub: 'Nom commun', icon: 'shield', col: '#9ab8de', key: '2' },
    passe: { name: 'Pierre ancienne', sub: 'Passé', icon: 'stone', col: '#b08968', key: '3' },
    present: { name: 'Souffle du vent', sub: 'Présent', icon: 'wind', col: '#a8dcff', key: '4' },
    futur: { name: 'Flamme future', sub: 'Futur', icon: 'fire', col: '#ff8a3d', key: '5' },
  };
  const ALLK = ['nom', 'temps', 'sujet', 'verbe', 'infinitif'];
  const PHASES = [
    { kinds: ['nom'], title: 'Phase 1 · Les noms', powers: ['propre', 'commun'], hits: 5, time: 16, level: 2 },
    { kinds: ['temps'], title: 'Phase 2 · Les temps', powers: ['passe', 'present', 'futur'], hits: 5, time: 18, level: 2 },
    { kinds: ['sujet', 'verbe', 'infinitif'], title: 'Phase 3 · Sujets et verbes', powers: [], hits: 5, time: 20, level: 2 },
    { kinds: ALLK, title: 'Phase 4 · Le Grand Mélange', powers: Object.keys(POWERS), hits: 6, time: 18, level: 3 },
  ];
  const SKILL_OF = { nom: 'nom_type', temps: 'temps_phrase', sujet: 'sujet', verbe: 'verbe', infinitif: 'infinitif' };
  const WORD_COL = '#b48cff';
  const TOTAL = PHASES.reduce((a, p) => a + p.hits, 0);
  let B = null, tmr = 0;

  function el(id) { return document.getElementById(id); }
  function render() {
    const S = G.SV;
    $('#scr-boss').innerHTML = `
      <div class="bsky">${Array.from({ length: 30 }, (_, i) => `<i class="star" style="left:${(i * 41) % 100}%;top:${(i * 29) % 70}%;animation-delay:${(i % 5) * 0.5}s"></i>`).join('')}</div>
      <div class="btop">
        <div class="bname">${B.mode === 'arena' ? 'Arène de Zarbor' : 'Zarbor le Mage-Mélangeur'}</div>
        ${B.mode === 'arena' ? `<div class="score">Score <b id="bScore">0</b> · Record <b>${S.arenaBest}</b></div>` : `<div class="hp"><i id="hpFill"></i></div>`}
        <div class="phase" id="bPhase"></div>
      </div>
      <div id="bZar" class="bzar">${ART.zarbor()}</div>
      <div class="spell" id="bSpell"><div class="ssub" id="bSub"></div><div class="stext" id="bText">…</div><div class="timer"><i id="bTime"></i></div><div class="sfeed" id="bFeed"></div></div>
      <div class="bbottom">
        <div id="bHero" class="bhero">${ART.hero(S.avatar, S.hat)}</div><div class="bpet">${ART.plume(S.acc)}</div>
        <div class="hearts" id="bHearts"></div><div class="combo" id="bCombo"></div>
      </div>
      <div class="powers" id="bPowers"></div>
      <button class="small bquit" id="bQuit">Quitter</button>`;
    el('bPowers').addEventListener('pointerdown', (e) => { const b = e.target.closest('.pw'); if (!b) return; e.preventDefault(); answer(b.dataset.k); });
    el('bQuit').onclick = () => { stop(); G.titleScreen(); };
  }
  function hud() {
    const ph = PHASES[B.phase];
    el('bPhase').textContent = B.mode === 'arena' ? 'Vitesse ' + (Math.round((9 / B.tmax) * 10) / 10) + '×' : ph.title;
    if (el('hpFill')) el('hpFill').style.width = (100 * (1 - B.dealt / TOTAL)) + '%';
    if (el('bScore')) el('bScore').textContent = B.score;
    el('bHearts').innerHTML = Array.from({ length: B.maxHearts }, (_, i) => ART.icon(i < B.hearts ? 'heart' : 'heartEmpty', 'hrt')).join('');
    el('bCombo').innerHTML = B.combo >= 2 ? 'Combo ×' + B.combo : '';
  }
  // Boutons de réponse : pouvoirs (noms, temps) ou mots à toucher (sujet, verbe, infinitif)
  function drawButtons(q) {
    const ph = PHASES[B.phase];
    const esc = G.esc;
    if (q && q.choices) {
      el('bPowers').className = 'powers words';
      el('bPowers').innerHTML = q.choices.map((c, i) => `<button class="pw word" data-k="${esc(c)}" data-key="${i + 1}" style="--c:${WORD_COL}"><span class="kbd">${i + 1}</span><b>${esc(c)}</b></button>`).join('');
      return;
    }
    const allowed = B.mode === 'arena' || ph.powers.length === 5 ? Object.keys(POWERS) : ph.powers;
    el('bPowers').className = 'powers';
    el('bPowers').innerHTML = allowed.map((k) => { const p = POWERS[k]; return `<button class="pw" data-k="${k}" data-key="${p.key}" style="--c:${p.col}"><span class="kbd">${p.key}</span>${ART.icon(p.icon)}<b>${p.sub}</b><small>${p.name}</small></button>`; }).join('');
  }

  function start(mode) {
    stop();
    const S = G.SV;
    B = { mode, phase: 0, phaseHits: 0, dealt: 0, hearts: mode === 'arena' ? 3 : 5, maxHearts: mode === 'arena' ? 3 : 5, combo: 0, score: 0, answered: 0, correct: 0, mistakes: [], q: null, open: false, tmax: 9, left: 0 };
    G.show('boss');
    render(); hud();
    if (mode === 'arena') {
      B.tmax = 8;
      G.dialog([{ who: 'zarbor', mood: 'nice', text: 'Bienvenue dans mon Arène, ' + G.esc(S.name) + ' ! Ici, ça ne s\'arrête jamais : noms, temps, sujets et verbes, de plus en plus vite. Record actuel : <b>' + S.arenaBest + '</b>.' }], () => next());
      return;
    }
    G.dialog([
      { who: 'zarbor', text: 'Hé hé hé ! Alors c\'est toi, ' + G.G('la petite Gardienne', 'le petit Gardien') + ' ? Tu crois connaître tes noms ? Pare donc ceci !' },
      { who: 'plume', text: 'Zarbor va lancer des mots. Nom propre : <b>Couronne</b> (touche 1). Nom commun : <b>Bouclier</b> (touche 2). Vite, avant la fin du sablier !' },
    ], () => phaseStart());
  }
  function phaseStart() {
    const ph = PHASES[B.phase];
    B.tmax = ph.time; B.phaseHits = 0;
    hud();
    G.toast('<b>' + ph.title + '</b>', 1600);
    setTimeout(next, 900);
  }
  function next() {
    if (!B) return;
    const ph = PHASES[B.phase];
    const kinds = B.mode === 'arena' ? ALLK : ph.kinds;
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const level = B.mode === 'arena' ? (B.score > 12 ? 3 : 2) : ph.level;
    B.q = CONTENT.duelQuestion(kind, level);
    el('bSub').textContent = B.q.sub;
    el('bText').textContent = B.q.text;
    el('bFeed').innerHTML = '';
    el('bSpell').className = 'spell show k-' + kind;
    drawButtons(B.q);
    el('bZar').classList.add('cast'); setTimeout(() => el('bZar') && el('bZar').classList.remove('cast'), 500);
    AUDIO.S.zarbor();
    // temps de lecture : bonus pour les phrases longues (hors arène)
    B.qmax = B.tmax + (B.mode === 'arena' ? 0 : Math.max(0, (B.q.text.length - 30) * 0.08));
    B.left = B.qmax; B.open = true; B.t0 = performance.now();
    let lastSec = Math.ceil(B.left);
    clearInterval(tmr);
    tmr = setInterval(() => {
      if (!B || !B.open) return;
      if (G.isDialog() || !$('#modal').hidden) { B.t0 = performance.now() - (B.qmax - B.left) * 1000; return; }
      B.left = B.qmax - (performance.now() - B.t0) / 1000;
      const f = Math.max(0, B.left / B.qmax);
      el('bTime').style.width = f * 100 + '%';
      el('bTime').style.background = f > 0.5 ? '#7fe0c3' : f > 0.25 ? '#ffd166' : '#ff6f91';
      const s = Math.ceil(B.left);
      if (s !== lastSec && s <= 3 && s > 0) AUDIO.S.tick();
      lastSec = s;
      if (B.left <= 0) answer(null);
    }, 40);
  }
  function fly(fromEl, toEl, html, cls, done) {
    const host = $('#scr-boss'); const hr = host.getBoundingClientRect();
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const p = document.createElement('div');
    p.className = 'proj ' + cls; p.innerHTML = html;
    p.style.left = (a.left - hr.left + a.width / 2) + 'px'; p.style.top = (a.top - hr.top + a.height / 3) + 'px';
    host.appendChild(p);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      p.style.transform = `translate(${b.left - a.left + (b.width - a.width) / 2}px, ${b.top - a.top + (b.height - a.height) / 3}px) scale(1.4) rotate(360deg)`;
    }));
    setTimeout(() => { p.remove(); done && done(); }, 520);
  }
  function answer(k) {
    if (!B || !B.open) return;
    const ph = PHASES[B.phase];
    if (k && !Array.from(el('bPowers').children).some((b) => b.dataset.k === k)) return;
    B.open = false; clearInterval(tmr);
    const used = (performance.now() - B.t0) / 1000;
    const ok = k === B.q.answer;
    B.answered++;
    const right = POWERS[B.q.answer] || { name: 'Éclair du Verbe', sub: '« ' + G.esc(B.q.answer) + ' »', icon: 'wand' };
    if (ok) {
      B.correct++; B.combo++;
      B.score += 1 + Math.floor(B.combo / 3);
      AUDIO.S.spell(k);
      el('bFeed').innerHTML = '<span class="ok">' + right.name + ' !</span>';
      fly(el('bHero'), el('bZar'), ART.icon(right.icon), 'pp', () => {
        if (!B) return;
        el('bZar').innerHTML = ART.zarbor('hurt'); el('bZar').classList.add('hit');
        setTimeout(() => { if (B && el('bZar')) { el('bZar').innerHTML = ART.zarbor(); el('bZar').classList.remove('hit'); } }, 450);
        if (B.mode === 'arena') { B.tmax = Math.max(2.8, B.tmax * 0.96); hud(); setTimeout(next, 650); return; }
        // adaptatif : plus rapide si réponse vive
        if (used < B.tmax * 0.35) B.tmax = Math.max(ph.time * 0.75, B.tmax * 0.95);
        B.dealt++; B.phaseHits++; hud();
        if (B.phaseHits >= ph.hits) return setTimeout(phaseEnd, 600);
        setTimeout(next, 650);
      });
    } else {
      B.combo = 0; B.hearts--;
      B.mistakes.push({ text: B.q.text, answer: right.sub, why: B.q.why });
      const s = G.SV; s.mistakes.unshift({ skill: SKILL_OF[B.q.kind], item: B.q.text, why: B.q.why, t: Date.now() }); s.mistakes = s.mistakes.slice(0, 40);
      el('bFeed').innerHTML = '<span class="ko">' + (k ? 'Raté !' : 'Trop tard !') + ' C\'était <b>' + right.sub + '</b>. ' + G.esc(B.q.why) + '</span>';
      fly(el('bZar'), el('bHero'), '<i class="zorb"></i>', 'zp', () => {
        if (!B) return;
        AUDIO.S.hurt(); el('bHero').classList.add('hit'); setTimeout(() => el('bHero') && el('bHero').classList.remove('hit'), 450);
        if (B.mode !== 'arena') B.tmax = Math.min(PHASES[B.phase].time + 6, B.tmax * 1.2);
        hud();
        if (B.hearts <= 0) return setTimeout(defeat, 900);
        setTimeout(next, 2600);
      });
    }
  }
  function phaseEnd() {
    B.phase++;
    if (B.phase >= PHASES.length) return victory();
    const lines = B.phase === 1
      ? [{ who: 'zarbor', mood: 'hurt', text: 'Grrr… Tu connais tes noms ! Mais le temps ? Hier, demain, tout ça, c\'est pareil !' },
        { who: 'plume', text: 'Maintenant, des phrases ! <b>Pierre</b> pour le passé (3), <b>Vent</b> pour le présent (4), <b>Flamme</b> pour le futur (5).' }]
      : B.phase === 2
      ? [{ who: 'zarbor', mood: 'hurt', text: 'Hmpf ! Et mes phrases ? Tu sauras dire QUI fait l\'action, et QUELLE est l\'action ?' },
        { who: 'plume', text: 'Zarbor demande le <b>sujet</b>, le <b>verbe</b> ou l\'<b>infinitif</b>. Lis bien la question, puis touche le bon mot (touches 1 à 4) !' }]
      : [{ who: 'zarbor', mood: 'hurt', text: 'Assez ! Voici mon sort ultime : <b>le Grand Mélange</b> !' },
        { who: 'plume', text: 'Tout est mélangé, et plus vite ! Lis bien la question en haut de la carte : nom, temps, sujet, verbe ou infinitif ? Tu peux le faire !' }];
    G.dialog(lines, phaseStart);
  }
  function defeat() {
    B.open = false;
    if (B.mode === 'arena') return arenaOver();
    const list = B.mistakes.slice(-6).map((m) => `<li>« ${G.esc(m.text)} » → <b>${m.answer}</b><br><span>${G.esc(m.why)}</span></li>`).join('');
    G.dialog([{ who: 'zarbor', text: 'Hé hé hé ! Tu n\'as plus de cœurs ! Reviens quand tu veux… si tu oses !' }, { who: 'plume', mood: 'sad', text: 'Pas grave ! J\'ai noté tes erreurs. On les relit ensemble, et on prend notre revanche ?' }], () => {
      G.modal(`<h2>Revue avec Plume</h2><ul class="mist">${list}</ul><div class="menucol"><button class="big primary" id="rAgain">Revanche ! (même phase)</button><button class="big" id="rBook">Relire le Grimoire</button></div>`);
      el('rAgain').onclick = () => { G.closeModal(); B.hearts = B.maxHearts; B.mistakes = []; B.dealt -= B.phaseHits; B.phaseHits = 0; hud(); phaseStart(); };
      el('rBook').onclick = () => { G.grimoire(); };
    });
  }
  function arenaOver() {
    const S = G.SV; const best = B.score > S.arenaBest;
    if (best) S.arenaBest = B.score;
    S.gems += B.score; G.save();
    G.modal(`<h2>${best ? 'Nouveau record !' : 'Fin du duel'}</h2><p class="bigscore">${B.score}</p><p>Record : <b>${S.arenaBest}</b> · +${B.score} gemmes · ${B.correct}/${B.answered} bonnes réponses</p>
      <div class="menucol"><button class="big primary" id="aAgain">Rejouer</button><button class="big" id="aTitle">Retour au titre</button></div>`);
    el('aAgain').onclick = () => { G.closeModal(); start('arena'); };
    el('aTitle').onclick = () => { G.closeModal(); stop(); G.titleScreen(); };
  }
  function victory() {
    const S = G.SV;
    AUDIO.S.win();
    el('bZar').innerHTML = ART.zarbor('nice');
    G.victory(); G.gainXp(100); S.gems += 100; G.save();
    const acc = Math.round((100 * B.correct) / Math.max(1, B.answered));
    G.dialog([
      { who: 'zarbor', mood: 'nice', text: 'Snif… Tu as gagné… En fait… je n\'ai jamais compris la différence entre hier et demain. Ni pourquoi « paris » voulait une majuscule…' },
      { who: 'hero', text: 'Je vais t\'expliquer ! Paris est une ville précise : c\'est un nom propre, il porte une couronne. Et hier, c\'est le passé ; demain, le futur !' },
      { who: 'zarbor', mood: 'nice', text: 'Oh ! Alors… <b>plus tard</b>, je serai un gentil mage ! … C\'est du futur, ça ?' },
      { who: 'plume', text: 'Plume de plume ! Oui, c\'est du <b>futur</b> ! Regarde : le Sablier se reforme et les couronnes retournent sur les noms propres !' },
    ], () => diploma(acc));
  }
  function diploma(acc) {
    stop();
    const S = G.SV;
    const d = new Date();
    const date = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    G.show('end');
    $('#scr-end').innerHTML = `<div class="diploma">
      <div class="dhead">${ART.icon('crown')}${ART.icon('hourglass')}</div>
      <h2>Diplôme de ${G.G('Gardienne', 'Gardien')} du Grimoire</h2>
      <p class="dname">${G.esc(S.name)}</p>
      <p>a vaincu Zarbor le Mage-Mélangeur et rendu au royaume de Grimoria ses couronnes et son Sablier.</p>
      <div class="dstats"><div><b>${S.totalRooms}</b><span>salles</span></div><div><b>${S.stars}</b><span>étoiles</span></div><div><b>${acc} %</b><span>précision au duel</span></div><div><b>${S.bestStreak}</b><span>meilleure série</span></div></div>
      <div class="dscene">${ART.hero(S.avatar, S.hat)}${ART.plume(S.acc)}${ART.zarbor('nice')}</div>
      <p class="ddate">Le ${date}</p>
      <p class="note">Nouveau : l'Arène de Zarbor est ouverte pour s'entraîner encore avant le contrôle !</p>
      <div class="menucol row"><button class="big primary" id="dArena">Aller à l'Arène</button><button class="big" id="dTitle">Retour au titre</button></div></div>`;
    el('dArena').onclick = () => start('arena');
    el('dTitle').onclick = () => G.titleScreen();
  }
  function stop() { clearInterval(tmr); if (B) B.open = false; B = null; }
  function key(e) {
    if (G.isDialog() || !B) return;
    const b = Array.from(document.querySelectorAll('#bPowers .pw')).find((x) => x.dataset.key === e.key);
    if (b) { e.preventDefault(); b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 150); answer(b.dataset.k); }
    if (e.key === 'Escape') G.menu();
  }
  window.BOSS = { start, stop, key, resize() {} };
  if (/debug/.test(location.search + location.hash)) window.__boss = () => B;
})();
