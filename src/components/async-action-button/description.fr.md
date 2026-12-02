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

Un bouton avec états en cours, réussi et échoué. Le rendu ne lance aucun travail. Un verrou synchrone empêche une seconde activation avant la mise à jour de React.

## Référence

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

L’application gère validation, persistance, annulation et idempotence. Le verrou couvre cette instance montée, pas les autres onglets ou remontages. Le démontage n’annule pas le travail. Les notifications de début et fin restent appariées, même après démontage. Vérifiez le résultat serveur avant de reprendre une action non idempotente. Conservez le bouton de soumission existant pour les formulaires qui gèrent déjà cet état.
