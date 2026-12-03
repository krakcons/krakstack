---
slug: theme-switcher
path: /docs/theme-switcher
title: Sélecteur de thème
description: Choisissez entre un thème clair, sombre ou réglé par le système.
order: 4
locale: fr
section: components
type: reference
---

# Sélecteur de thème

Utilisez `ThemeSwitcher` avec `value` et `onChange`. Dans une application TanStack Router, placez `ThemeProvider` autour de l’application et reliez le sélecteur au fournisseur avec `useTheme`. Le fournisseur conserve la préférence dans `localStorage`, applique le thème au document et utilise `ScriptOnce` pour éviter un changement de thème visible au démarrage.

Avec Effect UI HTML, traitez `ThemeChanged` dans l’application. Le sélecteur HTML ne modifie ni le stockage ni le thème du document : ces effets relèvent de l’application.

La démonstration change uniquement la sélection du contrôle, pas le thème du site. Utilisez `className` pour personnaliser le bouton et `contentClassName` pour le menu rendu dans un portail. Les libellés suivent `KrakstackProvider`, sauf si vous les surchargez.
