// Les aides : coupées au départ, réglables une par une, propres à chaque enfant, et utiles dans les exercices.
const assert = require('node:assert/strict');

require('./navigateur.cjs')(async (open) => {
  const fresh = async (aides = [], options = {}) => {
    const page = await open(options);
    page.setDefaultTimeout(8000);
    await page.evaluate((list) => { S.voice = false; S.sound = false; save(); Aides.set(Object.fromEntries(list.map((k) => [k, true]))); }, aides);
    return page;
  };
  const room = async (page, type, q) => {
    await page.evaluate(async ([t, given]) => {
      if (!RUN) { startWorld(WORLDS[0]); while (RUN.busy) await sleep(50); }
      const T = ROOM_TYPES[t]; const { make } = T;
      if (given) T.make = () => given;
      RUN.index = 0; RUN.steps[0].type = t; enterStep();
      T.make = make;
    }, [type, q]);
    await page.waitForSelector('.room');
  };
  const count = (page, sel) => page.locator(sel).count();
  const sum = { a: 47, b: 38, mode: 'trou', ans: 5, text: '47 + ? = 52', options: [5, 6, 7, 52] };

  const settings = async () => {
    const page = await fresh();
    assert.equal(await page.evaluate(() => [...document.documentElement.classList].filter((c) => c.startsWith('aide-')).length), 0);
    await page.locator('[data-start="lecture"]').click();
    await page.locator('[data-aides="nombres"] summary').click();
    await page.locator('[data-aide="cubes"]').check();
    assert.ok(await count(page, '.aide-preview .syl'));
    await page.reload();
    assert.deepEqual(await page.evaluate(() => ['espace', 'syllabes', 'cubes', 'calme'].map(Aides.on)), [true, true, true, false]);
    // aucune étiquette de trouble n'est enregistrée
    assert.ok(!/dys|tdah/i.test(await page.evaluate(() => JSON.stringify(localStorage))));
    await page.locator('[data-start=""]').click();
    assert.equal(await page.evaluate(() => Object.values(AIDES).flatMap(([, l]) => Object.keys(l)).filter(Aides.on).length), 0);
  };

  // chaque enfant a les siennes, dans tous ses niveaux ; la maternelle n'en a pas
  const perChild = async () => {
    const page = await open();
    const reloaded = (act) => Promise.all([page.waitForEvent('load'), act()]);
    const add = async (name) => { await page.locator('.player-card.add').click(); await page.locator('.player-form [name="prenom"]').fill(name); await reloaded(() => page.locator('.player-form .go').click()); };
    await add('Alix');
    await page.locator('[data-start="gestes"]').click();
    await reloaded(() => page.locator('.stage-card[data-id="cp"]').click());
    assert.equal(await page.evaluate(() => Aides.on('gros')), true);
    await add('Sacha');
    assert.equal(await page.evaluate(() => Aides.on('gros')), false);
    await reloaded(() => page.locator('.player-card[data-id="alix"]').click());
    assert.equal(await page.evaluate(() => Aides.on('gros')), true);
    await reloaded(() => page.locator('.stage-card[data-id="maternelle"]').click());
    assert.deepEqual(await page.evaluate(() => [Aides.on('gros'), !!document.querySelector('.aides-settings')]), [false, false]);
  };

  const inRooms = async () => {
    const page = await fresh(['syllabes', 'cubes', 'couleurs', 'tables', 'deux', 'images', 'indice', 'phrases', 'cases', 'juste', 'depart', 'reponses', 'court']);
    await room(page, 'trou', sum);
    assert.deepEqual([await count(page, '.island'), await count(page, '.aide-blocks > div'), await count(page, '.pictos'), await count(page, '.hint-box:not(.hidden)')], [2, 2, 1, 1]);
    assert.equal(await page.evaluate(() => RUN.steps.length), 3);
    await page.locator('.aide-table button').click({ force: true });
    assert.equal(await count(page, '.table-help span'), 10);
    await room(page, 'texte');
    assert.equal(await count(page, '.story [data-part]:not(.hidden)'), 1);
    assert.ok(await count(page, '.story .syl') && await count(page, '.read-answers'));
    while (await count(page, '.next-part')) await page.locator('.next-part').click({ force: true });
    assert.equal(await count(page, '.story [data-part].hidden'), 0);
    await room(page, 'dictee');
    assert.deepEqual(await page.evaluate(() => [document.querySelectorAll('.spell-word .slot').length === document.querySelectorAll('.tile').length, document.querySelectorAll('.tile:disabled').length, document.querySelector('.spell-word .slot').textContent !== '']), [true, 1, true]);
  };

  // toucher une phrase la dit en entier, même colorée en syllabes ; une phrase à trou reste muette
  const listen = async () => {
    const page = await fresh(['toucher', 'syllabes']);
    await page.evaluate(() => { window.SAID = []; window.speak = (t) => { SAID.push(t); return null; }; });
    await room(page, 'texte');
    await page.waitForFunction(() => SAID.length); // la consigne, dite un peu après l'affichage
    await page.evaluate(() => { SAID.length = 0; });
    const text = await page.locator('.story [data-part]').first().innerText();
    await page.locator('.story [data-part]').first().click({ force: true });
    assert.deepEqual(await page.evaluate(() => SAID), [text]);
    await page.evaluate(() => { SAID.length = 0; });
    await room(page, 'conjugue');
    await page.waitForFunction(() => SAID.length);
    await page.evaluate(() => { SAID.length = 0; document.querySelector('.room-body .sentence').click(); });
    assert.deepEqual(await page.evaluate(() => SAID), []);
  };

  // au repos, le bateau ne cache ni réponse ni bouton
  const boat = async () => {
    for (const size of [{ width: 390, height: 760 }, { width: 1100, height: 700 }]) {
      const page = await fresh(['cubes', 'images', 'reponses'], { viewport: size, screen: size });
      for (const type of ['texte', 'comparer', 'mot', 'probleme', 'conjugue']) {
        await room(page, type);
        await page.waitForTimeout(1000); // les îles ont fini de monter
        for (const y of [0, 9999]) {
          await page.evaluate((top) => scrollTo(0, top), y);
          await page.waitForTimeout(150);
          assert.equal(await page.evaluate(() => {
            const el = document.getElementById('boat');
            if (el.classList.contains('tucked')) return 0;
            const b = el.getBoundingClientRect();
            return [...document.querySelectorAll('.isle-sign, .room-body .seg-btn')].map((x) => x.getBoundingClientRect()).filter((r) => r.right > b.left + 4 && r.left < b.right - 4 && r.bottom > b.top + 4 && r.top < b.bottom - 4).length;
          }), 0, `${type} ${size.width} ${y}`);
        }
      }
    }
  };

  // sur un petit téléphone, tout ce qui se touche fait au moins 60 pixels
  const large = async () => {
    const page = await fresh(['gros'], { viewport: { width: 360, height: 740 }, screen: { width: 360, height: 740 } });
    const small = [];
    const check = async (type, q) => {
      await room(page, type, q);
      small.push(...await page.evaluate((t) => [...document.querySelectorAll('.room-body button, .room-body .island')].filter((e) => e.offsetParent && !e.disabled && (e.offsetWidth < 60 || e.offsetHeight < 60)).map((e) => `${t} ${e.className} ${e.offsetWidth}x${e.offsetHeight}`), type));
    };
    for (const type of await page.evaluate(() => Object.values(ACTIVITIES).flatMap((a) => Object.keys(a)))) await check(type);
    await check('droite', { step: 1, start: 0, i: 3, ans: 3, place: true, options: [3, 4] });
    assert.equal(await page.locator('.placing').innerText().then((t) => (t.match(/🛟/g) || []).length), 1); // sur le bouton seulement : celle de la droite est dessinée en CSS, il ne doit pas y en avoir deux
    await check('fraction', { mode: 'colorier', shape: 'bande', ans: '3/10' });
    await check('alphabet', { words: ['ami', 'zèbre', 'loup'], target: ['ami', 'loup', 'zèbre'] });
    assert.deepEqual(small, []);
  };

  const touches = async () => {
    const page = await fresh(['attente', 'double', 'gros', 'calme'], { viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 } });
    await room(page, 'posee', { op: '+', a: 11, b: 11, ans: 22, cols: [{ top: 1, low: 1, carry: 0, ans: 2 }, { top: 1, low: 1, carry: 0, ans: 2 }] });
    const filled = () => page.evaluate(() => [...document.querySelectorAll('.posed-sum .slot')].filter((x) => x.textContent).length);
    const key = '.key[data-d="2"]';
    const press = (n) => page.evaluate(([k, times]) => { for (let i = 0; i < times; i++) document.querySelector(k).click(); }, [key, n]);
    await press(1);
    assert.equal(await filled(), 0); // trop tôt
    await page.waitForFunction(() => !document.querySelector('.waiting'));
    await page.waitForTimeout(100);
    await press(2);
    assert.equal(await filled(), 1); // le deuxième toucher, immédiat, ne compte pas
    assert.ok(await page.evaluate(() => [...document.querySelectorAll('.key')].every((k) => { const r = k.getBoundingClientRect(); return r.width >= 60 && r.height >= 60; }) && document.documentElement.scrollWidth <= innerWidth));
  };

  const pause = async () => {
    const page = await fresh(['pause']);
    await page.evaluate(async () => { startWorld(WORLDS[0]); while (RUN.busy) await sleep(50); RUN.index = Math.floor(RUN.steps.length / 2); enterStep(); });
    await page.locator('.overlay .go').click();
    await page.evaluate(() => enterStep());
    assert.equal(await count(page, '.overlay'), 0);
  };

  const cutting = async () => {
    const page = await open();
    assert.equal(await page.evaluate(() => ['bateau', 'lune', 'ballon', 'table', 'montagne', 'guitare', 'dernier', 'papillon', 'chat', 'violon'].map((w) => Aides.syllables(w).join('-')).join(' ')),
      'ba-teau lu-ne bal-lon ta-ble mon-ta-gne gui-ta-re dernier papillon chat violon');
  };

  await Promise.all([settings, perChild, inRooms, listen, boat, large, touches, pause, cutting].map((f) => f()));
});
