---
slug: async-action-button
path: /docs/async-action-button
title: Bouton d’action asynchrone
description: Lancez une action explicite avec protection contre les doubles clics et retour accessible.
order: 4
locale: fr
section: components
type: reference
createdAt: "2026-11-10"
updatedAt: "2026-12-02"
---

# Bouton d’action asynchrone

Un bouton avec états en cours, réussi et échoué. Le rendu ne lance aucun travail. Le modèle partagé ignore les activations répétées tant que l’action est en cours.

## API React

| Propriété            | Type                                   | Valeur par défaut              |
| -------------------- | -------------------------------------- | ------------------------------ |
| `onAction`           | `() => Promise<void>`                  | Obligatoire                    |
| `onPendingChange`    | `(pending: boolean) => void`           | —                              |
| `children`           | `ReactNode`                            | Libellé initial                |
| `disabled`           | `boolean`                              | `false`                        |
| `locale`, `messages` | Langue et libellés partiels par langue | Fournisseur ; anglais/français |
| Apparence du bouton  | `variant`, `size`, `className`, etc.   | Transmise                      |

Clés : `pending`, `success`, `retry`, `error`. La langue exacte est prioritaire sur la langue de base. Une action réussie peut être relancée. La reprise est explicite, jamais automatique. Fournissez un libellé visible plutôt qu’une simple icône.

## Accessibilité

Bouton natif ne soumettant pas les formulaires. L’état en cours désactive l’activation et expose `aria-busy`. Une région de statut persistante annonce les résultats. L’animation respecte la réduction des mouvements. Les erreurs utilisent un texte sûr, jamais les détails bruts d’une exception.

## Intégration

Retournez une `Promise<void>` depuis `onAction` et rejetez-la en cas d’échec. Pour Effect, utilisez `Effect.runPromise` à la frontière de l’application. Si vous installez le code source, importez le composant depuis `@/components/ui/async-action-button`.

## API Effect UI HTML

Fournissez `label` comme libellé initial. Les propriétés facultatives sont `disabled`, `locale`, `messages`, `className` et `containerClassName`. Utilisez `RunAsyncAction.layerFromEffect` pour une action Effect ou `RunAsyncAction.layerFromAction` pour une promesse. Les deux sont exportés par le module HTML. Avec le code source, importez `async-action-button/html` sous l’alias `components` défini dans votre `components.json`.

L’application gère la validation, la persistance et l’idempotence. La protection contre les doubles activations ne couvre que l’instance montée. En React, la promesse continue après le démontage et les notifications restent appariées jusqu’à sa résolution ou son rejet. En HTML, le démontage peut interrompre une action Effect liée à la vue, sans annuler le travail déjà envoyé au serveur. Vérifiez le résultat avant de relancer une action non idempotente.
