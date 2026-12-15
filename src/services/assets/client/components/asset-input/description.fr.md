# Sélecteur de fichiers

`AssetInput` permet de créer un fichier ou d’en sélectionner un qui existe déjà. Pour utiliser l’API authentifiée, passez `runtime` et `access` en React, ou fournissez `assetLibraryLayer` et passez `access` en Effect UI HTML. Consultez la [documentation Assets](/fr/docs/assets) pour la configuration. L’application reste responsable de `value` et traite `onChange` ou les événements `Changed` et `Published`.

Pour utiliser le sélecteur sans HTTP, fournissez `assets` avec `id`, `name` et `mimeType`. En React, effacer une sélection unique renvoie une chaîne vide.

Utilisez `kind` (`image`, `video`, `caption` ou `document`) pour filtrer la liste et refuser les fichiers de type incompatible avant leur téléversement. Les sous-titres sont des fichiers WebVTT. Les documents regroupent les fichiers qui ne sont ni des images, ni des vidéos, ni des sous-titres. Ce contrôle d’interface ne remplace pas la validation côté serveur.

Passez `uploader` pour activer le glisser-déposer et le bouton **Choisir un fichier**. Le choix de fichiers ouvre une boîte de dialogue pour confirmer et suivre le téléversement. Après le téléversement, cliquez sur **Fermer**. Dans un champ de sélection, le téléversement sélectionne le fichier ; il faut ensuite enregistrer le formulaire séparément. **Choisir un fichier existant** ouvre la bibliothèque avec recherche. Retirer la pièce jointe efface la sélection sans supprimer le fichier de la bibliothèque.

Après publication, `onChange` reçoit le nouvel identifiant. Utilisez `uploader.onPublished` pour actualiser `assets`. L’aperçu simule la publication sans envoyer de fichier.

Définissez `uploadTrigger="button"` pour afficher un bouton **Téléverser** à la place de la zone de dépôt intégrée. Le bouton ouvre la boîte de dialogue sans fichier sélectionné.

Définissez `uploadMode="inline"` pour afficher la sélection des fichiers, la confirmation et la progression du téléversement dans `AssetInput`, sans ouvrir de boîte de dialogue. Utilisez ce mode dans une page ou dans une boîte de dialogue que vous gérez. Ce mode ignore `uploadTrigger`.

Utilisez `accept=".zip,application/pdf"` pour limiter les fichiers sélectionnables. Sur le serveur, donnez la même valeur à l’option `uploadAccept` de la couche Assets pour appliquer cette restriction aux téléversements directs. Un projet peut restreindre les types pris en charge, mais ne peut pas en ajouter par cette option.

Activez `multiple` pour choisir plusieurs fichiers existants ou les téléverser en groupe. Dans ce mode, `value` et `onChange` utilisent des tableaux d’identifiants. Le champ reste disponible pour ajouter d’autres fichiers. Omettez `assets`, `value` et `onChange` pour permettre uniquement le téléversement. Omettez `uploader` pour permettre uniquement la sélection, ou fournissez une commande personnalisée dans `uploadAction`.

## Rappels de téléversement personnalisés

Dans Effect UI HTML, fournissez `assetUploadLayer({ upload, publish })` au composant. Traitez `Changed` pour mettre à jour la sélection contrôlée et `Published` pour ajouter le fichier à la bibliothèque et sélectionner son identifiant. React conserve les rappels `onChange` et `uploader.onPublished`.

`upload(file, { signal, onProgress })` transfère le fichier et renvoie le contexte nécessaire à `publish(context, signal)`. Indiquez la progression uniquement si le transport la mesure. `publish` renvoie `{ status: "published", assetId }` ou `{ status: "rejected", message }` avec un message sûr et traduit. Levez une exception en cas d’échec temporaire. Une nouvelle tentative de publication réutilise le contexte sans renvoyer le fichier : ce rappel doit être idempotent.

L’annulation interrompt l’opération côté client sans annuler une publication ni arrêter une analyse déjà mise en file côté serveur.
