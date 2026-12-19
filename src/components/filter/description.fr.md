`FilterButton` ajoute un menu de filtres à une liste, une galerie ou un tableau. Donnez un libellé et un type à chaque champ : `text`, `number`, `date`, `boolean` ou `values`. Pour `values`, fournissez les identifiants et les libellés sélectionnables dans `options`.

L’application conserve les filtres appliqués et décide de leur effet sur les résultats. Un filtre `null` efface le filtre du champ. **Réinitialiser** demande d’effacer tous les filtres appliqués. `FilterSchema` décrit le terme de recherche facultatif et les filtres typés que `ListQuery` accepte.

Utilisez le bouton seul ou activez `inMenubar` dans une barre de menus existante. Choisissez le français ou l’anglais avec `locale` ou `KrakstackProvider` et personnalisez les libellés avec `labels`.

Un point sur le bouton indique que des filtres sont actifs. Activez `iconOnly` pour afficher uniquement l’icône, ou `hideLabelOnMobile` pour afficher le libellé uniquement sur grand écran.

En React, passez un bouton avec un nom accessible à `trigger`, par exemple `trigger={<Button>Affiner les résultats</Button>}`. En Effect UI HTML, activez `props.customTrigger` et utilisez `slots: { trigger: h.span("Affiner les résultats") }` pour remplacer le contenu du bouton. Utilisez `labels.filters` pour son nom accessible et `triggerClassName` pour son style.
