---
title: "Configuration développeur"
description: "Configurez votre application pour installer les éléments du registre KrakStack avec shadcn, puis ajoutez les composants et services avec leurs noms de registre @krak-stack."
section: getting-started
order: 10001
type: how-to
---
# Configuration développeur

## Checklist d'installation

Lancez shadcn depuis la racine du projet.

- Ouvrez l'application qui contient components.json.
- Vérifiez que l'alias de registre @krak-stack est configuré.
- Utilisez `@krak-stack/<nom-element>`; ne copiez pas les fichiers de ce site à la main.
- Installez un élément de registre à la fois.

## Alias de registre components.json

Utilisez le registre hébergé pour le développement normal d'applications. L'alias du registre se configure dans components.json. Gardez l'URL sur le registre hébergé pour le développement normal.

```json
{
  "registries": {
    "@krak-stack": "https://krakstack.net/r/{name}.json"
  }
}
```

## Ajouter des éléments du registre

Installez les éléments avec leur nom de registre @krak-stack au lieu de copier les fichiers à la main.

```bash
bunx shadcn@latest add @krak-stack/data-table-react
bunx shadcn@latest add @krak-stack/pagination-react
```

## Checklist opencode

Configurez opencode pour que les agents trouvent les composants shadcn avant d'écrire une UI personnalisée.

- Ajoutez le serveur MCP shadcn dans opencode.json.
- Gardez AGENTS.md dans instructions pour que les agents lisent le workflow du registre.
- Redémarrez opencode après avoir modifié opencode.json.
- Avant de demander une UI personnalisée, demandez à l'agent de consulter le MCP shadcn.

```json
{
  "$schema": "https://opencode.ai/config.json",
  "instructions": ["AGENTS.md"],
  "mcp": {
    "shadcn": {
      "type": "local",
      "command": ["bunx", "--bun", "shadcn@latest", "mcp"],
      "enabled": true
    }
  }
}
```

## Checklist de revue

Terminez l'installation en vérifiant le code généré comme tout autre changement.

- Inspectez le diff généré avant d'autres modifications.
- Gardez les chaînes publiques localisées dans l'application hôte.
- Lancez les vérifications ci-dessous quand c'est pratique.
- Commitez les fichiers source générés avec la fonctionnalité qui les utilise.

```bash
bun check
bun lint
bun fmt --check
```
