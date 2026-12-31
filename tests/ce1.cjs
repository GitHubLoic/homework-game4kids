// Programme de CE1 : tirages justes, erreurs expliquées, et chaque activité peut être réussie.
const assert = require('node:assert/strict');

require('./navigateur.cjs')(async (open) => {
  const start = async (options) => {
    const page = await open(options);
    page.setDefaultTimeout(8000);
    await page.evaluate(() => { S.voice = false; S.sound = false; save(); });
    await page.reload();
    return page;
  };
  const enter = async (page) => {
    await page.evaluate(() => startWorld(WORLDS[0]));
    await page.waitForSelector('.room');
  };
  // les îles flottent sans arrêt : « force » évite d'attendre qu'elles s'immobilisent
  const TYPES = ['fois', 'probleme', 'heure', 'monnaie', 'conjugue'];

  const generators = async () => {
    const page = await start();
    const bad = await page.evaluate((types) => {
      const out = [];
      const check = (ok, ...info) => { if (!ok && out.length < 10) out.push(info); };
      const calc = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
      const settings = [{}, { calcMax: 10, choices: 2, tables: ['10'], clock: 0, euros: 10, cents: true, tenses: ['futur'] },
        { clock: 15, tenses: ['present', 'imparfait', 'futur'], euros: 99, cents: true, tables: ['7', '9'] }];
      settings.forEach((s) => {
        S.ped = Object.assign(presetFor('CE1'), s);
        for (let i = 0; i < 1500; i++) types.forEach((t) => {
          const q = ROOM_TYPES[t].make('CE1');
          if (q.options) {
            check(q.options.filter((o) => o === q.ans).length === 1 && new Set(q.options).size === q.options.length && q.options.length >= 2, t, q);
          }
          if (t === 'fois') check(q.ans === (q.hole ? q.a : q.a * q.b) && S.ped.tables.includes(String(q.b)), t, q);
          if (t === 'probleme') check((q.p.op === '2' || q.ans === calc[q.p.op](q.a, q.b)) && Number.isInteger(q.ans) && q.ans > 0 && Math.max(q.a, q.ans) <= Math.max(q.p.op === '2' ? 30 : 0, S.ped.calcMax), t, q);
          if (t === 'heure') {
            check(new Set(q.options.map(hourText)).size === q.options.length, t, q);
            check(q.options.every((o) => o >= 60 && o < 780 && (S.ped.clock ? o % S.ped.clock === 0 : o % 60 === 0)), t, q);
          }
          if (t === 'monnaie') check(payment(q.n).reduce((x, y) => x + y, 0) === q.n && payment(q.n).length <= 20, t, q);
        });
      });
      return out;
    }, TYPES);
    assert.deepEqual(bad, []);
    assert.deepEqual(await page.evaluate(() => [
      hourText(60), hourText(195), hourText(210), hourText(12 * 60 + 45), priceText(100), priceText(1250), priceText(50),
      conjSentence({ verb: 'avoir', tense: 'present', who: 'je', ans: 'ai' }), conjSentence({ verb: 'jouer', tense: 'futur', who: 'nous', ans: 'jouerons' }),
      conjugate('regarder', 'imparfait').join(' '),
    ]), ['1 heure', '3 heures et quart', '3 heures et demie', '1 heure moins le quart', '1 euro', '12 euros et 50 centimes', '50 centimes',
      'Maintenant, j’ai un trésor.', 'Demain, nous jouerons au ballon.', 'regardais regardais regardait regardions regardiez regardaient']);
  };

  // une erreur, l'explication, puis la bonne réponse, sans rien qui dépasse
  const play = async (size) => {
    const page = await start({ viewport: size, screen: size });
    await page.evaluate(() => { Object.assign(S.ped, { clock: 15, cents: true, tenses: ['present', 'futur'], euros: 50 }); save(); });
    await enter(page);
    // l'encadré grossit un instant en s'ouvrant : on attend qu'il se pose
    const fits = (what) => page.waitForFunction(() => document.documentElement.scrollWidth <= innerWidth
      && [...document.querySelectorAll('.room .big-number, .room .sentence, .room .explain')].every((e) => e.scrollWidth <= e.clientWidth + 1 && e.offsetWidth <= innerWidth), null, { timeout: 2500 }).catch(() => assert.fail(`${what} déborde`));
    for (const type of TYPES) {
      await page.evaluate((t) => {
        const T = ROOM_TYPES[t]; const { make } = T;
        T.make = (l) => (window.asked = make(l));
        RUN.index = 0; RUN.steps[0].type = t; enterStep();
        T.make = make;
      }, type);
      await fits(type);
      if (type === 'monnaie') {
        await page.locator('.purse [data-v="100"]').click({ force: true });
        await page.locator('.tray [data-i="0"]').click({ force: true });
        assert.equal(await page.locator('.tray [data-i]').count(), 0);
        await page.locator('.check').click({ force: true });
      } else {
        await page.locator('.island').nth(await page.evaluate(() => asked.options.findIndex((o) => o !== asked.ans))).click({ force: true });
      }
      await page.locator('.hint:not(.hidden)').click({ force: true });
      await page.locator('.why-btn:not(.hidden)').click({ force: true });
      await page.waitForSelector('.explain:not(.hidden)');
      await fits(`${type} expliqué`);
      await page.locator('.got-it').click({ force: true });
      await page.waitForFunction(() => !document.querySelector('.islands[aria-busy]'));
      if (type === 'monnaie') {
        for (const v of await page.evaluate(() => payment(asked.n))) await page.locator(`.purse [data-v="${v}"]`).click({ force: true });
        await page.locator('.check').click({ force: true });
      } else {
        await page.locator('.island').nth(await page.evaluate(() => asked.options.indexOf(asked.ans))).click({ force: true });
      }
      await page.waitForSelector('.overlay .next');
      await page.evaluate(() => document.querySelector('.overlay').remove());
    }
  };

  // réglages : présents, enregistrés, et une ancienne sauvegarde les reçoit
  const settings = async () => {
    const page = await open();
    await page.evaluate(() => {
      localStorage.clear();
      localStorage.setItem('ilesMagiques.v1.ce1', JSON.stringify({ level: 'CE1', ped: { steps: 4, freq: { mot: 0 } } }));
    });
    await page.reload();
    assert.deepEqual(await page.evaluate(() => [S.ped.steps, S.ped.freq.mot, S.ped.freq.fois, S.ped.clock]), [4, 0, 2, 30]);
    await page.locator('[data-panel="maths"] summary').click({ force: true });
    await page.locator('[data-multi="tables"] [data-v="7"]').click({ force: true });
    await page.locator('[data-key="clock"] [data-v="15"]').click({ force: true });
    await page.locator('[data-key="cents"] [data-v="true"]').click({ force: true });
    await page.reload();
    assert.deepEqual(await page.evaluate(() => [S.ped.tables.includes('7'), S.ped.clock, S.ped.cents]), [true, 15, true]);
  };

  await Promise.all([generators(), play({ width: 1280, height: 850 }), play({ width: 390, height: 844 }), settings()]);
});
