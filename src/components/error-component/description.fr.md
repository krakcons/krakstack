---
slug: error-component
path: /docs/error-component
title: Composant d’erreur
description: Affichez une erreur TanStack Router avec nouvelle tentative, retour à l’accueil et diagnostic copiable.
order: 4
locale: fr
section: components
type: reference
createdAt: "2026-09-21"
updatedAt: "2026-12-02"
---

# Composant d’erreur

Utilisez `ErrorComponent` comme `defaultErrorComponent` du routeur ou comme `errorComponent` d’une route. Réessayer recharge la page entière ; `retryable={false}` masque cette action. Le lien vers l’accueil passe par TanStack Router. Un message d’erreur vide est remplacé par le texte traduit par défaut.

La langue active provient de `KrakstackProvider`, sauf si `locale` la remplace. `messages` permet de personnaliser les libellés par langue de base ou variante régionale, en plus des textes intégrés en anglais et en français.

## Diagnostic et assistance

Avec Effect UI HTML, fournissez `pathname`, `homeHref` et un résumé d’erreur qui peut être affiché. Traitez l’événement `Retry` dans l’application et transmettez une référence de trace existante dans `diagnostics`. `makeErrorComponent` permet de composer une vue d’assistance avec le rapport.

Le rapport contient le nom de l’erreur, le message affiché, le chemin de la page, l’heure de capture et la langue. Si le presse-papiers est indisponible, l’utilisateur peut sélectionner le texte du rapport. Le composant n’ajoute ni pile d’appels, ni cause brute, ni en-tête de requête, ni chaîne de requête, ni fragment. Fournissez des messages d’erreur qui peuvent être communiqués.

Les champs facultatifs de `diagnostics` ajoutent `app`, `version` et `reference`. Sans référence explicite, une erreur HTTP d’Effect peut fournir un identifiant de trace W3C `traceparent` ou B3 existant, y compris via la chaîne standard `cause`. Les identifiants manquants ou non valides sont omis. Conservez l’erreur HTTP d’origine dans `cause` lorsque vous la convertissez en erreur métier.

Utilisez `renderFeedback(errorDetails)` pour proposer une action d’assistance gérée par votre application avec le même rapport. Le composant d’erreur ne l’envoie pas automatiquement.

Pour une installation par copie des sources, importez depuis `@/components/error-component/react`. L’ancien chemin `@/components/ui/error-component` reste disponible.
