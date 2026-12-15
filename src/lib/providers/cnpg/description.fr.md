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
  imports: { "@/lib/providers/cnpg": "@krak-stack/registry/providers/cnpg" }
---

# CloudNativePG

Utilisez `@krak-stack/registry/providers/cnpg` dans une pile Alchemy pour gérer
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
`Cluster` de CNPG avec `spec.cluster.name`. Indiquez l’espace de noms du
cluster dans `metadata.namespace` sur les ressources qui le ciblent.
Kubernetes s’authentifie avec les identifiants de la connexion, pas avec
un mot de passe PostgreSQL.

## Créer une base de données sur un cluster partagé

L’exemple réutilise la même connexion et la même cible Postgres pour le rôle
et la base. La ressource autonome `DatabaseRole` requiert **CloudNativePG 1.30
ou une version ultérieure**. L’opérateur doit déjà exposer les CRD
`DatabaseRole` et `Database`. Créez un Secret de type
`kubernetes.io/basic-auth` nommé `planner-db-role` dans `postgres-system`,
avec `username` à `life_planner` et un `password` fourni par votre système
de gestion des secrets. Ajoutez le libellé `cnpg.io/reload: "true"` pour que
les changements de mot de passe soient pris en compte rapidement.

Si la même pile déclare le cluster avec `CNPG.Cluster`, utilisez sa sortie
`name` dans `spec.cluster.name` et sa sortie `connection` dans `cluster`.
`Output.map(role.name, () => sqlName)` transmet le nom SQL et ordonne les
écritures dans l’API, sans attendre que CNPG applique le rôle.

Définissez le nom Kubernetes dans `metadata.name` et le nom SQL dans
`spec.name`. Utilisez des noms SQL différents ou des clusters séparés si
les stages ne doivent pas partager de rôle ou de base. CNPG définit par défaut
`databaseRoleReclaimPolicy` et `databaseReclaimPolicy` à `retain`.
`Alchemy.RemovalPolicy.protect()` protège l’objet Kubernetes lui-même.

## Installer l’opérateur et configurer les sauvegardes

| Export            | Rôle                                                                                            |
| ----------------- | ----------------------------------------------------------------------------------------------- |
| `Operator`        | Installe le chart Helm CloudNativePG à la version générée (`0.29.0`).                           |
| `Cluster`         | Déclare un cluster PostgreSQL, son stockage et ses extensions.                                  |
| `BarmanPlugin`    | Installe le chart Helm Barman Cloud à la version générée (`0.8.0`).                             |
| `ObjectStore`     | Configure la destination des sauvegardes et référence les Secrets Kubernetes.                   |
| `ScheduledBackup` | Planifie les sauvegardes avec une expression cron à six champs, en commençant par les secondes. |

