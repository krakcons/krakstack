---
slug: assets
locale: fr
title: "Fichiers et documents"
description: "Stockez des fichiers par organisation, traitez les documents durablement et retrouvez des passages pertinents avec le package assets de KrakStack."
section: "assets"
order: 18
updatedAt: "2026-12-14"
---

# Fichiers et documents

## Installation

```sh
bun add @krak-stack/assets @effect/sql-pg@^4.2.0 effect@^4.2.0
```

## Utilisation

```tsx
// assets.server.ts — configurez le stockage, l’analyse et les workflows.
import { Assets, AssetsAccess } from "@krak-stack/assets";
import { assetWorkflowsLayer } from "@krak-stack/assets/workflows";
import { ClamAV, ClamAVTransport } from "@krak-stack/registry/clamav";
import { Layer } from "effect";
import { HttpRouter } from "effect/http";
import { connectClamAV, databaseLayer, s3Layer, workflowEngineLayer } from "./infrastructure";

const assetsLayer = Assets.layerWithMalwareScanning.pipe(
  Layer.provide(ClamAV.layer.pipe(
    Layer.provide(Layer.succeed(ClamAVTransport, connectClamAV)),
  )),
  Layer.provide(s3Layer),
  Layer.provide(databaseLayer),
);

const assetsRuntimeLayer = assetWorkflowsLayer.pipe(
  Layer.provideMerge(assetsLayer),
  Layer.provideMerge(workflowEngineLayer),
);

// Montez /api/assets avec un middleware qui fournit un CurrentActor vérifié.
// Par défaut, owner et admin ont tous les droits ; member peut lister et lire.
// Dans le middleware, utilisez AssetsAccess.permissionsForRoles(verifiedRoles).
export const assetRoutes = Assets.apiLayer().pipe(
  HttpRouter.provideRequest(assetsRuntimeLayer),
);

// Projet existant : ajoutez les droits d’Assets aux rôles de même nom.
// projectAccess est votre définition existante créée avec defineProjectAccess(...).
const accessWithAssets = projectAccess.merge(AssetsAccess);
// Dans le middleware d’authentification, renseignez CurrentActor.permissions avec :
// accessWithAssets.permissionsForRoles(verifiedRoles)
// Gardez Assets.apiLayer() tel qu’il est configuré ci-dessus.
//
// Si les noms de rôles diffèrent, indiquez la correspondance :
// projectAccess.merge(AssetsAccess, { roles: { librarian: "admin" } });

// Autre option : conservez les droits existants du projet et des clés API.
// Passez plutôt cette matrice à Assets.apiLayer(existingAssetGrants).
const existingAssetGrants = AssetsAccess.fromMatrix({
  list: "courses:asset:read",
  read: "courses:asset:read",
  create: "courses:asset:create",
  update: "courses:asset:update",
  delete: "courses:asset:delete",
});

// assets-client.ts — créez un runtime partagé pour l’API de même origine.
import { AssetsClient } from "@krak-stack/assets/client";
import { makeAssetLibraryRuntime } from "@krak-stack/assets/commands";
import { Layer } from "effect";
import { FetchHttpClient } from "effect/http";

const assetsClientLayer = AssetsClient.layer().pipe(
  Layer.provide(FetchHttpClient.layer),
);
export const runtime = makeAssetLibraryRuntime(assetsClientLayer);

// asset-library.tsx — passez les droits de la session active et gardez la sélection dans le formulaire.
// access contient une clé scopeKey non secrète et les droits associés à ce périmètre.
import { AssetInput } from "@krak-stack/assets/asset-input/react";
import { AssetTable } from "@krak-stack/assets/asset-table/react";
import type { AssetLibraryAccess } from "@krak-stack/assets/queries";
import { useState } from "react";
import { runtime } from "./assets-client";

export const AssetLibrary = ({ access }: { access: AssetLibraryAccess }) => {
  const [assetId, setAssetId] = useState("");
  return (
    <>
      <AssetInput
        label="Document de cours"
        kind="document"
        value={assetId}
        onChange={setAssetId}
        runtime={runtime}
        access={access}
      />
      <AssetTable runtime={runtime} access={access} />
    </>
  );
};
```

