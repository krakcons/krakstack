---
slug: lint-format
locale: fr
title: Configuration du lint et du formatage
description: Configuration de Bun et d’Oxlint pour les projets KrakStack, avec les règles anti-slop, le tri des classes Tailwind et les vérifications React et TypeScript.
section: configuration
order: 92
---

## Vue d’ensemble

`lint-format` installe la configuration du formateur Bun et d’Oxlint à la racine du projet. Le code source modifiable du module d’extension Oxlint de KrakStack est inclus. Ses règles, inspirées d’anti-slop, signalent les constructions TypeScript et JavaScript insuffisamment justifiées. Chaque projet peut consulter, adapter et compléter ces règles.

## Fichiers inclus

- `bunfig.toml` — formatage sur 80 colonnes, tri des clés du manifeste de paquet et tri des classes Tailwind CSS
- `.oxlintrc.json` — configuration pour React, TypeScript, les navigateurs, Node et le module d’extension inclus
- `tools/oxlint/anti-slop/` — code source modifiable du module d’extension et utilitaires partagés

## Choix de configuration

- Inclut le code source du module d’extension sans imposer une version fixe du paquet
- Signale toutes les violations des règles anti-slop comme des erreurs
- Exclut les outils pour agents installés et le code source du module d’extension
- Configure le formateur intégré à Bun dans la section `[fmt]` de `bunfig.toml`, sans dépendance ni script supplémentaire
- Active `sortTailwindcss` pour les projets shadcn et Tailwind
- Désactive `eslint/require-yield`, car Effect utilise les générateurs comme langage de composition
- Active les variables globales de Vitest uniquement dans les fichiers de test

## Utilisation

Utilisez Bun 1.4.4 ou une version ultérieure. Installez l’élément du registre :

```bash
bunx shadcn@latest add @krak-stack/lint-format
```

Si vous avez déjà un fichier `bunfig.toml`, fusionnez sa configuration avec la section `[fmt]` fournie sans remplacer les autres réglages.

Formatez avec Bun :

```bash
bun fmt
```

Lancez les vérifications localement ou en intégration continue :

```bash
bun fmt --check
bunx oxlint
```