Le catalogue généré couvre les cinq [charts amont](https://cloudnative-pg.github.io/charts/).
Il exporte aussi `ClusterChart` (`0.9.0`), `Sandbox` (`0.6.1`) et `Pgbench`
(`0.1.0`). `ClusterChart` requiert l’opérateur. Pour un même cluster
PostgreSQL, utilisez `ClusterChart` **ou** `Cluster`, pas les deux.
`Sandbox` embarque un opérateur et ses dépendances de supervision :
utilisez-le sur un cluster Kubernetes jetable.

L’API générée à partir des CRD de l’opérateur et de Barman comprend `Backup`,
`Cluster`, `ClusterImageCatalog`, `Database`, `DatabaseRole`, `ImageCatalog`,
`ObjectStore`, `Pooler`, `Publication`, `ScheduledBackup` et `Subscription`.
`FailoverQuorum({ cluster, name, namespace })` recherche une ressource gérée
par l’opérateur, sans `spec` modifiable.

Consultez la [référence d’API générée (en anglais)](https://github.com/krakcons/krakstack/blob/main/src/lib/providers/cnpg/reference.generated.md)
pour les champs et les valeurs par défaut des versions épinglées.

Utilisez les schémas Effect générés pour valider les données YAML ou JSON,
pas les sorties Alchemy non résolues. Pour les spécifications de CRD, rejetez
les champs inconnus afin de signaler les fautes de frappe :

```ts
import * as CNPG from "@krak-stack/registry/providers/cnpg";
import { Schema } from "effect";

const decodeClusterSpec = Schema.decodeUnknownEffect(CNPG.ClusterSpecSchema, {
  onExcessProperty: "error",
});
```

Ces schémas permettent d’omettre les champs pour lesquels Kubernetes fournit
une valeur par défaut, sans les remplir. Helm valide toujours les valeurs
fusionnées, et Kubernetes applique les règles d’admission et CEL.

`Kubernetes.HelmChart` requiert la CLI `helm` et applique les objets générés,
sans créer de release Helm ni exécuter les hooks Helm. Par défaut, les charts
gèrent leurs CRD. Activez `createNamespace` seulement si le chart doit aussi
gérer son espace de noms. Pour une autre version de chart, utilisez
directement `Kubernetes.HelmChart`.
Supprimer un chart qui gère une CRD supprime les ressources de ce type
**dans tous les espaces de noms**, y compris celles gérées par d’autres piles.
Protéger un `CNPG.Cluster` dans Alchemy ne l’empêche pas.

Pour une **nouvelle installation sur un cluster partagé**, gérez les CRD et
l’espace de noms séparément. Définissez `includeCrds: false` et
`values: { crds: { create: false } }` sur les deux charts et laissez
`createNamespace` désactivé. Mettez à jour les CRD externes avec les charts.
**Ne désactivez pas le rendu des CRD sur un chart existant qui les gère** :
Alchemy supprime les objets absents du nouveau rendu. Planifiez d’abord le
transfert de gestion.

Attendez que le déploiement de l’opérateur, son webhook et ses CRD soient
prêts. Installez cert-manager avant `BarmanPlugin`, installez l’extension
dans l’espace de noms de l’opérateur et attendez qu’elle soit prête avant de
créer un `ObjectStore`. La sortie `connection` d’un chart impose l’ordre des
écritures dans l’API, mais n’attend pas que les composants soient prêts.

### Sauvegarder un cluster PostgreSQL dans S3

Cette pile crée un bucket AWS S3 et un cluster PostgreSQL, archive en continu
les journaux de transactions (WAL) dans S3 et planifie une sauvegarde de base
quotidienne. En plus des paquets ci-dessus, exécutez
`bun add @alchemy.run/aws@2.0.0-beta.88` et configurez les identifiants AWS
pour Alchemy.

Installez l’opérateur, cert-manager et l’extension Barman Cloud comme indiqué
ci-dessus, puis attendez qu’ils soient prêts avant de déployer les ressources
PostgreSQL.

Passez les paramètres S3 à `CNPG.ObjectStore`, pas aux valeurs Helm de
`BarmanPlugin`. Indiquez `destinationPath` et `s3Credentials` sous
`spec.configuration`, et `retentionPolicy` directement sous `spec`. Les paires `{ name, key }`
désignent des entrées d’un Secret dans le même espace de noms ; Barman
n’impose pas les noms de ces clés.
Les types couvrent les champs modifiables de la
[CRD ObjectStore livrée avec le chart 0.8.0](https://github.com/cloudnative-pg/charts/blob/plugin-barman-cloud-v0.8.0/charts/plugin-barman-cloud/templates/crds/crds.yaml)
(Barman Cloud v0.15.0). La CRD interdit `configuration.serverName` ;
utilisez `serverName` dans les paramètres de l’extension du cluster.

```ts
import * as AWS from "@alchemy.run/aws";
import * as Kubernetes from "@alchemy.run/kubernetes";
import * as CNPG from "@krak-stack/registry/providers/cnpg";
import * as Alchemy from "alchemy";
import * as Output from "alchemy/Output";
import { Effect, Layer } from "effect";

export default Alchemy.Stack(
  "PlannerPostgres",
  {
    providers: Layer.mergeAll(AWS.providers(), Kubernetes.providers()),
    state: Alchemy.localState(),
  },
  Effect.gen(function* () {
    const cluster = Kubernetes.KubeConfig({ context: "desktop-02" });
    const namespace = "postgres-system";
    const secret = "cnpg-backup-s3";
    const files = yield* AWS.S3.Bucket("Files").pipe(
      Alchemy.RemovalPolicy.retain(),
    );

    const store = yield* CNPG.ObjectStore("BackupStore", {
      cluster,
      metadata: { name: "backupstore", namespace },
      spec: {
        retentionPolicy: "30d",
        configuration: {
          destinationPath: Output.interpolate`s3://${files.bucketName}/planner-prod/`,
          s3Credentials: {
            accessKeyId: { name: secret, key: "AWS_ACCESS_KEY_ID" },
            secretAccessKey: { name: secret, key: "AWS_SECRET_ACCESS_KEY" },
            region: { name: secret, key: "AWS_DEFAULT_REGION" },
          },
        },
      },
    });

    const postgres = yield* CNPG.Cluster("Postgres", {
      cluster: store.connection,
      metadata: { name: "planner-prod", namespace },
      spec: {
        storage: { size: "20Gi" },
        plugins: [
          {
            name: CNPG.barmanPluginName,
            isWALArchiver: true,
            parameters: { barmanObjectName: store.name },
          },
        ],
      },
    });

    return yield* CNPG.ScheduledBackup("daily-backup", {
      cluster: postgres.connection,
      metadata: { name: "daily-backup", namespace },
      spec: {
        cluster: { name: postgres.name },
        schedule: "0 0 7 * * *",
        immediate: true,
        method: "plugin",
        pluginConfiguration: { name: CNPG.barmanPluginName },
      },
    });
  }),
);
```

1. Adaptez le contexte kubeconfig dans l’exemple et exécutez
   `alchemy deploy --include Files` pour créer le bucket en premier. Alchemy
   construit la destination à partir du nom du bucket déployé. Cela impose
   l’ordre de déploiement, mais ne donne pas à Barman l’accès à S3.
2. Accordez aux identifiants de Barman les droits de lister le préfixe
   `planner-prod/` et de lire, écrire et supprimer ses objets dans ce bucket.
   Créez l’espace de noms `postgres-system` si nécessaire, puis un Secret
   opaque nommé `cnpg-backup-s3` dans cet espace avec `AWS_ACCESS_KEY_ID`,
   `AWS_SECRET_ACCESS_KEY` et `AWS_DEFAULT_REGION`. Utilisez la région du
   bucket. Ne stockez pas les identifiants dans le code.
3. Exécutez `alchemy deploy`. Vérifiez que la première sauvegarde atteint la
   phase `completed` avec
   `kubectl --context desktop-02 -n postgres-system get backups`, en remplaçant
   `desktop-02` par votre contexte. L’horaire est fixé à 07 h 00 chaque jour ;
   `immediate: true` demande une sauvegarde sans attendre cet horaire.
   Testez une restauration avant de vous fier aux sauvegardes.

Pour un bucket existant, indiquez directement son URI `s3://bucket/prefix/`.
Pour un service compatible S3 comme MinIO, indiquez aussi son `endpointURL`
HTTPS accessible depuis les pods PostgreSQL et utilisez les identifiants et
la région attendus par ce service.

## Migrer une pile existante

Conservez les identifiants Alchemy, l’état, les politiques de suppression
ainsi que les noms et espaces de noms Kubernetes. Indiquez le nom Kubernetes
existant, même s’il a été généré, dans `metadata.name`. Déplacez les champs
de la ressource dans `spec` sous leurs noms dans la CRD. Pour les charts,
reprenez explicitement le nom de release, l’espace de noms, `createNamespace`,
`includeCrds` et les valeurs. Pour planifier une sauvegarde Barman, indiquez
`method: "plugin"` et `pluginConfiguration`. Vérifiez `alchemy plan` avant
de déployer : le changement de syntaxe seul ne devrait rien remplacer.

Créer un **nouveau** `DatabaseRole` pour un rôle SQL existant n’est pas un
simple changement de module.
[CNPG adopte le rôle](https://cloudnative-pg.io/docs/1.30/declarative_role_management/#removing-a-role)
et applique les valeurs par défaut aux attributs omis. Il révoque notamment
les appartenances non listées dans `inRoles` et réinitialise l’expiration du
mot de passe. Vérifiez le rôle existant et utilisez un manifeste brut pour
conserver les attributs que le module n’expose pas.
