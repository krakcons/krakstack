# Envois

`NotificationDeliveries` combine une vue d’ensemble et un tableau d’activité. L’application hôte contrôle la source, la vue active, l’état du tableau et l’envoi sélectionné. Pour une vue personnalisée, composez directement `NotificationDeliveryOverview`, `NotificationDeliveryActivity`, `NotificationDeliveryDetails` et `NotificationAttemptHistory`.

Le [guide d’administration](/docs/notifications-administration) présente les lectures protégées et les aperçus de courriels.

## Dépendances

Utilise les schémas d’envoi de `@krak-stack/notifications` ainsi que le tableau et le fournisseur de langue de `@krak-stack/registry`.
