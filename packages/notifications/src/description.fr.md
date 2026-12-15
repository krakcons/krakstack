---
slug: notifications
locale: fr
title: "Notifications"
description: "Configurez les livraisons durables, les notifications push APNs/FCM et les courriels d'authentification avec le package de notifications KrakStack."
section: "notifications"
order: 17
---

# Notifications

## Installation

```sh
bun add @krak-stack/notifications@0.3.0 @effect/sql-pg@4.1.0 effect@4.1.0
```

## Utilisation

```ts
import { PgClient } from "@effect/sql-pg";
import { Config, Effect, Layer } from "effect";
import { NotificationService } from "@krak-stack/notifications";
import {
  NotificationRuntime,
  ReminderHandlerRegistry,
  notificationWorkersLayer,
} from "@krak-stack/notifications/runtime";
import { sesEmailTransportRegistryLayer } from "@krak-stack/notifications/transport/email-ses";

const pgClientLayer = Layer.unwrap(
  Effect.gen(function* () {
    const url = yield* Config.Redacted("DATABASE_URL");
    return PgClient.layer({ url });
  }),
);

// Cette couche d'adaptateur fournit NotificationTransportRegistry pour "email".
const transportRegistryLayer = sesEmailTransportRegistryLayer;

const runtimeLayer = NotificationRuntime.makeLayer({
  schedulerIntervalMillis: 10_000,
}).pipe(
  Layer.provide(transportRegistryLayer),
  Layer.provide(ReminderHandlerRegistry.emptyLayer),
);

export const notificationsLayer = notificationWorkersLayer.pipe(
  Layer.provideMerge(runtimeLayer),
  // Acquérir le service migré avant le démarrage de toute boucle de worker.
  Layer.provideMerge(NotificationService.layer),
  Layer.provide(pgClientLayer),
);
```

## Description

`@krak-stack/notifications` est désormais le backend par défaut des nouveaux systèmes de notifications durables. Il réunit des migrations PostgreSQL et des opérations CRUD gérées par le package, une file `PersistedQueue` d'Effect, les workers de livraison et de rappels, un planificateur du travail échu ainsi que des transports SES et SMTP facultatifs.

Le backend reste limité à Effect, sans dépendance à React, TanStack ou au registre.
Les vues React facultatives, les API administratives protégées et les helpers
Effect Atom sont présentés dans [Administration](/docs/notifications-administration).



## Matrice des responsabilités

| Sujet                 | Responsabilité de `@krak-stack/notifications`                                                                                                                         | Responsabilité de l'application                                                                                                        |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Stockage              | Migrations du package; CRUD de la boîte de réception; CRUD des préférences et des blocages; enregistrements de livraison, tentative, référence, publication et rappel | Provisionnement de la base, sauvegardes, politique de rétention et couche `PgClient` partagée                                          |
| Moteur de livraison   | Tâches `PersistedQueue` d'Effect, nouvelles tentatives, réconciliation, planificateur et workers de livraison et de rappels                                           | Topologie des processus, secrets des transports, supervision et alertes d'exploitation                                                 |
| Sécurité et périmètre | Entrées de service tenant compte du périmètre et schémas Effect                                                                                                       | Authentification, autorisation, périmètre fiable du destinataire, de l'organisme et de l'espace de travail, puis isolation des tenants |
| Politique produit     | Comportement des préférences selon le caractère transactionnel ou facultatif et exécution des rappels ponctuels                                                       | Choix des destinataires, politique événementielle, récurrence, composition et cadence des récapitulatifs, obligations légales          |
| Contenu               | Snapshots rendus persistés et validation du payload courriel indépendante du fournisseur                                                                              | Templates, rendu, localisation, liens et identité visuelle                                                                             |
| Frontière applicative | Services Effect côté serveur                                                                                                                                          | API HTTP, handlers, atoms, routes, état de l'interface et invalidation du cache                                                        |
| Fournisseurs          | Contrat de transport et adaptateurs SESv2, SMTP, APNs et FCM                                                                                                          | Choix du fournisseur, comptes, secrets, identités d'expéditeur et politique de délivrabilité                                           |

