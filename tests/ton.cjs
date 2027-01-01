// Le jeu aide, il ne juge pas : aucun texte montré ou dit ne sanctionne. Ne demande pas de navigateur.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const JUDGING = /❌|✗|\bNon !|["'`«]\s?Non,|c[’']est faux|mauvaise? (?:réponse|île)|\braté|sans erreur|du premier coup !|Erreurs? ?:|Erreurs? qui|\bnul\b|[ée]chou[ée]/i;
// seule exception, voulue : en maternelle, « Non, grenouille ne commence pas par un R » relie la lettre choisie au mot
const ALLOWED = /^const letterNo = /;
// les images du jeu sont rangées par emoji : cette table n'est pas un texte
const SKIP = /STORY_PICTURES = |^\s*(?:\/\/|\*|\/\*)/;

const dir = path.join(__dirname, '..', 'js');
const found = [...fs.readdirSync(dir), ...fs.readdirSync(path.join(dir, 'univers')).map((f) => path.join('univers', f))].filter((f) => f.endsWith('.js')).flatMap((f) => fs.readFileSync(path.join(dir, f), 'utf8').split('\n')
  .map((line, i) => [`${f}:${i + 1}`, line.replace(/\s\/\/ .*$/, '')])
  .filter(([, line]) => !SKIP.test(line) && !ALLOWED.test(line) && JUDGING.test(line)).map(([at, line]) => `${at} ${line.match(JUDGING)[0]}`));
assert.deepEqual(found, []);
// le filtre reconnaît bien ce qu'il doit refuser
['Non ! C’est un verbe.', '`Non, ce n’est pas`', 'Ton choix ❌', '5 étapes sans erreur'].forEach((t) => assert.match(t, JUDGING));
console.log('OK');
