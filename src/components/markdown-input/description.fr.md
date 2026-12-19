# Champ Markdown

Modifiez directement le texte mis en forme dans React ou Effect UI HTML. Fournissez le Markdown courant dans `value` et mettez-le à jour avec `onChange` dans React ou l’événement `Changed` dans Effect UI HTML. Enregistrez cette chaîne là où votre application conserve le document.

## Modification

L’éditeur prend en charge les titres, les citations, les séparateurs, les blocs de code, les liens, les listes à puces et numérotées ainsi que les listes de tâches. Sélectionnez du texte pour afficher la barre de mise en forme et appliquer le gras, l’italique, le texte barré, le code en ligne ou un lien. Le collage conserve le texte et les sauts de ligne sans importer la mise en forme d’autres applications. Les actions Annuler et Rétablir utilisent l’historique du navigateur.

La barre d’outils principale permet d’annuler ou de rétablir une modification et d’appliquer des paragraphes, des titres H1 à H3, des listes, des listes de tâches, des citations, des blocs de code et des séparateurs.

### Raccourcis de saisie

Au début d’un paragraphe, tapez un marqueur suivi d’une espace. Les raccourcis de bloc de code et de séparateur nécessitent un paragraphe vide.

| Marqueur                       | Résultat              |
| ------------------------------ | --------------------- |
| De `#` à `######`              | Titre de niveau 1 à 6 |
| `-`, `*` ou `+`                | Liste à puces         |
| `1.` ou `1)`                   | Liste numérotée       |
| `- [ ]`, `- []`, `[ ]` ou `[]` | Tâche non cochée      |
| `- [x]` ou `[x]`               | Tâche cochée          |
| `>`                            | Citation              |
| ` ``` `                        | Bloc de code          |
| `---`, `***` ou `___`          | Séparateur            |

Les raccourcis de tâche enregistrent le résultat dans la syntaxe Markdown standard. L’action Annuler rétablit le marqueur saisi.

Tapez `/` dans un paragraphe vide pour insérer un bloc. Tapez son nom pour filtrer le menu, puis choisissez-le à la souris ou utilisez les touches fléchées et Entrée. La touche Échap ferme le menu.

Le Markdown hors de ce sous-ensemble, notamment les tableaux, les images et les directives personnalisées, s’affiche en lecture seule. L’éditeur laisse la valeur d’origine intacte. La modification peut changer les délimiteurs ou l’espacement du Markdown pris en charge.

## Fonctions d’édition

Omettez `features` pour utiliser l’éditeur complet. Pour une disposition compacte avec les outils de sélection, passez `features: { toolbar: false }`. Pour conserver uniquement la barre d’outils principale, passez `features: { selectionToolbar: false }`. Le menu `/` reste disponible dans les deux dispositions.

Utilisez `toolbar: { history: false }` pour masquer un groupe. Les autres groupes sont `headings`, `inline` et `blocks`. Passez `slashMenu`, `shortcuts`, `variables` ou `codeLanguage` à `false` pour masquer le menu `/`, désactiver les raccourcis de saisie Markdown, masquer l’insertion de variables ou masquer le choix du langage du code.

Définissez `formats: { heading1: false, quote: false }` pour retirer certaines actions des barres d’outils, des menus et des raccourcis. Le Markdown existant reste modifiable et conserve sa mise en forme.

## Langages de programmation

Utilisez **Langage du code** en haut d’un bloc de code pour modifier son langage. Le langage choisi est enregistré dans le délimiteur Markdown. L’éditeur et le moteur de rendu Markdown utilisent la même coloration syntaxique.

Passez `codeLanguages: ["ts", "python"]` pour remplacer les choix par défaut. L’option `plaintext` reste disponible et l’ouverture d’un document conserve les langages déjà enregistrés dans ses blocs de code.

## Variables de modèle

Passez dans `variables` une liste d’objets `{ key, label }`. **Insérer une variable**, dans la barre d’outils principale ou la barre de sélection, ouvre une liste de variables. Dans un paragraphe vide, le menu `/` propose les variables et les actions sur les blocs. Tapez un libellé ou une clé pour filtrer les options. Une variable s’insère comme du texte Markdown littéral, par exemple `{{first_name}}`.

Pour afficher un modèle rempli, passez un `Markdown.Document` d’Effect et les valeurs à `resolveMarkdownVariables` avant le rendu. Les valeurs s’affichent comme du texte, même si elles contiennent de la ponctuation Markdown. Les variables sans valeur, le code et les destinations de liens restent inchangés.
