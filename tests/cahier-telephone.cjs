// Le cahier de classe sur un petit écran. À part de cahier.cjs : toutes les activités y passent, les deux suites tournent côte à côte.
const assert = require('node:assert/strict');
const ouvrir = require('./navigateur.cjs');

ouvrir(async (open) => {
  // sur un téléphone, chaque activité se lit : rien ne dépasse, aucun texte minuscule, aucun cadre à toucher sur un autre
  await Promise.all(['cp', 'ce1', 'maternelle'].map(async (stage) => {
    const p = await open({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
    await p.evaluate((st) => {
      localStorage.setItem('ilesMagiques.joueurs', JSON.stringify({ current: 'zoé', list: [{ id: 'zoé', name: 'Zoé', stage: st, univers: 'cahier' }] }));
      localStorage.setItem(`ilesMagiques.v1.${st}.zoé`, JSON.stringify({ sound: false, voice: false }));
    }, stage);
    await p.reload();
    const illisibles = await p.evaluate(async () => {
      if (!isMaternelle()) S.ped.freq = Object.fromEntries(Object.keys(S.ped.freq).map((t) => [t, 1]));
      renderMap();
      const types = [...document.querySelectorAll('[data-type]')].map((b) => b.dataset.type);
      const out = new Set();
      const regarder = (type) => {
        const visibles = [...document.querySelectorAll('.stage *')].filter((e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden');
        visibles.forEach((e) => {
          const r = e.getBoundingClientRect();
          if (r.right > innerWidth + 1 || r.left < -1) out.add(`${type} : ${e.className} dépasse`);
          const ecrit = [...e.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\d]/u.test(n.textContent));
          if (ecrit && parseFloat(getComputedStyle(e).fontSize) < 14.9) out.add(`${type} : « ${e.textContent.trim()} » trop petit`);
        });
        // le cadre pointillé d'un mot déborde de 5 px tout autour
        const marge = (e) => (e.matches('.tappable') ? 5 : 0);
        const cadres = visibles.filter((e) => e.matches('button, .tappable')).map((e) => [e.getBoundingClientRect(), marge(e)]);
        cadres.forEach(([a, m], i) => cadres.slice(i + 1).forEach(([b, n]) => {
          const e = m + n;
          if (Math.min(a.right, b.right) + e - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) + e - Math.max(a.top, b.top) > 1) out.add(`${type} : deux cadres se touchent`);
        }));
      };
      for (const type of types) {
        renderMap();
        document.querySelector(`[data-type="${type}"]`).click();
        document.querySelector('.cahier-commencer').click();
        RUN.apres(document.querySelector('.room'));
        document.querySelector('.cahier-suite .btn').click();
        regarder(type);
        document.querySelector('.cahier-suite .btn').click();
        for (let k = 0; k < 6; k++) { regarder(type); document.querySelector('.cahier-refaire').click(); }
        document.querySelector('.cahier-arret').click();
      }
      return [...out];
    });
    assert.deepEqual(illisibles, [], stage);
  }));
});
