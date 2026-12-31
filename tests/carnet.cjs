// Le carnet : ce qui est compté, ce qu'on en dit, et ce qui ne doit pas se mélanger.
const assert = require('node:assert/strict');

require('./navigateur.cjs')(async (open) => {
  const fresh = async (options) => {
    const page = await open(options);
    page.setDefaultTimeout(8000);
    await page.evaluate(() => { S.voice = false; S.sound = false; save(); });
    return page;
  };
  const reloaded = (page, act) => Promise.all([page.waitForEvent('load'), act()]);
  const addPlayer = async (page, name) => {
    await page.locator('.player-card.add').click();
    await page.locator('.player-form [name="prenom"]').fill(name);
    if (await page.locator('.player-form [name="garder"]').count()) await page.locator('.player-form [name="garder"]').check();
    await reloaded(page, () => page.locator('.player-form .go').click());
  };
  // remplit le carnet sans jouer : `marks` est la suite des réussites (1) et des erreurs (0)
  const fill = (page, type, marks, q = {}, wrong) => page.evaluate(([t, m, given, w]) => [...m].forEach((c) => {
    const step = { type: t, mistakes: c === '1' ? 0 : 1 };
    if (c === '0') Carnet.wrong(step, given, w);
    Carnet.record(step, given);
  }), [type, marks, q, wrong]);

  // un vrai exercice joué dans le jeu : une erreur puis la bonne réponse
  const played = async () => {
    const page = await fresh();
    await page.evaluate(async () => {
      startWorld(WORLDS[0]); while (RUN.busy) await sleep(50);
      const { make } = ROOM_TYPES.fois;
      ROOM_TYPES.fois.make = () => ({ a: 3, b: 5, ans: 15, options: [15, 20] });
      RUN.steps[0].type = 'fois'; enterStep(); ROOM_TYPES.fois.make = make;
    });
    await page.locator('.island', { hasText: '20' }).click({ force: true });
    await page.waitForSelector('.island.rocky');
    await page.waitForFunction(() => !document.querySelector('.islands.navigating'));
    await page.locator('.island', { hasText: '15' }).click({ force: true });
    await page.waitForSelector('.bravo-card');
    await page.reload();
    const t = await page.evaluate(() => S.suivi.types.fois);
    assert.deepEqual(t, { n: 1, ok: 0, last: '0', themes: { 'table de 5': [1, 0] }, errors: { 'un paquet de trop ou de moins': 1 } });
  };

  const report = async () => {
    const page = await fresh({ viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 } });
    await fill(page, 'mot', '1111111111');
    await fill(page, 'calcul', '1010101011', { op: '+', ans: 12 }, 11);
    await fill(page, 'fois', '0000000100', { a: 3, b: 5, ans: 15 }, 20);
    await fill(page, 'heure', '000', { ans: 180 }, 210);
    await page.locator('.home-carnet').click();
    const state = (name) => page.locator('.skill', { hasText: name }).locator('.skill-state').textContent();
    assert.deepEqual([await state('Associer un mot'), await state('Calcul mental'), await state('Tables de multiplication'), await state('Lire l’heure')], ['Acquis', 'Se construit', 'À accompagner', 'Pas assez de questions']);
    const text = await page.locator('.carnet').innerText();
    assert.match(text, /33 exercices sur 1 jour\./);
    assert.match(text, /À reprendre ensemble : table de 5\./);
    assert.match(text, /Ce qui se mélange encore : un paquet de trop ou de moins\./);
    assert.ok(!/\d+ sur \d+/.test(await page.locator('.skills').allInnerTexts().then((l) => l.join(' ')))); // rien qui ressemble à une note
    // trois questions ne suffisent pas pour dire que l'heure demande un coup de main
    assert.ok(!/coup de main[^.]*heure/i.test(await page.locator('.resume').innerText()));
    assert.deepEqual(await page.locator('.semaine li b').allTextContents(), ['Tables de multiplication', 'Calcul mental', 'Associer un mot à une image']);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    await page.locator('.plan').click();
    assert.deepEqual(await page.evaluate(() => ['fois', 'calcul', 'mot'].map((t) => S.ped.freq[t])), [3, 3, 3]);
    await page.emulateMedia({ media: 'print' });
    assert.equal(await page.locator('.no-print:visible').count(), 0);
    await page.emulateMedia({ media: 'screen' });

    // effacer le carnet garde les étoiles
    await page.evaluate(() => { S.worlds.tropical = { done: true, best: 9, of: 18 }; save(); });
    await page.locator('.erase').click();
    await page.locator('.overlay .leave').click();
    assert.match(await page.locator('.resume').innerText(), /Aucun exercice/);
    assert.deepEqual(await page.evaluate(() => [S.suivi, totalStars()]), [undefined, 9]);
  };

  // une aide en marche se voit dans le carnet ; les progrès aussi
  const nuance = async () => {
    const page = await fresh();
    await page.evaluate(() => Aides.set({ cubes: true }));
    await fill(page, 'calcul', '00000000001111111111', { op: '-', ans: 9 }, 8);
    const x = await page.evaluate(() => Carnet.results(S)[0]);
    assert.deepEqual([x.helped, x.better, x.status, x.n], [true, true, 'construit', 20]);
    // seules les 20 dernières questions comptent
    await fill(page, 'calcul', '1'.repeat(20), { op: '-', ans: 9 });
    assert.deepEqual(await page.evaluate(() => { const y = Carnet.results(S)[0]; return [y.status, y.n, y.total]; }), ['acquis', 20, 40]);
  };

  // deux enfants et deux niveaux ne se mélangent pas ; l'ancien joueur garde ses étoiles
  const apart = async () => {
    const page = await fresh();
    await page.evaluate(() => { localStorage.setItem('ilesMagiques.v1', JSON.stringify({ name: '', level: 'CE1', worlds: { tropical: { done: true, best: 12, of: 18 } } })); localStorage.removeItem('ilesMagiques.v1.ce1'); });
    await page.reload();
    assert.equal(await page.evaluate(() => totalStars()), 12);
    await fill(page, 'mot', '1111111111');
    await addPlayer(page, 'Alix');
    assert.deepEqual(await page.evaluate(() => [totalStars(), S.suivi.types.mot.n]), [12, 10]);
    await addPlayer(page, 'Sacha');
    assert.equal(await page.evaluate(() => S.suivi), undefined);
    await fill(page, 'calcul', '00000000', { op: '+', ans: 5 }, 4);
    await page.locator('.home-carnet').click();
    assert.equal(await page.locator('.skill').count(), 1);
    await page.locator('[data-who="alix"]').click();
    assert.match(await page.locator('.carnet h1').innerText(), /Alix/);
    assert.match(await page.locator('.skill').innerText(), /Associer un mot/);
    assert.equal(await page.locator('.plan').count(), 0); // on ne règle que l'enfant qui joue
    await page.locator('[data-level="cp"]').click();
    assert.equal(await page.locator('.skill').count(), 0);
    // effacer le carnet d'Alix ne touche pas celui de Sacha
    await page.locator('[data-level="ce1"]').click();
    await page.locator('.erase').click();
    await page.locator('.overlay .leave').click();
    assert.equal(await page.locator('.skill').count(), 0);
    await page.locator('[data-who="sacha"]').click();
    assert.equal(await page.locator('.skill').count(), 1);
  };

  // chaque activité du jeu a sa place dans le carnet, et ses erreurs se décrivent sans planter
  const everyRoom = async () => {
    const page = await fresh();
    const missing = await page.evaluate(() => {
      const known = Object.values(DOMAINS).flat();
      const bad = Object.keys(ROOM_TYPES).filter((t) => !known.includes(t));
      ['CP', 'CE1'].forEach((level) => {
        S.level = level; S.ped = presetFor(level);
        Object.keys(ROOM_TYPES).filter((t) => !ROOM_TYPES[t].maternelle).forEach((type) => {
          for (let i = 0; i < 20; i++) {
            const q = ROOM_TYPES[type].make(level);
            const step = { type, mistakes: 1 };
            (q.options || []).forEach((w) => Carnet.wrong(step, q, w));
            Carnet.record(step, q);
            const words = [...(step.errors || []), ...Object.keys(S.suivi.types[type].themes)].join(' ');
            if (/undefined|NaN|\[object/.test(words)) bad.push(`${type} : ${words}`);
          }
        });
      });
      return bad;
    });
    assert.deepEqual(missing, []);
  };

  await Promise.all([played, report, nuance, apart, everyRoom].map((f) => f()));
});
