#!/usr/bin/env node
/**
 * Vitrine d'un serveur MCP de nic01asFr, en français et en anglais.
 *
 * Le README s'adresse à qui installe ; cette page présente le service à qui
 * arrive. Elle est générée, jamais écrite à la main : `site/dist/` se refait
 * depuis `site/vitrine.json` et depuis le code du dépôt.
 *
 * Les nombres qui décrivent le service (outils, sources...) ne sont pas crus
 * sur parole : `inventaire` les recompte dans le code à chaque génération, et
 * la génération échoue si le compte ne correspond plus à ce que la fiche
 * annonce. Une page qui dérive de son code est une page fausse.
 *
 * Ce fichier est le même dans chaque dépôt qui l'utilise ; seule la fiche change.
 *
 * Usage : node site/generate.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.join(ICI, "..");
const DIST = path.join(ICI, "dist");
const ORIGINE = "https://nic01asfr.github.io";
const LANGUES = ["fr", "en"];

export const echapper = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const UI = {
  fr: { code: "Code source", brancher: "Se brancher", comment: "Comment ça marche", quoi: "Ce que c'est, concrètement", pourQui: "Pour qui", limites: "Limites et état", faq: "Questions fréquentes", autre: "English", licence: "Licence", pied: "Cette page présente le service ; la documentation technique vit dans le dépôt.", chiffres: "En chiffres, relus dans le code" },
  en: { code: "Source code", brancher: "Plug it in", comment: "How it works", quoi: "What it is, concretely", pourQui: "Who it is for", limites: "Limits and status", faq: "Frequent questions", autre: "Français", licence: "Licence", pied: "This page presents the service; the technical documentation lives in the repository.", chiffres: "In figures, read from the code" },
};

const CHAMPS = ["slug", "nom", "depot", "base", "couleur", "licence", "inventaire", "fr", "en"];
const CHAMPS_LANGUE = ["titre", "description", "pitch", "tags", "pourQui", "comment", "points", "brancher", "limites", "faq"];

export function chargerFiche(fichier = path.join(ICI, "vitrine.json")) {
  const v = JSON.parse(fs.readFileSync(fichier, "utf8"));
  for (const k of Object.keys(v)) if (!CHAMPS.includes(k)) throw new Error(`vitrine.json : champ inconnu : ${k}`);
  for (const k of CHAMPS) if (v[k] == null) throw new Error(`vitrine.json : champ requis manquant : ${k}`);
  for (const l of LANGUES) {
    for (const k of Object.keys(v[l])) if (!CHAMPS_LANGUE.includes(k)) throw new Error(`vitrine.json : champ inconnu : ${l}.${k}`);
    for (const k of CHAMPS_LANGUE) if (v[l][k] == null) throw new Error(`vitrine.json : champ requis manquant : ${l}.${k}`);
    if (v[l].description.length > 160) throw new Error(`vitrine.json : ${l}.description dépasse 160 caractères (${v[l].description.length})`);
  }
  if (!/^#[0-9A-Fa-f]{6}$/.test(v.couleur)) throw new Error("vitrine.json : couleur #RRGGBB attendue");
  if (!/^\/[^/]+\/$/.test(v.base)) throw new Error("vitrine.json : base de la forme /Depot/ attendue");
  return v;
}

/** Recompte dans le code chaque nombre annoncé ; échoue s'il a dérivé. */
export function inventaire(v, racine = RACINE) {
  return v.inventaire.map((i) => {
    const f = path.join(racine, i.fichier);
    if (!fs.existsSync(f)) throw new Error(`inventaire : fichier introuvable : ${i.fichier}`);
    let texte = fs.readFileSync(f, "utf8");
    if (i.apres) { const k = texte.indexOf(i.apres); if (k < 0) throw new Error(`inventaire : repère « ${i.apres} » absent de ${i.fichier}`); texte = texte.slice(k); }
    if (i.avant) { const k = texte.indexOf(i.avant); if (k < 0) throw new Error(`inventaire : repère « ${i.avant} » absent de ${i.fichier}`); texte = texte.slice(0, k); }
    const n = i.json ? i.json.split(".").reduce((o, k) => o?.[k], JSON.parse(texte))?.length : (texte.match(new RegExp(i.motif, "gm")) || []).length;
    if (n !== i.attendu) throw new Error(`inventaire : ${i.fichier} compte ${n}, la fiche annonce ${i.attendu} (${i.libelle.fr}). Mettre la fiche à jour.`);
    return { valeur: String(n), libelle: i.libelle };
  });
}

