`ExportButton` reçoit des données JSON et les télécharge au format CSV, JSON, PDF ou XLSX. Utilisez `formats` pour limiter les choix et `fileName` pour nommer le fichier.

Les formats CSV, PDF et XLSX utilisent les clés des objets comme colonnes, laissent les valeurs manquantes ou nulles vides et écrivent les objets ou tableaux imbriqués en JSON dans les cellules. Les valeurs simples utilisent une colonne `value`. Le CSV ajoute une apostrophe devant les textes qui ressemblent à des formules. Le XLSX les conserve comme texte et préserve les types numériques et booléens. Le PDF crée des pages imprimables sous forme d’images : le texte ne peut pas être sélectionné. Le JSON conserve la structure et les valeurs d’origine.

Activez `iconOnly` pour masquer le libellé visible en permanence, ou `hideLabelOnMobile` pour le masquer sur les petits écrans. Le nom accessible est conservé.

En React, passez un bouton avec un nom accessible à `trigger`, par exemple `trigger={<Button>Télécharger les données</Button>}`. En Effect UI HTML, activez `props.customTrigger` et utilisez `slots: { trigger: h.span("Télécharger les données") }` pour remplacer le contenu du bouton. Utilisez `label` pour son nom accessible et `triggerClassName` pour son style.
