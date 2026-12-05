---
slug: map-menu
path: /docs/map-menu
title: Sélecteur sur carte
description: Choisissez un lieu ou un rayon de recherche sur une carte Google.
order: 4
locale: fr
section: components
type: reference
---

# Sélecteur sur carte

`MapMenu` est un sélecteur Google Maps contrôlé par l’application. Utilisez une clé publique limitée aux sites autorisés, avec l’API Maps JavaScript activée. L’application gère les suggestions, la géolocalisation, le brouillon et l’enregistrement. La démonstration propose des suggestions fictives et accepte une clé pour afficher la carte.

## Présentation et sélection

`MapMenuPresentation.Inline` affiche la recherche et la carte directement dans la page. Fournissez `onCancel` pour rétablir le brouillon confirmé. Une confirmation réussie laisse le sélecteur ouvert. La présentation en boîte de dialogue, utilisée par défaut, se pilote avec `open` et `onOpenChange`. Après confirmation, elle demande à l’application de fermer la boîte de dialogue.

`MapMenuMode.Point` confirme `{ location }`. Le mode rayon, utilisé par défaut, demande aussi `radiusKm` et `onRadiusChange` et confirme `{ location, radiusKm }`. Personnalisez les valeurs proposées avec `radiusOptions`.

## Recherche et enregistrement

Chaque suggestion contient `id`, `label` et `center: { lat, lng }`. Utilisez `title` pour l’adresse et `details` pour la région ou le pays. Mettez `input` à jour avec le libellé sélectionné. Renvoyez la promesse de sauvegarde depuis `onConfirm` : un rejet conserve le brouillon pour permettre une nouvelle tentative. La propriété facultative `onUseCurrentLocation` délègue l’acquisition de la position à l’application.

Les libellés suivent la langue de `KrakstackProvider`. Surchargez-les avec `locale` et `messages`.

## Effect UI HTML

Importez `MapMenu` depuis `@krak-stack/registry/map-menu/html`. Fournissez `Redacted.make(browserKey)` dans `apiKey`, ainsi que votre effet d’enregistrement via `SaveMapSelection.layerFromSave`. Traitez `InputChanged`, `LocationSelected` et `RadiusChanged` pour mettre à jour le brouillon. Traitez `Cancelled` pour restaurer le brouillon en mode intégré ou `OpenChanged` pour fermer la boîte de dialogue. Les écouteurs et superpositions de la carte sont libérés à la fermeture ou au démontage ; le SDK reste partagé par la page.

Utilisez `showMap={false}` pour masquer la carte et `confirmation="selection"` pour utiliser la sélection sans boutons de confirmation. Ces options sont indépendantes, en ligne et en dialogue. `showCurrentLocation={false}` masque la géolocalisation. Le composant ne recherche jamais l’adresse IP.

React accepte aussi les prédictions ayant un `id` et un `label` avant que leurs coordonnées soient connues. Dans `onSelectLocation`, recherchez les coordonnées du lieu choisi, puis mettez `selectedLocation` à jour. Utilisez `suggestionAttribution` pour afficher le nom du fournisseur.
