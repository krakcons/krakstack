`ExportButton` reçoit des données JSON et les télécharge au format choisi. Il propose les formats CSV et JSON par défaut. Utilisez `formats` pour limiter les choix et `fileName` pour nommer le fichier.

Le CSV utilise les clés des objets comme colonnes, laisse les valeurs manquantes ou nulles vides et écrit les objets ou tableaux imbriqués en JSON dans les cellules. Les valeurs simples utilisent une colonne `value`. Une apostrophe est ajoutée devant les textes et les en-têtes qui ressemblent à des formules pour que les tableurs puissent les traiter comme du texte. Le format JSON conserve la structure et les valeurs d’origine.

Activez `iconOnly` pour masquer le libellé visible en permanence, ou `hideLabelOnMobile` pour le masquer sur les petits écrans. Le nom accessible est conservé.

En React, passez un bouton avec un nom accessible à `trigger`, par exemple `trigger={<Button>Télécharger les données</Button>}`. En Effect UI HTML, activez `props.customTrigger` et utilisez `slots: { trigger: h.span("Télécharger les données") }` pour remplacer le contenu du bouton. Utilisez `label` pour son nom accessible et `triggerClassName` pour son style.
