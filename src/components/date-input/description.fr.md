# Champ de date

Un champ contrôlé avec calendrier stylisé en popover, saisie clavier, effacement et bornes inclusives. Réutilise le calendrier shadcn installé et React Day Picker. Il représente une date unique, pas un horodatage, une plage ou une heure.

`value` est une chaîne `AAAA-MM-JJ`, vide ou incomplète pendant la saisie. Un choix dans le calendrier émet ce format et ferme le panneau. La saisie conserve le brouillon et signale les dates impossibles ou hors plage, sans normalisation silencieuse. `min` et `max` sont inclusifs ; des bornes invalides ou inversées désactivent le calendrier et signalent une erreur de configuration. `required` impose une valeur non vide. `clearable` vaut `true` par défaut ; les champs en lecture seule restent soumis mais ne peuvent être modifiés ni effacés.

## Validation d’une date seule

`DateOnlySchema` est un schéma Effect qui vérifie le format, le jour réel et les années bissextiles, entre 0001 et 9999. `parseDateOnly(text)` renvoie un `Date` à minuit UTC ou `undefined`. `getDateInputState({ value, min, max })` renvoie `empty`, `valid`, `invalid`, `out-of-range` ou `invalid-range`. Validez à nouveau la chaîne soumise et les bornes métier sur le serveur.

UTC sert uniquement aux calculs et à l’affichage internes pour éviter qu’un fuseau du navigateur décale le jour stocké. Conservez une chaîne de date seule, sans conversion en horodatage local. Si votre domaine exige un instant, choisissez séparément son heure et son fuseau.

Passez le fuseau horaire IANA préféré de l’utilisateur dans `timeZone` (par exemple, `America/Los_Angeles`). Il détermine la date du jour mise en évidence et le mois affiché à l’ouverture en l’absence de date sélectionnée et de bornes. Si le fuseau est omis ou non reconnu, celui du navigateur est utilisé. Il ne change jamais la valeur du champ.

Le champ nommé soumet le brouillon courant. Les brouillons invalides participent à la validation native du formulaire grâce à une validité personnalisée ; `aria-invalid` et le message associé exposent l’erreur. La validation native ne remplace jamais celle du serveur.

## Langue et personnalisation

Utilisez `actionClassName` pour personnaliser les deux boutons intégrés, y compris leur état au survol, dans React et Effect UI HTML.

La locale du fournisseur ou la prop `locale` sélectionne les libellés du calendrier, l’ordre des jours et les messages anglais/français. La saisie conserve le format ISO dans les deux langues. `messages` accepte des surcharges par langue pour `label`, `open`, `clear`, `invalid`, `outOfRange` et `invalidRange`. Traduisez les libellés de l’application et `description` avec Paraglide.

`className` cible le conteneur ; `inputClassName`, `contentClassName`, `calendarClassName` et `calendarClassNames` typé par React Day Picker ciblent les parties, y compris le panneau en portail. Les slots du conteneur sont `date-input`, `date-input-label`, `date-input-controls`, `date-input-description` et `date-input-error`. Les primitives conservent leurs slots et ajoutent `data-component="date-input-input"`, `date-input-trigger`, `date-input-content` et `date-input-clear`. `data-state` du conteneur reprend l’état de validation. Consultez [Personnalisation des composants](/docs/component-styling) pour les principes généraux.