## Description

`@krak-stack/assets` fournit le téléversement, le téléchargement, la suppression, l'extraction durable de documents et la recherche de passages, par organisation, au sein d'un seul service Effect `Assets`. Les originaux sont conservés dans S3 ; les métadonnées, le texte extrait et les fragments indexés sont stockés dans PostgreSQL.

La recherche fait partie d'`Assets`, sans service séparé. Les agents recherchent les fragments pertinents et lisent des passages sélectionnés au lieu de charger tout le document dans leur contexte.



Le package exporte du code ESM compilé et des déclarations TypeScript. Installez-le comme dépendance ; ce n'est pas un élément du registre shadcn.

## Exemples

Cet exemple connecte une bibliothèque React à une API Assets qui analyse les fichiers avant publication. Les commentaires indiquent où placer chaque partie. Votre application fournit la couche PostgreSQL, le moteur durable de workflows et l’authentification.

Assets utilise directement le client S3 de Distilled Cloud et ne nécessite pas Bun. Définissez `S3_BUCKET` et fournissez les identifiants S3 et le client HTTP Effect de votre application, ainsi qu'une URL de service pour un stockage hors AWS. Le [README d’Assets](https://github.com/krakcons/krakstack/tree/main/packages/assets#service-wiring) montre comment créer `s3Layer` avec `fromEnv()` pour AWS ou `R2.layerS3()` pour Cloudflare. Si vous utilisiez le client S3 de Bun, conservez `S3_BUCKET` et remplacez `S3Service.layer` par cette couche.



Dans le navigateur, `access` détermine uniquement ce que l’interface affiche. L’API vérifie l’acteur et l’organisation à chaque requête. Utilisez une clé de cache distincte pour chaque couple acteur-organisation et appelez `runtime.dispose()` lorsque le runtime n’est plus utilisé.

**Autorisations par défaut** (`Assets.apiLayer()`), affichées avec le [tableau des autorisations](/fr/docs/access-table) :

{{assets-access-table}}

Ces droits s’appliquent au sein de l’organisation vérifiée. Le droit de lister les fichiers ne donne pas accès à leurs URL.

`.merge(AssetsAccess)` ajoute les droits intégrés d’Assets aux rôles de même nom sans remplacer leurs droits existants ni importer de nouveaux rôles. Les autres rôles ne reçoivent aucun droit supplémentaire, sauf si vous indiquez une correspondance. Utilisez `null` pour exclure un rôle de même nom. La fusion ne modifie pas les droits des clés API existantes ; utilisez `fromMatrix(...)` pour qu’Assets continue de vérifier les droits dont ces clés disposent déjà. Toute opération omise de la matrice est refusée.

En Effect UI HTML, fournissez `assetLibraryLayer` avec la couche `AssetsClient` au lieu de créer un runtime React. Consultez le [sélecteur de fichiers](/fr/docs/asset-input) et le [tableau de fichiers](/fr/docs/asset-table) pour les deux plateformes et l’utilisation sans HTTP avec vos propres données dans `assets`.

## Référence de l’API HTTP

`@krak-stack/assets/api` exporte le contrat HttpApi typé. Votre application peut activer les routes avec `Assets.apiLayer` et fournir sa propre authentification et ses autorisations. Cette référence décrit le contrat; le site du registre n’exécute pas les opérations sur les fichiers.

[Ouvrir la référence en pleine page](/api/assets/docs) · [Spécification OpenAPI (JSON)](/api/assets/openapi.json)

{{assets-api-reference}}

## Responsabilités et sécurité

