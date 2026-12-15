---
slug: httpapi-cli
locale: fr
title: "Interface en ligne de commande HttpApi"
description: "Exposez les opérations choisies sous forme de commandes Effect."
section: libraries
order: 730
type: reference
install:
  registryItem: httpapi-cli
  packages: ["@krak-stack/registry", "effect@^4.2.0"]
  imports: { "@/lib/httpapi-cli": "@krak-stack/registry/httpapi/cli" }
---

# Interface en ligne de commande HttpApi

Exposez les opérations choisies sous forme de commandes Effect. Configurez d’abord [l’adaptateur HttpApi](/fr/docs/httpapi-adapter) et fournissez les services CLI de votre plateforme. Les paramètres de chemin deviennent des arguments ; les paramètres de requête et les champs du corps deviennent des options.

<!-- service-setup -->
