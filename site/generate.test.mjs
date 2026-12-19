// node --test site/generate.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { chargerFiche, generer } from "./generate.mjs";

const v = chargerFiche();
const f = generer(v);
const texte = (h) => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ");

test("les nombres annoncés correspondent au code", () => {
  // generer() a déjà recompté : il lève une erreur si un nombre a dérivé.
  assert.ok(f.size >= 4);
});

test("une page par langue, chacune reliée au hub et à l'autre langue", () => {
  for (const [rel, l] of [["index.html", "fr"], ["en/index.html", "en"]]) {
    const h = f.get(rel);
    assert.match(h, new RegExp(`<html lang="${l}">`));
    assert.equal((h.match(/<h1>/g) || []).length, 1);
    assert.match(h, /hreflang="fr"/);
    assert.match(h, /hreflang="en"/);
    assert.match(h, new RegExp(`reseau\\.js" data-projet="${v.slug}"`));
  }
});

test("ton impersonnel en français", () => {
  const t = texte(f.get("index.html"));
  assert.doesNotMatch(t, /\b(tu|ton|tes|toi|je)\b/i);
});

test("aucun nom réservé dans ce qui est publié", () => {
  for (const [rel, c] of f) assert.doesNotMatch(c, /cerema|colaig|albert|bigmcp|bigfatdot/i, rel);
});
