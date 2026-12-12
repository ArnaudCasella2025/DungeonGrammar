/* Grimoria — banques de contenu et générateurs d'énigmes.
   Tout le vocabulaire vient des leçons « G06 Nom commun et nom propre »
   et « Passé, présent, futur ». */
(function () {
  const rnd = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rnd(a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (a, n) => shuffle(a).slice(0, n);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const q = (s) => '« ' + s + ' »';

  /* ---------- Grimoire : cartes de leçon ---------- */
  const CARDS = {
    nom_def: { title: 'Le nom', icon: 'book',
      text: 'Le nom est un mot qui désigne une personne, un animal ou une chose.<br>On sépare les noms en deux catégories : les noms communs et les noms propres.',
      ex: 'une fille · un chat · un livre · Lisa · Moustik' },
    nom_type: { title: 'Nom commun ou nom propre ?', icon: 'crown',
      text: 'Le <b>nom commun</b> est un nom général : il ne désigne rien en particulier. Il ne porte pas de majuscule.<br>Le <b>nom propre</b> désigne quelqu\'un ou quelque chose de précis. Il porte toujours une majuscule.',
      ex: 'une fille → Lisa · un garçon → Arthur · un livre → Cap Maths · un chat → Moustik' },
    majuscule: { title: 'La couronne du nom propre', icon: 'crown',
      text: 'La majuscule, c\'est la couronne du nom propre : <b>toujours</b> une majuscule pour un nom propre !<br>Un nom commun n\'a pas de majuscule… sauf s\'il est le premier mot de la phrase.',
      ex: 'lisa → Lisa · paris → Paris · chat → chat' },
    nom_phrase: { title: 'Les noms dans la phrase', icon: 'torch',
      text: 'Pour trouver un nom, demande-toi : ce mot désigne-t-il une personne, un animal ou une chose ?<br>Les petits mots <b>le, la, un, une, des</b> se placent souvent juste devant un nom commun.',
      ex: 'Arthur et Lisa comptent des cubes.' },
    temps_def: { title: 'Passé, présent, futur', icon: 'hourglass',
      text: '<b>Passé</b> : l\'action a déjà eu lieu.<br><b>Présent</b> : l\'action se passe maintenant.<br><b>Futur</b> : l\'action se passera plus tard.',
      ex: 'Autrefois, on voyageait en calèche. · Aujourd\'hui, on roule en voiture. · Bientôt, on voyagera en soucoupe volante.' },
    temps_mots: { title: 'Les mots du temps', icon: 'clock',
      text: '<b>Passé</b> : Hier, Auparavant, Jadis, Il y a longtemps, Le mois dernier, Autrefois.<br><b>Présent</b> : Maintenant, Pour l\'instant, Immédiatement, En ce moment, Aujourd\'hui.<br><b>Futur</b> : Bientôt, L\'année prochaine, Demain, Plus tard, Dans un jour.',
      ex: 'Pierre = passé · Vent = présent · Flamme = futur' },
    temps_phrase: { title: 'Quand se passe la phrase ?', icon: 'hourglass',
      text: 'Pour savoir si une phrase est au passé, au présent ou au futur, cherche le <b>mot du temps</b> (Hier, Maintenant, Demain…) et regarde le <b>verbe</b>.',
      ex: 'Hier, Lisa jouait. · Maintenant, Lisa joue. · Demain, Lisa jouera.' },
    temps_verbe: { title: 'Le verbe change avec le temps', icon: 'wand',
      text: 'Le <b>verbe</b>, c\'est le mot de l\'action. C\'est lui qui change quand on change de temps !<br>Passé : souvent <b>-ait</b> (voyageait). Futur : souvent <b>-ra</b> (voyagera).',
      ex: 'on voyageait (passé) · on roule (présent) · on voyagera (futur)' },
  };

  const SKILL_NAMES = {
    nom_def: 'Définir le nom', nom_type: 'Nom commun / nom propre', majuscule: 'La majuscule',
    nom_phrase: 'Les noms dans la phrase', temps_def: 'Passé, présent, futur', temps_mots: 'Les mots du temps',
    temps_phrase: 'Le temps d\'une phrase', temps_verbe: 'Le verbe et le temps',
  };

  /* ---------- Noms ---------- */
  const NP = ['Lisa', 'Arthur', 'Moustik', 'Paris', 'Léo', 'Inès', 'Médor', 'Marseille', 'Zarbor', 'Lyon', 'Jade', 'Noé', 'France', 'Emma', 'Cap Maths', 'Plume'];
  const NP_WHY = {
    Lisa: 'c\'est le prénom d\'une fille précise', Arthur: 'c\'est le prénom d\'un garçon précis',
    Moustik: 'c\'est le nom d\'un chat précis', Paris: 'c\'est le nom d\'une ville précise',
    'Léo': 'c\'est le prénom d\'un garçon précis', 'Inès': 'c\'est le prénom d\'une fille précise',
    'Médor': 'c\'est le nom d\'un chien précis', Marseille: 'c\'est le nom d\'une ville précise',
    Zarbor: 'c\'est le nom d\'un mage précis', Lyon: 'c\'est le nom d\'une ville précise',
    Jade: 'c\'est le prénom d\'une fille précise', 'Noé': 'c\'est le prénom d\'un garçon précis',
    France: 'c\'est le nom d\'un pays précis', Emma: 'c\'est le prénom d\'une fille précise',
    'Cap Maths': 'c\'est le titre d\'un livre précis', Plume: 'c\'est le nom d\'un dragon précis',
  };
  const NC = [['une', 'fille'], ['un', 'garçon'], ['un', 'livre'], ['un', 'chat'], ['un', 'chien'], ['une', 'ville'], ['un', 'château'],
    ['un', 'dragon'], ['une', 'pomme'], ['une', 'maison'], ['une', 'école'], ['une', 'épée'], ['une', 'princesse'], ['une', 'forêt'],
    ['un', 'cube'], ['un', 'tapis'], ['une', 'chambre'], ['un', 'cheval'], ['une', 'fleur'], ['un', 'gâteau'], ['un', 'ballon'],
    ['une', 'étoile'], ['un', 'sorcier'], ['une', 'potion'], ['un', 'pays'], ['une', 'clé']];
  const PAIRS = [['chat', 'Moustik'], ['chien', 'Médor'], ['ville', 'Paris'], ['fille', 'Lisa'], ['garçon', 'Arthur'], ['livre', 'Cap Maths'],
    ['sorcier', 'Zarbor'], ['pays', 'France'], ['dragon', 'Plume'], ['ville', 'Marseille'], ['fille', 'Inès'], ['garçon', 'Léo']];
  const npWhy = (w) => q(w) + ' : ' + (NP_WHY[w] || 'il désigne quelqu\'un de précis') + '. C\'est un nom propre, il porte une majuscule.';
  const FEM = new Set(NC.filter((x) => x[0] === 'une').map((x) => x[1]).concat(['table']));
  const ncWhy = (w) => q(w) + ' est un nom général : ' + (FEM.has(w) ? 'n\'importe quelle ' : 'n\'importe quel ') + w + '. C\'est un nom commun, sans majuscule.';

  /* ---------- Vrai / Faux ---------- */
  const VF_NOM = [
    [1, 'Un nom désigne une personne, un animal ou une chose.', true, 'C\'est la définition exacte du nom.'],
    [1, 'Tous les noms commencent par une majuscule.', false, 'Seuls les noms propres ont toujours une majuscule. « chat » n\'en a pas.'],
    [1, 'Un nom propre commence toujours par une majuscule.', true, 'Le nom propre porte toujours sa couronne : la majuscule.'],
    [1, 'Un nom commun désigne quelqu\'un de précis.', false, 'C\'est le nom propre qui désigne quelqu\'un de précis. Le nom commun est général.'],
    [1, 'Le nom commun ne désigne rien en particulier.', true, 'Oui : « une fille » peut être n\'importe quelle fille.'],
    [1, 'Il existe deux catégories de noms : communs et propres.', true, 'On sépare les noms en deux catégories.'],
    [1, 'Un nom désigne seulement des personnes.', false, 'Un nom désigne aussi des animaux et des choses : un chat, un livre.'],
    [2, '« chat » est un nom commun.', true, '« chat » désigne n\'importe quel chat : nom commun.'],
    [2, '« Lisa » est un nom commun.', false, '« Lisa » est le prénom d\'une fille précise : nom propre.'],
    [2, '« Moustik » est un nom propre.', true, 'C\'est le nom d\'un chat précis.'],
    [2, '« livre » est un nom propre.', false, '« livre » désigne n\'importe quel livre : nom commun.'],
    [2, '« garçon » doit avoir une majuscule.', false, '« garçon » est un nom commun : pas de majuscule.'],
    [2, '« Cap Maths » est un nom propre.', true, 'C\'est le titre d\'un livre précis.'],
    [2, '« Paris » est un nom propre.', true, 'C\'est le nom d\'une ville précise.'],
    [2, '« ville » est un nom propre.', false, '« ville » désigne n\'importe quelle ville : nom commun.'],
    [3, 'Dans « Le chat dort. », « Le » a une majuscule car il commence la phrase.', true, 'Le premier mot d\'une phrase prend toujours une majuscule.'],
    [3, 'Dans « Le chat dort. », « Le » est un nom propre.', false, '« Le » est un petit mot devant le nom. Sa majuscule vient du début de phrase.'],
    [3, 'Un nom propre peut avoir plusieurs mots, comme « Cap Maths ».', true, '« Cap Maths » désigne un livre précis, avec deux mots.'],
    [3, 'Dans « Moustik est un chat. », il y a deux noms.', true, '« Moustik » (nom propre) et « chat » (nom commun).'],
    [3, '« Médor » et « chien » sont tous les deux des noms propres.', false, '« chien » est un nom commun ; « Médor » est un nom propre.'],
    [3, '« France » et « pays » sont deux noms.', true, 'Oui : « France » est propre, « pays » est commun.'],
  ];
  const VF_TEMPS = [
    [1, 'Le passé, c\'est une action qui a déjà eu lieu.', true, 'C\'est la définition du passé.'],
    [1, 'Le futur, c\'est une action qui se passe maintenant.', false, 'Maintenant, c\'est le présent. Le futur, c\'est plus tard.'],
    [1, 'Le présent, c\'est l\'action qui se passe maintenant.', true, 'C\'est la définition du présent.'],
    [1, 'Le futur, c\'est une action qui se passera plus tard.', true, 'C\'est la définition du futur.'],
    [1, 'Le passé, c\'est une action qui se passera plus tard.', false, 'Plus tard, c\'est le futur. Le passé a déjà eu lieu.'],
    [1, 'Il y a trois temps : passé, présent et futur.', true, 'Passé, présent, futur.'],
    [2, '« Demain » parle du futur.', true, 'Demain, c\'est plus tard : futur.'],
    [2, '« Hier » parle du présent.', false, 'Hier, c\'est déjà fini : passé.'],
    [2, '« Jadis » veut dire il y a longtemps.', true, 'Jadis = il y a très longtemps : passé.'],
    [2, '« Bientôt » parle du passé.', false, 'Bientôt, c\'est plus tard : futur.'],
    [2, '« En ce moment » parle du présent.', true, 'En ce moment = maintenant : présent.'],
    [2, '« L\'année prochaine » parle du futur.', true, 'L\'année prochaine n\'est pas encore arrivée : futur.'],
    [2, '« Le mois dernier » parle du futur.', false, 'Le mois dernier est déjà passé : passé.'],
    [2, '« Pour l\'instant » parle du passé.', false, 'Pour l\'instant = maintenant : présent.'],
    [3, 'Dans « Autrefois, on voyageait en calèche. », l\'action est au passé.', true, 'Autrefois = passé, et « voyageait » le confirme.'],
    [3, 'Dans « Bientôt, on voyagera en soucoupe volante. », l\'action est au présent.', false, 'Bientôt = plus tard : futur (« voyagera »).'],
    [3, 'Dans « Aujourd\'hui, on roule en voiture. », l\'action est au présent.', true, 'Aujourd\'hui = maintenant : présent.'],
    [3, '« Lisa jouera » est au futur.', true, 'La terminaison -ra indique le futur.'],
    [3, '« Arthur mangeait » est au présent.', false, '-ait indique le passé : Arthur mangeait (avant).'],
    [3, '« Auparavant » et « Plus tard » parlent du même temps.', false, 'Auparavant = passé ; Plus tard = futur.'],
  ];

  /* ---------- Temps ---------- */
  const T = { passe: 'Passé', present: 'Présent', futur: 'Futur' };
  const MARKERS = {
    passe: ['Hier', 'Auparavant', 'Jadis', 'Il y a longtemps', 'Le mois dernier', 'Autrefois'],
    present: ['Maintenant', 'Pour l\'instant', 'Immédiatement', 'En ce moment', 'Aujourd\'hui'],
    futur: ['Bientôt', 'L\'année prochaine', 'Demain', 'Plus tard', 'Dans un jour'],
  };
  const EASY_MARKERS = { passe: ['Hier', 'Autrefois', 'Il y a longtemps'], present: ['Maintenant', 'Aujourd\'hui', 'En ce moment'], futur: ['Demain', 'Bientôt', 'Plus tard'] };
  const SENT_MARKERS = { passe: ['Hier', 'Autrefois', 'Jadis', 'Il y a longtemps', 'Auparavant', 'Le mois dernier'], present: ['Maintenant', 'Aujourd\'hui', 'En ce moment', 'Pour l\'instant'], futur: ['Demain', 'Bientôt', 'Plus tard', 'L\'année prochaine', 'Dans un jour'] };
  const MARKER_WHY = {
    'Hier': 'Hier, c\'est le jour d\'avant : passé.', 'Auparavant': 'Auparavant = avant : passé.', 'Jadis': 'Jadis = il y a très longtemps : passé.',
    'Il y a longtemps': 'Il y a longtemps : c\'est déjà arrivé, passé.', 'Le mois dernier': 'Le mois dernier est déjà fini : passé.', 'Autrefois': 'Autrefois = il y a longtemps : passé.',
    'Maintenant': 'Maintenant : présent.', 'Pour l\'instant': 'Pour l\'instant = maintenant : présent.', 'Immédiatement': 'Immédiatement = tout de suite, maintenant : présent.',
    'En ce moment': 'En ce moment = maintenant : présent.', 'Aujourd\'hui': 'Aujourd\'hui = ce jour-ci : présent.',
    'Bientôt': 'Bientôt = un peu plus tard : futur.', 'L\'année prochaine': 'L\'année prochaine n\'est pas encore là : futur.', 'Demain': 'Demain, c\'est le jour d\'après : futur.',
    'Plus tard': 'Plus tard : futur.', 'Dans un jour': 'Dans un jour : pas encore arrivé, futur.',
  };
  const tenseOfMarker = (m) => Object.keys(MARKERS).find((k) => MARKERS[k].includes(m));

  // [infinitif, passé (imparfait), présent, futur, compléments]
  const VERBS = [
    ['jouer', 'jouait', 'joue', 'jouera', ['au ballon', 'dans le jardin']],
    ['manger', 'mangeait', 'mange', 'mangera', ['une pomme', 'un gâteau']],
    ['voyager', 'voyageait', 'voyage', 'voyagera', ['en calèche', 'à dos de dragon']],
    ['chanter', 'chantait', 'chante', 'chantera', ['une chanson', 'au château']],
    ['dessiner', 'dessinait', 'dessine', 'dessinera', ['un château', 'une étoile']],
    ['nager', 'nageait', 'nage', 'nagera', ['dans la rivière', 'dans le lac']],
    ['lire', 'lisait', 'lit', 'lira', ['un livre', 'une histoire']],
    ['construire', 'construisait', 'construit', 'construira', ['une cabane', 'une tour']],
    ['danser', 'dansait', 'danse', 'dansera', ['au bal', 'avec la princesse']],
    ['regarder', 'regardait', 'regarde', 'regardera', ['les étoiles', 'la lune']],
    ['préparer', 'préparait', 'prépare', 'préparera', ['une potion', 'un gâteau']],
    ['visiter', 'visitait', 'visite', 'visitera', ['le château', 'la forêt']],
  ];
  const T_SUBJ = ['Lisa', 'Arthur', 'Moustik', 'Léo', 'Inès', 'la princesse', 'le dragon', 'Zarbor', 'on'];
  const LESSON_SENT = [
    { tense: 'passe', marker: 'Autrefois', words: ['Autrefois,', 'on', 'voyageait', 'en', 'calèche.'], verb: 'voyageait' },
    { tense: 'present', marker: 'Aujourd\'hui', words: ['Aujourd\'hui,', 'on', 'roule', 'en', 'voiture.'], verb: 'roule' },
    { tense: 'futur', marker: 'Bientôt', words: ['Bientôt,', 'on', 'voyagera', 'en', 'soucoupe', 'volante.'], verb: 'voyagera' },
  ];
  const tIdx = { passe: 1, present: 2, futur: 3 };
  function tenseSentence(tense, opts = {}) {
    if (opts.lesson && Math.random() < 0.35) {
      const s = LESSON_SENT.find((x) => x.tense === tense);
      return { tense, marker: s.marker, verb: s.verb, subject: 'on', text: s.words.join(' '), noMarkerText: cap(s.words.slice(1).join(' ')) };
    }
    const v = pick(VERBS);
    const subj = pick(T_SUBJ);
    const comp = pick(v[4]);
    const markerPool = opts.easy ? EASY_MARKERS[tense] : SENT_MARKERS[tense];
    const marker = pick(markerPool);
    const verb = v[tIdx[tense]];
    const core = subj + ' ' + verb + ' ' + comp + '.';
    return { tense, marker, verb, subject: subj, comp, text: marker + ', ' + core, noMarkerText: cap(core) };
  }
  const VERB_ENDING_WHY = { passe: 'La terminaison -ait montre que c\'est déjà arrivé : passé.', present: 'Le verbe dit ce qui se passe maintenant : présent.', futur: 'La terminaison -ra montre que ça se passera plus tard : futur.' };

  /* ---------- Phrases à noms ---------- */
  // tag : NP nom propre, NC nom commun, V verbe, D déterminant, P préposition, A adjectif, C conjonction
  const S_SUBJ = [[['Lisa', 'NP']], [['Arthur', 'NP']], [['Léo', 'NP']], [['Inès', 'NP']], [['Moustik', 'NP']], [['Médor', 'NP']], [['Zarbor', 'NP']],
    [['le', 'D'], ['dragon', 'NC']], [['la', 'D'], ['princesse', 'NC']], [['le', 'D'], ['chat', 'NC']], [['la', 'D'], ['fille', 'NC']], [['le', 'D'], ['sorcier', 'NC']], [['le', 'D'], ['garçon', 'NC']]];
  const S_VERB = ['mange', 'regarde', 'cherche', 'dessine', 'porte', 'trouve', 'cache', 'lance'];
  const S_OBJ = [[['une', 'D'], ['pomme', 'NC']], [['un', 'D'], ['livre', 'NC']], [['une', 'D'], ['épée', 'NC']], [['un', 'D'], ['gâteau', 'NC']],
    [['une', 'D'], ['clé', 'NC']], [['un', 'D'], ['ballon', 'NC']], [['une', 'D'], ['fleur', 'NC']], [['une', 'D'], ['potion', 'NC']]];
  const S_LOC = [[['dans', 'P'], ['le', 'D'], ['jardin', 'NC']], [['sur', 'P'], ['la', 'D'], ['table', 'NC']], [['dans', 'P'], ['la', 'D'], ['forêt', 'NC']],
    [['sous', 'P'], ['le', 'D'], ['lit', 'NC']], [['dans', 'P'], ['le', 'D'], ['château', 'NC']], [['à', 'P'], ['Paris', 'NP']], [['à', 'P'], ['Marseille', 'NP']], [['dans', 'P'], ['la', 'D'], ['chambre', 'NC']]];
  const LESSON_NOM_SENT = [
    [['Arthur', 'NP'], ['et', 'C'], ['Lisa', 'NP'], ['comptent', 'V'], ['des', 'D'], ['cubes', 'NC']],
    [['Ils', 'PR'], ['jouent', 'V'], ['sur', 'P'], ['le', 'D'], ['tapis', 'NC'], ['de', 'P'], ['la', 'D'], ['chambre', 'NC']],
    [['Leur', 'D'], ['chat', 'NC'], ['s\'appelle', 'V'], ['Moustik', 'NP']],
    [['Moustik', 'NP'], ['renverse', 'V'], ['les', 'D'], ['cubes', 'NC'], ['de', 'P'], ['Lisa', 'NP']],
    [['Lisa', 'NP'], ['lit', 'V'], ['le', 'D'], ['livre', 'NC'], ['Cap Maths', 'NP']],
  ];
  function nomSentence(tier) {
    if (tier >= 3 && Math.random() < 0.45) return pick(LESSON_NOM_SENT).map((x) => x.slice());
    let toks = [];
    const subj = pick(S_SUBJ);
    if (tier >= 2 && subj[0][1] === 'NP' && Math.random() < 0.4) {
      const other = pick(S_SUBJ.filter((s) => s.length === 1 && s[0][0] !== subj[0][0]));
      toks.push(subj[0], ['et', 'C'], other[0]);
      toks.push([pick(['mangent', 'regardent', 'cherchent', 'dessinent', 'trouvent', 'cachent']), 'V']);
    } else {
      toks.push(...subj);
      toks.push([pick(S_VERB), 'V']);
    }
    const obj = pick(S_OBJ);
    toks.push(...obj);
    if (tier >= 3 && Math.random() < 0.6) toks.push([pick(['magique', 'rouge', 'géante']), 'A']);
    if (tier >= 2) toks.push(...pick(S_LOC));
    toks = toks.map((t) => t.slice());
    toks[0][0] = cap(toks[0][0]);
    return toks;
  }
  const TAG_WHY = {
    V: (w) => q(w) + ' n\'est pas un nom : c\'est une action (un verbe).',
    D: (w) => q(w) + ' est un petit mot qui se place devant le nom. Ce n\'est pas un nom.',
    P: (w) => q(w) + ' est un petit mot de liaison, pas un nom.',
    A: (w) => q(w) + ' dit comment est la chose. Ce n\'est pas un nom.',
    C: (w) => q(w) + ' relie deux mots. Ce n\'est pas un nom.',
    PR: (w) => q(w) + ' remplace un nom, mais ce n\'est pas un nom.',
    NP: (w) => npWhy(w),
    NC: (w) => q(w.toLowerCase()) + ' désigne une personne, un animal ou une chose en général : c\'est un nom commun.',
  };

  /* ---------- Générateurs d'énigmes ---------- */
  // Mécaniques : select (tout sélectionner), choose (porte), sort (trier), seq (ordonner)
  function vfPuzzle(skill, bank, tier) {
    const pool = bank.filter((s) => s[0] <= tier && s[0] >= Math.max(1, tier - 1));
    const wantTrue = tier >= 2 && Math.random() < 0.3; // consigne inversée
    const targetVal = wantTrue ? true : false;
    let targets = sample(pool.filter((s) => s[2] === targetVal), tier === 1 ? 1 + rnd(2) : 2);
    let others = sample(pool.filter((s) => s[2] !== targetVal), 4 - targets.length);
    const items = shuffle(targets.concat(others)).map((s) => ({
      label: s[1], correct: s[2] === targetVal,
      why: (s[2] ? 'Cette phrase est VRAIE. ' : 'Cette phrase est FAUSSE. ') + s[3],
    }));
    return {
      skill, tier, mech: 'select', skin: 'vase', layout: 'quad',
      prompt: wantTrue ? 'Brise tous les vases dont l\'affirmation est VRAIE !' : 'Brise tous les vases dont l\'affirmation est FAUSSE !',
      say: wantTrue ? 'Attention, consigne piège ! Cette fois, casse les vases qui disent une chose <b>VRAIE</b>.' : 'Lis chaque vase. S\'il dit une chose <b>fausse</b>, casse-le ! S\'il dit vrai, laisse-le tranquille.',
      hint: 'Relis la page du Grimoire dans ta tête, puis compare avec chaque vase.',
      items,
    };
  }

  function nomTypePuzzle(tier) {
    const r = Math.random();
    if (tier === 1 || (tier === 2 && r < 0.5)) {
      const nps = sample(NP.filter((w) => w !== 'Plume'), tier === 1 ? 3 : 4);
      const ncs = sample(NC, tier === 1 ? 3 : 4);
      const items = shuffle([
        ...nps.map((w) => ({ label: w, cat: 'propre', why: npWhy(w) })),
        ...ncs.map(([d, w]) => ({ label: tier === 1 ? d + ' ' + w : w, cat: 'commun', why: ncWhy(w) })),
      ]);
      return { skill: 'nom_type', tier, mech: 'sort', items,
        bins: [{ cat: 'propre', label: 'Nom propre', icon: 'crown' }, { cat: 'commun', label: 'Nom commun', icon: 'shield' }],
        prompt: 'Porte chaque orbe sur le bon autel : nom propre ou nom commun ?',
        say: 'Ramasse une orbe, puis pose-la sur l\'autel de la <b>Couronne</b> (nom propre) ou du <b>Bouclier</b> (nom commun).',
        hint: tier === 1 ? 'Regarde la première lettre : le nom propre porte une majuscule !' : 'Demande-toi : ce mot désigne-t-il quelqu\'un ou quelque chose de PRÉCIS ?' };
    }
    if (tier === 2) {
      const np = pick(NP.filter((w) => w !== 'Plume'));
      const ncs = sample(NC, 3).map((x) => x[1]);
      const wantCommon = Math.random() < 0.3;
      let items;
      if (wantCommon) {
        const nps = sample(NP.filter((w) => w !== 'Plume'), 3);
        const nc = pick(NC)[1];
        items = shuffle([...nps.map((w) => ({ label: w, correct: false, why: npWhy(w) })), { label: nc, correct: true, why: ncWhy(nc) }]);
      } else {
        items = shuffle([{ label: np, correct: true, why: npWhy(np) }, ...ncs.map((w) => ({ label: w, correct: false, why: ncWhy(w) }))]);
      }
      return { skill: 'nom_type', tier, mech: 'choose', items,
        prompt: wantCommon ? 'Passe par la porte du NOM COMMUN !' : 'Passe par la porte du NOM PROPRE !',
        say: wantCommon ? 'Une seule porte cache un <b>nom commun</b>, un nom général. Trouve-la !' : 'Une seule porte cache un <b>nom propre</b>, un nom précis. Trouve-la !',
        hint: wantCommon ? 'Le nom commun n\'a pas de majuscule.' : 'Le nom propre porte toujours une majuscule.' };
    }
    // tier 3 : paires
    const pairs = sample(PAIRS.filter((p, i, a) => a.findIndex((x) => x[0] === p[0]) === i), 4);
    const items = shuffle(pairs.flatMap(([c, p]) => [{ label: c, cat: 'commun', why: ncWhy(c) }, { label: p, cat: 'propre', why: npWhy(p) }]));
    return { skill: 'nom_type', tier, mech: 'sort', items,
      bins: [{ cat: 'propre', label: 'Nom propre', icon: 'crown' }, { cat: 'commun', label: 'Nom commun', icon: 'shield' }],
      prompt: 'Les mots vont par deux ! Trie chaque orbe : nom propre ou nom commun ?',
      say: 'Ici, les mots vont par paires : <b>chat</b> et <b>Moustik</b>… L\'un est général, l\'autre est précis !',
      hint: '« chat » peut être n\'importe quel chat. « Moustik », c\'est UN chat précis !' };
  }

  function majusculePuzzle(tier) {
    let nps, ncs;
    if (tier === 1) { nps = sample(['Lisa', 'Arthur', 'Léo', 'Inès', 'Jade', 'Noé', 'Emma'], 2); ncs = sample(['chat', 'livre', 'fille', 'garçon', 'pomme', 'maison'], 2); }
    else if (tier === 2) { nps = sample(['Paris', 'Médor', 'Moustik', 'Marseille', 'Lyon', 'Lisa', 'Arthur', 'Zarbor'], 3); ncs = sample(['chien', 'ville', 'cheval', 'école', 'forêt', 'dragon', 'tapis', 'chambre'], 3); }
    else { const pr = sample(PAIRS.filter((p, i, a) => !p[1].includes(' ') && a.findIndex((x) => x[0] === p[0]) === i), 3); nps = pr.map((p) => p[1]); ncs = pr.map((p) => p[0]); if (Math.random() < 0.5) ncs.push(pick(['étoile', 'potion', 'épée'])); }
    const items = shuffle([
      ...nps.map((w) => ({ label: w.toLowerCase(), fixed: w, correct: true, why: npWhy(w) })),
      ...ncs.map((w) => ({ label: w, correct: false, why: q(w) + ' est un nom commun : pas de couronne, pas de majuscule !' })),
    ]);
    return { skill: 'majuscule', tier, mech: 'select', skin: 'statue', items,
      prompt: 'Zarbor a volé les majuscules ! Couronne seulement les noms propres.',
      say: 'Ces statues ont perdu leur majuscule. Pose une <b>couronne</b> sur celles qui sont des <b>noms propres</b> : elles retrouveront leur majuscule !',
      hint: 'Un prénom, le nom d\'un animal précis ou d\'une ville : c\'est un nom propre !' };
  }

  function nomPhrasePuzzle(tier) {
    let toks = nomSentence(tier);
    let mode = 'all';
    if (tier >= 3) mode = pick(['all', 'propre', 'commun']);
    else if (tier === 2 && Math.random() < 0.3) mode = 'propre';
    const isTarget = (tag) => (mode === 'all' ? tag === 'NP' || tag === 'NC' : mode === 'propre' ? tag === 'NP' : tag === 'NC');
    if (!toks.some((t) => isTarget(t[1]))) mode = 'all';
    const text = toks.map((t) => t[0]).join(' ') + '.';
    const items = toks.map(([w, tag]) => ({ label: w, correct: isTarget(tag), why: isTarget(tag) ? '' :
      (mode !== 'all' && (tag === 'NP' || tag === 'NC') ? TAG_WHY[tag](w) + (mode === 'propre' ? ' Ici, on cherche seulement les noms propres.' : ' Ici, on cherche seulement les noms communs.') : TAG_WHY[tag](w)) }));
    const label = { all: 'des NOMS (communs et propres)', propre: 'des NOMS PROPRES seulement', commun: 'des NOMS COMMUNS seulement' }[mode];
    return { skill: 'nom_phrase', tier, mech: 'select', skin: 'torch', layout: 'sentence', items, sentence: text,
      prompt: 'Allume les torches ' + label + ' : « ' + text + ' »',
      say: 'Chaque torche porte un mot de la phrase. Allume les torches <b>' + label + '</b> !',
      hint: mode === 'propre' ? 'Les noms propres ont une majuscule… mais attention au premier mot de la phrase !' : 'Les petits mots le, la, un, une, des annoncent souvent un nom juste après.' };
  }

  function tempsMotsPuzzle(tier) {
    if (tier === 1) {
      const keys = shuffle(['passe', 'present', 'futur']);
      const target = keys[0], other = keys[1];
      const items = shuffle([
        ...sample(EASY_MARKERS[target], 2 + rnd(2)).map((m) => ({ label: m, correct: true, why: '' })),
        ...sample(EASY_MARKERS[other], 3).map((m) => ({ label: m, correct: false, why: MARKER_WHY[m] + ' On cherche le ' + T[target].toLowerCase() + '.' })),
      ]);
      return { skill: 'temps_mots', tier, mech: 'select', skin: 'vase', items, target,
        prompt: 'Brise les vases des mots qui parlent du ' + T[target].toUpperCase() + ' !',
        say: 'Chaque vase porte un mot du temps. Casse seulement ceux du <b>' + T[target].toLowerCase() + '</b> !',
        hint: { passe: 'Le passé : c\'est déjà arrivé.', present: 'Le présent : c\'est maintenant.', futur: 'Le futur : c\'est plus tard.' }[target] };
    }
    if (tier === 2 || Math.random() < 0.4) {
      const items = shuffle(['passe', 'present', 'futur'].flatMap((k) => sample(MARKERS[k], tier === 2 ? 2 : 3).map((m) => ({ label: m, cat: k, why: MARKER_WHY[m] }))));
      return { skill: 'temps_mots', tier, mech: 'sort', items,
        bins: [{ cat: 'passe', label: 'Passé', icon: 'stone' }, { cat: 'present', label: 'Présent', icon: 'wind' }, { cat: 'futur', label: 'Futur', icon: 'fire' }],
        prompt: 'Rends les éclats au Sablier : porte chaque mot sur l\'autel de son temps.',
        say: 'Trois autels : <b>Pierre</b> pour le passé, <b>Vent</b> pour le présent, <b>Flamme</b> pour le futur !',
        hint: 'Demande-toi : est-ce déjà arrivé, est-ce maintenant, ou est-ce plus tard ?' };
    }
    const sets = [
      ['Il y a longtemps', 'Hier', 'Maintenant', 'Demain', 'L\'année prochaine'],
      ['Jadis', 'Le mois dernier', 'Aujourd\'hui', 'Demain'],
      ['Autrefois', 'Hier', 'En ce moment', 'Bientôt'],
      ['Il y a longtemps', 'Hier', 'Aujourd\'hui', 'Demain', 'L\'année prochaine'],
    ];
    const set = pick(sets);
    const items = set.map((m, i) => ({ label: m, order: i, why: MARKER_WHY[m] }));
    return { skill: 'temps_mots', tier, mech: 'seq', items: shuffle(items),
      prompt: 'Sonne les cloches dans l\'ordre du temps : du plus ancien au plus lointain futur.',
      say: 'Fais sonner les cloches dans l\'ordre : d\'abord le <b>passé</b> le plus lointain, puis le <b>présent</b>, puis le <b>futur</b> !',
      hint: 'Commence par ce qui est arrivé il y a le plus longtemps.' };
  }

  function tempsPhrasePuzzle(tier) {
    if (tier === 2 && Math.random() < 0.35) {
      const ss = ['passe', 'present', 'futur'].map((k) => tenseSentence(k, { lesson: true }));
      const items = ss.map((s, i) => ({ label: s.text, order: i, why: q(s.marker) + ' : ' + T[s.tense].toLowerCase() + '.' }));
      return { skill: 'temps_phrase', tier, mech: 'seq', items: shuffle(items), long: true,
        prompt: 'Sonne les cloches dans l\'ordre : passé, puis présent, puis futur.',
        say: 'Comme la calèche, la voiture et la soucoupe volante : remets ces phrases dans l\'ordre du temps !',
        hint: 'Cherche d\'abord la phrase qui parle d\'avant.' };
    }
    const tense = pick(['passe', 'present', 'futur']);
    const noMarker = tier >= 3 && Math.random() < 0.7;
    const s = tenseSentence(tense, { easy: tier === 1, lesson: tier <= 2 });
    const text = noMarker ? s.noMarkerText : s.text;
    const why = (k) => (k === tense ? '' : (noMarker ? 'Regarde le verbe « ' + s.verb + ' ». ' + VERB_ENDING_WHY[tense] : MARKER_WHY[s.marker] + ' Le verbe « ' + s.verb + ' » le confirme.'));
    const items = ['passe', 'present', 'futur'].map((k) => ({ label: T[k], icon: { passe: 'stone', present: 'wind', futur: 'fire' }[k], correct: k === tense, why: why(k) }));
    return { skill: 'temps_phrase', tier, mech: 'choose', items, sentence: text, marker: noMarker ? null : s.marker, verb: s.verb,
      prompt: 'Passe par la porte du temps de cette phrase : « ' + text + ' »',
      say: noMarker ? 'Pas de mot du temps dans cette phrase ! Regarde bien le <b>verbe</b>…' : 'Lis la phrase et passe par la bonne porte : <b>Passé</b>, <b>Présent</b> ou <b>Futur</b> ?',
      hint: noMarker ? 'Le verbe est « ' + s.verb + ' ». -ait = passé, -ra = futur.' : 'Cherche le mot qui dit QUAND : « ' + s.marker + ' ».' };
  }

  function tempsVerbePuzzle(tier) {
    if (tier <= 2 || Math.random() < 0.55) {
      const s = tenseSentence(pick(['passe', 'present', 'futur']), { lesson: true });
      const parts = s.text.replace(/[.,]/g, '').split(' ');
      const markerWords = s.marker.split(' ');
      const subj = s.subject;
      const opts = [s.verb];
      opts.push(s.marker);
      if (subj !== 'on') opts.push(cap(subj)); else opts.push('on');
      const nounish = parts.filter((p) => !opts.includes(p) && !markerWords.includes(p) && p.length > 3 && p !== s.verb && !subj.split(' ').includes(p));
      if (nounish.length) opts.push(pick(nounish));
      const items = shuffle(opts.slice(0, 4)).map((w) => ({ label: w, correct: w === s.verb,
        why: w === s.verb ? '' : (w === s.marker ? q(w) + ' dit QUAND, mais ce n\'est pas le verbe.' : q(w) + ' n\'est pas l\'action. Le verbe, c\'est le mot qui change si on dit Hier, Aujourd\'hui ou Demain.') }));
      return { skill: 'temps_verbe', tier, mech: 'choose', items, sentence: s.text,
        prompt: 'Passe par la porte du VERBE de la phrase : « ' + s.text + ' »',
        say: 'Le <b>verbe</b>, c\'est le mot de l\'action, celui qui change avec le temps. Trouve sa porte !',
        hint: 'Essaie de dire la phrase avec « Demain » : quel mot change ?' };
    }
    const target = pick(['passe', 'futur', 'present']);
    const vs = sample(VERBS, 6);
    const items = vs.map((v, i) => {
      const k = i < 2 ? target : pick(['passe', 'present', 'futur'].filter((x) => x !== target));
      const f = v[tIdx[k]];
      return { label: 'il ' + f, correct: k === target, why: k === target ? '' : '« il ' + f + ' » est au ' + T[k].toLowerCase() + '. ' + VERB_ENDING_WHY[k] };
    });
    return { skill: 'temps_verbe', tier, mech: 'select', skin: 'vase', items: shuffle(items),
      prompt: 'Brise les vases des verbes conjugués au ' + T[target].toUpperCase() + ' !',
      say: 'Pas de mot du temps ici : seulement des verbes ! Casse ceux qui sont au <b>' + T[target].toLowerCase() + '</b>.',
      hint: VERB_ENDING_WHY[target] };
  }

  function makePuzzle(skill, tier) {
    switch (skill) {
      case 'nom_def': return vfPuzzle('nom_def', VF_NOM, tier);
      case 'temps_def': return vfPuzzle('temps_def', VF_TEMPS, tier);
      case 'nom_type': return nomTypePuzzle(tier);
      case 'majuscule': return majusculePuzzle(tier);
      case 'nom_phrase': return nomPhrasePuzzle(tier);
      case 'temps_mots': return tempsMotsPuzzle(tier);
      case 'temps_phrase': return tempsPhrasePuzzle(tier);
      case 'temps_verbe': return tempsVerbePuzzle(tier);
    }
  }

  /* ---------- Questions du duel ---------- */
  function duelQuestion(kind, level) {
    if (kind === 'nom') {
      const r = Math.random();
      if (r < 0.45) {
        const w = pick(NP);
        const lower = level >= 2 && Math.random() < 0.4;
        return { kind, text: lower ? w.toLowerCase() : w, sub: lower ? 'Zarbor lui a volé sa majuscule !' : 'Quel genre de nom ?', answer: 'propre', why: npWhy(w) };
      }
      const [d, w] = pick(NC);
      return { kind, text: level >= 2 && Math.random() < 0.5 ? w : d + ' ' + w, sub: 'Quel genre de nom ?', answer: 'commun', why: ncWhy(w) };
    }
    const tense = pick(['passe', 'present', 'futur']);
    const s = tenseSentence(tense, { easy: level === 1, lesson: true });
    const noMarker = level >= 3 && Math.random() < 0.45;
    return { kind, text: noMarker ? s.noMarkerText : s.text, sub: 'Quand se passe l\'action ?', answer: tense,
      why: noMarker ? 'Le verbe « ' + s.verb + ' » : ' + VERB_ENDING_WHY[tense] : MARKER_WHY[s.marker] };
  }

  window.CONTENT = { CARDS, SKILL_NAMES, makePuzzle, duelQuestion, MARKERS, T, util: { rnd, pick, shuffle, sample, cap } };
})();
