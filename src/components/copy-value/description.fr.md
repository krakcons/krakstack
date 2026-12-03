---
slug: copy-value
path: /docs/copy-value
title: Valeur à copier
description: Copiez une valeur en lecture seule avec masquage facultatif et révélation explicite.
order: 4
locale: fr
section: components
type: reference
createdAt: "2026-11-10"
updatedAt: "2026-12-02"
---

# Valeur à copier

Dans Effect UI HTML, fournissez la valeur avec `Redacted.make(texte)`. La propriété `secret` masque le champ et `autoHideDelay` le masque de nouveau après le délai indiqué en millisecondes. La copie ne révèle pas la valeur. Le masquage ne retire pas la valeur du DOM ni du HTML généré côté serveur : affichez uniquement les valeurs que la personne est autorisée à recevoir.

Un champ en lecture seule avec retour de copie et sélection au focus, inspiré du CopyableInput de Kokobi. Les valeurs sont visibles par défaut. Activez `secret` pour masquer la valeur et proposer la révélation avec masquage automatique facultatif.

## Exemples

### Sans bordure

```tsx
<CopyValue value={apiKey} label="Clé API" secret variant="ghost" />
```

La variante ghost retire la bordure, le fond et l’ombre, utilise une police à chasse fixe et un bouton de copie avec icône seule, tout en conservant les indicateurs de focus au clavier.

### Masquage automatique sans copie

```tsx
<CopyValue
  secret
  value={token}
  label="Jeton temporaire"
  autoHideDelay={5000}
  copyable={false}
/>
```

### Actions désactivées

```tsx
<CopyValue value={apiKey} label="Clé API" secret disabled />
```

La désactivation masque le secret révélé et bloque le champ et les actions. Remplacer `value` ou modifier `secret` réinitialise la révélation. Les valeurs non secrètes restent visibles même lorsque le champ est désactivé.

## Référence

| Propriété       | Type                            | Valeur par défaut               |
| --------------- | ------------------------------- | ------------------------------- |
| `value`         | `string`                        | Obligatoire                     |
| `label`         | `string`                        | Contexte accessible obligatoire |
| `showLabel`     | `boolean`                       | `false`                         |
| `icon`          | `LucideIcon`                    | —                               |
| `secret`        | `boolean`                       | `false`                         |
| `variant`       | `"outline" \| "ghost"`          | `"outline"`                     |
| `copyable`      | `boolean`                       | `true`                          |
| `autoHideDelay` | Millisecondes                   | `0` (désactivé)                 |
| `disabled`      | `boolean`                       | `false`                         |
| `className`     | `string`                        | —                               |
| `locale`        | `string`                        | Langue du fournisseur           |
| `messages`      | Libellés partiels par langue    | Valeurs intégrées               |
| `copyMessages`  | `CopyButtonMessageTranslations` | Valeurs du bouton de copie      |

Clés de messages : `show`, `hide` et `hidden`. La langue exacte est prioritaire sur la langue de base. Les valeurs anglaises et françaises sont incluses.

## Accessibilité

Le champ en lecture seule possède un libellé et sélectionne son contenu au focus. Le mode secret utilise un champ de mot de passe et un bouton de révélation avec `aria-pressed`. La copie utilise le bouton accessible existant. Les actions ne soumettent pas les formulaires.

## Sécurité et intégration

Le masquage n’est ni du chiffrement, ni une autorisation, ni une protection contre l’inspection du navigateur. Ne fournissez que des valeurs autorisées pour la personne. N’insérez jamais de vrais identifiants dans les exemples, URL, journaux, statistiques ou erreurs. Le composant ne récupère et ne conserve aucun secret.

Si vous installez le code source, importez le composant depuis `@/components/ui/copy-value`.
