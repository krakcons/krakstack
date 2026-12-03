---
slug: email-composer
path: /docs/email-composer
title: Email Composer
description: Un éditeur de courriels de type document avec Tiptap et React Email, sans zone de composition à déplacer.
order: 4
locale: fr
section: components
type: reference
createdAt: "2026-12-01"
updatedAt: "2026-12-02"
---

# Email Composer

Rédigez votre courriel comme un document, sans déplacer des éléments. Email Composer réutilise la barre d’outils et la surface de l’[éditeur de texte enrichi](/fr/docs/rich-text-editor) KrakStack avec les extensions **`@react-email/editor`** et son exportateur officiel `composeReactEmail`.

Il remplace l’ancien [éditeur visuel de courriels](/fr/docs/email-editor), désormais obsolète. Il utilise la configuration bas niveau documentée par React Email plutôt que ses menus anglais par défaut, afin de proposer des commandes en anglais et en français.

## Contenu et exportation

`value` et `onChange` utilisent le `JSONContent` natif de Tiptap. Enregistrez le document directement : aucune enveloppe versionnée KrakStack, aucun tableau d’éléments de courriel, aucun moteur de rendu personnalisé ni système de migrations automatiques.

React Email fournit les nœuds et les marques adaptés aux courriels. Les aperçus HTML et texte brut se mettent à jour automatiquement dès le chargement et pendant la rédaction. Aucun bouton d’exportation n’est nécessaire. Les erreurs sont affichées sans perdre le document et les résultats asynchrones périmés sont ignorés.

Pour les procédures personnalisées, `exportEmail({ editor })` dans `@krak-stack/registry/email-composer/core` expose une frontière Effect typée autour de `composeReactEmail`. `emailComposerExtensions` fournit les extensions correspondantes.

## Interface

Le composant accepte `value`, `onChange`, `label`, `variables`, `disabled`, `locale`, `messages`, `className`, `contentStyle` et `maxLength` de l’éditeur de texte enrichi. `previewMessages` remplace les libellés traduits `preview`, `text` et `error`.

Les variables utilisent le nœud Mention officiel de Tiptap. Les aperçus affichent leur valeur `sample` comme texte échappé, sans modifier le document enregistré. Les extensions `emailComposerExtensions` exportent les jetons littéraux `{{key}}` pour l’envoi ; `createEmailComposerExtensions(resolveVariable)` accepte une fonction de résolution textuelle. L’application gère les valeurs des destinataires, l’objet, le texte d’aperçu, l’hébergement des images, la persistance et l’envoi. Le contenu exporté n’est pas un modèle exécutable.

Le sérialiseur texte brut de React Email met les titres en majuscules. L’aperçu HTML conserve leur casse et leur mise en forme.

Cette interface ne comporte ni colonnes ni poignées de déplacement. La mise en forme, les liens, les titres et les listes se modifient directement dans le document.

## Anciens documents visuels

Les documents `{ version: 1, elements: [...] }` de l’ancien éditeur ne sont pas acceptés ici et ne sont jamais convertis silencieusement. Conservez les intégrations existantes sur l’éditeur obsolète jusqu’à leur conversion ou leur recréation volontaire. Les nouvelles intégrations doivent utiliser ce composant et le JSON natif Tiptap.
