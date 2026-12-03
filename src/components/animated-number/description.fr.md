---
slug: animated-number
path: /docs/animated-number
title: Nombre animé
description: Animez des valeurs traduites sans annoncer les valeurs intermédiaires aux technologies d’assistance.
order: 4
locale: fr
section: components
type: reference
createdAt: "2026-11-10"
updatedAt: "2026-12-02"
---

# Nombre animé

Une transition numérique formatée avec Intl.NumberFormat. Le premier rendu serveur affiche la vraie valeur cible, pas zéro ; les changements suivants partent de la valeur affichée.

Les deux moteurs de rendu interpolent les valeurs à chaque image d’animation du navigateur. Aucune bibliothèque d’animation externe, feuille de style ou fournisseur n’est nécessaire pour l’animation ; la langue suit KrakstackProvider lorsqu’il est présent.

Pour une installation par copie des sources, importez depuis `@/components/animated-number/react` ou `@/components/animated-number/html`. L’ancien chemin `@/components/ui/animated-number` reste disponible pour React.

## Référence

| Propriété   | Type                       | Valeur par défaut        |
| ----------- | -------------------------- | ------------------------ |
| `value`     | `number`                   | Cible obligatoire        |
| `duration`  | Millisecondes              | `350`                    |
| `format`    | `Intl.NumberFormatOptions` | Valeurs Intl             |
| `locale`    | Identifiant de langue      | Fournisseur ; repli `en` |
| `className` | `string`                   | Classes du conteneur     |

Utilisez `format` pour devises, pourcentages, groupement et décimales. Les mises à jour rapides interrompent la transition précédente. La réduction des mouvements ou une durée nulle applique immédiatement la cible. Les valeurs non finies sont formatées sans interpolation. Fournissez des langues et options Intl valides ; validez les configurations non fiables à la frontière de l’application.

## Accessibilité et intégration

Une valeur réservée aux lecteurs d’écran contient la cible finale traduite. La valeur visuelle animée est `aria-hidden` pour éviter les annonces intermédiaires. Le composant ne crée pas de région dynamique ; ajoutez-en une seulement si l’événement métier le justifie. Fournissez un contexte tel que « Revenu total ». L’animation ne calcule rien : conservez les montants et règles d’arrondi dans le domaine. N’utilisez pas des nombres interpolés pour indiquer une progression réelle.
