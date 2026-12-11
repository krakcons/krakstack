---
slug: stats-card
path: /docs/stats-card
title: Carte statistique
description: Affichez un indicateur clé et des informations complémentaires.
order: 4
locale: fr
section: components
type: reference
---

# Carte statistique

Fournissez `title`, `value`, `description` et `icon` à `StatsCard`. Formatez les nombres dans l’application pour afficher des unités ou respecter les conventions locales. Ajoutez du contenu enfant pour afficher un graphique ou un complément d’information.

Entourez la carte d’un lien avec `className="group/card-link"` pour activer les styles de survol.

Dans Effect UI HTML, fournissez l’icône dans `slots.icon` et le contenu supplémentaire dans `slots.content`.

Pour regrouper les indicateurs en onglets, utilisez `variant="embedded"` et appliquez `statsCardTabsClasses.list` et `.tab` à la liste et aux déclencheurs de votre composant d’onglets. Ce dernier gère la sélection et la navigation au clavier. Placez uniquement du texte et des icônes non interactifs dans les déclencheurs.
