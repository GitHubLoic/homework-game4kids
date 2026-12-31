// Observer : pas de correction pendant l'épreuve, un bilan qui compte sans conclure, des aides comparées.
const assert = require('node:assert/strict');

require('./navigateur.cjs')(async (open) => {
  const phone = { viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 } };
  const fresh = async (level, options) => {
    const page = await open(options);
    page.setDefaultTimeout(8000);
    await page.evaluate((l) => { S.sound = false; S.voice = true; S.level = l; S.ped = presetFor(l); window.speak = () => null; }, level);
    return page;
  };
  // répond à une épreuve entière ; `right(i)` dit si la question i doit être réussie
  const answer = async (page, id, right, aides = []) => {
    await page.evaluate(([t, list, marks]) => {
      const T = Observer.TESTS[t]; const { make } = T;
      T.make = () => { const qs = make(); window.QS = qs; T.make = make; return qs; };
      window.MARKS = marks;
      Observer.run([t], list);
    }, [id, aides, Array.from({ length: 30 }, (_, i) => right(i))]);
    await page.locator('.obs-start .go').click();
    const total = await page.evaluate(() => QS.length);
    for (let i = 0; i < total; i++) {
      await page.waitForFunction((k) => document.querySelector('.obs-count').textContent.includes(`· ${k + 1} sur`), i);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${id} déborde`);
      assert.equal(await page.locator('.obs-body').evaluate((x) => /bravo|faux|c’est juste|erreur|⭐ \d/i.test(x.innerText)), false);
      await page.evaluate((k) => {
        const q = QS[k]; const ok = MARKS[k];
        const $ = (s) => [...document.querySelectorAll(s)];
        if (q.grid) { $('.obs-grid .tile').filter((b) => b.dataset.x === '⭐').slice(ok ? 0 : 2).forEach((b) => b.click()); if (!ok) $('.obs-grid .tile').find((b) => b.dataset.x !== '⭐').click(); $('.check')[0].click(); }
        else if (q.tiles) { const left = [...q.tiles]; (ok ? q.parts : q.parts.slice(1)).forEach((p) => { const j = left.indexOf(p); left[j] = null; $('.tile')[j].click(); }); $('.check')[0].click(); }
        else { const b = $('.obs-option')[ok ? q.options.indexOf(q.ans) : q.options.findIndex((o) => o !== q.ans)]; b.click(); b.click(); }
      }, i);
    }
    await page.waitForSelector('.observations');
    return page.evaluate(() => S.observations[S.observations.length - 1]);
  };

  const each = (level, options) => async () => {
    const page = await fresh(level, options);
    for (const id of await page.evaluate(() => Object.keys(Observer.TESTS))) {
      const r = await answer(page, id, () => true);
      assert.ok(r.n >= 6 && r.ok === r.n && !r.extra, `${id} : ${JSON.stringify(r)}`);
    }
    // aucun trouble n'est nommé, et chaque ligne cite le nombre de questions
    const text = await page.locator('.observations').innerText();
    assert.ok(!/dys|tdah|retard|déficit/i.test(text));
    assert.match(text, /ni s’il n’en a pas/);
    assert.equal((text.match(/\d+ sur \d+/g) || []).length, 8);
  };

  const compare = async () => {
    const page = await fresh('CE1');
    await page.evaluate(() => Aides.set({ calme: true }));
    const plain = await answer(page, 'mots', (i) => i < 3);
    assert.deepEqual([plain.ok, plain.n, plain.aides], [3, 10, []]);
    assert.match(await page.locator('.obs-row').innerText(), /3 sur 10.*Ce qui se mélange : « .+ » pris pour « .+ » \(1 fois\)/s);
    assert.equal(await page.locator('.keep-aid').count(), 0);
    assert.equal(await page.evaluate(() => Aides.on('calme')), true); // les réglages de l'enfant reviennent
    const helped = await answer(page, 'mots', (i) => i < 8, await page.evaluate(() => Observer.TESTS.mots.aides));
    assert.deepEqual(helped.aides, ['espace', 'grand', 'syllabes']);
    assert.match(await page.locator('.obs-row').innerText(), /3 sur 10.*8 sur 10.*écart est net/s);
    await page.locator('.keep-aid').click();
    await page.reload();
    assert.deepEqual(await page.evaluate(() => ['syllabes', 'calme', 'gros'].map(Aides.on)), [true, true, false]);
  };

  const misses = async () => {
    const page = await fresh('CP');
    const r = await answer(page, 'attention', () => false);
    assert.deepEqual([r.n, r.ok, r.extra], [16, 12, 2]);
    // arrêter au milieu n'enregistre pas un jeu incomplet
    await page.evaluate(() => Observer.run(['calcul']));
    await page.locator('.obs-start .go').click();
    await page.locator('.obs-option').first().click();
    await page.locator('.stop').click();
    assert.equal(await page.evaluate(() => S.observations.length), 1);
    // sans la voix, les jeux d'écoute ne sont pas proposés
    await page.evaluate(() => { S.voice = false; });
    await page.locator('.observe').click();
    assert.deepEqual(await page.locator('.observer-choice input:disabled').evaluateAll((l) => l.map((x) => x.value)), ['sons', 'dictee']);
  };

  const little = async () => {
    const page = await fresh('MS');
    await page.evaluate(() => Carnet.render());
    assert.equal(await page.locator('.observe').count(), 0);
  };

  await Promise.all([each('CE1'), each('CP', phone), compare, misses, little].map((f) => f()));
});
