---
title: Administration
description: Configurez l'administration protégée des contacts, du consentement, des campagnes, des livraisons et des retours fournisseurs.
order: 22
section: notifications
type: how-to
---
# Administration

Gérez les contacts, le consentement, les campagnes et les opérations courriel sur
le même registre de livraison que les notifications du produit. Commencez par le
guide [Notifications](/docs/notifications) pour configurer le backend, PostgreSQL
et les workers.

| Package                             | Responsabilité                                                                                           |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `@krak-stack/notifications/admin/*` | Services Effect, schémas, contrats et handlers API protégés, workflows et politique d'envoi              |
| `/admin/<feature>/react`, `/admin/atoms` | Vues React contrôlées et aides Effect Atom facultatives de `@krak-stack/notifications`               |
| Application hôte                    | Authentification, autorisation, isolation des installations, routes, traductions et secrets fournisseurs |

Les points d’entrée serveur restent limités à Effect. Vous pouvez utiliser les
API administratives sans React ou créer vos propres vues. Le package ne crée pas
de route d’administration publique et n’accorde aucun droit par lui-même.

## Installation

Pour les vues React, installez Notifications et les composants du registre :

```bash
bun add @krak-stack/notifications @krak-stack/registry
```

Installez ses dépendances homologues React, Effect Atom, plateforme navigateur Effect, TanStack, Base UI et icônes
indiquées dans le [guide de configuration de l’interface](https://github.com/krakcons/krakstack/blob/main/packages/notifications/ADMIN-UI.md).
L'interface réutilise les tableaux et formulaires génériques du registre, pas un
second moteur de notifications.

Ajoutez sa source Tailwind aux styles de base et au thème de l'hôte :

```css
@import "@krak-stack/notifications/tailwind.css";
```

```tsx
import { NotificationContacts } from "@krak-stack/notifications/admin/contacts/react";
import { NotificationCampaigns } from "@krak-stack/notifications/admin/campaigns/react";
import { NotificationOperations } from "@krak-stack/notifications/admin/operations/react";
import { NotificationDeliveries } from "@krak-stack/notifications/admin/deliveries/react";
import {
  makeNotificationContactAtoms,
  makeNotificationCampaignAtoms,
  makeNotificationOperationsAtoms,
  makeNotificationDeliveryAtoms,
} from "@krak-stack/notifications/admin/atoms";
import { KrakstackProvider } from "@krak-stack/registry/krakstack-provider";
```

Consultez les exemples interactifs des [contacts](/docs/notifications-admin-contacts),
des [campagnes](/docs/notifications-admin-campaigns),
des [opérations](/docs/notifications-admin-operations) et
des [envois](/docs/notifications-admin-deliveries). Fournissez les données, l'état de tableau, les callbacks et les
messages anglais/français avec Paraglide côté hôte. Partagez le
`KrakstackProvider` du registre pour la langue et les valeurs par défaut.
Les sélecteurs de langue doivent afficher `English` et `Français` dans les deux langues.

## Présentation des tableaux et des références

Importez [`NotificationPresentationProvider`](/docs/notifications-admin-presentation)
depuis `@krak-stack/notifications/admin/presentation/react`. Entourez les vues de livraison et
d'opérations pour réutiliser les styles de tableau de votre application et
afficher les noms des objets plutôt que leurs références internes. Sans provider,
le tableau du registre et l'affichage des références restent inchangés.

```tsx
<NotificationPresentationProvider
  Table={ApplicationNotificationTable}
  renderReference={(kind, id) => <RecordReference kind={kind} id={id} />}
>
  <NotificationDeliveries {...deliveryProps} />
</NotificationPresentationProvider>
```

`Table` utilise l'interface DataTable du registre, avec son état contrôlé, sa
pagination, ses filtres et ses actions. L'adaptateur hôte peut personnaliser les
colonnes et les exports. `renderReference` reçoit le type et l'identifiant d'une
référence ; l'hôte gère la recherche de noms, les états de chargement et les liens
autorisés. Ces hooks ne modifient ni les données ni les autorisations. Conservez
les identifiants dans les requêtes et callbacks, même si l'interface affiche des noms.

## Configuration du backend protégé

Montez uniquement les groupes nécessaires avec une autorisation obligatoire de l'hôte :

| Sous-chemins backend                                     | Usage                                                                               |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `/admin/api`, `/admin/api.builder`                       | Contacts et consentement avec le middleware hôte `SendAdmin`                        |
| `/admin/campaign.api`, `/admin/campaign.api.builder`     | Création, planification et rapports des campagnes                                   |
| `/admin/operations.api`, `/admin/operations.api.builder` | Opérations courriel, retours et blocages audités                                    |
| `/admin/delivery.api`, `/admin/delivery.api.builder`     | Lecture des livraisons par le personnel avec un middleware `DeliveryAdmin` distinct |

Ces sous-chemins appartiennent à `@krak-stack/notifications`, pas au package React.
Le préfixe HTTP `/api/send` reste inchangé. Protégez la route frontend et chaque
API ; masquer un onglet ne constitue pas une autorisation. Dérivez les acteurs et
le périmètre du contexte serveur authentifié, jamais d'identifiants reçus du navigateur.

Acquérez la couche des contacts pour exécuter les migrations administratives avant
utilisation. Composez les workers avec `sendRuntimeLayer` depuis
`@krak-stack/notifications/admin/policy` pour ses livraisons protégées : l'absence
d'une politique d'envoi nommée bloque la livraison. Les campagnes exigent aussi
des workers de workflows durables et des contrôles d'expéditeur et d'environnement.
Le [guide d'intégration backend](https://github.com/krakcons/krakstack/blob/main/packages/notifications/ADMIN.md)
détaille les couches, les droits et les routes signées de désabonnement.

## Contacts et consentement

`NotificationContacts` gère les destinataires sans compte de connexion, KrakAuth,
organisations ou répertoire de projets. Créer ou associer un contact ne l'abonne
jamais. Les accords et retraits du consentement sont des faits audités explicites ;
un blocage reste une restriction d'envoi distincte.

Le détail d'un contact expose l'historique du consentement et des liens vers les
livraisons. Des liens signés et des routes publiques de confirmation et de
désabonnement en un clic sont disponibles. N'exposez pas les capacités signées
de désabonnement dans les réponses des listes administratives.

Pour les nouvelles publications, utilisez `NotificationService.publish()` avec une
politique explicite et un instantané immuable du destinataire. Le consentement
marketing est lié au sujet, à l'adresse, au périmètre exact et à la finalité.
`queueEmail()` reste un point d'entrée de compatibilité déprécié ; ne réécrivez pas
les envois en attente pour migrer les appelants.

## Campagnes

`NotificationCampaigns` prend en charge les contenus anglais/français, la
planification, la suspension/reprise, l'annulation, les instantanés d'audiences
abonnées et les rapports de livraison. La fin d'une campagne signifie que la
publication est terminée, pas que les messages sont livrés ou lus.

La production nécessite les secrets de l'hôte, les contrôles d'expéditeur et
d'environnement, des workers persistants, des retours fournisseurs authentifiés,
des limites de débit et des politiques de conservation. Les sujets, imports,
modèles réutilisables, statistiques d'ouverture/clic et SMS ne sont pas implémentés.

## Opérations et inspection des livraisons

`NotificationOperations` fournit les statistiques courriel de l'installation, la
recherche et l'inspection des livraisons et tentatives, les retours fournisseurs,
les listes de blocages et leur gestion auditée. La console hôte relie les contacts,
campagnes, destinataires ignorés et preuves fournisseurs. Les opérations et les
campagnes s'actualisent toutes les 15 secondes et proposent une actualisation manuelle.

Retirer un blocage exige la version exacte de la ligne examinée et un motif
d'audit. Les modifications obsolètes sont refusées. Débloquer ne rétablit pas le
consentement, n'efface pas le désabonnement d'un compte, ne réactive pas une
livraison et ne renvoie aucun message. Les opérations masquent les corps rendus,
les jetons signés de désabonnement et les secrets.

Pour les courriels du produit existants, activez `NotificationDeliveryAdmin` depuis
`@krak-stack/notifications/admin/deliveries` et montez ses routes protégées.
`NotificationDeliveries` présente les statistiques, l'activité et les tentatives
sans republier, créer de contacts artificiels ou modifier les nouvelles tentatives.

`SendAdmin` seul n'accorde jamais au personnel l'accès aux courriels du produit.
L'hôte doit fournir `DeliveryAdmin` avec des droits explicites par périmètre exact,
organisation ou installation. Les champs nuls sont des valeurs exactes, jamais des
jokers. `deliveryScopes` permet des droits indépendants de la source ; les espaces
de noms des références utilisent une liste explicite. L'autorisation précède les
totaux, la recherche, les filtres et la pagination.

L'acceptation fournisseur, la confirmation de livraison, la couverture des retours
et le consentement restent distincts. Des retours authentifiés peuvent bloquer les
courriels après un échec permanent ou une plainte ; la normalisation SES et le
rapprochement des événements en attente sont inclus. Les publications natives
nécessitent une couverture des retours explicitement configurée. Une association
à un contact ne garantit ni cette couverture ni une livraison confirmée.

## Tableaux, atoms et changements d'autorisation

Les listes utilisent la recherche KrakStack, les filtres typés, le tri, la visibilité
des colonnes et la pagination serveur. PostgreSQL calcule les totaux et les pages
sur toutes les données autorisées. Fournissez un état contrôlé et les totaux
serveur ; conservez le total précédent pendant le chargement pour éviter un retour
incorrect à la page zéro.

Les factories `/atoms` sont facultatives. Utilisez vos atoms ou adaptez le transport
HttpClient aux besoins d'authentification et de protection CSRF. Gardez l'invalidation
des requêtes à côté des mutations. Recréez les atoms du personnel lorsque leur
`authorizationKey` non secret change, démontez les vues à la déconnexion et effacez
les données conservées en cas de refus d'accès. Une clé de cache sépare les données ;
elle ne prouve aucun droit. Empêchez la mise en cache HTTP partagée des réponses administratives.

L'[exemple de console hôte bilingue](https://github.com/krakcons/krakstack/blob/main/src/agent-examples/send/console.tsx)
présente `NotificationsAdminPanel`, `makeNotificationsAdminAtoms`, la composition
protégée, la conservation des requêtes, les dialogues d'inspection et l'effacement
après révocation. C'est un exemple d'intégration, pas une route publique ou un routeur imposé.

## Frontière des packages

Importez les vues administratives et les helpers Atom exclusivement depuis
`@krak-stack/notifications`. Ce ne sont ni des exports du registre ni des
éléments shadcn. Le registre fournit uniquement les primitives partagées et ne
dépend d'aucun SDK de notifications. Sa version publiée 0.2.2 est prise en charge ;
aucune nouvelle publication du registre n'est nécessaire. Les packages déjà
publiés et les anciens moteurs de notifications restent inchangés.

## Références connexes

- [Notifications](/docs/notifications)
- [Guide d'administration backend](https://github.com/krakcons/krakstack/blob/main/packages/notifications/ADMIN.md)
- [Guide de configuration de l’interface](https://github.com/krakcons/krakstack/blob/main/packages/notifications/ADMIN-UI.md)
- [Publication canonique et consentement](https://github.com/krakcons/krakstack/blob/main/packages/notifications/PUBLICATION.md)
