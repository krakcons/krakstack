---
title: Événements
slug: events
locale: fr
install:
  packages: ["@krak-stack/registry@^0.11.24", "effect@^4.2.0"]
  registryItem: service-events
  imports: { "@/services/events": "@krak-stack/registry/events", "@/services/opentelemetry": "@krak-stack/registry/opentelemetry" }
description: Abonnez des traitements serveur à des workflows Effect durables, sans second bus ni tables d'abonnement.
order: 20
section: services
type: how-to
createdAt: 2026-10-31
updatedAt: 2026-12-14
legacySlugs: ["service-events"]
---
# Événements

`@krak-stack/registry/events` regroupe les événements d'audit serveur, l'analytique et les abonnements nommés aux événements serveur. Les abonnés utilisent le `WorkflowEngine` Effect partagé de l'application. Aucun second bus, couche de workers, table d'abonnement ou registre de livraison n'est ajouté.

L’exemple utilise les chemins npm. Si vous installez les sources, utilisez plutôt les chemins locaux de vos services.

<!-- service-setup -->

## Configurer l’analytique et l’historique d’audit

Fournissez `Otlp.layer` à Events. Configurez `APP_SECRET` (au moins 32 caractères, uniquement côté serveur), `VITE_SITE_URL` et l’exportateur OTLP. Utilisez `Events.layerWith({ requireConsent: true })` pour appliquer le consentement à l’analytique facultative côté serveur. Fournissez `Events.ingestionLayer` au gestionnaire HTTP OTLP pour recevoir les événements du navigateur.

Dans le navigateur, composez `BrowserEvents.layer()` de `@krak-stack/registry/events/browser` avec `BrowserOtlp.layer()`. Par défaut, l’analytique attend le consentement. Placez l’[avis de suivi](/docs/tracking-notice) dans un pied de page permanent pour permettre aux lecteurs de modifier leur choix. Le refus ou le retrait du consentement arrête l’analytique facultative, mais pas les diagnostics essentiels ni l’audit. L’analytique sans cookies peut produire un identifiant de visiteur pseudonyme renouvelé chaque jour ; elle n’est donc pas nécessairement anonyme.

Sans SQL, les événements sont transmis au collecteur sans garantie de livraison. Fournissez un `SqlClient` PostgreSQL ou SQLite pour conserver l’historique dans l’application. `Events.layer` exécute les migrations ; utilisez `Events.baseLayer` si l’application les exécute séparément. Limitez les requêtes à une organisation vérifiée et au service configuré. Les événements d’audit exigent des annotations d’acteur vérifiées et une cible typée. Conservez un identifiant d’événement stable pour les nouvelles tentatives. Consultez [OpenTelemetry](/docs/service-opentelemetry) pour configurer l’exportateur et les Web Vitals.

## Composants

- L’[avis de suivi](/docs/tracking-notice) recueille et met à jour le consentement.
- Le [tableau des événements](/docs/events-table) présente l’historique des événements.
- Le [journal d’audit](/docs/audit-log-table) présente les événements d’audit serveur.
- Le [tableau des sessions](/docs/sessions-table) et le [détail des sessions](/docs/session-details) présentent les visites et leurs événements.

## Enregistrer un abonné

`Events.subscribe(...)` retourne une couche. Enregistrez les abonnements au démarrage, avant d'accepter des requêtes, puis fournissez cette même instance d'Events aux services qui publient des événements.

Passez les couches de workflows, de télémétrie et de base de données de votre application à `makeApplicationEvents` dans l’exemple d’utilisation. La persistance d’Events et le moteur de workflows SQL doivent utiliser **la même instance de `SqlClient` et le même pool**. Le moteur en mémoire convient aux tests, pas à la livraison durable en production.

Les dépendances du gestionnaire sont fournies lors de la construction de la couche d'abonnement. Un gestionnaire n'hérite pas de la requête HTTP ni de la session de publication : transmettez les identifiants validés du locataire et de l'acteur dans l'événement.