> Ne considérez jamais un identifiant de destinataire, d'organisme ou d'espace de travail reçu du navigateur comme un périmètre fiable. Dérivez ce périmètre du contexte serveur authentifié avant d'appeler le package.

## Un seul modèle de publication

Utilisez `NotificationService.publish()` pour les adresses externes, les destinataires
associés à un contact et ceux liés à un compte. L’instantané `recipient` et la
`policy` explicite d’une livraison sont indépendants de son périmètre de compte,
d’organisation et d’espace de travail. Aucun compte de connexion n’est requis pour
un contact ; sa création ou son association n’accorde jamais de consentement.

Reçus transactionnels, avis de sécurité et lettres d’information avec consentement
utilisent le même registre et le même moteur. Le marketing exige un consentement
explicite lié à l’adresse et au périmètre. Les notifications facultatives respectent
le consentement applicable, le désabonnement du compte et ses préférences. Un blocage
prévaut sur une autorisation. L’hôte reste responsable de la classification des
messages, de la résolution fiable des destinataires et des autorisations.

L’adaptateur facultatif `/integration` distingue les droits de publication,
d’inspection, d’annulation et de nouvelle tentative, avec une autorisation obligatoire
de l’hôte. `/consent` enregistre les preuves auditées ; publier n’en crée jamais.
`queueEmail` reste une traduction de compatibilité dépréciée, sans modifier les
identifiants ni les politiques des envois déjà acceptés. Le
[guide de publication canonique](https://github.com/krakcons/krakstack/blob/main/packages/notifications/PUBLICATION.md)
présente les exemples, les contrats transactionnels et de rejeu, ainsi que le retrait
prévu lors d’une prochaine version incompatible.

## Notes d’installation

Ajoutez uniquement le fournisseur de courriel utilisé par l'application :

```bash
# Amazon SESv2
bun add @aws-sdk/client-sesv2

# Ou SMTP avec Nodemailer
bun add nodemailer
```

Le service principal est exporté par `@krak-stack/notifications`, le moteur par `/runtime`, le contrat de transport par `/transport`, le schéma courriel sans fournisseur par `/transport/email` et les adaptateurs par `/transport/email-ses` et `/transport/email-smtp`.

## Composer un seul client PostgreSQL partagé

Fournissez la même couche `PgClient`, donc le même pool, à `NotificationService`, à `NotificationRuntime` et à la file. Lors d'une publication immédiate, l'enregistrement de livraison, la tentative et la tâche de file sont alloués dans une transaction SQL contextuelle unique. Une deuxième couche client romprait cette atomicité.

La composition SES ci-dessous exécute les migrations du package, fournit le registre des transports et démarre le worker de livraison, le worker de rappels et le planificateur intégré :



Conservez `notificationsLayer` active dans un runtime serveur ou worker avec une portée durable. `Layer.provideMerge(NotificationService.layer)` termine les migrations du package avant d'acquérir la couche des workers. `notificationWorkersLayer` lance ensuite les trois boucles intégrées : livraison, rappels et planification. Si vous utilisez les rappels ponctuels, remplacez `emptyLayer` par `ReminderHandlerRegistry.layer([...])` pour enregistrer les handlers de l'application.

Un fournisseur personnalisé implémente `NotificationTransport`. Le registre les regroupe par canal :

```ts
import { NotificationTransportRegistry } from "@krak-stack/notifications/transport";

const transportRegistryLayer = NotificationTransportRegistry.layer([
  emailTransport,
  smsTransport,
]);
```

Un seul transport peut être enregistré pour un canal. N'enregistrez pas SES et SMTP ensemble sous `email`.

## Exécuter les notifications avec cron

Avec le SDK de notifications 0.3.0 et Effect 4.1.0, appelez
`NotificationRuntime.runBatch()` au lieu de maintenir `notificationWorkersLayer`
en activité. Réutilisez le même pool SQL et le registre de transports. Construisez
le runtime après le service migré; les tâches déployées peuvent utiliser
`NotificationService.layerWithoutMigrations` après les migrations web.

Par défaut, deux passes démarrent à 30 secondes d'intervalle. Après 50 secondes,
aucune nouvelle itération ne démarre; les traitements en cours disposent de
10 secondes supplémentaires. Une file vide termine la passe sans interrompre un
envoi actif. Le résultat contient les résultats de livraison, le nombre de tâches
de rappel terminées, la durée et la raison d'arrêt. Les erreurs d'infrastructure
font échouer la commande; les nouvelles tentatives restent persistées. Un arrêt
brutal conserve une sémantique de livraison au moins une fois.

Planifiez une commande conteneur chaque minute (`* * * * *`), interdisez les
exécutions simultanées, désactivez les nouvelles tentatives d'infrastructure et
fixez une limite de 90 secondes. Le démarrage et la charge rendent la cadence de
30 secondes approximative. Arrêtez les workers RC et suspendez les anciennes
publications web avant les migrations de la file Effect. Utilisez une fenêtre
de maintenance, pas un déploiement progressif mélangeant les runtimes RC et stables.
Ne mélangez jamais les workers RC et
stables sur la file mise à jour. L'application fournit la commande et son point
d'entrée; le SDK et le planificateur ne les créent pas automatiquement.

## Publier une notification durable

L'application choisit le destinataire, résout le périmètre fiable et la langue, rend le contenu, puis transmet des snapshots immuables à `publish` :

```ts
import { Effect } from "effect";
import { NotificationService } from "@krak-stack/notifications";

const publishApplicationApproved = Effect.gen(function* () {
  const notifications = yield* NotificationService;

  return yield* notifications.publish({
    idempotencyKey: `application:${applicationId}:approved:v1`,
    scope: {
      recipientUserId: user.id,
      organizationId: organization.id,
      workspaceId: workspace.id,
    },
    eventKey: "application.approved",
    eventVersion: 1,
    inbox: {
      locale: user.locale,
      title: rendered.inboxTitle,
      description: rendered.inboxDescription,
      href: `/applications/${applicationId}`,
      metadata: { applicationId },
    },
    deliveries: [
      {
        key: "email",
        channel: "email",
        purpose: "notification",
        template: "application-approved@1",
        recipientAddress: user.email,
        recipientName: user.name,
        payloadVersion: 1,
        payload: {
          subject: rendered.emailSubject,
          text: rendered.emailText,
          html: rendered.emailHtml,
        },
        references: [{ namespace: "application", value: applicationId }],
      },
    ],
  });
});
```

Une ligne de livraison représente un seul destinataire. L'adaptateur courriel déduit la destination de `recipientAddress` et `recipientName`; `EmailPayloadV1` ne contient volontairement ni `to`, ni `cc`, ni `bcc`. Créez une livraison de publication par destinataire.

Avec `purpose: "notification"`, les préférences, les désabonnements globaux du compte et les blocages actifs d'adresse sont appliqués. Avec `purpose: "transactional"`, les préférences et les désabonnements globaux sont ignorés, mais les blocages d'adresse restent actifs. Il appartient à l'application de déterminer quels événements sont transactionnels sur le plan légal ou opérationnel.

## Se désabonner des courriels facultatifs

Le SDK de notifications permet le désabonnement global d'un compte avec
`@krak-stack/notifications/unsubscribe`. Le désabonnement arrête tous les
courriels de notification facultatifs, pour tous les événements, organisations
et espaces de travail, même si une préférence précise autorise l'envoi. Il suit
le compte lorsque son adresse courriel change. Les courriels transactionnels,
les autres canaux et les notifications dans l'application ne changent pas.

Composez le module facultatif avec le service de notifications migré et le même
pool PostgreSQL que le runtime :

```ts
import { Config, Effect, Layer } from "effect";
import { NotificationService } from "@krak-stack/notifications";
import { EmailUnsubscribe } from "@krak-stack/notifications/unsubscribe";

const unsubscribeLayer = Layer.unwrap(
  Effect.gen(function* () {
    return EmailUnsubscribe.makeLayer({
      secret: yield* Config.Redacted("NOTIFICATION_UNSUBSCRIBE_SECRET"),
      endpoint: yield* Config.NonEmptyString("NOTIFICATION_UNSUBSCRIBE_URL"),
      audience: "my-app:production",
    });
  }),
).pipe(Layer.provideMerge(NotificationService.layer));
```

Utilisez un secret généré de façon sécurisée, réservé au serveur, d'au moins
32 caractères, et une URL HTTPS absolue telle que
`https://app.example.com/notifications/unsubscribe`. Changer le secret invalide
les liens existants. L'audience doit identifier cette application et cet
environnement. Les jetons expirent après 180 jours par défaut; adaptez
`tokenTtlMillis` aux délais de planification et à la durée de validité prévue
pour les courriels envoyés.

Avant de rendre un courriel facultatif, créez un lien pour le destinataire
déterminé par l'application :

```ts
const unsubscribeUrl =
  yield *
  EmailUnsubscribe.use((unsubscribe) =>
    unsubscribe.createLink({ recipientUserId: user.id }),
  );
```

Passez cette URL et `m.notification_unsubscribe_footer({}, { locale: user.locale })`
au moteur de modèles texte/HTML de l'application, avec échappement approprié.
Ajoutez le lien aux deux pieds de page et persistez aussi `unsubscribeUrl` avec
`subject`, `text` et `html` dans le payload courriel. SES et SMTP ajoutent alors
`List-Unsubscribe` et `List-Unsubscribe-Post: List-Unsubscribe=One-Click`.
La version 1 sans cette URL reste compatible. Réutilisez le rendu et le lien
initiaux lors des répétitions idempotentes. N'ajoutez pas ces liens aux courriels
d'authentification ou transactionnels.

L'[exemple de routes applicatives](https://github.com/krakcons/krakstack/blob/main/src/agent-examples/notification/unsubscribe.tsx)
fournit un formulaire de confirmation anglais/français sans hydratation et les
deux handlers HTTP publics. Il s'agit d'un exemple d'intégration, pas d'une route
active de ce site documentaire. Remplacez les imports du workspace par le
sous-chemin public du SDK lors de son adoption.

- **GET** valide le jeton et affiche une confirmation sans rien modifier. Les
  robots d'analyse des liens ne doivent pas provoquer de désabonnement.
- **POST** accepte `List-Unsubscribe=One-Click` en formulaire URL-encoded ou
  multipart, puis appelle `EmailUnsubscribe.unsubscribe({ token })`. Aucune
  connexion, cookie, CAPTCHA, redirection ou confirmation supplémentaire n'est
  nécessaire.
- Les requêtes réussies ou répétées retournent 200/204. Un jeton invalide ou
  expiré retourne 400; une erreur de stockage ou de cryptographie retourne 503,
  jamais un faux succès.
- Utilisez uniquement le destinataire signé dans le jeton, jamais un identifiant
  fourni séparément ou le compte connecté. Exemptez seulement ces routes du
  contrôle CSRF lié à la session et des redirections de langue; gardez les autres
  routes protégées.
- Configurez DKIM pour signer les deux en-têtes et vérifiez un message livré.
  Le fournisseur de messagerie décide d'afficher ou non son action native de
  désabonnement.
- Désactivez le cache et la transmission du référent, évitez les scripts tiers,
  limitez la taille des requêtes et masquez les jetons/URL dans les journaux et
  la télémétrie. Les données signées sont encodées, pas chiffrées; un lien
  transféré permet de désabonner son compte d'origine.

Les handlers de paramètres authentifiés peuvent appeler directement
`NotificationService.unsubscribeEmail({ recipientUserId })` et consulter
`getEmailSubscription({ recipientUserId })`. Ils doivent vérifier une
autorisation au niveau du compte : un rôle d'organisation ne suffit pas à
modifier le consentement global. Un `unsubscribedAt` nul indique l'absence de
désabonnement global, pas l'autorisation d'envoyer malgré les préférences ou les
blocages d'adresse.

Le package vérifie le désabonnement à la publication et juste avant l'envoi,
y compris pour le travail planifié et les nouvelles tentatives. Un courriel
déjà en cours d'envoi ou accepté par le fournisseur ne peut pas être rappelé.
Le mode direct ne vérifie toujours pas le consentement. Les préférences et les
blocages d'adresse restent distincts; les réinitialiser ne réabonne pas le compte.
Aucun jeton public de réabonnement n'est fourni.

## Configurer SES ou SMTP

L'adaptateur SES lit les variables serveur suivantes :

```dotenv
SES_REGION=ca-central-1
SES_ACCESS_KEY_ID=...
SES_SECRET_ACCESS_KEY=...
NOTIFICATION_EMAIL_FROM=no-reply@example.com
```

Utilisez `sesEmailTransportRegistryLayer` depuis `@krak-stack/notifications/transport/email-ses`. Cette version accepte des clés d'accès SES explicites; la chaîne d'identifiants AWS par défaut et les jetons de session ne sont pas encore pris en charge.

Pour afficher les courriels dans la console du serveur au lieu de les envoyer, activez ce transport dans la configuration de votre application :

```ts
import { NotificationTransportRegistry } from "@krak-stack/notifications/transport";
import { ConsoleEmailTransport } from "@krak-stack/notifications/transport/email-console";
import { sesEmailTransportRegistryLayer } from "@krak-stack/notifications/transport/email-ses";

const transportRegistryLayer =
  process.env.NODE_ENV === "development"
    ? NotificationTransportRegistry.layer([ConsoleEmailTransport])
    : sesEmailTransportRegistryLayer;
```

Fournissez ce registre au service d'envoi direct ou au moteur de livraison avec file d'attente. Les courriels mis en file d'attente nécessitent toujours des processus de livraison actifs et une base de données de développement. Utilisez uniquement des données de test locales : le corps affiché dans la console peut contenir des codes de vérification ou des liens de réinitialisation.

Pour SMTP, remplacez la couche de registre dans l'exemple de composition :

```ts
import { smtpEmailTransportRegistryLayer } from "@krak-stack/notifications/transport/email-smtp";

const transportRegistryLayer = smtpEmailTransportRegistryLayer;
```

L'adaptateur SMTP lit les variables ci-dessous, exige TLS et vérifie la connexion au démarrage de sa couche :

```dotenv
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASSWORD=...
EMAIL_SENDER_ADDRESS=no-reply@example.com
```

Les deux adaptateurs acceptent un `subject`, un `text`, un `html` facultatif, un `from` facultatif et un `replyTo` facultatif déjà rendus dans la version 1 du payload courriel. Au moins un champ parmi `text` et `html` est requis.

## Livraisons planifiées, nouvelles tentatives et rappels

Les livraisons futures et les nouvelles tentatives restent dans le registre du package jusqu'à l'exécution de `NotificationRuntime.enqueueDue`. Une livraison planifiée exige donc le planificateur intégré, soit au moyen de `notificationWorkersLayer` comme ci-dessus, soit en exécutant vous-même `NotificationRuntime.runScheduler`. Démarrer uniquement le worker de livraison ne place pas le travail futur dans la file.

Les effets externes des fournisseurs et des handlers de rappel sont exécutés **au moins une fois**. Un processus peut s'arrêter après l'acceptation du message par le fournisseur, mais avant la validation de la transaction de succès. La même génération peut alors repartir. Lorsque le fournisseur le permet, utilisez l'identifiant stable de distribution ou de tâche comme clé d'idempotence.

Un rappel ponctuel persiste une clé et une version de handler ainsi qu'un payload, puis passe par la file de rappels. Le package gère la planification, les nouvelles tentatives, le changement de date, l'annulation et l'exécution de cette invocation unique. L'application définit les règles de récurrence, crée l'occurrence suivante et choisit les événements d'un récapitulatif.

## Configurer les notifications push natives avec APNs et FCM

Utilisez `/transport/push` pour `PushPayloadV1` et `makePushTransport`,
`/transport/push-apns` pour `ApnsPushTransport` et `/transport/push-fcm` pour
`FcmPushTransport`. Enregistrez un seul transport composite pour le canal `push`,
et non deux transports concurrents :

```ts
import { Effect, Layer } from "effect";
import { BunHttpClient } from "@effect/platform-bun";
import { ApnsPushTransport } from "@krak-stack/notifications/transport/push-apns";
import { FcmPushTransport } from "@krak-stack/notifications/transport/push-fcm";
import { makePushTransport } from "@krak-stack/notifications/transport/push";
import { NotificationTransportRegistry } from "@krak-stack/notifications/transport";

const apnsLayer = ApnsPushTransport.layerWithClient.pipe(
  Layer.provide(BunHttpClient.layerOptions({ protocol: "http2" })),
);

const pushRegistry = Layer.unwrap(
  Effect.gen(function* () {
    const apns = yield* ApnsPushTransport;
    const fcm = yield* FcmPushTransport;
    return NotificationTransportRegistry.layer([
      makePushTransport({ apns, fcm }),
    ]);
  }),
).pipe(Layer.provide(Layer.merge(apnsLayer, FcmPushTransport.layer)));
```

Installez `@effect/platform-bun` pour cet exemple Bun. Sous Node, installez
`@effect/platform-node` et remplacez `apnsLayer` par `ApnsPushTransport.layer`.
Le client Node facultatif n'est chargé qu'à l'acquisition de cette couche par
défaut. APNs exige HTTP/2; n'utilisez pas la couche de compatibilité Node/Undici de
Bun. Fournissez `pushRegistry` comme `transportRegistryLayer` dans la composition
PostgreSQL partagée ci-dessus. Les workers peuvent vivre dans un processus API
permanent; aucun déploiement distinct n'est requis.

Configurez ces secrets uniquement côté serveur dans le processus d'envoi :

| Fournisseur | Configuration obligatoire                                       | Configuration facultative           |
| ----------- | --------------------------------------------------------------- | ----------------------------------- |
| APNs        | `APNS_TEAM_ID`, `APNS_KEY_ID`, `APNS_TOPIC`, `APNS_PRIVATE_KEY` | `APNS_SANDBOX` (`false` par défaut) |
| FCM         | `FCM_PROJECT_ID`, `FCM_CLIENT_EMAIL`, `FCM_PRIVATE_KEY`         | Aucune                              |

`APNS_TOPIC` correspond à l'identifiant du bundle iOS. Les clés privées sont au
format PEM PKCS#8; les retours à la ligne réels et les séquences littérales `\n`
sont acceptés. Utilisez l'environnement sandbox pour les apps iOS signées pour le
développement et la production pour TestFlight/App Store. Ne mélangez pas leurs
jetons dans une même audience. Activez Firebase Cloud Messaging HTTP v1 et accordez
au compte de service les permissions d'envoi. Les processus qui mettent seulement
les livraisons en file n'ont pas besoin des secrets des fournisseurs.

Persistez une livraison par installation avec `channel: "push"`,
`payloadVersion: 1`, le jeton courant dans `recipientAddress` et un contenu rendu :

```ts
const payload = {
  provider: "apns", // Utiliser "fcm" pour Android.
  title: "Titre rendu",
  body: "Contenu rendu",
  data: { url: "/news/1" },
  androidChannelId: "updates", // Facultatif; l'app Android doit créer ce canal.
};
```

Les valeurs de `data` sont des chaînes et ne définissent jamais le destinataire.
Sans canal Android explicite, le canal natif de repli s'applique. L'application
gère l'authentification des installations, l'enregistrement et la rotation des
jetons, les permissions, les canaux, la localisation, l'affichage au premier plan
et la navigation au toucher. Les publications sans boîte de réception peuvent
utiliser un `recipientUserId` nul; l'application doit alors appliquer les
préférences de l'appareil et revérifier son admissibilité juste avant l'envoi.

Seuls les refus explicites de jeton invalide définissent `invalidRecipient: true`
sur `NotificationTransportPermanent`. Effacez un jeton uniquement s'il correspond
toujours à la livraison en échec; une erreur de contenu ou d'expéditeur ne doit
pas supprimer un jeton plus récent. Les envois FCM concurrents partagent le
renouvellement OAuth. Les erreurs réessayables respectent `Retry-After`; un quota
FCM impose au moins une minute d'attente. L'acceptation du fournisseur ne prouve
pas l'affichage. Validez sur un appareil physique; les tests de publication du
package utilisent de faux clients HTTP et n'envoient aucune notification réelle.

## Propriété de la base et des migrations

`NotificationService.layer` exécute les migrations du domaine avant de rendre le service disponible. Le package possède les tables suivantes :

- `notifications`
- `notification_settings`
- `notification_deliveries`
- `notification_delivery_attempts`
- `notification_delivery_references`
- `notification_suppressions`
- `notification_reminders`
- `notification_publications`
- `notification_email_unsubscribes`
- `krakstack_notification_migrations`

La `PersistedQueue` d'Effect possède `krakstack_notification_jobs` et `krakstack_notification_jobs_migrations`.

Au démarrage, la file exécute actuellement du DDL Effect lorsque la couche de service ou de runtime construit le store persistant. `NotificationService.layerWithoutMigrations` désactive le migrateur du domaine du package, mais pas ce DDL de démarrage de la file. Si le rôle de déploiement ne peut pas exécuter de DDL, provisionnez au préalable les objets du domaine et de la file, puis vérifiez ce comportement avec la version d'Effect installée.

Excluez toutes les tables de domaine, de file et de migration appartenant au package des entrées et de la génération de migrations Drizzle de l'application. Si l'application définit des mappings en lecture seule pour ces tables, configurez Drizzle Kit afin qu'il ne les gère pas. Deux systèmes de migration ne doivent jamais modifier les mêmes tables.

## Adopter les anciennes tables de notifications

Les migrations du package peuvent reprendre les trois tables auparavant installées par `notification-persistence` sans supprimer leurs données. Procédez dans cet ordre :

1. Sauvegardez et conservez `notifications`, `notification_settings` et `notification_deliveries`; ne les supprimez pas et ne les recréez pas.
2. Arrêtez tous les relais et workers de notifications appartenant à l'application avant de démarrer le nouveau runtime. Les anciens et nouveaux workers ne doivent jamais réclamer les mêmes livraisons en parallèle.
3. Retirez les tables du package des entrées de migration Drizzle de l'application. Conservez les lignes PostgreSQL existantes, mais confiez désormais l'historique du schéma au package.
4. Démarrez `NotificationService.layer` avec le `PgClient` partagé afin que ses migrations additives adoptent le schéma avant le lancement des workers du package.
5. Déplacez les corrélations propres à l'application vers `notification_delivery_references` avec des espaces de noms stables. La migration importe les colonnes compatibles de `notification_delivery_correlations` sous `application`, `opportunity` et `organization`; migrez explicitement toute autre forme de corrélation.
6. Vérifiez les nombres de lignes et les statuts, puis démarrez `notificationWorkersLayer` et surveillez les premiers passages du planificateur et des workers.

Pendant l'adoption, les anciennes livraisons `processing` qui n'ont pas de tâche Effect courante passent à `retrying` lorsque leur budget de tentatives le permet, ou à `failed` lorsqu'il est épuisé. Leurs anciennes réclamations sont effacées. Les lignes désactivées d'une table `email_preferences` compatible deviennent des blocages courriel pour `purpose: "notification"`; aucune valeur de remplacement n'est nécessaire pour les lignes actives, car les notifications sont autorisées par défaut.

## Utiliser le mode direct pour l'authentification

Les courriels de code à usage unique, de vérification et de réinitialisation de mot de passe de type KrakAuth ont souvent besoin d'un simple appel fournisseur dans la requête, sans boîte de réception ni registre durable. Le mode direct réutilise le même registre de transports, sans PostgreSQL ni file :

```ts
import { Effect, Layer } from "effect";
import {
  DirectNotificationDispatcher,
  dispatchDirect,
} from "@krak-stack/notifications/direct";
import { sesEmailTransportRegistryLayer } from "@krak-stack/notifications/transport/email-ses";

const directEmailLayer = DirectNotificationDispatcher.layer.pipe(
  Layer.provide(sesEmailTransportRegistryLayer),
);

const sendPasswordReset = dispatchDirect({
  scope: {
    recipientUserId: user.id,
    organizationId: null,
    workspaceId: null,
  },
  eventKey: "auth.password-reset",
  eventVersion: 1,
  channel: "email",
  template: "password-reset@1",
  recipientAddress: user.email,
  recipientName: user.name,
  payloadVersion: 1,
  payload: {
    subject: rendered.subject,
    text: rendered.text,
    html: rendered.html,
  },
}).pipe(Effect.provide(directEmailLayer));
```

Le mode direct ne fournit ni persistance, ni planification de nouvelles tentatives, ni entrée de boîte de réception, ni historique de livraison, ni consultation des préférences ou des blocages. Le flux d'authentification appelant doit décider des conséquences d'un échec du fournisseur et ne doit pas annoncer de garantie de livraison durable.

## Garder les API et l'interface dans un périmètre sûr

Pour les API de boîte de réception, encapsulez les méthodes de `NotificationService` dans des handlers qui dérivent l'acteur et le périmètre du contexte d'authentification fiable. Ne retournez que les enregistrements autorisés, puis invalidez la requête client correspondante après chaque mutation. Les groupes backend protégés et les vues React facultatifs sont présentés dans [Administration](/docs/notifications-administration) ; ils ne créent aucune route applicative et n'accordent aucun droit.

Pour installer une interface sous forme de code source, utilisez le menu indépendant du backend :

```bash
bunx shadcn@latest add @krak-stack/notification-menu
```

`NotificationMenu` reçoit des enregistrements déjà autorisés et remonte leurs identifiants par des callbacks contrôlés. L'application adapte les enregistrements de boîte de réception du package, gère la navigation et fournit le contenu localisé ainsi que l'identité visuelle du produit.

## Liste de vérification pour la production

- Utilisez un seul pool `PgClient` pour le service, le runtime et les files.
- Exécutez les migrations du package avant ses workers et excluez ses tables des migrations Drizzle.
- Exécutez le planificateur intégré dès que les livraisons planifiées ou les nouvelles tentatives sont actives.
- Traitez les effets des fournisseurs et des rappels comme des opérations exécutées au moins une fois.
- Autorisez chaque opération sur la boîte de réception, les préférences, les blocages, les livraisons et les rappels à la frontière serveur.
- Rendez et localisez les snapshots avant publication; conservez les versions des templates dans le code de l'application.
- Surveillez les échecs terminaux, la réconciliation des tâches obsolètes, la profondeur des files, les limites fournisseur et la réputation de l'expéditeur.
- Testez le contenu anglais et français, l'adoption des migrations et les arrêts autour de l'acceptation du fournisseur.
- Ne journalisez jamais les secrets ni le contenu sensible des messages.

## Références connexes

- [Menu de notifications](/docs/notification-menu)
- [Administration](/docs/notifications-administration)
- [README du package](https://github.com/krakcons/krakstack/tree/main/packages/notifications#readme)
