// Contrôles de la vitrine : fiche valide dans les deux langues, chiffres relus dans le code, ton impersonnel,
// thème maison respecté (aucune couleur en dur, texte >= 14 px, pas d'emoji), liens et ancres valides.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { construire, charger, verifierTon } from './maison/vitrine.mjs';

const site = path.dirname(fileURLToPath(import.meta.url));

test('la vitrine se construit sans écart', () => {
  const r = construire({ site, verifierSeulement: true });
  assert.ok(r.fichiers.includes('index.html') && r.fichiers.includes('en/index.html'));
});
test('ton impersonnel dans les deux langues', () => {
  assert.deepEqual(verifierTon(charger(site)), []);
});
test("image de partage 1200 x 630", () => {
  const b = fs.readFileSync(path.join(site, 'og.png'));
  assert.equal(b.readUInt32BE(16), 1200);
  assert.equal(b.readUInt32BE(20), 630);
});
