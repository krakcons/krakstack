---
slug: webfetch-toolkit
locale: fr
title: "Boîte à outils de lecture Web"
description: "Lisez une URL HTTPS publique connue et extrayez une quantité limitée de Markdown avec Xberg."
section: libraries
order: 700
type: reference
install:
  registryItem: webfetch-toolkit
  packages: ["@krak-stack/registry", "effect@^4.2.0", "@xberg-io/xberg@1.0.14"]
  imports:
    {
      "@/lib/webfetch-toolkit": "@krak-stack/registry/webfetch-toolkit",
    }
---

# Boîte à outils de lecture Web

Lisez une URL HTTPS publique connue et extrayez une quantité limitée de Markdown. La boîte à outils appelle directement Xberg et ne recherche pas d’URL. Fournissez uniquement le client HTTP Effect avant de la composer avec celle de votre application.

<!-- service-setup -->