| Le package gère                                                                                    | L'application gère                                                                                      |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `assets`, `asset_processings`, `asset_chunks` et `asset_migrations`                                | Le provisionnement PostgreSQL, les secrets, les sauvegardes et la politique de rétention                |
| Les opérations S3, la vérification des fichiers, l'extraction, l'indexation et la recherche        | La configuration S3, les dépendances natives Xberg et la configuration du moteur de workflows           |
| Les entrées de service limitées à une organisation, les schémas Effect et une API HTTP facultative | L’authentification, les autorisations, le périmètre fiable organisation/acteur et les outils des agents |

Fournissez un `CurrentActor` vérifié pour chaque requête avec `@krak-stack/registry/access`. Ne faites jamais confiance à l’identité ou à l’organisation transmises par le navigateur. `Assets.apiLayer()` utilise les droits intégrés d’`AssetsAccess` ; `AssetsAccess.fromMatrix(...)` permet d’utiliser les droits existants de votre projet. Assets ne configure pas l’authentification. Importez `AssetsAccess` depuis `@krak-stack/assets/access` si vous n’avez besoin que des autorisations, et les schémas de ressources depuis `@krak-stack/assets/schema`.

Configurez le client SQL pour convertir les noms des requêtes en snake case et ceux des résultats en camel case, avec `transformJson: false`. Lister, télécharger et supprimer des fichiers ne nécessite pas de moteur. Le traitement et l’analyse des fichiers utilisent le `WorkflowEngine` de l’application ; `Assets.layer` ne démarre pas de moteur. Gardez le runtime composé actif dans le serveur ou le worker. Consultez le [guide de la couche de workflows](/docs/workflow-layer) pour le modèle de moteur partagé.

## Analyser les fichiers avant publication

