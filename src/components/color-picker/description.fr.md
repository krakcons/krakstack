---
slug: color-picker
path: /docs/color-picker
title: Sélecteur de couleur
description: Un champ HEX avec un échantillon et un panneau de sélection visuelle.
order: 4
locale: fr
section: components
type: reference
createdAt: "2026-11-05"
updatedAt: "2026-12-02"
---

# Sélecteur de couleur

## Présentation

Saisissez un code HEX ou activez l’échantillon pour ouvrir le sélecteur de couleur natif du navigateur. Son apparence et ses commandes dépendent du navigateur et du système d’exploitation. Seules les couleurs opaques sont acceptées.

Utilisez `value` avec `onValueChange` pour contrôler la couleur, ou définissez `defaultValue` pour fournir une couleur initiale sans gérer l’état.

## Comportement

- Accepte trois ou six chiffres hexadécimaux, avec ou sans `#`.
- `onValueChange` émet uniquement des couleurs valides au format `#RRGGBB` en majuscules.
- Le texte incomplet reste modifiable. La perte de focus, Entrée ou Échap rétablit la dernière couleur valide.
- Les changements externes de valeur remplacent les saisies obsolètes.
- `disabled` et `readOnly` s’appliquent au champ et à l’échantillon.
- `contentClassName` personnalise l’échantillon, pas le sélecteur du navigateur.
- Les propriétés standard (`id`, `name`, `aria-label`, `aria-describedby`, etc.) sont transmises au champ. `className` personnalise le groupe qui l’entoure.

## Traduction

Les libellés anglais et français suivent `KrakstackProvider`. La propriété `locale` permet de choisir une langue explicitement. `messages` personnalise les libellés par langue ou variante régionale ; l’anglais sert de repli final.

```tsx
<ColorPicker
  locale="fr"
  messages={{
    fr: { input: "Couleur de marque", open: "Choisir la couleur de marque" },
  }}
  value={color}
  onValueChange={setColor}
/>
```
