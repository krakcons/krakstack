---
slug: agent
path: /docs/agent
title: Agent
description: Reliez un assistant React à un client et à un service Effect qui diffuse les réponses.
order: 4
locale: fr
section: services
type: reference
updatedAt: "2026-12-02"
---

# Agent

L’installation du code source `agent` fournit les schémas Effect des demandes et des événements, un service de diffusion, les atomes clients et un assistant React contrôlé par votre application. L’assistant affiche le Markdown à mesure qu’il arrive et l’activité des outils. Il permet de répondre aux demandes d’approbation et de mentionner des ressources avec `@`.

## Connecter le service

Créez le groupe avec `makeAgentApiGroup(Resource)` et ajoutez-le à l’API principale. Dans le gestionnaire, authentifiez la demande, préparez les outils et les instructions système propres à la demande, puis renvoyez `AgentService.stream`. Fournissez le `LanguageModel` choisi et `AgentService.layer` lors de l’assemblage des couches de l’API.

Adaptez votre client SSE généré avec `makeAgentAtoms`. Transmettez l’état de la conversation sélectionnée à l’assistant et reliez `onSubmit`, `onInterrupt` et `onReset` à votre application. Utilisez `context` pour la ressource consultée et `availableReferences` pour celles que la personne peut mentionner. Les libellés français et anglais sont intégrés ; `messages` permet de les remplacer par langue.

Après une installation du code source, importez l’assistant depuis `@/components/agent/react` et la fabrique d’atomes depuis `@/services/agent/client/atom`. L’ancien chemin `@/services/agent/client/widget` reste disponible. Avec npm, `@krak-stack/registry/agent/client` exporte toujours les atomes et l’assistant.
