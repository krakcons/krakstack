---
slug: rich-text-editor
path: /docs/rich-text-editor
title: Éditeur de texte enrichi
description: Mise en forme, liens sûrs et variables avec Tiptap.
order: 4
locale: fr
section: components
type: reference
createdAt: "2026-11-16"
updatedAt: "2026-12-02"
---

# Éditeur de texte enrichi

Écrivez directement dans le document. Sélectionnez des mots pour les mettre en forme, ajouter un lien ou insérer une variable. Paragraphes, titres et listes natives, y compris imbriquées, partagent la même surface Tiptap.

Le composant utilise Tiptap et son StarterKit standard, sous licence MIT, avec les styles KrakStack. `value` et `onChange` utilisent le **`JSONContent` natif de Tiptap**, exactement comme `editor.getJSON()`. Aucun format KrakStack avec `version`, `blocks` ou grammaire de blocs personnalisée. Aucune extension payante ni service hébergé n’est nécessaire.

Les utilitaires de modèle et de schéma sont disponibles dans `@krak-stack/registry/rich-text/model` et `@krak-stack/registry/rich-text/schema`.

## Interface

Avec Effect UI HTML, traitez `onEmit.Changed` et transmettez la nouvelle `value` à l’éditeur. `contentStyle`, les `extensions` personnalisées, `onReady` et l’utilitaire de rendu statique `RichTextContent` restent propres à React.

| Propriété            | Rôle                                                             |
| -------------------- | ---------------------------------------------------------------- |
| `value`, `onChange`  | `JSONContent` natif Tiptap contrôlé ; mise à jour immédiate      |
| `label`              | Nom accessible de la surface d’édition                           |
| `variables`          | Clés autorisées, libellés traduits, types et valeurs d’exemple   |
| `disabled`           | Lecture seule et barre d’outils désactivée                       |
| `locale`, `messages` | Langue du fournisseur, valeurs anglais/français et remplacements |
| `className`          | Style du conteneur                                               |
| `contentStyle`       | Style du contenu, séparé du thème de la barre d’outils           |
| `maxLength`          | Longueur maximale du texte sérialisé, variables comprises        |
| `extensions`         | Ensemble d’extensions Tiptap de remplacement facultatif          |
| `onReady`            | Reçoit l’instance de l’éditeur Tiptap                            |

`RichTextDocument` dans `schema.ts` valide le JSON Tiptap sans le convertir. `richTextFromString` et `emptyRichText` créent des documents natifs. `richTextPlainText(value, values)` utilise le sérialiseur Tiptap et résout les variables ou affiche `{{key}}`. `RichTextContent` utilise le moteur de rendu React statique de Tiptap.

## Compatibilité

L’ancien format `{ version: 1, blocks: [...] }` n’est plus accepté par ce composant. Convertissez les contenus enregistrés avant d’adopter cette API ; aucune réécriture silencieuse n’est effectuée. Aucun système de migrations automatiques n’est ajouté. La compatibilité figée avec l’ancien format est réservée à l’éditeur visuel de courriels obsolète. Enregistrez directement le JSON natif Tiptap pour les nouvelles intégrations.

## Comportement d’édition

Les variables utilisent l’extension officielle Mention de Tiptap : `{ type: "mention", attrs: { id: "firstName", label: "Prénom" } }`. Elles sont atomiques et non modifiables. Le gras, l’italique et le soulignement s’appliquent à la sélection ou à la saisie suivante. Les liens acceptent HTTPS et mailto.

Annuler/rétablir utilise l’historique local Tiptap avec une profondeur de 100 événements de saisie regroupés. Utilisez la barre d’outils ou Ctrl/Cmd+Z et Ctrl/Cmd+Maj+Z. Les retours de valeur contrôlée préservent l’historique ; un remplacement externe le réinitialise. L’application gère l’enregistrement, les modifications non enregistrées, la collaboration et les conflits.

Tiptap gère le collage, la sélection, la composition, les listes, les raccourcis clavier et l’historique. Le contenu enrichi accepté dépend des extensions installées. Aucune couche personnalisée de saisie DOM ou de conversion JSON ne sépare l’éditeur de l’application.

## Accessibilité et sécurité

La surface est une zone de texte multiligne nommée. Les boutons ont des noms accessibles traduits et ne soumettent jamais les formulaires. Les sélecteurs de variables et de styles utilisent les primitives KrakStack. Le composant n’exécute aucune expression et ne conserve pas les attributs DOM arbitraires. Aucun `execCommand`. L’initialisation est différée jusqu’au montage côté client pour permettre le rendu serveur.

[Email Composer](/fr/docs/email-composer) réutilise cette surface avec les extensions React Email et l’exportation HTML/texte brut. L’ancien [éditeur visuel de courriels](/fr/docs/email-editor) est obsolète.
