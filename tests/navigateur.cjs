// Ouvre le jeu pour les tests. Demande Playwright ; NAVIGATEUR=chrome utilise le Chrome déjà installé.
const { chromium } = require('playwright');

const URL_JEU = process.env.JEU || 'http://localhost:8765/';

module.exports = async (test) => {
  const browser = await chromium.launch(process.env.NAVIGATEUR ? { channel: process.env.NAVIGATEUR } : {});
  const errors = [];
  const open = async (options = {}) => {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 850 }, ...options })).newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/voix/')) errors.push(`${r.status()} ${r.url()}`); });
    await page.goto(URL_JEU);
    return page;
  };
  try {
    await test(open);
    if (errors.length) throw new Error(errors.join('\n'));
    console.log('OK');
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
};
