// La progression est rangée par prénom et par niveau, et l'ancienne sauvegarde unique n'est pas perdue.
const assert = require('node:assert/strict');

require('./navigateur.cjs')(async (open) => {
  const reloads = (page, act) => Promise.all([page.waitForEvent('load'), act()]);
  const go = (page, id) => reloads(page, () => page.locator(`.stage-card[data-id="${id}"]`).click());
  const who = (page, id) => reloads(page, () => page.locator(`.player-card[data-id="${id}"]`).click());
  const state = (page) => page.evaluate(() => [S.name, S.level, totalStars()]);
  const win = (page, best) => page.evaluate((b) => { S.worlds.tropical = { done: true, best: b, of: 18 }; save(); }, best);
  const add = async (page, name, keep) => {
    await page.locator('.player-card.add').click();
    await page.locator('.player-form [name="prenom"]').fill(name);
    if (keep) await page.locator('.player-form [name="garder"]').check();
    await reloads(page, () => page.locator('.player-form .go').click());
  };
  const withOld = async (save) => {
    const page = await open();
    await page.evaluate((o) => { localStorage.clear(); localStorage.setItem('ilesMagiques.v1', o); }, typeof save === 'string' ? save : JSON.stringify(save));
    await page.reload();
    return page;
  };
  const worlds = { tropical: { done: true, best: 15, of: 18 } };

  const separate = async () => {
    const page = await withOld({ name: 'Alix', level: 'CE1', worlds, boat: { hull: '#3a86ff' } });
    assert.deepEqual(await state(page), ['Alix', 'CE1', 15]);
    await go(page, 'cp');
    assert.deepEqual(await state(page), ['Alix', 'CP', 0]);
    assert.equal(await page.evaluate(() => S.boat.hull), '#3a86ff');
    await win(page, 8);
    await add(page, 'Sacha');
    assert.deepEqual(await state(page), ['Sacha', 'CP', 0]);
    await go(page, 'maternelle');
    await win(page, 6);
    // chacun revient à son dernier niveau
    await who(page, 'alix');
    assert.deepEqual(await state(page), ['Alix', 'CP', 8]);
    await go(page, 'ce1');
    assert.deepEqual(await state(page), ['Alix', 'CE1', 15]);
    // un prénom déjà connu, même écrit autrement, retrouve sa progression
    await add(page, ' SACHA ');
    assert.deepEqual(await state(page), ['Sacha', 'MS', 6]);
    assert.equal(await page.locator('.player-card[data-id]').count(), 2);

    await who(page, 'alix');
    await page.locator('.remove-player').click();
    await page.locator('.confirm-card .cancel').click();
    assert.equal(await page.locator('.player-card[data-id]').count(), 2);
    await page.locator('.remove-player').click();
    await reloads(page, () => page.locator('.confirm-card .leave').click());
    assert.deepEqual(await state(page), ['Sacha', 'MS', 6]);
    assert.ok(!await page.evaluate(() => JSON.stringify(localStorage).toLowerCase().includes('alix')));
  };

  const unnamed = async () => {
    const page = await withOld({ name: '', level: 'CE1', worlds });
    assert.deepEqual(await state(page), ['', 'CE1', 15]);
    // sans cocher, les étoiles restent à « Sans prénom »
    await add(page, 'Sacha');
    assert.deepEqual(await state(page), ['Sacha', 'CE1', 0]);
    await go(page, 'maternelle');
    await add(page, 'Alix', true);
    assert.deepEqual(await state(page), ['Alix', 'CE1', 15]);
    assert.equal(await page.locator('.player-card[data-id=""]').count(), 0);
  };

  const odd = async () => {
    const page = await withOld('{');
    assert.deepEqual(await state(page), ['', 'CE1', 0]);
    await add(page, '<b id=x>"');
    assert.equal(await page.locator('.home #x').count(), 0);
    assert.equal((await state(page))[0], '<b id=x>"');
    await page.locator('.remove-player').click();
    await reloads(page, () => page.locator('.confirm-card .leave').click());
    assert.deepEqual(await state(page), ['', 'CE1', 0]);
  };

  await Promise.all([separate(), unnamed(), odd()]);
});
