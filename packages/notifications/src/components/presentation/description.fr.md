# Fournisseur de présentation

Entourez les vues d’envois ou d’opérations avec `NotificationPresentationProvider` pour fournir un moteur de rendu de tableau ou afficher des références lisibles plutôt que des identifiants. L’aperçu affiche le nom associé à une référence de contact. Utilisez les données que l’application hôte est déjà autorisée à lire : le fournisseur ne charge pas les enregistrements et n’accorde aucun droit.

## Dépendances

Utilise le contrat de tableau de `@krak-stack/registry`.
