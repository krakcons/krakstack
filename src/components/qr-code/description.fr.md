---
slug: qr-code
path: /docs/qr-code
title: Code QR
description: Affichez un code QR accessible généré localement au format SVG.
order: 860
locale: fr
section: components
type: reference
updatedAt: "2026-12-06"
---

# Code QR

Passez le texte ou l’URL dans `value` et un nom accessible traduit dans `label`. Utilisez `size` pour modifier la taille par défaut de 176 pixels. Une valeur vide ou trop longue ne s’affiche pas.

L’encodage se fait localement, sans requête d’image. Pour une valeur sensible, utilisez `Redacted` d’Effect afin d’empêcher l’encodage JSON. N’affichez un secret qu’aux personnes autorisées à le voir : le SVG encode toujours sa valeur.
