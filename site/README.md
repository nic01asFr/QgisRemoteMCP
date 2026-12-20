# Vitrine

La page publique du dépôt, en français et en anglais, sur le thème maison de nic01asFr.

| Fichier | Rôle |
|---|---|
| `vitrine.json` | Le contenu, dans les deux langues, rangé par emplacements (promesse, aperçu, capacités, démarrer, à savoir…) |
| `assets/` | Les images de la page |
| `og.png` | L'image de partage (1200 x 630) |
| `generate.mjs` | Construit la page dans le dossier de sortie |
| `generate.test.mjs` | Les contrôles : fiche, langues, ton, chiffres, thème |
| `maison/` | Le moteur commun des vitrines et le thème : copie à l'identique, ne pas modifier ici |

```bash
node site/generate.mjs
node --test site/generate.test.mjs
```

Un nombre annoncé dans la page s'écrit `{{cle}}` et se recompte dans le code (`inventaire`) : la construction échoue s'il a dérivé.
La construction échoue aussi sur un ton personnel (« je », « tu », « vous »), une couleur écrite en dur, un texte sous 14 px,
un emoji, une ancre ou un lien local mort, ou deux langues de structures différentes.
