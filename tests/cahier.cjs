// Le cahier de classe : une séance entière dans chaque niveau, avec une erreur, un arrêt et un retour aux îles.
const assert = require('node:assert/strict');
const ouvrir = require('./navigateur.cjs');

const TITRES = ['Je me rappelle', 'Je regarde', 'Je m’entraîne', 'Ce que j’ai appris aujourd’hui'];
const NOTE = /⭐|★|étoile|score|erreur|raté|faux|réussi|à revoir|\d+\s*\/\s*\d+/i;

ouvrir(async (open) => {
  const entrer = async (page, stage, univers = 'cahier') => {
    await page.evaluate(([st, u]) => {
      localStorage.setItem('ilesMagiques.joueurs', JSON.stringify({ current: 'zoé', list: [{ id: 'zoé', name: 'Zoé', stage: st, univers: u }] }));
      if (!localStorage.getItem(`ilesMagiques.v1.${st}.zoé`)) localStorage.setItem(`ilesMagiques.v1.${st}.zoé`, JSON.stringify({ sound: false, voice: false, worlds: { tropical: { done: true, best: 12, of: 18 } } }));
    }, [stage, univers]);
    await page.reload();
    assert.equal(await page.evaluate(() => U.id), univers);
  };
  const titre = (page) => page.locator('.cahier-page h1').textContent();
  const suivi = (page) => page.evaluate(() => JSON.parse(JSON.stringify((S.suivi || { types: {} }).types)));
  // la réponse juste, trouvée comme un enfant la verrait, d'après la consigne et la carte
  const etiquettes = (page) => page.evaluate(() => {
    const petit = isMaternelle();
    const texte = document.querySelector('.big-number, .little-shells').textContent;
    const [, a, op, b] = texte.match(/(\d+) ([+−]) (\d+)/) || [];
    const juste = petit ? document.querySelectorAll('.little-shell').length : op === '+' ? Number(a) + Number(b) : a - b;
    const tous = [...document.querySelectorAll(petit ? '.little-choice' : '.island')];
    const i = tous.findIndex((x) => Number(x.textContent) === juste);
    return { bonne: i, autre: i ? 0 : 1 };
  });
  const toucher = (page, i) => page.locator('.island, .little-choice').nth(i).click();

  for (const [stage, type] of [['cp', 'calcul'], ['ce1', 'calcul'], ['maternelle', 'petitCompte']]) {
    const page = await open({ viewport: { width: 360, height: 740 } });
    await entrer(page, stage);
    await page.locator('.home-map').click();

    // l'écran annonce tout : la compétence, le nombre de questions et les quatre temps, dans l'ordre
    assert.equal(await titre(page), 'Ma séance');
    assert.deepEqual(await page.locator('.cahier-plan b').allTextContents(), TITRES);
    const n = await page.evaluate(() => S.ped.steps);
    assert.match(await page.locator('.cahier-nombre').textContent(), new RegExp(`^${n} questions`));
    assert.doesNotMatch(await page.locator('.cahier-page').innerText(), NOTE);
    // la proposition ne change pas quand on rouvre la page
    const propose = await page.locator('.cahier-competence').textContent();
    await page.evaluate(() => { renderHome(); renderMap(); });
    assert.equal(await page.locator('.cahier-competence').textContent(), propose);
    await page.locator('summary').click();
    await page.locator(`[data-type="${type}"]`).click();
    const nom = await page.locator('.cahier-competence').textContent();

    // 1. Je me rappelle
    await page.locator('.cahier-commencer').click();
    assert.equal(await titre(page), TITRES[0]);
    assert.equal(await page.locator('.bubble .hint').isVisible(), true);
    await page.evaluate(() => { const { type: t } = RUN.steps[0]; Carnet.record(Object.assign(RUN.steps[0], { mistakes: 0 }), ROOM_TYPES[t].make(S.level)); RUN.apres(document.querySelector('.room')); });
    await page.keyboard.press('Enter'); // le bouton suivant a déjà le clavier

    // 2. Je regarde : la bonne réponse est montrée, il n'y a rien à toucher
    assert.equal(await titre(page), TITRES[1]);
    assert.equal(await page.locator('.cahier-figure').evaluate((x) => x.inert), true);
    if (stage !== 'maternelle') assert.equal(await page.locator('.island.exemple').count(), 1);
    // un exemple ne ressemble pas à un exercice déjà coché : la réponse seule, sans coche, et rien à choisir
    assert.match(await page.locator('.cahier-consigne').textContent(), /^Un exemple déjà fait/);
    assert.doesNotMatch(await page.locator('.cahier-consigne').textContent(), /choisis/i);
    if (stage !== 'maternelle') {
      assert.equal(await page.locator('.cahier-figure .island:visible').count(), 1);
      assert.match(await page.locator('.island.exemple').evaluate((x) => getComputedStyle(x, '::before').content), /La réponse/);
    }
    await page.locator('.cahier-suite .btn').click();

    // 3. Je m'entraîne : une erreur, puis « Refaire » : rien n'est compté
    assert.equal(await titre(page), TITRES[2]);
    const avant = await suivi(page);
    await toucher(page, (await etiquettes(page)).autre);
    await page.waitForFunction(() => RUN.steps[RUN.index].mistakes === 1);
    await page.locator('.cahier-refaire').click();
    assert.equal(await page.evaluate(() => RUN.steps[RUN.index].mistakes), 0);
    assert.deepEqual(await suivi(page), avant);
    // un arrêt après une erreur, une demande d'aide : toujours rien de compté, et la séance reprend au même endroit
    await toucher(page, (await etiquettes(page)).autre);
    await page.waitForFunction(() => RUN.steps[RUN.index].mistakes === 1);
    await page.locator('.cahier-arret').click();
    assert.equal(await titre(page), 'Ma séance');
    assert.deepEqual(await suivi(page), avant);
    await page.locator('.cahier-commencer').click();
    assert.equal(await titre(page), TITRES[2]);
    await page.locator('.bubble .hint').click();
    // une erreur suivie de la bonne réponse : le carnet la note comme dans les autres univers
    const { bonne, autre } = await etiquettes(page);
    await toucher(page, autre);
    await toucher(page, bonne);
    await page.locator('.cahier-suite').waitFor();
    const apres = await suivi(page);
    assert.equal(apres[type].n, ((avant[type] || {}).n || 0) + 1);
    assert.equal(apres[type].last.slice(-1), '0');
    await page.locator('.cahier-suite .btn').click();
    for (let i = 2; i < n; i++) {
      assert.equal(await page.locator('.cahier-ou').textContent(), `Question ${i} sur ${n - 1}`);
      await toucher(page, (await etiquettes(page)).bonne);
      await page.locator('.cahier-suite .btn').click();
    }
    assert.equal((await suivi(page))[type].last.slice(-1), '1');

    // 4. Ce que j'ai appris : la compétence et un encouragement, aucun résultat
    assert.equal(await titre(page), TITRES[3]);
    const fin = await page.locator('.cahier-page').innerText();
    assert.ok(fin.includes(nom));
    assert.doesNotMatch(fin, NOTE);
    assert.equal(await page.locator('.cahier-mot').isVisible(), true);
    assert.equal(await page.locator('.overlay').count(), 0);
    await page.locator('.fini').click();
    assert.equal(await titre(page), 'Ma séance');
    assert.equal(await page.evaluate(() => S.cahier.dernier), type);

    // retour aux îles : étoiles et mondes ouverts intacts, carnet commun
    await entrer(page, stage, 'iles');
    assert.deepEqual(await page.evaluate(() => [totalStars(), JSON.stringify(S.worlds), isUnlocked(1), isUnlocked(2)]), [12, JSON.stringify({ tropical: { done: true, best: 12, of: 18 } }), true, false]);
    assert.ok((await suivi(page))[type].n >= n - 1);
    await page.locator('.home-map').click();
    assert.equal(await page.locator('.world-card').count(), 5);
    await page.close();
  }

  // ce que le carnet conseille passe d'abord, et la séance commence par ce qui est acquis
  const page = await open();
  await entrer(page, 'ce1');
  await page.evaluate(() => {
    const t = (last) => ({ n: 20, ok: 10, last, themes: {}, errors: {} });
    S.suivi = { days: [Carnet.today()], types: { fois: t('00010001000100010001'), blocs: t('11111111111111111111') } };
    delete S.cahier;
    renderMap();
  });
  assert.equal(await page.locator('.cahier-competence').textContent(), 'Tables de multiplication');
  assert.match(await page.locator('.cahier-plan li').first().textContent(), /déjà vue : Compter dizaines et unités/);

  // chaque activité, montrée puis demandée : rien ne dépasse, au téléphone comme à l'ordinateur, avec 2 à 4 réponses
  for (const width of [360, 1100]) {
    await page.setViewportSize({ width, height: 800 });
    for (const stage of ['cp', 'ce1', 'maternelle']) {
      await entrer(page, stage);
      const trop = await page.evaluate(async () => {
        const out = [];
        S.sound = S.voice = false;
        if (!isMaternelle()) S.ped.freq = Object.fromEntries(Object.keys(S.ped.freq).map((t) => [t, 1]));
        const types = Object.keys({ ...activities().lecture, ...activities().maths });
        const mesurer = async (ou) => {
          await new Promise(requestAnimationFrame);
          if (document.documentElement.scrollWidth > innerWidth) out.push(`${ou} : la page`);
          const bord = document.querySelector('.cahier-page').getBoundingClientRect().right;
          document.querySelectorAll('#stage *').forEach((x) => { if (x.closest('svg')) return; const r = x.getBoundingClientRect(); if (r.width && r.right > bord + 1) out.push(`${ou} : ${x.className || x.tagName}`); });
          document.querySelectorAll('.isle-card, .little-face').forEach((x) => { if (x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 1) out.push(`${ou} : étiquette « ${x.textContent.trim()} »`); });
          if (document.querySelector('#stage').innerText.includes('undefined')) out.push(`${ou} : undefined`);
        };
        for (const choices of isMaternelle() ? [2, 3] : [2, 3, 4]) for (const type of types) {
          S.ped.choices = choices;
          for (let k = 0; k < 4; k++) {
            renderMap();
            const b = document.querySelector(`[data-type="${type}"]`);
            if (!b) break; // sans la voix, on ne propose pas d'écouter
            b.click();
            document.querySelector('.cahier-commencer').click();
            RUN.apres(document.querySelector('.room'));
            document.querySelector('.cahier-suite .btn').click();
            await mesurer(`${type}, exemple`);
            document.querySelector('.cahier-suite .btn').click();
            await mesurer(`${type}, question`);
            document.querySelector('.bubble .hint').click();
            await mesurer(`${type}, aide`);
            document.querySelector('.cahier-arret').click();
          }
        }
        return [...new Set(out)];
      });
      assert.deepEqual(trop, [], `${stage} à ${width} px`);
    }
  }

  // tout ce que dit la leçon est enregistré : sinon la voix de l'appareil prendrait la place du professeur
  await Promise.all(['cp', 'ce1', 'maternelle'].map(async (stage) => {
    const p = await open();
    await entrer(p, stage);
    const muettes = await p.evaluate(async () => {
      S.voice = true; S.sound = false; S.profVoices = {};
      await GameVoice.load();
      if (!isMaternelle()) S.ped.freq = Object.fromEntries(Object.keys(S.ped.freq).map((t) => [t, 1]));
      const out = new Set();
      GameVoice.speak = (x, o) => { if (!GameVoice.plan(x, o)) out.add(x); return {}; };
      for (const type of Object.keys({ ...activities().lecture, ...activities().maths })) {
        renderMap();
        const b = document.querySelector(`[data-type="${type}"]`);
        if (!b) continue;
        b.click();
        document.querySelector('.cahier-commencer').click();
        RUN.apres(document.querySelector('.room'));
        document.querySelector('.cahier-suite .btn').click();
        for (let k = 0; k < 40; k++) {
          document.querySelector('.cahier-boutons .autre').click();
          document.querySelector('.cahier-boutons .ecouter').click();
          if (type === 'fois' && /Compte de (\d+) en \1 : \d+\./.test(document.querySelector('.cahier-retenir').textContent)) out.add('une table qui s’arrête au premier bond');
        }
        document.querySelector('.cahier-arret').click();
      }
      return [...out];
    });
    assert.deepEqual(muettes, [], stage);
  }));
});
