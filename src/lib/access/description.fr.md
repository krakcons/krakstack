---
slug: access
title: Gestion des accès
description: Définissez les rôles d’un projet et vérifiez les autorisations côté serveur.
order: 25
locale: fr
section: libraries
type: reference
updatedAt: 2026-12-14
install:
  registryItem: access
  packages: ["@krak-stack/registry", "effect@^4.2.0"]
  imports: { "@/lib/access": "@krak-stack/registry/access" }
---

# Gestion des accès

Access est une bibliothèque de rôles et d’autorisations côté serveur. Elle détermine **ce que l’appelant a le droit de faire**, et non **qui il est**. Votre fournisseur d’authentification vérifie la session ou la clé API ainsi que l’organisation de l’appelant. Access vérifie ensuite les droits effectifs fournis par ce fournisseur.

<!-- service-setup -->

## Définir les rôles et vérifier une autorisation

Une **autorisation** désigne une opération, par exemple `course:read`. Un **rôle** regroupe des autorisations. Access préfixe chaque droit par le nom du projet : `courses:course:read` est donc distinct du droit correspondant dans un autre projet.

Dans le middleware serveur, fournissez `CurrentActor` avec `actor`, `organizationId` et `permissions` vérifiés. Pour une session, `permissionsForRoles` réunit les droits des rôles vérifiés de l’appelant ; un rôle inconnu n’accorde aucun droit. Pour une clé API, fournissez les droits effectifs vérifiés de la clé plutôt que de les déduire des rôles. Si le droit manque, la vérification échoue avec `Forbidden`.

Ne considérez jamais les identifiants d’organisation ni les droits transmis par le navigateur comme une preuve d’accès. Une autorisation ne prouve pas que l’appelant peut accéder à un enregistrement précis. Exigez une organisation si l’opération en a besoin et limitez la requête à cette organisation vérifiée.

## Combiner les droits de plusieurs bibliothèques

`Access.merge(AssetsAccess)` ajoute les droits d’[Assets](/fr/docs/assets) aux rôles locaux de même nom sans remplacer les droits existants ni changer les espaces de noms. La fusion n’importe pas de nouveaux rôles et ne modifie pas les droits des clés API. Si les noms diffèrent, passez `{ roles: { librarian: "admin" } }` comme deuxième argument, ou utilisez `null` pour exclure un rôle.

Utilisez la définition fusionnée pour calculer les droits de la session avant de fournir `CurrentActor`. Consultez le [tableau des autorisations](/fr/docs/access-table) pour présenter les droits des rôles et des clés API en lecture seule.

## Limiter un rôle à une ressource

Utilisez `defineResourceAccess` pour les rôles attribués à des ressources précises :

```ts
import { defineResourceAccess } from "@krak-stack/registry/access";

const ResourceAccess = defineResourceAccess({
  resources: {
    group: { roles: { viewer: ["learner:read"] } },
    course: { roles: { editor: ["course:update"] } },
  },
  loadRoles: (lookup) => assignments.listRoles(lookup),
});

const readGroupRoster = (id: string) =>
  ResourceAccess.permission("learner:read", { type: "group", id });
```

La recherche doit renvoyer uniquement les rôles attribués à cet utilisateur pour cette ressource précise dans l’organisation vérifiée. Ces vérifications n’utilisent pas les droits à l’échelle du projet et refusent les clés API. Elles n’ajoutent aucun droit à `CurrentActor.permissions`. Pour les listes, limitez séparément la requête de données aux résultats autorisés.

Pour lier les droits à une adhésion à l’organisation plutôt qu’au compte utilisateur, utilisez `rolesFromAssignments` pour rechercher les rôles :

```ts
import { rolesFromAssignments } from "@krak-stack/registry/access";

const loadRoles = rolesFromAssignments({
  resolveMemberId: ({ organizationId, userId }) =>
    memberships.findActiveId({ organizationId, userId }),
  loadAssignments: ({ organizationId, memberId, resource }) =>
    roleAssignments.list({ organizationId, memberId, resource }),
});
```

Renvoyez `null` s’il n’existe aucune adhésion active. Chaque attribution contient `{ organizationId, memberId, resource, roleId }`, où `roleId` est une clé dans `roles` pour ce type de ressource. Access accepte uniquement les attributions correspondant à l’adhésion, à l’organisation et à la ressource vérifiées. L’application gère le stockage et doit retrouver l’adhésion actuelle à partir de données fiables, et non d’un identifiant transmis par le navigateur.
