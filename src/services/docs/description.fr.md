---
slug: docs
locale: fr
title: "Docs"
description: "Affichez et recherchez du Markdown public localisé."
order: 76
section: "services"
updatedAt: "2026-12-14T00:00:00.000Z"
install:
  registryItem: docs
  packages: ["@krak-stack/registry", "effect@^4.2.0", "@effect/platform-node@^4.2.0"]
  imports: {"@/services/docs": "@krak-stack/registry/docs"}
---

# Docs

Écrivez le Markdown dans `public/content/<locale>/<slug>.md`. Ajoutez `DocsApiGroup` à l’API principale de l’application et enregistrez `Docs.apiHandlers` avec `HttpApiBuilder.group`. Fournissez `Docs.layer({ contentDir })` aux gestionnaires. Les points d’accès Docs apparaîtront dans la référence Scalar de l’application. Utilisez le moteur de rendu React ou Effect UI HTML.

Pour documenter des composants, des bibliothèques ou des services à partir de leurs dossiers sources, consultez [Éléments du registre](/fr/docs/docs/registry-items).
