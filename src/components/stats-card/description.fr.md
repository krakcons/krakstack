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

Fournissez `title`, `value` et `icon` à `StatsCard`. Ajoutez une `description` ou du contenu enfant pour afficher un graphique ou un complément d’information. Formatez les nombres dans l’application pour afficher des unités ou respecter les conventions locales.

Entourez la carte d’un lien avec `className="group/card-link"` pour activer les styles de survol.

Dans Effect UI HTML, fournissez l’icône dans `slots.icon` et le contenu supplémentaire dans `slots.content`.

Utilisez `StatsCardGroup` pour regrouper les cartes en rangées adaptatives. Les cartes partent d’une largeur de 10rem et se partagent l’espace disponible sur leur rangée. Les navigateurs qui prennent en charge la répartition équilibrée des éléments flex répartissent les cartes plus uniformément entre les rangées. Passez les cartes comme enfants React ou via `slots.content` dans Effect UI HTML. Les cartes partagent la bordure du groupe sans prop `variant`. Utilisez `attached` pour n’ajouter qu’une bordure supérieure dans un panneau existant, ou `size="sm"` sur les cartes pour réduire la taille des valeurs.

Pour les onglets, placez la liste de votre composant d’onglets directement dans `StatsCardGroup`. Les onglets se répartissent sur plusieurs rangées comme les cartes ordinaires. Passez `active={id === selected}` à chaque carte pour mettre en évidence la sélection. Le composant d’onglets gère toujours la sélection, l’accessibilité et la navigation au clavier. Placez uniquement du texte et des icônes non interactifs dans les déclencheurs.
