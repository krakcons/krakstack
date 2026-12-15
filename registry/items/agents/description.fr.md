---
slug: agents
locale: fr
title: AGENTS.md
description: Configuration et consignes pour les agents IA, notamment la traduction, les services, les schémas Effect, les groupes d’API HTTP, les atomes optimistes et les commandes de validation.
section: configuration
order: 91
---

## Vue d’ensemble

`agents` installe les consignes communes dans `AGENTS.md` et celles du frontend dans `AGENTS.react.md` et `AGENTS.effect-ui.md`. Les consignes communes couvrent la traduction, l’architecture, les services Effect, les schémas, les API et les commandes de validation. Les guides frontend décrivent les pratiques propres à chaque moteur de rendu et leurs tests : Playwright pour React et Play/Scene pour Effect UI HTML.

## Utilisation

Installez ces guides à la racine du projet pour que les agents puissent lire `AGENTS.md` automatiquement :

```bash
npx shadcn@latest add https://krakstack.net/r/agents.json
```

Après l’installation, ouvrez `AGENTS.md` et adaptez la structure des dossiers, les conventions et les commandes de validation à votre projet.
