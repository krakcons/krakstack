---
slug: locale-switcher
path: /docs/locale-switcher
title: Sélecteur de langue
description: Permettez aux utilisateurs de changer la langue de l’interface.
order: 4
locale: fr
section: components
type: reference
---

# Sélecteur de langue

`LocaleSwitcher` affiche un menu de langues sans dépendre d’une bibliothèque d’internationalisation. Fournissez `locale` et `locales` directement ou par `KrakstackProvider`, puis utilisez `onLocaleChange` pour modifier la route ou les préférences de l’application.

Affichez chaque nom de langue dans sa propre langue (`English`, `Français`, `Español`), même lorsque vous remplacez les libellés. Le bouton et le titre du menu suivent la langue de l’interface.
