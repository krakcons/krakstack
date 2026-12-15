---
slug: seo
locale: fr
title: "Métadonnées SEO"
description: "Configurez les valeurs communes du site une seule fois, puis produisez les balises canoniques, Open Graph et Twitter ainsi que le JSON-LD pour chaque page."
section: libraries
order: 710
type: reference
install:
  registryItem: seo
  packages: ["@krak-stack/registry"]
  imports: { "@/lib/seo": "@krak-stack/registry/seo" }
---

# Métadonnées SEO

Configurez les valeurs communes du site une seule fois, puis produisez les balises canoniques, Open Graph et Twitter ainsi que le JSON-LD pour chaque page. Dans TanStack Start, renvoyez `head` depuis la fonction `head` de la route.

<!-- service-setup -->
