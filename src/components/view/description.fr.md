`ViewButton` regroupe la disposition, le tri, le regroupement et la visibilité des champs dans un seul menu. Fournissez uniquement les options offertes par votre vue, avec des identifiants stables et des libellés traduits.

Les options des sections **Disposition**, **Regroupement** et **Colonnes** sont accessibles directement. Sous **Tri**, chaque champ ouvre les options de sens du tri.

Le bouton émet une action typée `ViewAction`. Appliquez-la à l’état de l’application, puis transmettez la nouvelle `value` au bouton. **Réinitialiser** émet `{ _tag: "Reset" }` : rétablissez la première disposition disponible, effacez le tri et le regroupement et affichez toutes les colonnes. `ViewSchema` valide les réglages avant leur enregistrement.

Activez `iconOnly` pour afficher uniquement l’icône tout en conservant le nom accessible. Activez `inMenubar` lorsque le bouton se trouve dans une barre de menus. Les libellés français ou anglais suivent le fournisseur de langue ou la propriété `locale`. Chaque libellé peut être remplacé.

Utilisez `hideLabelOnMobile` pour afficher le libellé uniquement sur grand écran. Un point indique qu’un tri, un regroupement, un champ masqué ou une disposition autre que la première option est actif.

En React, passez un bouton avec un nom accessible à `trigger`, par exemple `trigger={<Button>Paramètres d’affichage</Button>}`. En Effect UI HTML, activez `props.customTrigger` et utilisez `slots: { trigger: h.span("Paramètres d’affichage") }` pour remplacer le contenu du bouton. Utilisez `labels.view` pour son nom accessible et `triggerClassName` pour son style.
