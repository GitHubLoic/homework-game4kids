// La section maternelle : tirages, erreurs sans punition, voyage complet, sons ; et le CP / CE1 inchangé.
const assert = require('node:assert/strict');

require('./navigateur.cjs')(async (open) => {
  const start = async (level, options) => {
    const page = await open(options);
    await page.evaluate((l) => localStorage.setItem(PLAYERS_KEY, JSON.stringify({ current: '', list: [{ id: '', name: '', stage: stageOf(l) }] })), level);
    await page.reload();
    await page.evaluate((l) => { S.level = l; S.ped = presetFor(l); S.voice = false; S.sound = false; save(); }, level);
    await page.reload();
    return page;
  };
  const room = (page, type, q) => page.evaluate(([t, forced]) => {
    const make = ROOM_TYPES[t].make;
    if (forced) ROOM_TYPES[t].make = () => forced;
    RUN.index = 0; RUN.steps[0].type = t; enterStep();
    ROOM_TYPES[t].make = make;
  }, [type, q]);
  const enter = async (page) => {
    await page.evaluate(() => startWorld(WORLDS[0]));
    await page.waitForSelector('.room');
  };
  const solved = async (page) => {
    await page.waitForSelector('.overlay .next');
    assert.equal(await page.locator('.bstar:not(.off)').count(), 3);
    await page.evaluate(() => document.querySelector('.overlay').remove());
  };

  const generators = async () => {
    const page = await start('MS');
    const bad = await page.evaluate(() => {
      const out = [];
      ['MS', 'GS', 'CP', 'CE1'].forEach((level) => {
        S.level = level; S.ped = presetFor(level);
        for (let i = 0; i < 400; i++) ['mix', 'lecture', 'maths'].forEach((mode) => buildSequence(mode, S.ped.steps).forEach((t) => {
          const T = ROOM_TYPES[t]; const q = T.make(level);
          if (!!T.maternelle !== isMaternelle() || (mode !== 'mix' && T.subject !== mode)) out.push([level, mode, t]);
          if (!T.maternelle) return;
          if (T.subject === 'maths' && !(q.n >= 1 && q.n <= S.ped.nmax)) out.push([level, t, q.n]);
          if (T.subject === 'lecture' && (!q.options.includes(q.answer) || q.options.length !== S.ped.choices
            || new Set(q.options.map((l) => LETTER_INITIAL_SOUNDS[l])).size !== q.options.length)) out.push([level, t, q]);
        }));
      });
      return out;
    });
    assert.deepEqual(bad, []);
  };

  const mistakes = async () => {
    const page = await start('GS');
    await enter(page);
    for (const type of ['petiteLettre', 'petitePaire']) {
      await room(page, type, { answer: 'P', options: ['S', 'P', 'T'] });
      await page.locator('.little-choice[data-value="S"]').click();
      await page.waitForSelector('.little-help[data-value="P"]');
      assert.ok(await page.locator('.hint-box .little-letter').isVisible());
      await page.waitForFunction(() => !document.querySelector('.little-choices').hasAttribute('aria-busy'));
      await page.locator('.little-help').click();
      await solved(page);
    }
    await room(page, 'petitCompte', { n: 7, max: 10 });
    await page.locator('.little-shell').first().click();
    await page.locator('.little-shell').first().click();
    assert.equal(await page.locator('.little-shell.counted').count(), 1);
    await page.locator('.little-choice:not([data-value="7"])').first().click();
    await page.waitForSelector('.little-help[data-value="7"]');
    assert.equal(await page.locator('.hint-box .little-die').count(), 2);
    await page.waitForFunction(() => !document.querySelector('.little-choices').hasAttribute('aria-busy'));
    await page.locator('.little-help').click();
    await solved(page);

    await room(page, 'petiteCollection', { n: 3, max: 10 });
    for (let i = 0; i < 4; i++) await page.locator('.little-slot').nth(i).click();
    await page.locator('.little-check').click();
    assert.match(await page.locator('.bubble-text').innerText(), /Retire 1 coquillage\./);
    await page.locator('.little-slot').nth(0).click();
    await page.locator('.little-check').click();
    await solved(page);
  };

  // Un voyage entier sur téléphone, sans que rien ne dépasse
  const voyage = async () => {
    const size = { width: 390, height: 844 };
    const page = await start('MS', { viewport: size, screen: size, hasTouch: true });
    await page.locator('.adventure-pick[data-mode="mix"]').click();
    await page.locator('#btn-continue').click();
    for (let i = 0; i < 4; i++) {
      await page.waitForFunction((n) => RUN.index === n && !RUN.busy && document.querySelector('.room'), i);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'dépasse en largeur');
      if (await page.locator('.little-slots').count()) {
        const n = Number(await page.locator('.little-target').innerText());
        for (let k = 0; k < n; k++) await page.locator('.little-slot').nth(k).tap();
        await page.locator('.little-check').tap();
      } else {
        const count = await page.locator('.little-shell').count();
        const answer = count || await page.evaluate(() => Object.keys(LETTER_CLUES).find((l) => LETTER_CLUES[l][0] === document.querySelector('.hear-word img').alt));
        await page.locator(`.little-choice[data-value="${answer}"]`).tap();
      }
      await page.locator('.overlay .next').tap();
    }
    await page.locator('.chest').click({ force: true });
    await page.waitForSelector('.treasure-record');
    await page.reload();
    assert.deepEqual(await page.evaluate(() => [S.worlds.tropical, isUnlocked(1)]), [{ done: true, best: 12, of: 12 }, true]);
  };

  const sounds = async () => {
    const page = await start('MS');
    const broken = await page.evaluate(async () => {
      const ctx = new OfflineAudioContext(1, 1, 22050);
      const out = [];
      const length = async (p, word, end) => (await ctx.decodeAudioData(await (await fetch(`assets/voix/${p}/${GameVoice.file(GameVoice.key(word, end))}`)).arrayBuffer())).duration;
      await Promise.all(Object.keys(PROFS).flatMap((p) => Object.values(LETTER_CLUES).map(async ([word]) => {
        const [whole, start] = await Promise.all([length(p, word, '~'), length(p, word, '^')]);
        // « jus » n'a qu'une syllabe : son début dure autant que le mot
        if (start < 0.12 || start > whole + 0.2) out.push(`${p} ${word} ${start} ${whole}`);
      })));
      const known = await (await fetch('assets/voix/phrases.json')).json();
      const wanted = known.filter((k) => /coquillage|première lettre|te voilà/.test(k)).map((k) => GameVoice.file(k));
      if (wanted.length < 40) out.push('phrases de maternelle absentes');
      await Promise.all(Object.keys(PROFS).flatMap((p) => wanted.map(async (f) => { if (!(await fetch(`assets/voix/${p}/${f}`)).ok) out.push(`${p}/${f}`); })));
      return out;
    });
    assert.deepEqual(broken, []);
    // la consigne est dite, puis le début du mot est joué
    await page.evaluate(() => {
      S.voice = true;
      window.heard = [];
      const { speak: say } = GameVoice; GameVoice.speak = (t, o) => { heard.push(t); return say(t, o); };
      const { play } = WordAudio; WordAudio.play = (l, o) => { heard.push(l); return play(l, o); };
      return GameVoice.load();
    });
    await page.locator('.stages h2').first().click(); // débloque le son
    await enter(page);
    await page.evaluate(() => { heard.length = 0; });
    await room(page, 'petiteLettre', { answer: 'M', options: ['M', 'S'] });
    await page.waitForFunction(() => heard.includes('M'), null, { timeout: 15000 });
    assert.match((await page.evaluate(() => heard))[0], /^Écoute le début/);

    // après une réponse, la lettre est redite avec le mot : d'abord celle qui ne va pas, puis la bonne
    await room(page, 'petitePaire', { answer: 'G', options: ['R', 'G'] });
    await page.evaluate(() => { heard.length = 0; });
    await page.locator('.little-choice[data-value="R"]').click();
    await page.waitForFunction(() => heard.length > 0);
    assert.equal(await page.evaluate(() => heard[0]), 'Non, grenouille ne commence pas par un R. Regarde la lettre dans l’aide.');
    assert.match(await page.locator('.bubble-text').innerText(), /grenouille ne commence pas par un R/);
    await page.waitForFunction(() => !document.querySelector('.little-choices').hasAttribute('aria-busy'));
    await page.evaluate(() => { heard.length = 0; });
    await page.locator('.little-help').click();
    await page.waitForFunction(() => heard.length > 0);
    assert.equal(await page.evaluate(() => heard[0]), 'Oui, c’est le G de grenouille !');
    assert.deepEqual(await page.evaluate(() => ['A', 'H', 'I'].map(letterYes)), ['Oui, c’est le A d’abeille !', 'Oui, c’est le H de hibou ! On ne l’entend pas.', 'Oui, c’est le I d’île !']);
    // toutes ces phrases sont dites par les quatre professeurs, jamais par la voix de l'appareil
    assert.deepEqual(await page.evaluate(async () => {
      const keys = new Set();
      const out = [];
      ALPHABET.forEach((l) => [letterYes(l), ...ALPHABET.filter((w) => w !== l).map((w) => letterNo(l, w))].forEach((t) => {
        const clips = GameVoice.plan(t);
        if (clips && clips.every((c) => c.k)) clips.forEach((c) => keys.add(c.k)); else out.push(t);
      }));
      const files = Object.keys(PROFS).flatMap((p) => [...keys].map((k) => `${p}/${GameVoice.file(k)}`));
      await Promise.all(files.map(async (f) => { if (!(await fetch(`assets/voix/${f}`)).ok) out.push(f); }));
      return out;
    }), []);
  };

  // Chaque activité de CP et CE1 s'affiche encore, avec l'indice caché au départ
  const older = async () => {
    const page = await start('CE1');
    await enter(page);
    for (const type of await page.evaluate(() => Object.values(ACTIVITIES).flatMap((a) => Object.keys(a)))) {
      await room(page, type);
      assert.ok(await page.locator('.room-body > *').count(), type);
      assert.ok(await page.locator('.round-btn.hint').isHidden(), type);
    }
  };

  await Promise.all([generators(), mistakes(), voyage(), sounds(), older()]);
});
