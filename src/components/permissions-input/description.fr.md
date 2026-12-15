# Sélecteur d’autorisations

Fournissez des groupes (`groups`) dont les identifiants sont stables, ainsi que des identifiants d’option uniques dans tout le sélecteur. Passez les libellés traduits et la sélection actuelle (`selected`). Le sélecteur renvoie `{ ids, checked }` via `onChange` en React ou l’événement `Changed` en HTML. Appliquez cette modification à la sélection, puis renvoyez-la au sélecteur.

La sélection et la désélection globales ne touchent que les options fournies. Utilisez `disabled` pour bloquer les modifications pendant l’enregistrement. Le sélecteur ne décide pas qui peut attribuer des autorisations et ne contrôle pas l’accès : validez les droits soumis côté serveur. Consultez le [tableau des autorisations](/fr/docs/access-table) pour un affichage en lecture seule.
