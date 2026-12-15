---
slug: httpapi-adapter
locale: fr
title: "Adaptateur HttpApi"
description: "Configurez un client Effect partagé par les adaptateurs CLI et IA."
section: libraries
order: 640
type: reference
install:
  registryItem: httpapi-adapter
  packages: ["@krak-stack/registry", "effect@^4.2.0"]
  imports: { "@/lib/httpapi-adapter": "@krak-stack/registry/httpapi/adapter" }
---

# Adaptateur HttpApi

Configurez un client Effect partagé par les adaptateurs CLI et IA. L’exemple limite le catalogue aux opérations GET ; cette sélection ne remplace pas l’autorisation dans l’API. Fournissez un client HTTP authentifié si l’API l’exige.

<!-- service-setup -->
