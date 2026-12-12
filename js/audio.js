/* Grimoria — petits sons synthétisés (Web Audio) et voix (synthèse vocale). */
(function () {
  let ctx = null;
  const A = { sfx: true, voice: true };
  function ac() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(f, d = 0.12, type = 'sine', v = 0.12, when = 0, slide = 0) {
    if (!A.sfx) return; const c = ac(); if (!c) return;
    const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.03);
  }
  function noise(d = 0.2, v = 0.15, when = 0, hp = 800) {
    if (!A.sfx) return; const c = ac(); if (!c) return;
    const t = c.currentTime + when, len = Math.floor(c.sampleRate * d), b = c.createBuffer(1, len, c.sampleRate), data = b.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start(t);
  }
  const notes = (arr, step = 0.08, type = 'triangle', v = 0.1) => arr.forEach((f, i) => tone(f, step * 1.6, type, v, i * step));
  const S = {
    step: () => tone(180 + Math.random() * 40, 0.05, 'sine', 0.035),
    bump: () => tone(120, 0.08, 'square', 0.04),
    good: () => notes([660, 880, 1175], 0.07),
    bad: () => { tone(300, 0.18, 'sawtooth', 0.06, 0, -140); tone(220, 0.22, 'triangle', 0.06, 0.08, -80); },
    break: () => { noise(0.25, 0.22, 0, 1200); tone(900, 0.1, 'triangle', 0.06, 0.02, 400); },
    fire: () => { noise(0.35, 0.12, 0, 400); tone(300, 0.3, 'sawtooth', 0.04, 0, 300); },
    crown: () => notes([784, 988, 1319, 1568], 0.06, 'sine', 0.09),
    pick: () => tone(520, 0.1, 'sine', 0.08, 0, 300),
    drop: () => notes([523, 784], 0.07, 'sine', 0.09),
    bell: (i = 0) => { const f = [523, 587, 659, 784, 880][i % 5]; tone(f, 0.6, 'sine', 0.1); tone(f * 2.01, 0.4, 'sine', 0.03); },
    door: () => { tone(110, 0.3, 'triangle', 0.08, 0, 60); notes([392, 523, 659, 784], 0.07, 'sine', 0.07); },
    gem: () => notes([1319, 1760], 0.05, 'sine', 0.07),
    solve: () => notes([523, 659, 784, 1047, 1319], 0.08, 'triangle', 0.1),
    level: () => notes([523, 659, 784, 1047, 784, 1047, 1319], 0.09, 'square', 0.06),
    page: () => { noise(0.15, 0.06, 0, 2500); tone(700, 0.12, 'sine', 0.05, 0.05, 200); },
    hint: () => notes([988, 1319, 988], 0.07, 'sine', 0.06),
    spell: (k) => {
      if (k === 'fire' || k === 'futur') { noise(0.4, 0.14, 0, 300); tone(200, 0.4, 'sawtooth', 0.05, 0, 500); }
      else if (k === 'wind' || k === 'present') { noise(0.5, 0.1, 0, 2000); tone(600, 0.4, 'sine', 0.04, 0, -300); }
      else if (k === 'stone' || k === 'passe') { tone(90, 0.35, 'square', 0.08, 0, -40); noise(0.2, 0.15, 0.05, 200); }
      else if (k === 'crown' || k === 'propre') notes([1047, 1319, 1568, 2093], 0.05, 'sine', 0.08);
      else notes([392, 523, 392], 0.06, 'square', 0.06);
    },
    hurt: () => { tone(400, 0.25, 'sawtooth', 0.07, 0, -300); noise(0.2, 0.1); },
    zarbor: () => notes([300, 260, 300, 240], 0.09, 'square', 0.05),
    win: () => notes([523, 659, 784, 1047, 1319, 1568, 2093], 0.1, 'triangle', 0.1),
    tick: () => tone(1200, 0.03, 'square', 0.03),
  };
  let voice = null;
  function pickVoice() {
    try {
      const vs = speechSynthesis.getVoices().filter((v) => /^fr/i.test(v.lang));
      voice = vs.find((v) => /google|amélie|amelie|audrey|marie|hortense|julie/i.test(v.name)) || vs[0] || null;
    } catch (e) { voice = null; }
  }
  try { if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } } catch (e) {}
  function speak(html) {
    if (!A.voice || !('speechSynthesis' in window)) return;
    try {
      const txt = String(html).replace(/<[^>]+>/g, ' ').replace(/[«»]/g, '').replace(/\s+/g, ' ').trim();
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = 'fr-FR'; if (voice) u.voice = voice; u.rate = 0.95; u.pitch = 1.15;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function hush() { try { speechSynthesis.cancel(); } catch (e) {} }
  window.AUDIO = Object.assign(A, { S, speak, hush, unlock: ac });
})();
