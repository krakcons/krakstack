---
slug: notifications-admin-operations
path: /docs/notifications-admin-operations
title: Opérations
description: Consultez les retours du fournisseur, gérez les exclusions et parcourez leur journal d’audit.
order: 104
locale: fr
section: notifications
type: reference
---

# Opérations

`NotificationOperations` affiche les vues activées par la prop `views`. L’application hôte contrôle la vue active, les filtres et les mutations. Utilisez `NotificationFeedbackTable`, `NotificationSuppressions` ou `NotificationSuppressionAudit` séparément si l’application gère la navigation.

Consultez le [guide d’administration](/docs/notifications-administration) pour les exigences d’autorisation et de chargement des données.

## Dépendances

Utilise les schémas d’opérations de `@krak-stack/notifications` et les composants de tableau et de formulaire de `@krak-stack/registry`.
