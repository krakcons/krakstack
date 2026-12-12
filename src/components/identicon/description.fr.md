---
slug: identicon
path: /docs/fr/identicon
title: Identicon
description: Transformez un identifiant stable en petite icône SVG sans charger d’image.
order: 862
locale: fr
section: components
type: reference
updatedAt: "2026-12-12"
---

# Identicon

Utilisez `Identicon` pour représenter un utilisateur, une équipe ou un projet sans photo de profil. Le composant produit un SVG intégré, sans requête d’image ni bibliothèque de génération d’avatars. Il ne charge pas d’images et ne gère pas les images de remplacement.

Passez un identifiant public stable à `seed` plutôt qu’un nom ou une adresse courriel. La même valeur de `seed` et la même variante produisent le même motif dans React et Effect UI HTML. Le motif n’est pas nécessairement unique.

- `geometric` (par défaut) : quatre cases aux couleurs franches et aux formes géométriques.
- `pixel` : une grille symétrique de 5 × 5 cases.
- `rings` : des anneaux concentriques, des cercles décalés ou un anneau accompagné d’un petit satellite.
- `user` : une silhouette dont la forme de la tête, l’encolure et les couleurs varient selon l’identifiant.
- `bot` : une tête de robot carrée dont les yeux, les antennes et les couleurs varient selon l’identifiant.
- `face` : seulement les yeux, la bouche et parfois des lunettes, sans contour de tête ni cheveux.

Activez `animated` pour incliner le motif au survol. Les variantes `bot` et `face` plissent aussi les yeux. L’animation est désactivée par défaut et respecte la préférence système de réduction des animations. Survolez les icônes de l’aperçu pour l’essayer. Avec le paquet npm, importez `@krak-stack/registry/tailwind.css` dans votre feuille de style Tailwind pour inclure les styles d’animation.

`size` définit la largeur et la hauteur en pixels et vaut 32 par défaut. Utilisez `className` pour personnaliser le SVG. Le motif est décoratif par défaut ; fournissez un `label` traduit lorsqu’il apporte une information absente du texte adjacent.
