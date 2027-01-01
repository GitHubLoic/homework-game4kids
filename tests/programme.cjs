// Le reste du programme de CP et de CE1 : questions justes, affichage, et activités à étapes jouées jusqu'au bout.
const assert = require('node:assert/strict');

require('./navigateur.cjs')(async (open) => {
  const start = async (level, size = { width: 1280, height: 850 }) => {
    const page = await open({ viewport: size, screen: size });
    page.setDefaultTimeout(8000);
    await page.evaluate((l) => { S.voice = false; S.sound = false; S.level = l; S.ped = presetFor(l); }, level);
    return page;
  };
  const room = async (page, type, q) => {
    await page.evaluate(async ([t, given]) => {
      if (!RUN) { startWorld(WORLDS[0]); while (RUN.busy) await sleep(50); }
      const T = ROOM_TYPES[t]; const { make } = T;
      T.make = (l) => (window.asked = given || make(l));
      RUN.index = 0; RUN.steps[0].type = t; enterStep();
      T.make = make;
    }, [type, q]);
    await page.waitForSelector('.room');
  };
  const won = async (page) => { await page.waitForSelector('.overlay .next'); await page.evaluate(() => document.querySelector('.overlay').remove()); };
  const tap = (page, sel) => page.locator(sel).first().click({ force: true });

  // chaque tirage a une seule bonne réponse, et ses textes sont complets
  const draws = (level) => async () => {
    const page = await start(level);
    const bad = await page.evaluate((lv) => {
      const out = [];
      const check = (ok, ...info) => { if (!ok && out.length < 8) out.push(JSON.stringify(info).slice(0, 300)); };
      const types = [...Object.keys(MATHS_ROOMS), ...Object.keys(FRANCAIS_ROOMS)];
      const value = (o) => (/^[\d +]+$/.test(o) ? String(o).split('+').reduce((s, x) => s + Number(x), 0) : o);
      [{}, { choices: 2, calcMax: 10, nmax: 19, hmax: 199, euros: 10 }, { choices: 4, fractions: 'toutes', cents: lv === 'CE1', clock: 15, euros: 99, tenses: Object.keys(TENSES), jumelles: Object.keys(TWINS) }].forEach((set) => {
        S.ped = Object.assign(presetFor(lv), set);
        types.forEach((t) => {
          for (let i = 0; i < (t === 'trajet' ? 40 : 500); i++) {
            const T = ROOM_TYPES[t]; const q = T.make(lv);
            check(!/undefined|NaN|null/.test(T.instruction(q) + JSON.stringify(T.hint(q))), t, 'texte', q);
            if (q.options) {
              check(new Set(q.options).size === q.options.length && q.options.length > 1 && q.options.filter((o) => o === q.ans).length === 1, t, q.ans, q.options);
              q.options.filter((o) => o !== q.ans).forEach((w) => { const e = T.explain(q, w); check(!/undefined|NaN|null/.test(e.show + e.html + e.say), t, e.say); });
            }
            if (t === 'comparer') check(q.ans === (q.a < q.b ? '<' : q.a > q.b ? '>' : '='), t, q);
            if (t === 'decompose' && q.n) check(value(q.ans) === q.n && q.options.filter((o) => value(o) === q.n).length === 1 && q.options.every((o) => value(o) < 1000), t, q);
            if (t === 'trou') check(q.ans >= 0 && [q.b || 0, q.mode === 'fois10' ? 0 : q.a].every((x) => x <= S.ped.calcMax), t, q);
            if (t === 'fraction' && q.options) check(new Set(q.options.map(fractionValue)).size === q.options.length, t, q.options);
            if (t === 'fraction' && q.mode === 'colorier') check(fractionValue(q.ans) > 0 && fractionValue(q.ans) < 1, t, q);
            if (t === 'alphabet' && q.target) check(q.words.join() !== q.target.join() && [...q.words].sort().join() === [...q.target].sort().join() && new Set(q.target.map((w) => plain(w)[lv === 'CE1' ? 1 : 0])).size === q.target.length, t, q);
            if (t === 'jumelles' && q.options) check(q.options.length === Math.max(2, Math.min(S.ped.choices, 8)), t, q);
            if (t === 'fraction' && q.mode === 'comparer') check(q.options.every((o) => fractionValue(o) <= fractionValue(q.ans)), t, q);
            if (t === 'doubles' && q.mode !== 'pair') check(q.mode === 'double' ? q.ans === 2 * q.n : 2 * q.ans === q.n, t, q);
            if (t === 'posee') check(q.cols.reduce((s, c, k) => s + c.ans * 10 ** k, 0) === q.ans && q.ans >= 0 && q.ans === (q.op === '+' ? q.a + q.b : q.a - q.b), t, q);
            if (t === 'trajet') check(sail(q, q.best).home && !sail(q, q.best).crash, t, q);
            if (t === 'forme') check(!q.options.includes(ALSO[q.ans]), t, q);
            if (t === 'bourse' && q.mode === 'rendre') check(q.n + q.ans === q.paid, t, q);
            if (t === 'rang' && q.mode === 'rang') check(q.line[q.i] === q.ans, t, q);
          }
        });
      });
      return out;
    }, level);
    assert.deepEqual(bad, []);
  };

  const lists = async () => {
    const page = await start('CE1');
    assert.deepEqual(await page.evaluate(() => {
      const bad = [];
      Object.entries(FRANCAIS_ROOMS).filter(([, T]) => T.every).forEach(([t, T]) => T.every().forEach((q) => { if (q.options && (new Set(q.options).size !== q.options.length || !q.options.includes(q.ans))) bad.push([t, q.options]); }));
      allStories().forEach(([title, text, asks]) => asks.forEach(([, , , proof]) => { if (!text[proof]) bad.push(title); }));
      Object.values(TWINS).forEach((x) => (x.words || []).forEach((w) => { if (w.split(' ').length !== 2) bad.push(w); }));
      SOUNDS.forEach(([, w, s]) => { if (!w.includes(s)) bad.push(w); });
      return bad;
    }), []);
    assert.deepEqual(await page.evaluate(() => [compareWhy(265, 341), compareWhy(265, 241), compareWhy(47, 45), fractionWords(3, 8), fractionWords(2, 3), commaPrice(205), conjugate('sauter', 'passe')[3], conjugate('être', 'passe')[0]]),
      ['On compare d’abord les centaines.', 'Les centaines sont pareilles : on compare les dizaines.', 'Les dizaines sont pareilles : on compare les unités.', 'trois huitièmes', 'deux tiers', '2,05 €', 'avons sauté', 'ai été']);
  };

  const played = (size) => async () => {
    const page = await start('CE1', size);
    // une retenue, puis une erreur dans la deuxième colonne
    await room(page, 'posee', { op: '+', a: 47, b: 38, ans: 85, cols: [{ top: 7, low: 8, carry: 0, ans: 5 }, { top: 4, low: 3, carry: 1, ans: 8 }] });
    await tap(page, '.key[data-d="5"]');
    await tap(page, '.key[data-d="7"]');
    await tap(page, '.why-btn:not(.hidden)');
    await page.waitForSelector('.explain:has-text("retenue")');
    await tap(page, '.got-it');
    await tap(page, '.key[data-d="8"]');
    await won(page);

    const trip = { size: 4, start: { x: 0, y: 3, dir: 0 }, goal: { x: 1, y: 2 }, rocks: ['0,1'], best: ['avancer', 'droite', 'avancer'] };
    await room(page, 'trajet', trip);
    for (const s of ['avancer', 'avancer']) await tap(page, `[data-order="${s}"]`);
    await tap(page, '.check'); // droit sur le rocher
    await page.waitForSelector('.why-btn:not(.hidden)');
    await page.waitForTimeout(900);
    await tap(page, '.undo');
    for (const s of ['droite', 'avancer']) await tap(page, `[data-order="${s}"]`);
    await tap(page, '.check');
    await won(page);

    await room(page, 'dictee', { e: '🌙', word: 'lune', parts: ['l', 'u', 'n', 'e'], tiles: ['n', 'l', 'e', 'u', 'a'] });
    for (const i of [1, 4]) await tap(page, `.tile[data-i="${i}"]`);
    await tap(page, '.check');
    await page.waitForSelector('.why-btn:not(.hidden)');
    await tap(page, '.undo');
    for (const i of [3, 0, 2]) await tap(page, `.tile[data-i="${i}"]`);
    await tap(page, '.check');
    await won(page);

    await room(page, 'droite', { step: 10, start: 100, i: 3, ans: 130, place: true, options: [130, 140] });
    // toucher un trait ou une flèche déplace la bouée ; seul « C'est là » est jugé
    await tap(page, '.tick[data-i="4"]');
    assert.equal(await page.locator('.why-btn:not(.hidden)').count(), 0);
    await tap(page, '.placing .check');
    await page.waitForSelector('.why-btn:not(.hidden)');
    await tap(page, '[data-move="-1"]');
    await tap(page, '.placing .check');
    await won(page);

    await room(page, 'alphabet', { words: ['chat', 'coq', 'cage'], target: ['cage', 'chat', 'coq'] });
    await tap(page, '.tile[data-w="coq"]');
    await tap(page, '.why-btn:not(.hidden)');
    await page.waitForSelector('.explain:has-text("deuxième lettre")');
    await tap(page, '.got-it');
    for (const w of ['cage', 'chat', 'coq']) await tap(page, `.tile[data-w="${w}"]`);
    await won(page);

    // n'importe quelles parts conviennent, seul leur nombre compte
    await room(page, 'fraction', { mode: 'colorier', shape: 'bande', ans: '3/8' });
    for (const i of [2, 7]) await tap(page, `.paint button:nth-child(${i})`);
    await tap(page, '.coloring .check');
    await page.waitForSelector('.why-btn:not(.hidden)');
    await tap(page, '.paint button:nth-child(5)');
    await tap(page, '.coloring .check');
    await won(page);

    await room(page, 'jumelles', { pair: 'bd', letter: 'b', grid: ['b', 'd', 'p', 'b'] });
    await tap(page, '.tile[data-l="d"]');
    await page.waitForSelector('.why-btn:not(.hidden)');
    for (let n = 0; n < 2; n++) await tap(page, '.tile[data-l="b"]:not(.found)');
    await won(page);
  };

  // l'échange et les paires se voient ; le CP et le CE1 n'ont pas les mêmes listes de mots
  const shown = async () => {
    const page = await start('CE1');
    assert.deepEqual(await page.evaluate(() => {
      const el = (html) => h(`<div>${html}</div>`);
      const swap = (q) => { const x = el(ROOM_TYPES.decompose.explain(q, 0).html); return ['.hundred', '.ten', '.unit'].map((s) => x.querySelectorAll(`.swap ${s}`).length); };
      const twos = (n) => { const x = el(ROOM_TYPES.doubles.explain({ mode: 'pair', n }, '').html); return [x.querySelectorAll('.twos .pack').length, x.querySelectorAll('.twos .alone').length]; };
      const lists = (lv) => { S.level = lv; return groupsFor(VOCAB_GROUPS).flatMap((g) => g.items.map((x) => `${x[0]}${x[1]}`)); };
      const cp = lists('CP');
      return [swap({ c: 1, d: 15, u: 6, ans: 256 }), swap({ c: 1, d: 2, u: 13, ans: 133 }), twos(7), twos(12), twos(89), twos(40), lists('CE1').filter((x) => cp.includes(x))];
    }), [[1, 10, 0], [0, 1, 10], [4, 1], [6, 0], [5, 1], [5, 0], []]);
    assert.ok(await page.evaluate(() => Array.from({ length: 40 }, () => Observer.TESTS.sons.make()).flat().every((q) => ['mots pareils', ...Object.keys(TWINS).map((k) => twinName(k).replace(' / ', ' et '))].includes(q.tag))));
    // une paire qui se confond à l'œil seulement n'a pas de mots à écouter, et l'inverse
    assert.deepEqual(await page.evaluate(() => ['un', 'pq', 'chj'].map((k) => { S.ped.jumelles = [k]; return [...new Set(Array.from({ length: 100 }, () => (ROOM_TYPES.jumelles.make().letter ? 'œil' : 'oreille')))].join(); })), ['œil', 'œil', 'oreille']);
  };

  // les natures ajoutées sont proposées quand le parent les choisit, et seulement là
  const natures = async () => {
    const page = await start('CE1');
    assert.deepEqual(await page.evaluate(() => {
      const kinds = (list) => { S.ped.natures = list; return [...new Set(Array.from({ length: 200 }, () => grammarItems().map((g) => g.kind)).flat())].sort().join(''); };
      return [kinds(['d', 'n', 'v']), kinds(['a', 'p', 'r'])];
    }), ['dnv', 'apr']);
  };

  // règles d'écriture et sons choisis ; une ancienne sauvegarde, sans ces réglages, reçoit ceux de sa classe
  const choices = async () => {
    const page = await start('CE1');
    assert.deepEqual(await page.evaluate(() => {
      const rules = (list) => { S.ped.regles = list; return [...new Set(Array.from({ length: 200 }, () => ROOM_TYPES.bonneLettre.make().g.rule))].sort().join(' '); };
      const hard = (sons) => { S.ped.sons = sons; return Array.from({ length: 300 }, () => ROOM_TYPES.sonMot.make()).some((q) => ['gn', 'eil', 'ph'].includes(q.ans)); };
      const out = [rules(['c']), rules(['s', 'g']), hard('simples'), hard('tous')];
      S.level = 'CP';
      return [...out, rules(['c'])]; // une règle de CE1 seule au CP : on garde celles du CP
    }), ['c', 'g s', false, true, 'm s']);
    await page.evaluate(() => { S.level = 'CE1'; S.ped = presetFor('CE1'); delete S.ped.regles; delete S.ped.sons; S.ped.nmax = 69; save(); });
    await page.reload();
    assert.deepEqual(await page.evaluate(() => [S.ped.regles.length, S.ped.sons, S.ped.nmax]), [5, 'tous', 69]);
    await page.locator('[data-panel="lecture"] summary').click();
    await page.locator('[data-key="sons"] [data-v="simples"]').click();
    await page.locator('[data-multi="regles"] [data-v="g"]').click();
    await page.reload();
    assert.deepEqual(await page.evaluate(() => [S.ped.regles.join(''), S.ped.sons]), ['smcmuette', 'simples']);
    // le schéma d'un problème montre les nombres connus, pas la réponse
    assert.deepEqual(await page.evaluate(() => PROBLEMS.filter((p) => '+−'.includes(p.op)).map((p) => { const q = { p, a: 12, b: 5, ans: p.op === '+' ? 17 : 7 }; return h(barsHTML(q)).innerText.includes(String(q.ans)); }).filter(Boolean)), []);
  };

  // cinq questions de suite sont différentes, même pour un mot souvent manqué, qui doit quand même revenir ensuite
  const fresh = (stage, level) => async () => {
    const page = await open();
    await page.evaluate(([st, l]) => { localStorage.setItem('ilesMagiques.joueurs', JSON.stringify({ current: '', list: [{ id: '', name: '', stage: st }] })); localStorage.setItem(`ilesMagiques.v1.${st}`, JSON.stringify({ level: l, wordStats: { ne: { ok: 0, ko: 9 } } })); }, [stage, level]);
    await page.reload();
    assert.deepEqual(await page.evaluate(() => {
      const out = [];
      const same = (q) => (q.word ? q.word : JSON.stringify(q.items ? q.items.map((x) => x.words || x.pieces) : q, (k, v) => (['options', 'distractors', 'grid'].includes(k) ? undefined : v)));
      const types = Object.keys({ ...activities().lecture, ...activities().maths });
      types.forEach((t) => { const all = Array.from({ length: 30 }, () => same(newQuestion(t))); if (all.some((x, i) => all.slice(Math.max(0, i - 4), i).includes(x))) out.push(t); });
      if (types.includes('phraseTrou') && Array.from({ length: 40 }, () => newQuestion('phraseTrou').word).filter((w) => w === 'ne').length < 2) out.push('un mot manqué ne revient plus');
      return out;
    }), [], level);
  };

  // le calcul commence par les unités, à l'écran comme à la voix ; 12 − 5 se compte en reculant
  const unitsFirst = async () => {
    const page = await start('CP');
    const told = await page.evaluate(() => [['+', 20, 20, 40], ['+', 27, 15, 42], ['-', 38, 5, 33], ['-', 12, 5, 7]].map(([op, a, b, ans]) => {
      const q = { op, a, b, ans }; const x = ROOM_TYPES.calcul.explain(q, ans + 10);
      return [h(`<div>${x.html}</div>`).textContent.replace(/\s+/g, ' '), x.say, ROOM_TYPES.calcul.hint(q).say];
    }));
    told.slice(0, 3).forEach(([shown, said, hint]) => {
      assert.ok(shown.indexOf('Unités') > 0 && shown.indexOf('Unités') < shown.indexOf('Dizaines'), shown);
      assert.match(said, /On commence par les unités : .* Puis les dizaines : /);
      assert.match(hint, /^Commence par les unités/);
    });
    assert.match(told[1][0], /7 \+ 5 = 12 .*10 unités font 1 dizaine de plus\. Dizaines ?2 \+ 1 \+ 1 = 4/);
    assert.match(told[1][1], /7 plus 5, ça fait 12\. Dix unités, ça fait une dizaine de plus\. Puis les dizaines : 2 plus 1, plus 1, ça fait 4\./);
    assert.doesNotMatch(told[3].join(' '), /[Uu]nités|= [−-]/);
  };

  await Promise.all([unitsFirst, fresh('cp', 'CP'), fresh('ce1', 'CE1'), fresh('maternelle', 'MS'), choices, draws('CP'), draws('CE1'), lists, played({ width: 1280, height: 850 }), played({ width: 390, height: 844 }), shown, natures].map((f) => f()));
});
