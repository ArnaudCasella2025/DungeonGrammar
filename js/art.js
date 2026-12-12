/* Grimoria — sprites SVG heroic fantasy kawaii (tout est vectoriel). */
(function () {
  const INK = '#3a2550';
  const eyes = (cx1, cx2, cy, r = 5) => `
    <ellipse cx="${cx1}" cy="${cy}" rx="${r * 0.8}" ry="${r}" fill="${INK}"/><ellipse cx="${cx2}" cy="${cy}" rx="${r * 0.8}" ry="${r}" fill="${INK}"/>
    <circle cx="${cx1 + 1.3}" cy="${cy - 1.8}" r="${r * 0.35}" fill="#fff"/><circle cx="${cx2 + 1.3}" cy="${cy - 1.8}" r="${r * 0.35}" fill="#fff"/>
    <circle cx="${cx1 - 1.2}" cy="${cy + 1.5}" r="${r * 0.15}" fill="#fff"/><circle cx="${cx2 - 1.2}" cy="${cy + 1.5}" r="${r * 0.15}" fill="#fff"/>`;
  const blush = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="4.5" ry="2.4" fill="#ff8fb8" opacity=".75"/><ellipse cx="${x2}" cy="${y}" rx="4.5" ry="2.4" fill="#ff8fb8" opacity=".75"/>`;
  const smile = (x, y, w = 4) => `<path d="M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y}" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  const svg = (inner, vb = '0 0 100 100', cls = '') => `<svg class="${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" overflow="visible">${inner}</svg>`;
  const shadow = (cx = 50, cy = 93, rx = 24) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="5" fill="#1a0f2a" opacity=".28"/>`;

  /* ---------- Héros ---------- */
  const AVATARS = {
    knightF: { name: 'Chevalière', g: 'f', hair: '#ff9ec7', hair2: '#e46fa3', outfit: '#9ad7ff', trim: '#ffd166', cape: '#ff6f91', weapon: 'sword', style: 'pigtails' },
    mageF: { name: 'Magicienne', g: 'f', hair: '#b48cff', hair2: '#8a5ee0', outfit: '#7fe0c3', trim: '#ffd166', cape: '#6c4ab6', weapon: 'staff', style: 'long' },
    knightM: { name: 'Chevalier', g: 'm', hair: '#ffcf6b', hair2: '#e0a53a', outfit: '#ff9e7a', trim: '#ffd166', cape: '#4a8fe0', weapon: 'sword', style: 'spiky' },
    mageM: { name: 'Magicien', g: 'm', hair: '#6fd3ff', hair2: '#3fa3d6', outfit: '#c9a7ff', trim: '#ffd166', cape: '#2e9d8a', weapon: 'staff', style: 'short' },
  };
  function hair(c, back) {
    if (back) {
      if (c.style === 'long') return `<path d="M24 38 Q22 72 32 80 L68 80 Q78 72 76 38 Z" fill="${c.hair2}"/>`;
      if (c.style === 'pigtails') return `<circle cx="22" cy="44" r="10" fill="${c.hair2}"/><circle cx="78" cy="44" r="10" fill="${c.hair2}"/><circle cx="19" cy="56" r="7" fill="${c.hair2}"/><circle cx="81" cy="56" r="7" fill="${c.hair2}"/>`;
      return '';
    }
    if (c.style === 'spiky') return `<path d="M25 36 L28 18 L37 26 L44 12 L52 24 L60 12 L65 26 L74 18 L76 36 Q62 26 50 30 Q38 26 25 36Z" fill="${c.hair}"/>`;
    if (c.style === 'short') return `<path d="M25 38 Q24 14 50 13 Q76 14 75 38 Q66 26 54 30 Q44 22 36 30 Q30 30 25 38Z" fill="${c.hair}"/>`;
    if (c.style === 'long') return `<path d="M25 40 Q22 13 50 12 Q78 13 75 40 Q70 28 58 26 Q50 33 40 27 Q30 30 25 40Z" fill="${c.hair}"/>`;
    return `<path d="M25 40 Q23 13 50 12 Q77 13 75 40 Q68 27 56 27 L50 22 L44 27 Q32 27 25 40Z" fill="${c.hair}"/><circle cx="22" cy="40" r="4" fill="${c.trim}"/><circle cx="78" cy="40" r="4" fill="${c.trim}"/>`;
  }
  const HATS = {
    crown: { name: 'Couronne royale', price: 200, draw: () => `<path d="M33 16 L36 2 L44 10 L50 0 L56 10 L64 2 L67 16 Z" fill="#ffd166" stroke="#e0a53a" stroke-width="1.5"/><circle cx="50" cy="9" r="2.5" fill="#ff6f91"/>` },
    witch: { name: 'Chapeau de sorcier', price: 250, draw: () => `<path d="M24 20 Q50 12 76 20 L66 22 Q58 -8 46 -14 Q50 4 34 22Z" fill="#6c4ab6"/><path d="M22 21 Q50 28 78 21 Q50 15 22 21Z" fill="#8a5ee0"/><path d="M52 -2 l1.5 3 3 .5-2.2 2 .6 3-2.9-1.5-2.9 1.5.6-3-2.2-2 3-.5z" fill="#ffd166"/>` },
    cat: { name: 'Oreilles de chat', price: 150, draw: () => `<path d="M28 22 L30 4 L44 16Z" fill="#fff4f8" stroke="#ff9ec7" stroke-width="2"/><path d="M72 22 L70 4 L56 16Z" fill="#fff4f8" stroke="#ff9ec7" stroke-width="2"/><path d="M32 17 L32 9 L39 15Z" fill="#ff9ec7"/><path d="M68 17 L68 9 L61 15Z" fill="#ff9ec7"/>` },
    viking: { name: 'Casque à cornes', price: 280, draw: () => `<path d="M27 26 Q27 6 50 6 Q73 6 73 26Z" fill="#b8c4d6" stroke="#8796ad" stroke-width="2"/><path d="M28 18 Q14 14 16 0 Q22 12 30 12Z" fill="#fff4dc"/><path d="M72 18 Q86 14 84 0 Q78 12 70 12Z" fill="#fff4dc"/><rect x="47" y="6" width="6" height="20" fill="#8796ad"/>` },
    flower: { name: 'Couronne de fleurs', price: 120, draw: () => [30, 40, 50, 60, 70].map((x, i) => `<circle cx="${x}" cy="${17 - (i % 2) * 3}" r="5" fill="${['#ff8fb8', '#ffd166', '#7fe0c3', '#b48cff', '#ff8fb8'][i]}"/><circle cx="${x}" cy="${17 - (i % 2) * 3}" r="1.8" fill="#fff"/>`).join('') },
    star: { name: 'Auréole étoilée', price: 400, draw: () => `<ellipse cx="50" cy="4" rx="20" ry="5" fill="none" stroke="#ffd166" stroke-width="3"/>` + [32, 50, 68].map((x) => `<path transform="translate(${x - 50} 0)" d="M50 -6 l2 4 4.5.6-3.3 3 .8 4.5L50 4l-4 2.1.8-4.5-3.3-3 4.5-.6z" fill="#fff3a8"/>`).join('') },
  };
  function hero(av, hat) {
    const c = AVATARS[av] || AVATARS.knightF;
    const weapon = c.weapon === 'sword'
      ? `<g transform="rotate(20 78 66)"><rect x="75" y="34" width="6" height="32" rx="2" fill="#e8f1ff" stroke="#9fb3d1" stroke-width="1.5"/><rect x="70" y="64" width="16" height="5" rx="2" fill="${c.trim}"/><rect x="76" y="68" width="4" height="9" rx="1.5" fill="#8a5a3c"/></g>`
      : `<rect x="77" y="38" width="4.5" height="50" rx="2" fill="#8a5a3c"/><circle cx="79" cy="36" r="7" fill="#7fe0c3" stroke="#fff" stroke-width="2"/><circle cx="77" cy="34" r="2" fill="#fff"/>`;
    return svg(`${shadow()}
      ${hair(c, true)}
      <path d="M31 60 Q50 52 69 60 L76 90 Q50 97 24 90Z" fill="${c.cape}"/>
      <rect x="38" y="82" width="9" height="11" rx="3.5" fill="#6b4a5e"/><rect x="53" y="82" width="9" height="11" rx="3.5" fill="#6b4a5e"/>
      <rect x="35" y="58" width="30" height="28" rx="11" fill="${c.outfit}"/>
      <rect x="35" y="72" width="30" height="5" fill="${c.trim}"/><circle cx="50" cy="74.5" r="3" fill="#ff6f91"/>
      <circle cx="35" cy="68" r="5.5" fill="#ffe3cf"/><circle cx="66" cy="68" r="5.5" fill="#ffe3cf"/>
      ${weapon}
      <circle cx="50" cy="38" r="25" fill="#ffe3cf"/>
      ${eyes(41, 59, 41, 5.5)}${blush(34, 66, 49)}${smile(50, 49, 3.5)}
      ${hair(c, false)}
      ${hat && HATS[hat] ? HATS[hat].draw() : ''}`, '0 0 100 100', 'spr');
  }

  /* ---------- Plume, bébé dragon ---------- */
  const PET_ACC = {
    bow: { name: 'Nœud rose', price: 80, draw: () => `<path d="M50 20 L38 13 L38 27Z M50 20 L62 13 L62 27Z" fill="#ff6f91"/><circle cx="50" cy="20" r="3.5" fill="#ff9ec7"/>` },
    glasses: { name: 'Lunettes de savant', price: 110, draw: () => `<circle cx="40" cy="46" r="8" fill="#ffffff55" stroke="${INK}" stroke-width="2"/><circle cx="60" cy="46" r="8" fill="#ffffff55" stroke="${INK}" stroke-width="2"/><path d="M48 46 L52 46" stroke="${INK}" stroke-width="2"/>` },
    scarf: { name: 'Écharpe douillette', price: 140, draw: () => `<path d="M30 62 Q50 72 70 62 L70 68 Q50 78 30 68Z" fill="#ff6f91"/><path d="M62 68 L68 84 L60 82 L56 70Z" fill="#ff8fb8"/>` },
  };
  function plume(acc, mood) {
    const m = mood === 'sad' ? `<path d="M46 58 Q50 55 54 58" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : `<path d="M44 55 Q50 62 56 55" stroke="${INK}" stroke-width="2.2" fill="#ff8fb8" stroke-linecap="round"/>`;
    return svg(`${shadow(50, 94, 18)}
      <path d="M68 74 Q90 78 88 60 Q92 52 98 50 Q90 46 86 56 Q84 70 66 66Z" fill="#5fcfae"/>
      <path d="M92 50 Q100 38 96 28 Q92 40 86 46Z" fill="#fff" stroke="#c6b8ff" stroke-width="1.2"/><path d="M94 30 L88 48" stroke="#b48cff" stroke-width="1.2"/>
      <path d="M26 44 Q8 30 10 52 Q16 48 22 56 Q24 50 30 52Z" fill="#b8f3e1" stroke="#5fcfae" stroke-width="2"/>
      <path d="M74 44 Q92 30 90 52 Q84 48 78 56 Q76 50 70 52Z" fill="#b8f3e1" stroke="#5fcfae" stroke-width="2"/>
      <ellipse cx="50" cy="66" rx="20" ry="22" fill="#7fe0c3"/>
      <ellipse cx="50" cy="72" rx="12" ry="14" fill="#fff6d6"/>
      <path d="M44 66 h12 M43 72 h14 M44 78 h12" stroke="#f3dca0" stroke-width="1.5"/>
      <ellipse cx="40" cy="88" rx="6" ry="4" fill="#5fcfae"/><ellipse cx="60" cy="88" rx="6" ry="4" fill="#5fcfae"/>
      <path d="M36 26 L32 12 L42 22Z" fill="#ffd166"/><path d="M64 26 L68 12 L58 22Z" fill="#ffd166"/>
      <circle cx="50" cy="44" r="22" fill="#7fe0c3"/>
      <path d="M44 23 Q50 16 56 23 Q50 21 44 23Z" fill="#5fcfae"/>
      ${eyes(41, 59, 45, 5.5)}${blush(34, 66, 53)}${m}
      ${acc && PET_ACC[acc] ? PET_ACC[acc].draw() : ''}`, '0 0 100 100', 'spr');
  }

  /* ---------- Zarbor ---------- */
  function zarbor(mood) {
    const face = mood === 'hurt'
      ? `<path d="M36 70 l8 6 M44 70 l-8 6 M56 70 l8 6 M64 70 l-8 6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`
      : mood === 'nice' ? `${eyes(40, 60, 72, 5)}` : `<path d="M34 66 L46 70" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><path d="M66 66 L54 70" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>${eyes(40, 60, 74, 4.5)}`;
    return svg(`${shadow(50, 96, 30)}
      <path d="M22 96 Q26 70 36 64 L64 64 Q74 70 78 96Z" fill="#7a4fd0"/>
      <path d="M46 64 L50 96 L54 64Z" fill="#ffd166" opacity=".8"/>
      <circle cx="30" cy="84" r="2" fill="#ffd166"/><circle cx="70" cy="80" r="2.5" fill="#ffd166"/><circle cx="64" cy="92" r="1.6" fill="#fff"/>
      <g transform="rotate(-25 84 70)"><rect x="82" y="50" width="4" height="34" rx="2" fill="#5b3d2e"/><path d="M84 40 l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" fill="#ffd166"/></g>
      <circle cx="18" cy="78" r="6" fill="#ffe3cf"/><circle cx="84" cy="78" r="6" fill="#ffe3cf"/>
      <circle cx="50" cy="70" r="22" fill="#ffe3cf"/>
      <circle cx="40" cy="73" r="8.5" fill="#ffffff44" stroke="#5b3d2e" stroke-width="2"/><circle cx="60" cy="73" r="8.5" fill="#ffffff44" stroke="#5b3d2e" stroke-width="2"/>
      ${face}${blush(32, 68, 82)}
      <path d="M50 82 Q40 78 34 84 Q30 88 34 90 Q36 86 40 86 Q46 86 50 84 Q54 86 60 86 Q64 86 66 90 Q70 88 66 84 Q60 78 50 82Z" fill="#fff" stroke="#d8d0e8" stroke-width="1"/>
      <path d="M50 92 Q46 96 50 99 Q54 96 50 92Z" fill="#fff"/>
      <path d="M20 54 Q50 44 80 54 Q50 62 20 54Z" fill="#5b36a8"/>
      <path d="M26 54 Q34 22 56 6 Q60 -4 72 2 Q62 4 64 12 Q70 36 74 54Z" fill="#7a4fd0"/>
      <path d="M30 46 Q50 38 70 46 L72 52 Q50 44 28 52Z" fill="#ffd166"/>
      <path d="M44 30 l2 4 4.5.6-3.3 3 .8 4.5L44 40l-4 2.1.8-4.5-3.3-3 4.5-.6z" fill="#ffd166"/>
      <path d="M62 22 a5 5 0 1 0 4 8 a4 4 0 1 1 -4 -8z" fill="#fff3a8"/>
      <circle cx="72" cy="2" r="3.5" fill="#ffd166"/>`, '0 0 100 100', 'spr');
  }

  /* ---------- Marchand Champi ---------- */
  function champi() {
    return svg(`${shadow(50, 94, 22)}
      <rect x="34" y="52" width="32" height="40" rx="14" fill="#fff4dc"/>
      ${eyes(42, 58, 66, 4.5)}${blush(36, 64, 73)}${smile(50, 74, 3)}
      <path d="M12 54 Q14 14 50 12 Q86 14 88 54 Q50 46 12 54Z" fill="#ff6f91"/>
      <circle cx="32" cy="32" r="6" fill="#fff"/><circle cx="60" cy="24" r="5" fill="#fff"/><circle cx="74" cy="40" r="4" fill="#fff"/><circle cx="46" cy="40" r="3.5" fill="#fff"/>`, '0 0 100 100', 'spr');
  }

  /* ---------- Objets ---------- */
  const VASE_COL = ['#ff9ec7', '#9ad7ff', '#b48cff', '#7fe0c3', '#ffd166', '#ffb38a'];
  function vase(i = 0, broken) {
    const c = VASE_COL[i % VASE_COL.length];
    if (broken) return svg(`${shadow(50, 90, 26)}<path d="M26 88 L34 74 L42 86Z" fill="${c}"/><path d="M48 90 L56 76 L66 88Z" fill="${c}"/><path d="M68 86 L76 78 L80 88Z" fill="${c}" opacity=".8"/><path d="M36 92 L44 84 L50 92Z" fill="${c}" opacity=".7"/>`);
    return svg(`${shadow(50, 92, 22)}
      <path d="M36 30 L64 30 L62 38 Q80 48 78 68 Q76 90 50 91 Q24 90 22 68 Q20 48 38 38Z" fill="${c}"/>
      <rect x="33" y="24" width="34" height="8" rx="4" fill="${c}" stroke="#ffffff88" stroke-width="2"/>
      <path d="M26 58 Q50 66 74 58" stroke="#ffffff99" stroke-width="3" fill="none"/>
      <ellipse cx="34" cy="50" rx="3" ry="7" fill="#fff" opacity=".45"/>
      ${eyes(42, 58, 70, 3.6)}${blush(36, 64, 76)}${smile(50, 76, 2.5)}`);
  }
  function torch(lit) {
    return svg(`${shadow(50, 94, 16)}
      <rect x="44" y="50" width="12" height="40" rx="3" fill="#8a6a9e"/><rect x="38" y="86" width="24" height="7" rx="3" fill="#6b4f80"/>
      <path d="M30 40 L70 40 L62 54 L38 54Z" fill="#b39ad1" stroke="#6b4f80" stroke-width="2"/>
      ${lit ? `<g class="flame"><path d="M50 4 Q66 22 62 34 Q58 44 50 44 Q42 44 38 34 Q34 22 50 4Z" fill="#ff8a3d"/><path d="M50 16 Q60 28 57 36 Q54 42 50 42 Q46 42 43 36 Q40 28 50 16Z" fill="#ffd166"/><circle cx="46" cy="34" r="2" fill="${INK}"/><circle cx="54" cy="34" r="2" fill="${INK}"/></g>`
        : `<path d="M42 40 Q50 32 58 40Z" fill="#6b5a7a"/><path d="M50 30 Q46 24 50 18 Q54 24 50 30" stroke="#a99bb8" stroke-width="2" fill="none" opacity=".6"/>`}`);
  }
  function statue(crowned) {
    return svg(`${shadow(50, 94, 22)}
      <rect x="28" y="72" width="44" height="20" rx="4" fill="#9d8cb8"/><rect x="24" y="68" width="52" height="7" rx="3" fill="#b8a8d1"/>
      <ellipse cx="50" cy="56" rx="17" ry="14" fill="#cfc4e3"/>
      <circle cx="50" cy="38" r="15" fill="#d9cfeb"/>
      <path d="M44 38 q2 -2 4 0 M52 38 q2 -2 4 0" stroke="#7b6b96" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${crowned ? `<path d="M38 22 L40 8 L46 15 L50 5 L54 15 L60 8 L62 22Z" fill="#ffd166" stroke="#e0a53a" stroke-width="1.5"/><circle cx="50" cy="14" r="2.2" fill="#ff6f91"/>
        <path d="M44 44 Q50 48 56 44" stroke="#7b6b96" stroke-width="2" fill="none"/>` : `<path d="M46 45 Q50 43 54 45" stroke="#7b6b96" stroke-width="2" fill="none"/>`}`);
  }
  function orb(i = 0) {
    const c = ['#ff9ec7', '#9ad7ff', '#b48cff', '#7fe0c3', '#ffd166', '#ffb38a', '#a5f0ff', '#ffc2e2', '#c9ffb0'][i % 9];
    return svg(`${shadow(50, 92, 16)}<circle cx="50" cy="58" r="24" fill="${c}" opacity=".95"/><circle cx="50" cy="58" r="24" fill="url(#og)"/>
      <defs><radialGradient id="og" cx=".35" cy=".3"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></radialGradient></defs>
      <path d="M38 48 l2 4 4 .5-3 2.8.8 4-3.8-2-3.8 2 .8-4-3-2.8 4-.5z" fill="#fff" opacity=".9"/>`);
  }
  const ICONS = {
    crown: `<path d="M22 70 L26 34 L40 50 L50 28 L60 50 L74 34 L78 70Z" fill="#ffd166" stroke="#e0a53a" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="56" r="5" fill="#ff6f91"/><circle cx="34" cy="60" r="3.5" fill="#7fe0c3"/><circle cx="66" cy="60" r="3.5" fill="#9ad7ff"/>`,
    shield: `<path d="M50 20 L78 30 Q78 66 50 82 Q22 66 22 30Z" fill="#cfe0f5" stroke="#7d9cc4" stroke-width="3.5"/><path d="M50 30 L68 37 Q68 60 50 72Z" fill="#9ab8de"/>`,
    stone: `<path d="M22 70 Q18 48 34 36 Q48 22 66 32 Q84 42 80 64 Q76 80 50 80 Q28 80 22 70Z" fill="#b08968" stroke="#7f5f45" stroke-width="3"/><path d="M36 50 Q44 46 48 54 M58 42 Q64 48 60 56" stroke="#7f5f45" stroke-width="2.5" fill="none"/><circle cx="40" cy="64" r="3" fill="#7f5f45"/>`,
    wind: `<path d="M18 40 Q50 40 60 34 Q72 26 64 18 Q56 14 54 24" stroke="#7fc8f8" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M14 56 Q56 56 70 50 Q86 44 80 32" stroke="#a8dcff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M22 72 Q50 72 60 78 Q70 86 62 92" stroke="#7fc8f8" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    fire: `<path d="M50 10 Q76 38 72 60 Q68 84 50 84 Q30 84 28 62 Q26 46 40 34 Q40 48 48 50 Q42 30 50 10Z" fill="#ff8a3d"/><path d="M50 40 Q64 54 60 68 Q56 78 50 78 Q42 78 40 68 Q40 58 50 40Z" fill="#ffd166"/>`,
    book: `<path d="M14 26 Q32 18 50 28 Q68 18 86 26 L86 78 Q68 70 50 80 Q32 70 14 78Z" fill="#fff4dc" stroke="#c99a5b" stroke-width="3"/><path d="M50 28 V80" stroke="#c99a5b" stroke-width="3"/><path d="M22 38 Q32 34 42 38 M22 48 Q32 44 42 48 M58 38 Q68 34 78 38 M58 48 Q68 44 78 48" stroke="#d9b98a" stroke-width="2.5" fill="none"/>`,
    hourglass: `<path d="M28 14 H72 M28 86 H72" stroke="#c99a5b" stroke-width="7" stroke-linecap="round"/><path d="M33 18 Q33 42 50 50 Q67 42 67 18Z M33 82 Q33 58 50 50 Q67 58 67 82Z" fill="#e8f6ff" stroke="#9ab8de" stroke-width="3"/><path d="M40 30 Q50 40 60 30Z M38 80 Q50 64 62 80Z" fill="#ffd166"/>`,
    clock: `<circle cx="50" cy="52" r="34" fill="#fff4dc" stroke="#c99a5b" stroke-width="5"/><path d="M50 52 V30 M50 52 L64 60" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="52" r="4" fill="#ff6f91"/>`,
    torch: `<rect x="44" y="46" width="12" height="40" rx="3" fill="#8a6a9e"/><path d="M50 8 Q70 30 64 42 Q58 50 50 50 Q42 50 36 42 Q30 30 50 8Z" fill="#ff8a3d"/><path d="M50 22 Q60 34 57 42 Q54 48 50 48 Q46 48 43 42 Q40 34 50 22Z" fill="#ffd166"/>`,
    wand: `<rect x="20" y="70" width="56" height="8" rx="4" transform="rotate(-40 48 74)" fill="#6b4a5e"/><path d="M70 12 l5 10 11 1.5-8 7.5 2 11-10-5.5-10 5.5 2-11-8-7.5 11-1.5z" fill="#ffd166"/>`,
    gem: `<path d="M50 14 L78 38 L50 88 L22 38Z" fill="#7fe0c3" stroke="#3aa58a" stroke-width="3"/><path d="M22 38 H78 M50 14 L40 38 L50 88 L60 38Z" stroke="#3aa58a" stroke-width="2" fill="none"/><path d="M34 34 L44 22" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    star: `<path d="M50 10 l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="#ffd166" stroke="#e0a53a" stroke-width="3" stroke-linejoin="round"/>`,
    starEmpty: `<path d="M50 10 l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="#4a3566" stroke="#7b6496" stroke-width="3" stroke-linejoin="round"/>`,
    heart: `<path d="M50 84 Q14 60 14 36 Q14 18 32 18 Q44 18 50 30 Q56 18 68 18 Q86 18 86 36 Q86 60 50 84Z" fill="#ff6f91" stroke="#d94a74" stroke-width="3"/><ellipse cx="32" cy="34" rx="6" ry="4" fill="#fff" opacity=".6"/>`,
    heartEmpty: `<path d="M50 84 Q14 60 14 36 Q14 18 32 18 Q44 18 50 30 Q56 18 68 18 Q86 18 86 36 Q86 60 50 84Z" fill="#4a3566" stroke="#7b6496" stroke-width="3"/>`,
    flame: `<path d="M50 8 Q80 40 74 62 Q68 88 50 88 Q28 88 26 64 Q24 46 40 32 Q40 50 50 52 Q42 30 50 8Z" fill="#ff8a3d"/><path d="M50 44 Q64 58 60 72 Q56 82 50 82 Q42 82 40 72 Q40 60 50 44Z" fill="#ffd166"/>`,
    speaker: `<path d="M18 40 H34 L54 22 V78 L34 60 H18Z" fill="currentColor"/><path d="M64 34 Q74 50 64 66 M72 26 Q88 50 72 74" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    note: `<path d="M38 70 V24 L76 16 V62" stroke="currentColor" stroke-width="7" fill="none" stroke-linejoin="round"/><circle cx="30" cy="72" r="10" fill="currentColor"/><circle cx="68" cy="64" r="10" fill="currentColor"/>`,
    menu: `<path d="M20 30 H80 M20 50 H80 M20 70 H80" stroke="currentColor" stroke-width="9" stroke-linecap="round"/>`,
    lock: `<rect x="24" y="44" width="52" height="40" rx="8" fill="#ffd166" stroke="#e0a53a" stroke-width="3"/><path d="M34 44 V32 Q34 16 50 16 Q66 16 66 32 V44" stroke="#c9b27a" stroke-width="7" fill="none"/><circle cx="50" cy="62" r="5" fill="#8a5a3c"/>`,
    chest: `<rect x="16" y="40" width="68" height="44" rx="6" fill="#c9844a" stroke="#8a5a3c" stroke-width="3"/><path d="M16 46 Q16 22 50 22 Q84 22 84 46Z" fill="#e0a060" stroke="#8a5a3c" stroke-width="3"/><rect x="44" y="40" width="12" height="16" rx="2" fill="#ffd166"/><path d="M16 56 H84" stroke="#8a5a3c" stroke-width="3"/>`,
  };
  const icon = (name, cls = 'ico') => svg(ICONS[name] || '', '0 0 100 100', cls);

  function altar(iconName) {
    const col = { crown: '#ffd166', shield: '#9ab8de', stone: '#b08968', wind: '#a8dcff', fire: '#ff8a3d' }[iconName] || '#c9b2ff';
    return svg(`${shadow(50, 95, 30)}
      <path d="M20 90 L26 62 L74 62 L80 90Z" fill="#9d8cb8"/><rect x="16" y="56" width="68" height="10" rx="4" fill="#c4b4dc"/>
      <path d="M26 66 L74 66" stroke="#7b6b96" stroke-width="2"/>
      <circle cx="50" cy="34" r="27" fill="${col}" opacity=".28"/>
      <g transform="translate(24 8) scale(.52)">${ICONS[iconName] || ''}</g>`);
  }
  function bell(rung, n) {
    return svg(`${shadow(50, 95, 22)}
      <rect x="20" y="10" width="6" height="82" rx="3" fill="#8a6a9e"/><rect x="74" y="10" width="6" height="82" rx="3" fill="#8a6a9e"/><rect x="16" y="8" width="68" height="8" rx="4" fill="#b39ad1"/>
      <g class="${rung ? 'ring' : ''}" style="transform-origin:50px 18px"><path d="M50 18 Q30 22 30 50 Q30 64 24 70 H76 Q70 64 70 50 Q70 22 50 18Z" fill="${rung ? '#ffd166' : '#d6c3a0'}" stroke="#b58e4a" stroke-width="2.5"/>
      <circle cx="50" cy="74" r="6" fill="#b58e4a"/>${eyes(43, 57, 46, 3.4)}${blush(38, 62, 53)}</g>
      ${rung ? `<circle cx="80" cy="18" r="11" fill="#7fe0c3" stroke="#fff" stroke-width="2"/><text x="80" y="23" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}" font-family="Fredoka,sans-serif">${n}</text>` : ''}`);
  }
  function door(state, iconName) {
    // state: closed | open | locked | wrong
    const wood = state === 'wrong' ? '#9a8aa8' : '#c9844a';
    return svg(`
      <path d="M10 100 V44 Q10 8 50 8 Q90 8 90 44 V100Z" fill="#6b4f80"/>
      ${state === 'open'
        ? `<path d="M18 100 V46 Q18 16 50 16 Q82 16 82 46 V100Z" fill="#1c1030"/><circle cx="36" cy="50" r="2" fill="#fff3a8"/><circle cx="62" cy="38" r="2.5" fill="#7fe0c3"/><circle cx="56" cy="70" r="1.8" fill="#ff9ec7"/><path d="M18 100 V46 Q18 16 50 16 Q82 16 82 46 V100Z" fill="url(#dg)"/><defs><radialGradient id="dg" cy=".9"><stop offset="0" stop-color="#ffd166" stop-opacity=".5"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient></defs>`
        : `<path d="M18 100 V46 Q18 16 50 16 Q82 16 82 46 V100Z" fill="${wood}" stroke="#8a5a3c" stroke-width="2.5"/>
           <path d="M34 22 V100 M50 16 V100 M66 22 V100" stroke="#a8693a" stroke-width="2.5"/>
           <rect x="18" y="56" width="64" height="6" fill="#8a6a9e"/><circle cx="70" cy="74" r="4" fill="#ffd166"/>
           ${iconName ? `<circle cx="50" cy="40" r="16" fill="#fff4dc" stroke="#ffd166" stroke-width="3"/><g transform="translate(37 27) scale(.26)">${ICONS[iconName]}</g>` : `<circle cx="50" cy="38" r="7" fill="#7fe0c3" stroke="#fff" stroke-width="2"/>`}
           ${state === 'locked' ? `<g transform="translate(34 60) scale(.32)">${ICONS.lock}</g>` : ''}
           ${state === 'wrong' ? `<path d="M30 40 L70 80 M70 40 L30 80" stroke="#ff6f91" stroke-width="7" stroke-linecap="round" opacity=".85"/>` : ''}`}
    `);
  }
  const DECO = {
    mushroom: () => svg(`${shadow(50, 92, 18)}<rect x="42" y="56" width="16" height="34" rx="7" fill="#fff4dc"/><path d="M20 60 Q22 28 50 26 Q78 28 80 60Z" fill="#ff8fb8"/><circle cx="38" cy="44" r="5" fill="#fff"/><circle cx="60" cy="38" r="4" fill="#fff"/>${eyes(45, 55, 72, 2.6)}`),
    crystal: () => svg(`${shadow(50, 92, 20)}<path d="M40 90 L34 50 L44 26 L52 50 L50 90Z" fill="#b48cff"/><path d="M52 90 L54 40 L64 20 L72 44 L62 90Z" fill="#9ad7ff"/><path d="M30 90 L26 66 L34 56 L40 72 L38 90Z" fill="#ff9ec7"/><path d="M44 30 L46 48" stroke="#fff" stroke-width="2.5" opacity=".7"/>`),
    barrel: () => svg(`${shadow(50, 94, 22)}<path d="M28 30 Q24 60 28 90 H72 Q76 60 72 30Z" fill="#c9844a" stroke="#8a5a3c" stroke-width="2.5"/><path d="M26 44 H74 M26 76 H74" stroke="#8a6a9e" stroke-width="5"/><ellipse cx="50" cy="30" rx="22" ry="6" fill="#e0a060" stroke="#8a5a3c" stroke-width="2.5"/>`),
    plant: () => svg(`${shadow(50, 94, 18)}<path d="M34 70 H66 L62 92 H38Z" fill="#ff9e7a"/><path d="M50 70 Q36 50 26 52 Q34 40 50 62 Q48 36 58 30 Q60 50 52 68 Q66 50 76 54 Q66 62 52 70Z" fill="#7fe0c3"/>`),
  };
  const WALLDECO = {
    banner: (c) => svg(`<rect x="46" y="4" width="8" height="10" fill="#8a6a9e"/><rect x="26" y="10" width="48" height="6" rx="3" fill="#ffd166"/><path d="M30 16 H70 V70 L50 58 L30 70Z" fill="${c}"/><path d="M42 30 l8 0 l-4 14z M50 32 a5 5 0 1 0 0.1 0" fill="#fff" opacity=".8"/>`),
    sconce: () => svg(`<rect x="44" y="48" width="12" height="22" rx="3" fill="#8a6a9e"/><path d="M36 46 H64 L58 56 H42Z" fill="#b39ad1"/><g class="flame"><path d="M50 14 Q62 28 58 38 Q55 46 50 46 Q45 46 42 38 Q38 28 50 14Z" fill="#ff8a3d"/><path d="M50 24 Q57 32 55 39 Q53 44 50 44 Q47 44 45 39 Q43 32 50 24Z" fill="#ffd166"/></g>`),
    window: () => svg(`<path d="M30 80 V40 Q30 16 50 16 Q70 16 70 40 V80Z" fill="#2a1c48" stroke="#8a6a9e" stroke-width="5"/><circle cx="58" cy="34" r="6" fill="#fff3a8"/><circle cx="40" cy="54" r="1.8" fill="#fff"/><circle cx="56" cy="64" r="1.4" fill="#fff"/><path d="M50 16 V80 M30 50 H70" stroke="#8a6a9e" stroke-width="3"/>`),
  };

  /* ---------- Tuiles d'étage (motifs CSS) ---------- */
  const THEMES = {
    1: { floorA: '#b9a7d9', floorB: '#ad9ad0', grout: '#9a86c0', wall: '#5d4785', wallHi: '#7a63a6', wallLo: '#47346a', banner: '#7fe0c3', name: 'Les Catacombes des Noms' },
    2: { floorA: '#f2d2a9', floorB: '#e9c497', grout: '#d4a978', wall: '#9c6b5a', wallHi: '#b88674', wallLo: '#7d5243', banner: '#ff8a3d', name: 'La Tour du Sablier' },
    3: { floorA: '#a9c7d8', floorB: '#9dbccf', grout: '#7fa3b8', wall: '#3f5e78', wallHi: '#557894', wallLo: '#2e475c', banner: '#ff8a3d', name: 'La Forge des Verbes' },
    4: { floorA: '#e8b4d4', floorB: '#dfa6ca', grout: '#c98bb5', wall: '#6e3f86', wallHi: '#8b58a6', wallLo: '#542f68', banner: '#ffd166', name: 'Le Labyrinthe Mêle-Tout' },
    5: { floorA: '#3b2a63', floorB: '#35255a', grout: '#2a1c48', wall: '#22163c', wallHi: '#3b2a63', wallLo: '#150d28', banner: '#b48cff', name: 'Le Trône de Zarbor' },
  };
  const uri = (s) => 'url("data:image/svg+xml;utf8,' + encodeURIComponent(s) + '")';
  function floorPattern(th) {
    return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><rect width="100" height="100" fill="${th.grout}"/>
      <rect x="3" y="3" width="44" height="44" rx="9" fill="${th.floorA}"/><rect x="53" y="3" width="44" height="44" rx="9" fill="${th.floorB}"/>
      <rect x="3" y="53" width="44" height="44" rx="9" fill="${th.floorB}"/><rect x="53" y="53" width="44" height="44" rx="9" fill="${th.floorA}"/>
      <circle cx="14" cy="14" r="2.4" fill="#fff" opacity=".25"/><circle cx="72" cy="80" r="2" fill="#fff" opacity=".2"/></svg>`);
  }
  function wallPattern(th) {
    return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${th.wallLo}"/>
      <rect x="2" y="3" width="56" height="27" rx="8" fill="${th.wall}"/><rect x="62" y="3" width="36" height="27" rx="8" fill="${th.wallHi}"/>
      <rect x="2" y="36" width="30" height="27" rx="8" fill="${th.wallHi}"/><rect x="36" y="36" width="62" height="27" rx="8" fill="${th.wall}"/>
      <rect x="2" y="69" width="56" height="27" rx="8" fill="${th.wall}"/><rect x="62" y="69" width="36" height="27" rx="8" fill="${th.wall}"/></svg>`);
  }

  function castle() {
    const tower = (x, w, h, roof) => `<rect x="${x}" y="${300 - h}" width="${w}" height="${h}" fill="#2b1c50"/><path d="M${x - 8} ${300 - h} L${x + w / 2} ${300 - h - roof} L${x + w + 8} ${300 - h}Z" fill="#3b2766"/><rect x="${x + w / 2 - 6}" y="${300 - h + 24}" width="12" height="18" rx="6" fill="#ffd166" opacity=".85"/>`;
    return svg(`<path d="M0 300 V220 Q200 180 400 214 Q600 240 800 206 Q1000 180 1200 220 V300Z" fill="#24173f"/>
      ${tower(120, 60, 150, 70)}${tower(230, 44, 110, 50)}${tower(880, 50, 130, 60)}${tower(990, 70, 170, 80)}${tower(1090, 40, 100, 46)}
      <rect x="180" y="200" width="760" height="100" fill="#2b1c50"/>${Array.from({ length: 19 }, (_, i) => `<rect x="${184 + i * 40}" y="186" width="22" height="16" fill="#2b1c50"/>`).join('')}
      <path d="M520 300 V250 Q560 214 600 250 V300Z" fill="#1c1030"/>`, '0 0 1200 300').replace('<svg ', '<svg preserveAspectRatio="xMidYMax slice" ');
  }
  window.ART = { castle, AVATARS, HATS, PET_ACC, THEMES, hero, plume, zarbor, champi, vase, torch, statue, orb, altar, bell, door, DECO, WALLDECO, icon, ICONS, floorPattern, wallPattern, svg };
})();
