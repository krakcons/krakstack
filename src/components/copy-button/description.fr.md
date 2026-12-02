---
slug: copy-button
path: /docs/copy-button
title: Bouton de copie
description: Copiez du texte dans le presse-papiers et annoncez le résultat sans modifier le nom accessible du bouton.
order: 4
locale: fr
section: components
type: reference
updatedAt: "2026-12-02"
---

# Bouton de copie

Dans Effect UI HTML, fournissez le texte avec `value: Redacted.make(texte)`. Le bouton utilise le presse-papiers du navigateur et annonce le résultat sans changer son nom accessible. Utilisez `valueDescription` pour un libellé court, pas pour le texte copié.

Utilisez `CopyButton` pour copier une chaîne de caractères à l’activation du bouton. Les variantes `default` et `sm` n’affichent qu’une icône. La variante `large` ajoute un libellé visible.

## Référence

| Propriété            | Type                                   | Valeur par défaut              |
| -------------------- | -------------------------------------- | ------------------------------ |
| `value`              | `string`                               | Obligatoire                    |
| `valueDescription`   | `string`                               | —                              |
| `copyVariant`        | `"default" \| "sm" \| "large"`         | `"default"`                    |
| `locale`, `messages` | Langue et libellés partiels par langue | Fournisseur ; anglais/français |
| `onCopied`           | `() => void`                           | —                              |
| `onCopyError`        | `(error: Error) => void`               | —                              |
| `resetDelay`         | `number` (millisecondes)               | `1500`                         |
| Propriétés du bouton | `variant`, `size`, `disabled`, etc.    | Transmises                     |

Clés de traduction : `copy`, `copied`, `copyFailed`. La propriété `locale` est prioritaire sur `KrakstackProvider`. Les libellés de la langue exacte sont prioritaires sur ceux de la langue de base.

## Accessibilité et accès au presse-papiers

Donnez une courte description dans `valueDescription`, par exemple « commande de développement », pour distinguer le bouton des autres commandes de copie. N’y placez pas de données sensibles : la description figure dans le nom accessible et les annonces de statut. Vous pouvez remplacer le nom accessible avec `aria-label`.

L’API du presse-papiers du navigateur nécessite un contexte sécurisé, et le navigateur peut refuser l’écriture. En cas d’échec, le bouton l’annonce et reste disponible pour une nouvelle tentative.

Si vous installez le code source, importez le composant depuis `@/components/copy-button/react`. L’ancien chemin `@/components/ui/copy-button` reste disponible.