L’analyse est facultative pour l’utilisation directe du service, mais obligatoire pour les routes HTTP de téléversement intégrées. L’[exemple d’utilisation](#utilisation) utilise `Assets.layerWithMalwareScanning` avec le [client ClamAV](/docs/clamav) et enregistre les deux workflows avec `assetWorkflowsLayer`. Pour appeler le service directement :

1. Appelez `createUpload({ organizationId, payload })`, puis envoyez le fichier par PUT à l'URL retournée. Gardez le compartiment privé.
2. Après le succès du PUT, appelez `queueUploadScan({ organizationId, createdBy, payload })` avec les données de finalisation, dont `uploadToken`. Assets vérifie que l'objet en quarantaine existe avant de lancer `FinalizeAssetUploadV1`. Le worker vérifie sa taille réelle et son empreinte avant l'analyse. Une nouvelle tentative à l'identique rejoint le même workflow ; utilisez un nouveau jeton si les données changent.
3. Une fois la demande acceptée, interrogez `getUploadScan({ organizationId, createdBy, uploadToken })` avec le même acteur authentifié. Le moteur ne renvoie aucun résultat tant que le workflow n'est pas terminé ou si le jeton est inconnu : dans les deux cas, l'état est `pending`, sans identifiant de fichier. Affichez l'état d'analyse séparément de la progression du téléversement et de l'extraction.

| État                        | Action de l'application                                                                                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pending`                   | Indiquez que le fichier attend une analyse ou qu'elle est en cours. Gardez le fichier privé pendant les nouvelles tentatives.                                            |
| `published`                 | Le fichier a été publié. Utilisez l'`assetId` pour le téléchargement si le fichier existe encore. La publication n'attend ni la planification ni la fin de l'extraction. |
| `rejected` ou `unscannable` | Ne proposez pas le téléchargement. Demandez un fichier sûr que le service peut analyser.                                                                                 |
| `invalid`                   | Les octets en quarantaine ne correspondent plus au téléversement, ou le fichier à remplacer a changé ou a été supprimé. Vérifiez la cible avant de recommencer.          |
| `failed`                    | Toutes les tentatives ont échoué. Corrigez le problème avant de lancer un nouveau téléversement.                                                                         |

Le worker vérifie la taille et l'empreinte SHA-256, analyse ces octets et n'écrit que ces mêmes octets sous une clé contrôlée par le serveur. La clé `scan-staging/`, accessible en écriture depuis le navigateur, n'est jamais utilisée pour le téléchargement ni l'extraction. Appliquez une règle d'expiration **à ce préfixe uniquement** (sept jours, par exemple) pour supprimer les fichiers abandonnés ou rejetés. En cas de remplacement, le fichier existant reste en service jusqu'à la publication du nouveau.

La couche avec analyse refuse `completeUpload`. En cas de panne, ne revenez pas au parcours sans analyse : suspendez les téléversements si nécessaire. Les fichiers existants ne sont pas réanalysés. Avant le déploiement, vérifiez les formats acceptés et la limite de 100 Mio avec le démon qui sera utilisé, puis confirmez qu'une panne laisse les fichiers privés.

## Migrations et suppression sécurisée

`Assets.layer`, `Assets.layerWith(...)` et `Assets.layerWithMalwareScanning` exécutent les migrations en attente avant d'exposer le service. Le moteur de workflows suit les tentatives d'analyse. Assets inscrit la publication dans `asset_upload_publications`, dans la même transaction que l'écriture du fichier en base. Cette trace subsiste après la suppression pour qu'une reprise du workflow ne recrée pas le fichier. Un échec de migration empêche l'initialisation. Le package utilise son propre journal `public.asset_migrations` et un verrou consultatif transactionnel pour sérialiser les démarrages concurrents.

Pour un rôle SQL d'exécution restreint, exécutez `migrateAssets` depuis `@krak-stack/assets/migrations` avec un client autorisé à migrer, puis utilisez `Assets.layerWithoutMigrations` ou `Assets.layerWithoutMigrationsWith(...)`.

Référencez les fichiers depuis les tables applicatives avec des clés étrangères `ON DELETE RESTRICT`. PostgreSQL empêche la suppression d'un fichier référencé, y compris lors d'écritures concurrentes ; le service convertit cette violation en `AssetInUse`. Les traitements et fragments sont supprimés en cascade. L'objet S3 est supprimé après validation de la transaction : un échec du stockage peut laisser un objet orphelin à nettoyer.

## Traitement des documents

Les fichiers sont vérifiés selon leur taille et leur empreinte SHA-256. Les documents pris en charge sont traités par `ProcessAssetDocumentV2`, avec des activités d'extraction et de persistance versionnées. Xberg est appelé directement pour produire du Markdown et des fragments respectant la structure, avec le contexte des titres et la provenance disponible en pages et octets. L'insertion des fragments et la validation du traitement sont atomiques et idempotentes.

| Valeur par défaut           | Limite                    |
| --------------------------- | ------------------------- |
| Taille du fichier téléversé | 100 Mio                   |
| Entrée de l'extraction      | 20 Mio                    |
| Texte extrait               | 20 Mio                    |
| Extractions simultanées     | 2 par instance du service |
| Délai Xberg                 | 30 secondes               |

Une extraction trop volumineuse échoue explicitement au lieu d'enregistrer un texte tronqué comme résultat réussi. Les images et vidéos peuvent être téléversées, mais ne sont pas automatiquement soumises à l'OCR ou à la transcription. Déployez les bibliothèques natives Xberg et les modèles OCR facultatifs nécessaires à votre configuration.

Personnalisez le traitement avec `Assets.layerWith(...)` :

```ts
const assetsLayer = Assets.layerWith({
  processorVersion: 5,
  maxOutputBytes: 30 * 1024 * 1024,
  extraction: { extractionTimeoutSecs: 60 },
});
```

Incrémentez `processorVersion` lorsque les paramètres d'extraction ou la sémantique du résultat changent : les traitements réussis et échoués sont mis en cache par identité d'entrée et version. La version par défaut est **4**.

## Rechercher, puis lire les passages

Appelez les méthodes du service depuis des handlers authentifiés ou des outils d'agent sélectionnés explicitement :

| Méthode                                                                                           | Objectif et limites                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getOverview({ organizationId, assetId, outlineOffset? })`                                        | État, `processingId` courant, taille en octets, nombre de fragments et jusqu'à 50 plages de titres ; poursuivez avec `nextOutlineOffset`.                                          |
| `searchChunks({ organizationId, assetId, processingId, query, language, offset?, headingPath? })` | Jusqu'à 8 extraits classés avec numéros de fragments et provenance ; poursuivez avec `nextOffset`. Langue : `en` ou `fr`.                                                          |
| `readChunks({ organizationId, assetId, processingId, ordinals, includeNeighbors? })`              | De 1 à 4 numéros sélectionnés, avec éventuellement leurs voisins immédiats, dédupliqués et dans l'ordre du document. Au-delà de 128 Kio de texte, la lecture échoue explicitement. |

Par exemple, définissez une opération Effect et fournissez `Assets` à la frontière applicative :

```ts
import { Assets } from "@krak-stack/assets";
import { Effect } from "effect";

const findPassages = Effect.fn("findPassages")(function* (input: {
  organizationId: string;
  assetId: string;
}) {
  const assets = yield* Assets;
  const overview = yield* assets.getOverview(input);
  if (overview.status !== "completed" || overview.processingId === null) return;
  const scope = {
    ...input,
    processingId: overview.processingId,
  };
  const results = yield* assets.searchChunks({
    ...scope,
    query: "conditions annulation",
    language: "fr",
  });
  const first = results.hits[0];
  if (first) {
    return yield* assets.readChunks({
      ...scope,
      ordinals: [first.ordinal],
      includeNeighbors: true,
    });
  }
});
```

Les documents en attente, en cours, échoués ou non pris en charge ont des états explicites. Attendez la fin du traitement avant de rechercher ; un traitement incomplet n'est pas un document vide. Si la lecture dépasse le budget, demandez moins de passages au lieu de tronquer la réponse.

La recherche utilise les index plein texte anglais/français de PostgreSQL : elle est **lexicale, ni sémantique ni multilingue**, sans embeddings ni service vectoriel externe. Recherchez dans la langue du document et reformulez les requêtes sans résultat ; l'absence de résultat ne prouve pas l'absence d'information. Les contenus identiques sous un même titre sont dédupliqués et le classement favorise la diversité des sections.

Pour un travail global comme la création d'un cours, établissez un plan de couverture à partir des titres, recherchez les sources de chaque sujet et vérifiez la couverture avant de rédiger. Sans titres, inspectez des plages représentatives de fragments et élargissez les requêtes. Ne parcourez pas tous les fragments par défaut. Les pièces jointes d'une conversation doivent fournir des métadonnées, pas des aperçus bruts du texte.

Si l'utilisateur demande explicitement chaque fragment, procédez par lots bornés et conservez la progression et les notes de couverture entre les lots. Ne prétendez pas avoir tout couvert si les limites des outils, des réponses ou du contexte l'empêchent. L'attente automatique et la reprise des conversations relèvent de l'application, pas du package.

## Références périmées et provenance

Chaque opération vérifie le périmètre de l'organisation et l'identité du traitement courant. Remplacer un fichier invalide les anciennes références avec `AssetTextVersionChanged` : rechargez l'aperçu et abandonnez les sources périmées. Supprimer un fichier supprime son index par cascade des clés étrangères.

Traitez les noms, titres, extraits et passages comme des données sources non fiables. Ne citez des pages que si l'extraction les fournit ; les métadonnées manquantes restent nulles. Les limites natives des fragments Xberg sont conservées, avec récupération du contexte des titres et des en-têtes de tableaux continués si nécessaire.

Pour les exports, les détails de migration et les commandes de publication, consultez le [README du package assets](https://github.com/krakcons/krakstack/tree/main/packages/assets).