function page(v, l, chiffres) {
  const t = v[l], u = UI[l], autre = l === "fr" ? "en" : "fr";
  const url = ORIGINE + v.base + (l === "en" ? "en/" : "");
  const lien = (lg) => (lg === "fr" ? (l === "fr" ? "./" : "../") : (l === "fr" ? "en/" : "./"));
  const liste = (xs) => `<ul class="pts">${xs.map((x) => `<li>${echapper(x)}</li>`).join("")}</ul>`;
  const ld = {
    "@context": "https://schema.org", "@type": "SoftwareApplication", name: v.nom, description: t.description, url,
    applicationCategory: "DeveloperApplication", operatingSystem: "Linux (Docker)", license: `https://spdx.org/licenses/${v.licence}.html`,
    codeRepository: v.depot, inLanguage: l, isPartOf: { "@type": "WebSite", name: "nic01asFr", url: ORIGINE + "/" },
  };
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${echapper(t.titre)}</title>
<meta name="description" content="${echapper(t.description)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="fr" href="${ORIGINE + v.base}">
<link rel="alternate" hreflang="en" href="${ORIGINE + v.base}en/">
<link rel="alternate" hreflang="x-default" href="${ORIGINE + v.base}">
<link rel="alternate" type="text/markdown" href="${ORIGINE + v.base}llms.txt">
<meta property="og:title" content="${echapper(t.titre)}">
<meta property="og:description" content="${echapper(t.description)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>
:root{--a:${v.couleur};--f:#fff;--s:#f4f6f8;--e:#1c2329;--m:#5a6670;--b:#dde3e8}
@media (prefers-color-scheme:dark){:root{--f:#12171b;--s:#1a2127;--e:#e6ebef;--m:#9aa8b2;--b:#2b353c}}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--f);color:var(--e);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--a)}.wrap{max-width:980px;margin:0 auto;padding:0 20px}
header.top{border-bottom:1px solid var(--b)}header.top .wrap{display:flex;justify-content:space-between;align-items:center;height:52px;gap:12px}
header.top b{font-size:15px}header.top nav a{margin-left:16px;font-size:14px;text-decoration:none}
.hero{padding:56px 0 36px;border-bottom:4px solid var(--a)}
.hero h1{font-size:clamp(30px,5vw,46px);line-height:1.1;margin:0 0 14px}
.lead{font-size:19px;color:var(--m);max-width:760px;margin:0 0 18px}
.tags span{display:inline-block;font-size:12px;border:1px solid var(--b);border-radius:999px;padding:2px 10px;margin:0 6px 6px 0;color:var(--m)}
.btn{display:inline-block;background:var(--a);color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600;margin:10px 10px 0 0}
.btn.alt{background:transparent;color:var(--a);border:1px solid var(--a)}
section{padding:40px 0;border-bottom:1px solid var(--b)}section h2{font-size:24px;margin:0 0 16px}
.chiffres{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;list-style:none;padding:0;margin:0}
.chiffres li{background:var(--s);border-radius:10px;padding:14px 16px}.chiffres b{display:block;font-size:30px;color:var(--a)}
.pts{padding-left:20px}.pts li{margin:6px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}
.card{border:1px solid var(--b);border-radius:10px;padding:14px 16px;background:var(--f)}
pre{background:var(--s);border:1px solid var(--b);border-radius:8px;padding:14px;overflow-x:auto;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace}
dt{font-weight:600;margin-top:12px}dd{margin:4px 0 0}
footer{padding:28px 0 48px;color:var(--m);font-size:14px}
</style>
</head>
<body>
<header class="top"><div class="wrap"><b>${echapper(v.nom)}</b><nav><a href="#brancher">${u.brancher}</a><a href="${lien(autre)}" hreflang="${autre}">${u.autre}</a></nav></div></header>
<main>
<div class="hero"><div class="wrap">
<h1>${echapper(v.nom)}</h1>
<p class="lead">${echapper(t.pitch)}</p>
<p class="tags">${t.tags.map((x) => `<span>${echapper(x)}</span>`).join("")}</p>
<a class="btn" href="${echapper(v.depot)}">${u.code}</a><a class="btn alt" href="#brancher">${u.brancher}</a>
</div></div>
<section aria-labelledby="chiffres"><div class="wrap"><h2 id="chiffres">${u.chiffres}</h2>
<ul class="chiffres">${chiffres.map((c) => `<li><b>${echapper(c.valeur)}</b>${echapper(c.libelle[l])}</li>`).join("")}</ul>
<p><b>${u.pourQui} :</b> ${echapper(t.pourQui)}</p></div></section>
<section aria-labelledby="comment"><div class="wrap"><h2 id="comment">${u.comment}</h2>${liste(t.comment)}</div></section>
<section aria-labelledby="quoi"><div class="wrap"><h2 id="quoi">${u.quoi}</h2><div class="grid">${t.points.map((p) => `<div class="card">${echapper(p)}</div>`).join("")}</div></div></section>
<section aria-labelledby="brancher"><div class="wrap"><h2 id="brancher">${u.brancher}</h2><p>${echapper(t.brancher.texte)}</p>${t.brancher.code ? `<pre><code>${echapper(t.brancher.code)}</code></pre>` : ""}</div></section>
<section aria-labelledby="limites"><div class="wrap"><h2 id="limites">${u.limites}</h2>${liste(t.limites)}</div></section>
<section aria-labelledby="faq"><div class="wrap"><h2 id="faq">${u.faq}</h2><dl>${t.faq.map((f) => `<dt>${echapper(f.q)}</dt><dd>${echapper(f.a)}</dd>`).join("")}</dl></div></section>
</main>
<footer><div class="wrap"><p>${echapper(v.nom)} · ${u.licence} ${echapper(v.licence)} · <a href="${echapper(v.depot)}">${echapper(v.depot.replace(/^https:\/\//, ""))}</a></p><p>${u.pied}</p></div></footer>
<script src="https://nic01asfr.github.io/reseau.js" data-projet="${echapper(v.slug)}" defer></script>
</body>
</html>
`;
}

function llms(v, chiffres) {
  const t = v.fr, e = v.en;
  return [`# ${v.nom}`, "", `> ${t.pitch}`, "", `> ${e.pitch}`, "",
    `- Dépôt / Repository: ${v.depot}`, `- Vitrine / Showcase: ${ORIGINE + v.base} (FR), ${ORIGINE + v.base}en/ (EN)`, `- Licence: ${v.licence}`,
    `- Hub: ${ORIGINE}/ · ${ORIGINE}/api/reseau.json`, "",
    "## Chiffres relus dans le code / Figures read from the code", "", ...chiffres.map((c) => `- ${c.valeur} ${c.libelle.fr} / ${c.libelle.en}`), "",
    "## Comment ça marche", "", ...t.comment.map((x) => `- ${x}`), "", "## How it works", "", ...e.comment.map((x) => `- ${x}`), "",
    "## Se brancher / Plug it in", "", t.brancher.texte, "", e.brancher.texte, ...(t.brancher.code ? ["", "```", t.brancher.code, "```"] : []), "",
    "## Limites / Limits", "", ...t.limites.map((x) => `- ${x}`), ...e.limites.map((x) => `- ${x}`), ""].join("\n");
}

export function generer(v = chargerFiche()) {
  const chiffres = inventaire(v);
  const fichiers = new Map([
    ["index.html", page(v, "fr", chiffres)],
    ["en/index.html", page(v, "en", chiffres)],
    ["llms.txt", llms(v, chiffres)],
    ["sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${ORIGINE + v.base}</loc></url>\n  <url><loc>${ORIGINE + v.base}en/</loc></url>\n</urlset>\n`],
    [".nojekyll", ""],
  ]);
  return fichiers;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const fichiers = generer();
  fs.rmSync(DIST, { recursive: true, force: true });
  for (const [rel, contenu] of fichiers) {
    const f = path.join(DIST, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, contenu, "utf8");
  }
  console.log(`[vitrine] ${fichiers.size} fichiers écrits dans site/dist/`);
}
