---
title: CloudNativePG
description: Gérez les clusters CloudNativePG, les bases de données applicatives et les sauvegardes Barman Cloud avec Alchemy.
section: providers
order: 180
type: how-to
slug: provider-cnpg
locale: fr
install:
  packages:
    [
      "@krak-stack/registry",
      "alchemy@2.0.0-beta.88",
      "@alchemy.run/kubernetes@2.0.0-beta.88",
      "effect@^4.2.0",
    ]
  registryItem: provider-cnpg
  imports: { "@/lib/provider-cnpg": "@krak-stack/registry/provider-cnpg" }
---

# CloudNativePG

Utilisez `@krak-stack/registry/provider-cnpg` dans une pile Alchemy pour gérer
PostgreSQL sur Kubernetes. Le module s’appuie sur les ressources Kubernetes
d’Alchemy et fonctionne avec votre stockage d’état actuel.

<!-- service-setup -->

Alchemy et son fournisseur Kubernetes sont des dépendances homologues
facultatives du registre. Enregistrez `Kubernetes.providers()` dans votre pile
ou combinez-le avec d’autres fournisseurs à l’aide de `Layer.mergeAll`.
Aucun fournisseur CNPG distinct n’est nécessaire.

## Configurer la cible par programmation

Passez la connexion Kubernetes dans `cluster`, par exemple
`Kubernetes.KubeConfig({ context: "desktop-02" })`, et identifiez l’objet
`Cluster` de CNPG avec `target: { name, namespace }`. Si vous omettez
l’espace de noms de Postgres, la valeur par défaut est `default`.
Kubernetes s’authentifie avec les identifiants de la connexion, pas avec
un mot de passe PostgreSQL.

## Créer une base de données sur un cluster partagé

L’exemple réutilise la même connexion et la même cible Postgres pour le rôle
et la base. L’opérateur doit déjà exposer les CRD
`DatabaseRole` et `Database`. Créez un Secret de type
`kubernetes.io/basic-auth` nommé `planner-db-role` dans `postgres-system`,
avec `username` à `life_planner` et un `password` fourni par votre système
de gestion des secrets.

Si la même pile déclare le cluster avec `CNPG.Cluster`, passez cette ressource
dans `target` et sa connexion dans `cluster` pour conserver la dépendance de
déploiement.
`owner: role.roleName` transmet le nom SQL et impose l’ordre des écritures dans
l’API, sans attendre que CNPG applique le rôle.

Pour `DatabaseRole` et `Database`, `name` désigne le nom PostgreSQL.
`resourceName` remplace le nom de l’objet Kubernetes, qui est généré de façon
stable pour la pile et le stage Alchemy. Ces noms Kubernetes n’isolent pas
les noms SQL : utilisez des noms SQL différents ou des clusters CNPG séparés
si les stages ne doivent pas partager de rôle ou de base.

Définissez `login: true` pour autoriser la connexion. Par défaut,
`reclaimPolicy: "retain"` préserve l’objet SQL quand l’objet Kubernetes est
supprimé. Utilisez `Alchemy.RemovalPolicy.protect()` pour empêcher Alchemy de
supprimer ou de remplacer l’objet Kubernetes lui-même.

## Installer l’opérateur et configurer les sauvegardes

| Export            | Rôle                                                                                            |
| ----------------- | ----------------------------------------------------------------------------------------------- |
| `Operator`        | Installe le chart Helm CloudNativePG à une version explicite.                                   |
| `Cluster`         | Déclare un cluster PostgreSQL, son stockage et ses extensions.                                  |
| `BarmanPlugin`    | Installe le chart Helm Barman Cloud à une version explicite.                                    |
| `ObjectStore`     | Configure la destination des sauvegardes et référence les Secrets Kubernetes.                   |
| `ScheduledBackup` | Planifie les sauvegardes avec une expression cron à six champs, en commençant par les secondes. |

Attendez que l’opérateur et ses CRD soient prêts avant d’appliquer les ressources
personnalisées. Installez cert-manager avant `BarmanPlugin`, puis attendez que
l’extension soit prête avant de créer un `ObjectStore`. Renseignez le nom du
stockage dans le paramètre `barmanObjectName` de l’extension du cluster.
Utilisez `CNPG.barmanPluginName` dans `plugins`. `ScheduledBackup` utilise
Barman Cloud par défaut :

```ts
yield* CNPG.ScheduledBackup("daily-backup", {
  cluster,
  target,
  schedule: "0 0 7 * * *",
});
```

## Migrer une pile existante

Conservez la pile, les identifiants logiques, les noms et espaces de noms
Kubernetes, les valeurs des charts, le stockage d’état et les politiques de
suppression. Pour une base ou un rôle, indiquez le nom Kubernetes existant
dans `resourceName` et le nom SQL dans `name`. L’exemple utilise
`Alchemy.localState()` de manière autonome ; conservez votre stockage d’état
partagé en production. Le module
continue d’enregistrer des ressources `Kubernetes.Manifest` et
`Kubernetes.HelmChart`. Vérifiez `alchemy plan` avant d’appliquer la migration :
le changement de module seul ne devrait remplacer aucune ressource. En
production, envisagez `Alchemy.RemovalPolicy.protect()` pour les clusters.
Utilisez des manifestes Kubernetes bruts pour les champs de CRD non pris en charge.
