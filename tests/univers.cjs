// Chaque univers a les mêmes clés que les îles, aucun mot de mer ne reste dans le code commun, et le choix suit l'enfant sans toucher à ses étoiles.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

// Les mots de la mer viennent de l'univers. Restent permis : les commentaires, et le vocabulaire des exercices (listes de mots, phrases à lire, problèmes).
const SEA = /(?<![\p{L}])(îles?|bateaux?|navigu\p{L}*|ancre|bouées?|cale|moussaillon|capitaine|coquillages?|matelot)(?![\p{L}])/iu;
const VOCABULARY = /const (THINGS|CATCH|CONJ_VERBS) = |\['?[A-Z]'?|text: \(a, b\) =>|\[1f|B: \[|I: \[/;
const dir = path.join(__dirname, '..', 'js');
const left = ['game.js', 'aides.js', 'maternelle.js', 'observer.js', 'carnet.js', 'programme-maths.js', 'ce1.js', 'archipelago.js', 'prof.js'].flatMap((f) => fs.readFileSync(path.join(dir, f), 'utf8').split('\n')
  .map((line, i) => [`${f}:${i + 1}`, line.replace(/(^|\s)\/\/ .*$/, '')])
  .filter(([, line]) => SEA.test(line) && !VOCABULARY.test(line)).map(([at, line]) => `${at} ${line.match(SEA)[0]}`));
assert.deepEqual(left, []);

(async () => {
  const browser = await chromium.launch(process.env.NAVIGATEUR ? { channel: process.env.NAVIGATEUR } : {});
  try {
    const page = await (await browser.newContext()).newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const url = process.env.JEU || 'http://localhost:8765/';
    // une sauvegarde d'avant les univers : prénom, étoiles et bateau, sans univers choisi
    await page.goto(url);
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('ilesMagiques.joueurs', JSON.stringify({ current: 'zoé', list: [{ id: 'zoé', name: 'Zoé', stage: 'cp' }] }));
      localStorage.setItem('ilesMagiques.v1.cp.zoé', JSON.stringify({ level: 'CP', boat: { hull: '#3a86ff', sail: '#ffffff', pattern: 'pois' }, worlds: { tropical: { done: true, best: 12, of: 18 } } }));
    });
    await page.reload();
    assert.deepEqual(await page.evaluate(() => [U.id, totalStars(), lookOf(S).hull, document.title]), ['iles', 12, '#3a86ff', 'Les Îles Magiques']);

    // aucun code visible : un « ${U.… } » entre guillemets simples s'afficherait tel quel
    assert.deepEqual(await page.evaluate(async () => {
      const raw = [renderMap, renderHome].filter((screen) => { screen(); return app.innerHTML.includes('${'); });
      if (raw.length) return raw.map((x) => x.name);
      S.sound = S.voice = false; startWorld(U.mondes[0]); while (RUN.busy) await sleep(50);
      return Object.keys(ROOM_TYPES).filter((t) => { RUN.index = 0; RUN.steps[0].type = t; enterStep(); return document.getElementById('stage').innerHTML.includes('${'); });
    }), []);

    const ids = await page.evaluate(() => Object.keys(UNIVERS));
    for (const id of ids) {
      const missing = await page.evaluate((k) => {
        const lost = [];
        const compare = (model, other, at) => Object.entries(model).forEach(([key, v]) => {
          const x = other && other[key];
          if (x === undefined || typeof x !== typeof v || Array.isArray(x) !== Array.isArray(v)) lost.push(`${at}${key}`);
          // les mondes, les décors et les réglages du personnage ont chacun leur forme
          else if (v && typeof v === 'object' && !Array.isArray(v) && !['zones', 'sols', 'zoneFin', 'defaut'].includes(key)) compare(v, x, `${at}${key}.`);
        });
        compare(UNIVERS.iles, UNIVERS[k], '');
        if (UNIVERS[k].mondes.map((w) => w.id).join() !== UNIVERS.iles.mondes.map((w) => w.id).join()) lost.push('les identifiants des mondes');
        UNIVERS[k].mondes.forEach((w) => { if (w.steps.length < 6 || UNIVERS[k].zones[w.id].length < 6) lost.push(`six étapes pour ${w.id}`); });
        return lost;
      }, id);
      assert.deepEqual(missing, [], id);

      // changer d'univers recharge la page : les étoiles restent
      await page.evaluate((k) => localStorage.setItem('ilesMagiques.joueurs', JSON.stringify({ ...PLAYERS, list: PLAYERS.list.map((p) => ({ ...p, univers: k })) })), id);
      await page.reload();
      assert.deepEqual(await page.evaluate(() => [U.id, document.documentElement.dataset.univers, totalStars()]), [id, id, 12]);
      if (id !== 'iles') {
        // aucun mot de mer à l'écran ni dans une consigne
        const seen = await page.evaluate((source) => {
          const sea = new RegExp(source, 'iu');
          const texts = [app.innerText.replace(UNIVERS.iles.nom, '').replace(UNIVERS.iles.resume, '')];
          renderMap(); texts.push(app.innerText);
          Object.keys(ROOM_TYPES).forEach((t) => { for (let i = 0; i < 20; i++) texts.push(ROOM_TYPES[t].instruction(ROOM_TYPES[t].make('CE1'))); });
          return texts.map((t) => (t.match(sea) || [])[0] && t.slice(0, 200)).filter(Boolean);
        }, SEA.source);
        assert.deepEqual(seen, [], id);
        // ni ancre ni bouée dessinée dans un exercice
        assert.deepEqual(await page.evaluate(async () => {
          S.sound = S.voice = false; startWorld(U.mondes[0]); while (RUN.busy) await sleep(50);
          return Object.keys(ROOM_TYPES).filter((t) => { RUN.index = 0; RUN.steps[0].type = t; enterStep(); return /[⚓🛟]/u.test(document.getElementById('stage').innerHTML); });
        }), [], id);
        // les textes que « innerText » ne voit pas : réglages repliés, titre dessiné en CSS, repère de la droite graduée
        const hidden = await page.evaluate(() => {
          const box = document.body.appendChild(h('<div class="marine-voyage"><div class="vault-box"></div></div>'));
          const title = getComputedStyle(box.firstChild, '::before').content;
          box.remove();
          return [title, lineHTML({ start: 0, step: 1, i: 3 }), ...Object.values(activities()).flatMap((l) => Object.values(l).flat())];
        });
        assert.deepEqual(hidden.filter((t) => SEA.test(t) || t.includes('🛟')), [], id);
        assert.equal(await page.evaluate(() => { const [k, , , v] = U.personnage.reglages[0]; const x = Array.isArray(v[1]) ? v[1][0] : v[1]; setLook(k, x); return lookOf(S)[k] === x && S.boat.hull; }), '#3a86ff');
      }
    }
    // chez les dinos, les problèmes et la conjugaison ne parlent pas non plus de la mer
    const dinos = await page.evaluate(() => {
      localStorage.setItem('ilesMagiques.joueurs', JSON.stringify({ ...PLAYERS, list: PLAYERS.list.map((p) => ({ ...p, univers: 'dinos' })) }));
    }).then(() => page.reload()).then(() => page.evaluate(() => [...PROBLEMS.flatMap((p) => [p.text(8, 3, 2), p.why]), ...Object.values(CONJ_VERBS)]));
    assert.deepEqual(dinos.filter((t) => SEA.test(t) || /barque|marin|pirate|(?<!\p{L})mer(?!\p{L})/iu.test(t)), []);
    // chaque région des dinos a son dessin et son décor à elle ; une image absente ne se verrait qu'en jouant
    const art = await page.evaluate(async () => {
      renderMap();
      const url = (el, pseudo) => getComputedStyle(el, pseudo).backgroundImage.match(/url\("(.+?)"\)/)[1];
      const map = app.querySelector('.illustrated-map');
      const files = [...Object.values(U.coffre), ...U.mondes.map((w) => U.image(w.id)), url(map), url(map, '::before')];
      const scenes = U.mondes.map((w) => {
        const box = document.body.appendChild(h(`<div class="world-${w.id}"><div class="scene-ocean"></div></div>`));
        const scene = url(box.firstChild);
        box.remove();
        return scene;
      });
      const broken = [];
      await Promise.all([...files, ...scenes].map((src) => { const i = new Image(); i.src = src; return i.decode().catch(() => broken.push(src)); }));
      return { broken, scenes: new Set(scenes).size, seeThrough: [...app.querySelectorAll('.world-card.locked .island-art')].filter((i) => getComputedStyle(i).opacity !== '1').length };
    });
    assert.deepEqual(art, { broken: [], scenes: 5, seeThrough: 0 });
    // l'onglet et l'écran d'accueil du téléphone ont leur icône ; le jeu est en ligne dans un sous-dossier, l'adresse reste donc relative
    assert.deepEqual(await page.evaluate(() => Promise.all(['icon', 'apple-touch-icon'].map(async (rel) => {
      const link = document.querySelector(`link[rel="${rel}"]`);
      const image = new Image();
      image.src = link.href;
      return !link.getAttribute('href').startsWith('/') && image.decode().then(() => true, () => false);
    }))), [true, true]);
    // un univers retiré du jeu ramène aux îles
    await page.evaluate(() => localStorage.setItem('ilesMagiques.joueurs', JSON.stringify({ ...PLAYERS, list: PLAYERS.list.map((p) => ({ ...p, univers: 'constructor' })) })));
    await page.reload();
    assert.equal(await page.evaluate(() => U.id), 'iles');
    assert.deepEqual(errors, []);
    console.log('OK');
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
