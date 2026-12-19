# Tableau de données

## Effect UI HTML

Fournissez des colonnes et des lignes avec des identifiants stables. Chaque ligne contient un libellé et un objet `cells` indexé par les identifiants de colonne. Le tableau affiche du texte, des nombres, des références, des booléens et des listes. Activez `editable` pour modifier un booléen. Dans une colonne de liste, fournissez `options` pour ajouter des éléments et `allowRemove` pour les retirer.

Définissez `cellRenderer` sur une colonne de `columnDefs`, comme dans React. Dans Effect UI HTML, la fonction reçoit l’assistant HTML et `{ value, row, column }` et peut renvoyer du balisage ou un composant enfant. Renvoyez `undefined` pour conserver le rendu par défaut. Les cellules personnalisées gèrent leurs propres interactions; la recherche, le tri, le filtrage et l’exportation utilisent toujours la valeur d’origine.

L’application gère les données et la sélection. Reportez `SelectionChanged` dans `selection.selectedRowIds`. La case d’en-tête ne modifie que les lignes sélectionnables de la page filtrée actuelle. `CellEditRequested`, `RowActionRequested` et `BulkActionRequested` transmettent des identifiants stables. Définissez `primaryActionId` sur une action activée pour rendre les cellules non interactives cliquables et afficher un bouton accessible au clavier. L’application confirme et enregistre les changements, puis fournit les lignes mises à jour.

Le menu des actions groupées compte et cible uniquement les lignes sélectionnées fournies dans `rowData`. En mode serveur, seules les lignes de la page chargée sont ciblées. Les sélections des autres pages sont conservées.

Comme React, HTML accepte `initialState` pour initialiser la requête ou `state` pour la contrôler depuis l’application. Traitez `StateChanged` pour appliquer une nouvelle page, taille de page, recherche, un tri ou un filtre. `sort`, `sortMode` et `SortChanged` restent disponibles pour le tri seul.

La recherche, le tri, les filtres et la visibilité des colonnes sont activés par défaut. Désactivez ces commandes dans `features` ou individuellement avec `searchable`, `sortable`, `filterable` et `hideable`. Configurez `features.pagination` avec `{ mode: "client" }` pour paginer les résultats triés et filtrés, ou `{ mode: "server", rowCount }` pour afficher une page telle que fournie. En mode serveur, l’application traite `StateChanged` et fournit les lignes et le total.

La barre d’outils utilise les composants autonomes `Filter` et `ViewButton`. Le menu d’affichage regroupe le tri, le regroupement, la disposition et la visibilité des colonnes.

Si le total fourni par le serveur rend la page actuelle invalide, le tableau émet `StateChanged` pour la dernière page valide.

Filtrez le texte et les références par texte, les nombres par intervalle, les dates et heures par jour UTC, les booléens par valeur et les listes par élément. Utilisez `YYYY-MM-DD` pour les dates calendaires, ou une chaîne ISO avec fuseau horaire ou des millisecondes Unix pour les horodatages. Tous les filtres de colonne doivent correspondre, mais un seul élément sélectionné suffit dans un filtre de liste. En mode client, la recherche et les filtres s’appliquent avant la pagination.

Pour trier, filtrer ou exporter séparément des valeurs d’une colonne combinée, déclarez ses `fields` et fournissez leurs valeurs dans `cells` sous la clé `columnId.fieldId`. Conservez la valeur affichée sous `columnId`. Les champs logiques n’ajoutent pas de colonnes visibles. Activez `rowActivation` et traitez `RowActivated` pour gérer l’activation d’une ligne indépendamment de ses actions.

Les deux plateformes présentent **Gérer les projets** et une **Démonstration complète**. Dans la démonstration complète, vous pouvez simuler le chargement, un tableau vide ou une erreur. Sélectionnez **Rafraîchir** pour voir les lignes rester affichées pendant une courte mise à jour simulée. En cas d’erreur, sélectionnez **Réessayer** pour réafficher les lignes sans effacer votre recherche. Si aucun résultat ne correspond et que des filtres de colonne sont actifs, sélectionnez **Effacer tous les filtres** dans la zone de résultats pour les retirer sans effacer votre recherche.

En HTML, activez `features.grouping`, `features.gallery`, `features.export` ou `features.reordering` pour afficher ces commandes. Indiquez les groupes dans `groups` pour chaque ligne. Traitez `RowsReordered` et `GroupMoveRequested` dans l’application : le tableau ne modifie pas les lignes fournies. Les actions `itemActions` d’une colonne de liste émettent `ItemActionRequested`.

Activez `status.loading` pendant la récupération des lignes. Si aucune ligne n’est disponible, le tableau affiche trois lignes de squelette par défaut. Utilisez `status.estimatedRows` si vous disposez d’une meilleure estimation. Lors d’une actualisation, continuez de fournir les données dans `rowData` pour conserver les lignes à l’écran. Lorsque le bouton **Rafraîchir** est disponible, son icône tourne pendant le chargement. En HTML, définissez `features.rowActions: true` pour réserver la colonne d’actions avant l’arrivée des lignes.

Un tableau vide affiche du texte localisé par défaut. Utilisez `status.emptyDescription` pour modifier la description ou passez `""` pour la masquer. Remplacez l’icône décorative avec `status.emptyIcon` (un nœud React ou une fonction de rendu d’icône Effect UI HTML), ou masquez-la avec `null`. Ajoutez une action sous le message avec `status.emptyContent` en React, ou avec `slots: { emptyContent: ... }` et `props.status.showEmptyContent: true` en HTML. Ces ajouts ne s’affichent pas lorsqu’une recherche ou un filtre ne donne aucun résultat.

Les téléchargements CSV, JSON, PDF et XLSX respectent le tri, les filtres et la visibilité des colonnes. Utilisez `scope: "currentPage"` pour exporter uniquement la page actuelle, ou fournissez des `actions` et traitez `ExportRequested`. Les grands tableaux HTML non groupés limitent le rendu aux lignes proches de la zone visible. Redimensionnez une colonne en faisant glisser sa poignée ou en utilisant les flèches du clavier quand elle a le focus.

## Vue d’ensemble

La colonne `type: "text", display: "badge"` affiche une valeur texte dans un badge en lecture
seule, avec React ou Effect UI HTML. Configurez le libellé et la variante dans
`typeOptions.options`, par exemple
`[{ value: "active", label: "Actif", variant: "success" }]`. Les variantes
acceptées sont `default`, `secondary`, `outline`, `destructive`, `success`,
`info` et `muted`. Pour ajouter une icône au début du badge, passez un nœud
React ou un moteur de rendu d’icône Effect UI comme `CircleCheck` dans `icon`. Une valeur non
configurée s’affiche dans un badge `secondary`, et une valeur vide s’affiche
sous forme de tiret. La recherche reconnaît les libellés et les valeurs. Les
filtres affichent les libellés, mais la requête, le tri et l’export utilisent les
valeurs d’origine.

`DataTable` s’appuie sur un atome Effect pour gérer l’état du tableau. Définissez vos colonnes et activez seulement les options nécessaires : tri, recherche, pagination, sélection, regroupement ou vue galerie. Pour un jeu de données distant, appliquez les filtres, le tri et la pagination côté serveur. La virtualisation limite le nombre de lignes rendues.