## Publier avec le format existant

Utilisez `track` pour enregistrer les événements et déclencher les abonnés correspondants. `properties` contient les données de l'événement ; aucun champ `data` supplémentaire n'est nécessaire.

```ts
const recordCompletion = Effect.gen(function* () {
  const events = yield* Events;
  yield* events.track({
    eventId: "stable-completion-event-id",
    name: "learner.completed",
    category: "audit",
    target: { id: "attempt-123", name: "attempt-123", type: "attempt" },
    properties: { learnerId: "learner-123", courseId: "course-123" },
  });
});
```

Les événements d'audit exigent toujours les annotations d'acteur vérifiées par l'authentification ou par le traitement système. Les annotations d'identité de la requête remplacent l'identité explicite. Les règles de consentement analytique existantes s'appliquent toujours à `track` : les abonnements ne les contournent pas.

Les propriétés serveur acceptent des instantanés applicatifs, normalisés en JSON dans `track` : les Dates deviennent des chaînes ISO et les champs d'objet undefined sont omis. Les valeurs non sérialisables, comme BigInt ou les références circulaires, produisent une erreur de schéma. Les abonnés reçoivent le JSON normalisé. L'exportateur Effect existant gère la représentation OTLP, notamment le formatage des objets en chaînes ; aucun mapping personnalisé ni second contenu n'est ajouté. Les propriétés sont persistées et exportées : n'y placez pas de secrets. La validation analytique du navigateur reste limitée aux primitives.

Le gestionnaire reçoit `name`, `properties`, `category`, `identity`, la cible d'audit facultative `target`, l'horodatage et un `eventId` stable. Les noms d'événements doivent correspondre exactement. L'ingestion OTLP du navigateur ne déclenche **pas** les abonnés ayant des effets de bord.

## Transactions et reprise

Appelez `track` dans la transaction SQL du domaine lorsque l'événement fait partie du même changement. Les workflows des abonnés correspondants sont soumis dans cette transaction. Avec le client SQL partagé, l'événement et les messages du moteur sont validés ensemble ; une annulation supprime les deux.

Le moteur possède le travail en attente, les résultats, la reprise et les horloges durables. Events ne crée aucune table d'abonnement supplémentaire. Seuls les abonnés enregistrés lors de la publication sont soumis ; un nouvel abonnement ne rejoue pas l'historique.

## Nouvelles tentatives et idempotence

- L'identité du workflow combine le nom du service applicatif, celui de l'abonné et l'identifiant de l'événement.
- Répéter un identifiant ne réexécute pas un abonné ayant réussi. Utilisez un nouvel identifiant pour un contenu différent : les abonnés conservent le premier contenu soumis. Les contrôles existants de conflit s'appliquent aux métadonnées persistées.
- Les abonnés sont indépendants : l'échec d'une notification ne bloque pas un gestionnaire de webhook.
- Les erreurs typées déclenchent jusqu'à huit tentatives au total, avec un délai exponentiel Effect et des horloges durables. Les défauts restent des échecs de workflow, sans être transformés silencieusement en erreurs ordinaires.
- Les effets externes restent exécutés **au moins une fois**. Utilisez `event.eventId` dans la clé d'idempotence du service consommateur.
- Les noms d'abonnés en double sont refusés dans une même instance d'Events, même lors d'enregistrements concurrents.

Conservez les noms d'abonnés entre les redémarrages. Versionnez le nom lors d'un remplacement volontaire du contrat persistant, par exemple `completion-handler-v2`. Retirer un abonnement du démarrage n'efface pas l'historique du moteur et n'annule pas le travail déjà soumis.

## Composer les abonnés métier

Chaque fonctionnalité peut exporter sa couche `Events.subscribe(...)`. L'application combine ces couches et fournit leurs dépendances une seule fois. La configuration des endpoints et les modèles de notification restent dans leurs services respectifs ; Events se limite à déclencher les gestionnaires.

Consultez [Webhooks](/docs/webhooks) et [Notifications](/docs/notifications).
