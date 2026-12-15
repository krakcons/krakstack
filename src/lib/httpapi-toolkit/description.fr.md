---
slug: httpapi-toolkit
locale: fr
title: "Boîte à outils HttpApi"
description: "Exposez des opérations HttpApi choisies en tant qu’outils IA typés."
section: libraries
order: 720
type: reference
install:
  registryItem: httpapi-toolkit
  packages: ["@krak-stack/registry", "effect@^4.2.0"]
  imports: { "@/lib/httpapi-toolkit": "@krak-stack/registry/httpapi/toolkit" }
---

# Boîte à outils HttpApi

Exposez des opérations HttpApi choisies en tant qu’outils IA typés. Fournissez la couche de [l’adaptateur HttpApi](/fr/docs/httpapi-adapter) au programme. Par défaut, les opérations d’écriture nécessitent une approbation ; l’application reste responsable de l’autorisation.

<!-- service-setup -->
