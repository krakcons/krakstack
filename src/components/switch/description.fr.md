---
slug: switch
path: /docs/switch
title: Interrupteur
description: Activer ou désactiver un réglage avec deux formes et un texte facultatif.
order: 4
locale: fr
section: components
type: reference
createdAt: "2026-12-05"
updatedAt: "2026-12-05"
---

# Interrupteur

Ajoutez `animated` pour faire glisser le curseur et estomper le texte et la couleur de fond. Par défaut, le changement est instantané. Il le reste au clavier ou si la réduction des animations est activée.

Par défaut, le curseur est rectangulaire et affiche OUI ou NON. Utilisez `variant="rounded"` pour un curseur circulaire ou `showText={false}` pour masquer le texte dans les deux formes. Associez toujours un libellé stable à l’interrupteur.

Utilisez `checked` et `onCheckedChange` pour contrôler l’état, ou `defaultChecked` et `name` dans un formulaire. Réglez la langue avec `KrakstackProvider` ou `locale`, ou personnalisez le texte avec `labels={{ on, off }}`.

Installez le composant avec `bunx shadcn@latest add @krak-stack/switch`, puis importez-le depuis `@/components/switch/react`. Pour le paquet npm, utilisez `@krak-stack/registry/switch/react`.
