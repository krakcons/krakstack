# Compteur

Cet exemple fourni sous forme de code source montre comment React et Effect UI HTML partagent un schéma de propriétés et un modèle d’état. Chaque compteur conserve sa propre valeur. Les boutons ajoutent ou enlèvent une unité, et Réinitialiser rétablit la valeur définie au montage. La zone de résultat nommée annonce la valeur courante.

**Enregistrer la valeur** écrit la valeur courante sans modifier le compteur. La commande `SaveCount` invalide la requête `ReadSavedCount` pour le `counterId` concerné. Les deux vues affichent ensuite la valeur relue. Augmenter, diminuer ou réinitialiser le compteur n’écrit rien. Les exemples utilisent un stockage en mémoire qui ne survit pas au rechargement.

## Aperçu et utilisation

| Plateforme     | Aperçu                                   | Utilisation                          |
| -------------- | ---------------------------------------- | ------------------------------------ |
| React          | [`react.preview.tsx`](react.preview.tsx) | [`react.usage.tsx`](react.usage.tsx) |
| Effect UI HTML | [`html.preview.ts`](html.preview.ts)     | [`html.usage.ts`](html.usage.ts)     |

Les deux aperçus utilisent les mêmes [exemples](index.preview.ts), qui commencent à `0` et à `5`. Importez le compteur à partir du fichier correspondant à votre plateforme. Cet exemple n’est ni exporté par un paquet ni installable avec shadcn.

## Propriétés communes

| Propriété      | Rôle                                                                                                                                                                                                                                    |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `counterId`    | Identifiant non vide obligatoire. Délimite les lectures, écritures et invalidations. En HTML, utilisez cet identifiant comme clé du composant s’il change.                                                                              |
| `initialCount` | Valeur initiale (un entier sûr). La valeur par défaut est `0`. Lue une seule fois au montage.                                                                                                                                           |
| `locale`       | Remplace la langue du `KrakstackProvider` le plus proche. Sans fournisseur, la langue par défaut est l’anglais.                                                                                                                         |
| `messages`     | Remplace une partie des libellés `title`, `decrement`, `increment`, `reset`, `save`, `saving` et `saveFailed`. Priorité à la variante régionale exacte, puis à la langue de base, puis aux libellés intégrés en français ou en anglais. |
| `classes`      | Remplace les classes par défaut de `root`, `title`, `count` ou `actions`. Utilisez `""` pour retirer les classes d’un élément.                                                                                                          |

## Dépendances

Les deux versions utilisent Effect UI et le thème Tailwind du site. React utilise l’adaptateur Effect UI de KrakStack et le bouton de shadcn/ui. Effect UI HTML utilise le bouton d’effectcn.

[`index.ts`](index.ts) définit et implémente la requête pour les deux moteurs de rendu. L’application fournit uniquement l’écriture : React reçoit une fonction `onSave`, et `React.useCommandBinding` appelle la dernière fonction validée par React sans remonter le modèle. En HTML, fournissez une couche `SaveCount` avec `Component.provide`. Les deux extraits écrivent dans le même stockage de démonstration que celui lu par la requête.
