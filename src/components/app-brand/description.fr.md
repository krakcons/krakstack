---
slug: app-brand
path: /docs/app-brand
title: Identité de l’application
description: Affichez le nom, le sous-titre et l’icône ou le logo de l’application.
order: 4
locale: fr
section: components
type: reference
---

# Identité de l’application

Utilisez `AppBrand` dans les en-têtes et les barres latérales. Fournissez une icône Lucide ou `imageSrc`, un nom et un sous-titre. La variante `variant="sidebar"` masque le texte lorsque la barre latérale se replie en icônes.

AppBrand est non interactif sur les deux plateformes. Pour permettre la navigation, enveloppez-le dans une ancre ou, en React, dans un `Link` de TanStack Router. Fournissez l’icône avec la propriété `icon` en React ou l’emplacement `icon` en Effect UI HTML.
