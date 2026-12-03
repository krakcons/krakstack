---
slug: editable-text
path: /docs/editable-text
title: Texte modifiable
description: Modifiez un texte en ligne avec raccourcis clavier et reprise après un échec.
order: 4
locale: fr
section: components
type: reference
createdAt: "2026-11-10"
updatedAt: "2026-12-02"
---

# Texte modifiable

Un éditeur sur une ligne séparant le brouillon de la valeur de référence. Entrée enregistre, Échap annule et la perte du focus ne valide jamais silencieusement.

## Référence

| Propriété            | Type                                   | Valeur par défaut              |
| -------------------- | -------------------------------------- | ------------------------------ |
| `value`, `label`     | `string`                               | Obligatoires                   |
| `onSave`             | `(value: string) => Promise<void>`     | Obligatoire                    |
| `disabled`           | `boolean`                              | `false`                        |
| `maxLength`          | `number`                               | —                              |
| `className`          | `string`                               | Classes du conteneur           |
| `locale`, `messages` | Langue et libellés partiels par langue | Fournisseur ; anglais/français |

Clés : `edit`, `save`, `cancel`, `empty`, `pending`, `error`. Le brouillon est transmis sans nettoyage. Une valeur inchangée ne peut pas être enregistrée. Un échec conserve la saisie et propose une reprise. Les actualisations ne remplacent pas un brouillon actif ; utilisez une `key` d’entité pour changer de cible.

## Accessibilité

L’ouverture sélectionne le texte et place le focus dans la saisie. La fermeture restitue le focus au déclencheur. Le libellé visible nomme le champ. La composition IME ne déclenche pas les raccourcis Entrée/Échap. Les boutons ne soumettent pas un formulaire parent. Le travail en cours bloque modification et annulation ; la perte du focus n’enregistre pas.

## Intégration

Mettez à jour la valeur de référence `value` après un enregistrement réussi. Privilégiez votre atome de mutation optimiste avec restauration en cas d’échec plutôt qu’un second stockage d’entités dans l’éditeur.

Validez avec Effect Schema avant la persistance et sur le serveur. `maxLength` est une aide du navigateur. L’application gère les conflits, les droits et les erreurs métier. Rejetez la promesse pour conserver le brouillon et utilisez la clé `error` pour fournir un message traduit sûr. Les exceptions brutes ne sont jamais affichées. Ce composant n’édite ni secrets ni texte riche.

Si vous installez le code source, importez le composant depuis `@/components/ui/editable-text`.
