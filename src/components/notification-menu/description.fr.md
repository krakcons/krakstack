---
slug: notification-menu
path: /docs/notification-menu
title: Menu de notifications
description: Affichez les notifications non lues, reçues et archivées dans un menu contextuel.
order: 4
locale: fr
section: notifications
type: reference
createdAt: "2026-08-17"
updatedAt: "2026-12-02"
---

# Menu de notifications

`NotificationMenu` affiche les notifications provenant de `@krak-stack/notifications` ou d’un stockage géré par votre application. Transmettez uniquement les notifications que la personne connectée peut consulter. Votre application gère le chargement, les modifications et la navigation ; le menu transmet les identifiants à `onMarkRead` et à `onArchive`.

À l’ouverture, le menu marque par défaut les notifications non lues de la boîte de réception comme lues. Pour désactiver ce comportement, utilisez `markReadOnOpen={false}`. Personnalisez les éléments ou le bouton d’ouverture avec `renderItem` ou `renderTrigger`. Le menu suit la langue de `KrakstackProvider`, sauf si vous précisez `locale`. Les libellés français et anglais sont intégrés ; `messages` accepte des remplacements par langue.

Si vous utilisez le paquet Notifications, importez le menu React depuis `@krak-stack/notifications/client`. Il réexporte le même composant que `@krak-stack/registry/notification-menu/react`. Après une installation du code source, importez le composant depuis `@/components/notification-menu/react`.

Avec Effect UI HTML, fournissez des éléments en texte brut et les liens de l’application. Traitez les événements `MarkRead` et `Archive`, puis actualisez les notifications. Activez `canArchive` pour afficher les boutons d’archivage et renseignez `archivingIds` pendant une opération.
