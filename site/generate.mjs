#!/usr/bin/env node
/**
 * La vitrine du dépôt : son contenu est dans site/vitrine.json, sa mise en page dans site/maison/
 * (moteur commun des vitrines de nic01asFr, copie à l'identique : ne pas modifier sur place).
 * Les chiffres annoncés sont recomptés dans le code ; la construction échoue s'ils ont dérivé.
 * Usage : node site/generate.mjs
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { construire } from './maison/vitrine.mjs';

const site = path.dirname(fileURLToPath(import.meta.url));
// SITE_OUT : dossier de sortie partagé (par exemple avec un dépôt Helm) ; il n'est alors pas vidé.
const sortie = process.env.SITE_OUT;
const r = construire({ site, sortie, nettoyer: !sortie });
console.log(`[vitrine] ${r.fichiers.length} fichiers écrits dans ${path.relative(path.dirname(site), r.sortie)}`);
if (r.manque.length) console.log(`[vitrine] emplacements attendus absents : ${r.manque.join(', ')}`);
